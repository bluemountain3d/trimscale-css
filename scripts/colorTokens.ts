import type {
  ColorDefinition,
  ColorSetup,
  ColorToken,
  ColorTokensMap,
  PerMode,
  SemanticAlias,
  SemanticColorAliases,
  TrimscaleConfig,
} from '../models/Config.ts'
import { kebabKeys, raw, type ScssTree, toKebabCase } from './helpers.ts'

/**
 * Builds each color config map, for use as `@use 'trimscale-css' with
 * ($base-color-tokens: ..., $custom-color-tokens: ..., ...)` arguments in
 * the generated bridge file.
 */

/** Both formats are raw CSS the config author wrote (`oklch(...)`, `#f5f6f8`), so neither is quoted. One left out is derived in the SCSS, so it is simply absent here. */
const colorDefinitionTree = (def: ColorDefinition): ScssTree => ({
  oklch: def.oklch === undefined ? undefined : raw(def.oklch),
  hex: def.hex === undefined ? undefined : raw(def.hex),
})

/**
 * A number for both modes, or a `(light: ..., dark: ...)` pair. The pair is a
 * one-line Sass map with UNQUOTED keys, unlike every other map here, so it
 * goes out raw rather than through the formatter.
 */
const perMode = (value: PerMode<number> | undefined): ScssTree | undefined => {
  if (value === undefined) return undefined
  return raw(typeof value === 'number' ? `${value}` : `(light: ${value.light}, dark: ${value.dark})`)
}

/** The `light`/`dark` maps (plus optional `opacity`) for one ColorToken. An absent `opacity` is dropped while formatting, so it needs no branch here. */
const colorTokenTree = (token: ColorToken): ScssTree => ({
  light: colorDefinitionTree(token.light),
  dark: colorDefinitionTree(token.dark),
  opacity: perMode(token.opacity),
})

const MODES = ['light', 'dark'] as const
type Mode = (typeof MODES)[number]

/** A multiplier is either one number for both modes or a `(light:, dark:)` pair; `undefined` means "leave the channel alone". */
const multiplierFor = (multiplier: PerMode<number> | undefined, mode: Mode): number =>
  multiplier === undefined ? 1 : typeof multiplier === 'number' ? multiplier : multiplier[mode]

/**
 * Reads the lightness out of a token's `oklch()` string, as a 0-1 number.
 * The config carries these as raw CSS (`oklch(45.6% 0.14 273deg)`), and CSS
 * allows the channel either as a percentage or as a plain 0-1 number.
 * @returns The lightness, or `null` for anything this can't read, which the
 *   caller treats as "nothing to check" rather than as an error.
 */
const parseOklchLightness = (oklch: string): number | null => {
  const match = /oklch\(\s*(\d*\.?\d+)(%?)/i.exec(oklch)
  if (!match) return null

  const value = Number(match[1])
  return Number.isNaN(value) ? null : match[2] === '%' ? value / 100 : value
}

/**
 * The OKLCH lightness of a hex color, as a 0-1 number: sRGB to linear light,
 * then the lightness row of the OKLab matrices (https://bottosson.github.io/posts/oklab/).
 * Computed here because `generate` has no Sass compiler to ask.
 * @returns `null` for any other notation (`rgb()`, a named color), the same
 *   "nothing to check" as {@link parseOklchLightness}.
 */
const parseHexLightness = (hex: string): number | null => {
  const digits = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(hex.trim())?.[1]
  if (!digits) return null

  const size = digits.length < 6 ? 1 : 2
  const channel = (index: number): number => {
    const part = digits.slice(index * size, (index + 1) * size)
    const value = Number.parseInt(size === 1 ? part + part : part, 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }
  const [r, g, b] = [channel(0), channel(1), channel(2)]

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)

  // Clamped because white lands a rounding error above 1, which would report
  // an untouched color as overshooting.
  return Math.min(1, 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s)
}

/** A definition's lightness from whichever format it has, `oklch` first since that is the one used directly. */
const lightnessOf = (def: ColorDefinition): number | null => {
  if (def.oklch !== undefined) return parseOklchLightness(def.oklch)
  return def.hex === undefined ? null : parseHexLightness(def.hex)
}

type Overshoot = { mode: Mode; lightness: number; scaled: number }

const percent = (value: number): string => `${(value * 100).toFixed(1)}%`

/**
 * The multiplier that moves an overshooting mode as far toward black as the
 * same number moves the other mode toward white, measured as a share of the
 * lightness each has left to move through.
 * @returns `null` when there is no such number: the multiplier is already per
 *   mode, both modes overshoot, or the other mode doesn't move.
 */
const mirroredMultiplier = (alias: SemanticAlias, token: ColorToken, overshoots: Overshoot[]): number | null => {
  const multiplier = alias.lightnessMultiplier
  const [overshoot] = overshoots
  if (typeof multiplier !== 'number' || multiplier <= 1 || overshoots.length !== 1 || !overshoot) return null

  const other = lightnessOf(token[overshoot.mode === 'light' ? 'dark' : 'light'])
  if (!other) return null

  return 1 - (other * multiplier - other) / (1 - other)
}

/** The part of the lightness warning after the field path: which mode overshot, by how much, and what would fit. */
const describeOvershoots = (alias: SemanticAlias, token: ColorToken, overshoots: Overshoot[]): string => {
  const multiplier = alias.lightnessMultiplier
  const modes = overshoots.map(({ mode }) => mode).join(' and ')
  const values =
    typeof multiplier === 'number'
      ? `${multiplier}`
      : overshoots.map(({ mode }) => `${mode}: ${multiplierFor(multiplier, mode)}`).join(', ')

  const changes = overshoots.map(({ mode, lightness, scaled }) => {
    const change = `${percent(lightness)} → ${percent(scaled)} (clamps to ${scaled > 1 ? 'white' : 'black'})`
    return overshoots.length > 1 ? `${mode} ${change}` : change
  })

  // Rounded down, since rounding up would name a multiplier that overshoots.
  const limits = overshoots.map(({ mode, lightness, scaled }) =>
    scaled > 1
      ? `The highest ${mode} multiplier that fits is ${(Math.floor(100 / lightness) / 100).toFixed(2)}.`
      : `The lowest ${mode} multiplier that fits is 0.`,
  )

  const mirrored = mirroredMultiplier(alias, token, overshoots)
  const [first] = overshoots

  return [
    `(${values}) takes "${alias.token}" outside OKLCH's 0-100% lightness in ${modes} mode: ${changes.join(', ')}.`,
    typeof multiplier === 'number'
      ? 'A plain number applies to both modes; use { light, dark } to set them separately.'
      : [],
    limits,
    mirrored !== null && first
      ? `For reference, ${mirrored.toFixed(2)} would move ${first.mode} as far toward black as ${multiplier} moves ${first.mode === 'light' ? 'dark' : 'light'} toward white.`
      : [],
  ]
    .flat()
    .join(' ')
}

/**
 * Warns when a `semanticColorAliases` multiplier pushes a channel outside
 * what OKLCH can hold: lightness is defined 0-100%, chroma can't be negative.
 * `get-color-token` clamps both, so the output stays valid CSS either way,
 * but a clamped lightness is silently white or black and a clamped chroma is
 * silently gray, neither of which resembles the config that caused it.
 *
 * This belongs here rather than in the SCSS because only `generate` can name
 * the offending field. By the time Sass sees it, it's a map of values, not
 * `colorSetup.semanticColorAliases.textMuted.lightnessMultiplier`.
 */
export const warnAboutClampedAliases = (cfg: TrimscaleConfig): void => {
  const colors = cfg.colorSetup
  if (!colors) return

  for (const [aliasName, alias] of Object.entries(colors.semanticColorAliases ?? {})) {
    const tokens =
      !alias.tokenMap || alias.tokenMap === 'baseColorTokens'
        ? colors.baseColorTokens.tokens
        : colors.customColorTokens?.[alias.tokenMap]?.tokens
    const token = tokens?.[alias.token]

    if (!token) continue

    // One warning per alias per channel, listing whichever modes overshot.
    // A single multiplier applies to both modes, so warning per mode says the
    // same thing twice for the common case.
    const negativeChroma = MODES.filter((mode) => multiplierFor(alias.chromaMultiplier, mode) < 0)
    if (negativeChroma.length > 0) {
      console.warn(
        `⚠ colorSetup.semanticColorAliases.${aliasName}.chromaMultiplier is negative for ${negativeChroma.join(' and ')}, which clamps to 0 and leaves the color gray.`,
      )
    }

    const overshoots = MODES.flatMap((mode) => {
      const lightness = lightnessOf(token[mode])
      if (lightness === null) return []

      const scaled = lightness * multiplierFor(alias.lightnessMultiplier, mode)
      return scaled >= 0 && scaled <= 1 ? [] : [{ mode, lightness, scaled }]
    })

    if (overshoots.length > 0) {
      console.warn(
        `⚠ colorSetup.semanticColorAliases.${aliasName}.lightnessMultiplier ${describeOvershoots(alias, token, overshoots)}`,
      )
    }
  }
}

/** Every light/dark definition in the base and custom palettes, with its path in the config for messages. */
const colorDefinitions = (colors: ColorSetup): { path: string; def: ColorDefinition }[] => {
  const maps: [string, ColorTokensMap | undefined][] = [
    ['colorSetup.baseColorTokens', colors.baseColorTokens],
    ...Object.entries(colors.customColorTokens ?? {}).map(([name, map]): [string, ColorTokensMap] => [
      `colorSetup.customColorTokens.${name}`,
      map,
    ]),
  ]

  return maps.flatMap(([mapPath, map]) =>
    Object.entries(map?.tokens ?? {}).flatMap(([tokenName, token]) =>
      MODES.map((mode) => ({ path: `${mapPath}.tokens.${tokenName}.${mode}`, def: token[mode] })),
    ),
  )
}

/** Values that only exist once a browser resolves them, so there is no color to convert at build time. */
const RUNTIME_COLOR = /\bcurrentcolor\b|\b(var|env)\(|\(\s*from\s/i

/**
 * Stops on a color definition that can't be completed: neither format given,
 * or only one, holding something Sass can't convert. The SCSS throws too, but
 * only `generate` can name the field.
 */
export const assertColorDefinitions = (cfg: TrimscaleConfig): void => {
  if (!cfg.colorSetup) return

  for (const { path, def } of colorDefinitions(cfg.colorSetup)) {
    if (def?.oklch === undefined && def?.hex === undefined) {
      throw new Error(`\`${path}\` in trimscale.config.ts has no color. Give it \`oklch\`, \`hex\`, or both.`)
    }

    if (def.oklch !== undefined && def.hex !== undefined) continue

    const [given, missing] = def.oklch === undefined ? (['hex', 'oklch'] as const) : (['oklch', 'hex'] as const)
    if (RUNTIME_COLOR.test(def[given] ?? '')) {
      throw new Error(
        `\`${path}.${given}\` in trimscale.config.ts is \`${def[given]}\`, which only the browser can resolve, so \`${missing}\` can't be derived from it. Add \`${missing}\` next to it.`,
      )
    }
  }
}

/**
 * The colors the fallback tier can hold: the legacy sRGB syntaxes every
 * engine has parsed for years, plus the bare identifiers (named colors,
 * `transparent`, `currentColor`). `hwb()` counts, it's sRGB and landed just
 * before `oklch()` everywhere, so excluding it would buy no real coverage.
 */
const LEGACY_SRGB_COLOR = /^(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgba?|hsla?|hwb)\(.*\)|[a-z]+)$/i

/**
 * Warns when a `hex` value is something a browser without `oklch()` support
 * can't parse. Serving those browsers is the entire reason that tier exists,
 * and a base token's value reaches it exactly as written (one left out is derived
 * in the SCSS, gamut-mapped, as is that of a `semanticColorAliases` entry with
 * an adjustment). A `color()`, `lab()` or `oklch()` there compiles
 * cleanly and fails only where nobody looks: every browser new enough to run
 * a dev server matches one of the `oklch()` tiers below and never reads this
 * one.
 *
 * Here rather than in the SCSS for the same reason as
 * {@link warnAboutClampedAliases}: by the time Sass sees the value, the field
 * it came from is gone.
 */
export const warnAboutFallbackColors = (cfg: TrimscaleConfig): void => {
  const colors = cfg.colorSetup
  if (!colors) return

  // A `hex` left out is derived as legacy sRGB, so there is nothing to check.
  const offenders = colorDefinitions(colors).flatMap(({ path, def }) =>
    def.hex === undefined || LEGACY_SRGB_COLOR.test(def.hex.trim()) ? [] : [`${path}.hex ("${def.hex}")`],
  )

  if (offenders.length === 0) return

  console.warn(
    `⚠ The static fallback tier only ever reaches browsers without oklch() support, and these values are ones those browsers can't parse: ${offenders.join(', ')}. Use a hex, rgb(), hsl(), or a named color, gamut-mapped into sRGB if the oklch() value sits outside it.`,
  )
}

/** Builds a `(prefix:, tokens:)` map from a single `ColorTokensMap`. An absent map (a config without `colorSetup`) still gets the shape, with no tokens in it: `tokens/_color-tokens.scss` reads `prefix` before it looks at anything else. */
export const colorTokensMapTree = (data: ColorTokensMap | undefined): ScssTree => ({
  prefix: data?.prefix ?? 'color',
  tokens: kebabKeys(data?.tokens ?? {}, colorTokenTree),
})

/** Builds the `$custom-color-tokens` map-of-maps from `cfg.customColorTokens`. Nests {@link colorTokensMapTree} one level deeper rather than repeating it, which is what the depth-carrying version had to do. */
export const customColorTokensTree = (data: Record<string, ColorTokensMap> | undefined): ScssTree =>
  kebabKeys(data ?? {}, colorTokensMapTree)

/**
 * Builds the `$semantic-color-alias-defs` map VALUE from `cfg.semanticColorAliases` —
 * plain data (token/token-map/opacity/lightness-multiplier/chroma-multiplier), no function calls
 * embedded. `tokens/_color-tokens.scss` (static) resolves each entry
 * against `var.$base-color-tokens`/`var.$custom-color-tokens` at its own
 * Sass compile time via `fn.get-color-token(...)`, so this stays plain
 * `with()`-configurable data instead of needing to reference the very
 * values it would otherwise be configured alongside (a `!default` map's
 * default expression can reference another `!default` var declared earlier
 * in the same static file, but a generated `with()` argument in the bridge
 * file can't reference another `with()` argument from the same call).
 * @param aliases - `cfg.semanticColorAliases`.
 */
export const semanticColorAliasDefsTree = (aliases: SemanticColorAliases | undefined): ScssTree =>
  kebabKeys(aliases ?? {}, (alias) => ({
    token: toKebabCase(alias.token),
    // `baseColorTokens` is the default map, and naming it explicitly is the
    // same as omitting it, so it is left out.
    'token-map': alias.tokenMap && alias.tokenMap !== 'baseColorTokens' ? toKebabCase(alias.tokenMap) : undefined,
    opacity: perMode(alias.opacity),
    'lightness-multiplier': perMode(alias.lightnessMultiplier),
    'chroma-multiplier': perMode(alias.chromaMultiplier),
  }))
