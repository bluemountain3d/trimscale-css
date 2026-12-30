// ============================================================================
// Typography & Breakpoints
// ============================================================================

// FluidScale & Breakpoints ===================================================
/** Named modular-scale ratios usable in `FluidScale.minTypeScale`/`maxTypeScale`, resolved to their numeric value via `TypeScaleTable` in fluidScale.ts. */
export type TypeScaleNames =
  | 'Minor Second'
  | 'Major Second'
  | 'Minor Third'
  | 'Major Third'
  | 'Perfect Fourth'
  | 'Augmented Fourth'
  | 'Perfect Fifth'
  | 'Golden Ratio'

/** The literal ratio values `TypeScaleNames` resolve to — also valid directly as a `minTypeScale`/`maxTypeScale` value. */
export type TypeScaleValues = 1.067 | 1.125 | 1.2 | 1.25 | 1.333 | 1.414 | 1.5 | 1.618

/** Fluid clamp() boundaries: base font-size and modular-scale ratio at the min/max viewport widths. Source for `$fluid-scale` and every `ModularTypographicScale` entry's clamp(). */
export type FluidScale = {
  minWidth: number
  maxWidth: number
  minFontSize: number
  maxFontSize: number
  minTypeScale: TypeScaleNames | TypeScaleValues
  maxTypeScale: TypeScaleNames | TypeScaleValues
  precision: 1 | 2 | 3 | 4 | 5 | 6
}

/** Named viewport breakpoints (in px). Generates the `$breakpoints` SCSS map (kebab-cased keys, converted to rem). */
export type Breakpoints = {
  mobile?: number
  phablet?: number
  tablet?: number
  tabletLg?: number
  laptop?: number
  desktop?: number
  [customBreakpoint: string]: number | undefined
}

// AppFonts ===================================================================
/** Generic CSS font-family fallback keywords usable in a `FontSource.fallback`/`AppFonts.defaultFallback`. */
export type FontFallbacks = 'sans-serif' | 'serif' | 'monospace' | 'system-ui' | 'cursive'

/** Concrete system fonts trimscale has built-in metrics for, usable in a `{ matched }` fallback. Distinct from `FontFallbacks` (generic keywords), which can't be metric-matched. */
export type MatchableFallbackFamily =
  | 'Arial'
  | 'Helvetica'
  | 'Helvetica Neue'
  | 'Times New Roman'
  | 'Georgia'
  | 'Noto Serif'
  | 'Courier New'
  | 'Consolas'
  | 'Menlo'
  | 'Segoe UI'
  | 'Roboto'

/** Named cross-platform fallback chains, each resolving to an ordered list of `MatchableFallbackFamily` covering Windows/macOS/Android: trimscale emits one `@font-face` per family in the chain (all sharing the same `font-family` name), and the browser uses the first one actually installed. See `FALLBACK_CHAINS` in fontData.ts. */
export type MatchableFallbackChain = 'sans-serif' | 'serif' | 'monospace'

/**
 * What a family falls back to while its own font loads, and if it never
 * does. Either a generic keyword, or `{ matched }` for a metric-matched
 * `@font-face` override built from system fonts.
 *
 * The two are alternatives, not layers. A generic keyword needs no loading
 * and is therefore available the instant the real font isn't, so a generic
 * sitting behind a metric-matched family wins every time and the metric
 * matching never renders. `{ matched }` consequently emits no generic at
 * all; the safety net is the chain itself, which covers Windows, macOS and
 * Android, so prefer a chain (`{ matched: 'serif' }`) over a single family.
 */
export type FontFallback =
  | FontFallbacks
  | { matched: MatchableFallbackChain | MatchableFallbackFamily | MatchableFallbackFamily[] }

/** The five trim/spacing metrics a font contributes, normalized to em. Same shape the generator extracts from a real font file — a `manual` `FontSource` supplies these by hand instead (see precisionspec.dev). */
export type RawFontMetrics = {
  /** Average character width, normalized to em */
  avgCharWidth: number
  /** Space between cap-height and ascender, normalized to em */
  topTrim: number
  /** Space between baseline and descender, normalized to em */
  bottomTrim: number
  /** Left side bearing adjustment, normalized to em (negative) */
  lsbAdjust: number
  /** Right side bearing adjustment, normalized to em (negative) */
  rsbAdjust: number
  /** Raw (uncorrected) OS/2 typo ascender, normalized to em. Only needed for a `{ matched }` fallback (without it, no metric-matched @font-face override is generated). */
  ascender?: number
  /** Raw (uncorrected) OS/2 typo descender, normalized to em (positive). Only needed for a `{ matched }` fallback. */
  descender?: number
  /** Raw OS/2 typo line gap, normalized to em. Only needed for a `{ matched }` fallback. */
  lineGap?: number
}

/**
 * Where one font family's metrics (and, for `local`/`cdn`, its `@font-face`
 * rules) come from. `path`/`url` accept multiple files so a family's full
 * weight/style range (or a single variable-font file) can be declared —
 * metrics are always read from whichever entry is closest to non-italic
 * weight 400, the rest still each get their own `@font-face`. `local`'s
 * `path` is optional if `AppFonts.localFontsPath` is set (see there).
 */
export type FontSource =
  | {
      source: 'local'
      /** Path(s) to the font file(s) including file extension, relative to `trimscale.config.ts`. If omitted, falls back to every font file found under `AppFonts.localFontsPath`/<this family's config key>. */
      path?: string[]
      /** A generic keyword, or `{ matched: 'serif' }` for a metric-matched override. Defaults to `AppFonts.defaultFallback`. See `FontFallback`. */
      fallback?: FontFallback
      /** Overrides `AppFonts.nextFontDefault` for this family only. Set `false` here if most of your fonts go through `next/font` but this particular one doesn't. */
      nextFont?: boolean
      /** Overrides `AppFonts.leadingTrimFallbackDefault` for this family only. */
      leadingTrimFallback?: boolean
    }
  | {
      source: 'cdn'
      /** Direct URL(s) to the actual font file(s) — not a CSS-generating endpoint (e.g. not Google Fonts' `css2?family=...`, which resolves differently per `User-Agent` and isn't a font file itself). Fetched once and cached under `.trimscale-cache/fonts/` (gitignored), not re-fetched while cached. */
      url: string[]
      /** A generic keyword, or `{ matched: 'serif' }` for a metric-matched override. Defaults to `AppFonts.defaultFallback`. See `FontFallback`. */
      fallback?: FontFallback
      /** Write `@font-face` rules pointing at `url` (self-hosting via the CDN's file URLs directly). Default `false`: assumes the font is already loaded some other way (a `<link>` tag, a JS loader, `next/font/google`), and only metrics are needed. */
      generateFontFace?: boolean
      /** Overrides `AppFonts.nextFontDefault` for this family only. Set `true` here for a `next/font/google` font when most of your other fonts *aren't* going through `next/font`, or `false` if this one isn't even though most are. */
      nextFont?: boolean
      /** Overrides `AppFonts.leadingTrimFallbackDefault` for this family only. */
      leadingTrimFallback?: boolean
    }
  | {
      source: 'manual'
      /** A generic keyword, or `{ matched: 'serif' }` for a metric-matched override, which needs `ascender`/`descender`/`lineGap` in `metrics` too. Defaults to `AppFonts.defaultFallback`. See `FontFallback`. */
      fallback?: FontFallback
      /** Hand-entered metrics for a font whose file trimscale can't read (e.g. a CDN that doesn't expose downloadable files). See precisionspec.dev. No `@font-face` is generated, load the font some other way. */
      metrics: RawFontMetrics
      /** Overrides `AppFonts.nextFontDefault` for this family only. */
      nextFont?: boolean
      /** Overrides `AppFonts.leadingTrimFallbackDefault` for this family only. The usual reason to set it `false`: a `manual` family's @font-face isn't trimscale's, so nothing guarantees the browser measures it as 1em tall. */
      leadingTrimFallback?: boolean
    }

/** Font sources (local, CDN, or manually-entered metrics) keyed by family name. See `nextFontDefault`/`nextFontPrefix` for Next.js `next/font` integration. */
export type AppFonts = {
  families: Record<string, FontSource>
  fontRoles: FontRoles
  /** Base folder, relative to `trimscale.config.ts`, for `local` families that omit `path`: looked up as `localFontsPath/<family's config key>/`, non-recursive, every font file found there is used. */
  localFontsPath?: string
  /**
   * Your bundler's static-passthrough folder (Vite/CRA/Astro: `'public'`,
   * SvelteKit: `'static'`), relative to `trimscale.config.ts`. Stripped as a
   * leading segment from the generated `local` `@font-face` `src`, see
   * docs/adding-a-font.md for why. Doesn't affect `path`/`localFontsPath`.
   * @default 'public'
   */
  publicDir?: string
  /**
   * Prepended to every `local` font's generated `@font-face` `src`, after
   * `publicDir` is stripped: `'/docs'` turns `/fonts/a.woff2` into
   * `/docs/fonts/a.woff2`. For a site served under a base path by a bundler
   * that doesn't rewrite `url()` itself, such as Next.js with `basePath`.
   * Vite does, so set `base` there instead. Must start with `/`, and a
   * trailing `/` is ignored. The `output.css` bundle uses
   * `output.css.fontUrlBase` instead.
   * @default ''
   */
  urlPrefix?: string
  /** Whether `family` values are built around a `next/font` CSS variable instead of a plain quoted name, and (for `local`) whether trimscale skips writing its own `@font-face`. Applies to every family in `families` unless a family sets its own `nextFont`, which wins for that family only — most projects only ever set this here. */
  nextFontDefault?: boolean
  nextFontPrefix?: string // defaults to 'next-font' if omitted
  /**
   * Whether leading trim also applies in browsers without native
   * `text-box-trim`. The fallback there is exact only if the browser measures
   * the font as exactly 1em tall, which trimscale guarantees for the
   * `@font-face` rules it writes itself and nothing else. `false` trims in
   * native engines only and leaves the rest with normal leading. A family's
   * own `leadingTrimFallback` wins for that family. See
   * docs/adding-a-font.md#opting-out-of-the-leading-trim-fallback.
   * @default true
   */
  leadingTrimFallbackDefault?: boolean
  /** The `fallback` used by families that don't set their own. Generic keywords only: a metric-matched fallback has to suit the font's own category, so it's chosen per family. */
  defaultFallback: FontFallbacks
}

// FontRoles ==================================================================
/** Maps semantic font roles (primary, heading, body, etc.) to font family names defined in `appFonts.families`. `primary` and `body` are required; all others, including arbitrary custom roles via the index signature, are optional. */
export type FontRoles = {
  primary: string
  secondary?: string
  tertiary?: string
  display?: string
  heading?: string
  subheading?: string
  body: string
  decorative?: string
  quote?: string
  code?: string
  ui?: string
  mono?: string
  [customRole: string]: string | undefined
}

// FontSizes ==================================================================
/** One step of the modular type scale: `step` is the exponent in the modular-scale formula (0 = fluidScale's base font-size), `unit` is the viewport unit used for the fluid clamp() interpolation. */
export type ScaleStep = {
  step: number
  unit: 'vwx' | 'cqw' | 'cqi' | 'vw'
  uncapped?: boolean
}

/** The base modular scale (`fs100`..`fs900`). Each entry generates a `--fs-*` custom property as a fluid clamp(). Referenced by `SemanticFontSizes`' `from` field for `type: 'scale'` entries. */
export type ModularTypographicScale = {
  fs100?: ScaleStep
  fs200?: ScaleStep
  fs300?: ScaleStep
  fs350?: ScaleStep
  fs400?: ScaleStep
  fs500?: ScaleStep
  fs600?: ScaleStep
  fs700?: ScaleStep
  fs800?: ScaleStep
  fs900?: ScaleStep
  [customRole: string]: ScaleStep | undefined
}

/** One semantic font-size role's definition: `type: 'scale'` aliases directly to a `ModularTypographicScale` key (`from` names an fs-key); `type: 'linear'` multiplies another `SemanticFontSizes` role via calc() instead of getting its own fluid clamp(). */
export type SizeStep = { type: 'scale'; from: string } | { type: 'linear'; from: string; multiplier: number }

/** Named roles (display1, heading1, textBase, etc.), generates CSS custom properties like `--display-1`, `--text-base`. See `SizeStep` for how each role resolves. */
export type SemanticFontSizes = {
  display1?: SizeStep
  display2?: SizeStep
  heading1?: SizeStep
  heading2?: SizeStep
  heading3?: SizeStep
  heading4?: SizeStep
  textLg?: SizeStep
  textMd?: SizeStep
  textBase?: SizeStep
  textSm?: SizeStep
  textXs?: SizeStep
  [customRole: string]: SizeStep | undefined
}

// FontWeights ================================================================
/** Named font-weight scale. Generates `--font-weight-*` custom properties. */
export type FontWeights = {
  thin?: number
  extralight?: number
  light?: number
  normal?: number
  medium?: number
  semibold?: number
  bold?: number
  extrabold?: number
  black?: number
  [customRole: string]: number | undefined
}

/** Named line-height scale (percent-based keys, e.g. `'125'` = 1.25). Generates `--line-height-*` custom properties. */
export type LineHeights = Record<string, number>

/**
 * Curve for the self-scaling `--line-height-dynamic` token (see
 * `fn.dynamic-line-height` in `abstracts/functions`): pins an exact ratio at
 * one font-size, interpolates down to a minimum ratio at a ceiling
 * font-size, and caps the ratio for font-sizes below the natural crossover
 * point. All fields optional, each falls back to the function's own default.
 */
export type DynamicLineHeight = {
  /** Font-size (px) where `ratioBase` applies exactly. @default 16 */
  fsBase?: number
  /** Line-height ratio at `fsBase`. @default 1.5 */
  ratioBase?: number
  /** Font-size (px) at and beyond which the ratio bottoms out at `ratioCeil`. Must differ from `fsBase`. @default 64 */
  fsCeil?: number
  /** Ratio for large font-sizes (at/beyond `fsCeil`). Must not exceed `ratioCap`. @default 1.05 */
  ratioCeil?: number
  /** Ratio for small font-sizes (below the natural crossover point). @default 1.6 */
  ratioCap?: number
}

// ============================================================================
// Spacing
// ============================================================================

/** Named spacing tiers usable in `SpacingSetup`'s scale maps — the fixed names, or `${number}xs`/`${number}xl` for extra tiers beyond `xs`/`xl` (e.g. `'2xs'`, `'4xl'`). */
type TShirtScale = `${number}xs` | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | `${number}xl`

/**
 * A fluid value between two steps of the fluid `--space-*` scale: what `from`
 * is worth at `fluidScale.minWidth` to what `to` is worth at `maxWidth`. Both
 * ends are strings, a t-shirt key (`'sm'`) or a numeric step (`'12'` for
 * `--space-12`), never pixels. A range only grows with the viewport.
 */
export type SpaceRange = {
  from: TShirtScale | `${number}`
  to: TShirtScale | `${number}`
  /** Round to a whole pixel, like every other `--space-*` token. @default true */
  round?: boolean
}

/** A fluid value between two pixel sizes, at `fluidScale.minWidth` and `maxWidth`. `from` must not be larger than `to`. */
export type FluidRange = {
  from: number
  to: number
  /** Round to a whole pixel. Off by default, so the token is the same clamp() as `fn.fluid-value(from, to)`. @default false */
  round?: boolean
}

/**
 * How spacing tokens grow across viewport widths. `--space-*` is fluid under
 * both approaches.
 * - `'coupled'` ties spacing to the fluid type scale: a single `--unit`
 *   (fluidScale's base font-size / `baseGridSize`) drives every step, so
 *   one `tShirtScale` map covers every named tier.
 * - `'independent'` keeps spacing on its own two-unit system instead, with
 *   two token namespaces: `--space-*` on `--unit-macro` (its own fluid clamp
 *   from `baseGridSize` up to `baseGridSize * macroRangeMultiplier`, viewport
 *   range from fluidScale), from `tShirtScaleMacro`/`numericScaleMacroEnd`,
 *   and the static `--space-fixed-*` on `--unit-micro` (`baseGridSize`), from
 *   `tShirtScaleMicro`/`numericScaleMicroEnd`. The two maps may share keys:
 *   `sm` in both gives a fluid `--space-sm` and a fixed `--space-fixed-sm`.
 */
export type SpacingSetup = {
  /** The base spacing grid unit (px): `--unit-micro` under `'independent'`, or the divisor of `--unit` under `'coupled'`. @default 4 */
  baseGridSize?: 4 | 8
  /**
   * Named ranges between two steps of the fluid spacing scale, each emitted as
   * `--space-range-{name}`. Write the name in camelCase or kebab-case, it
   * becomes kebab-case either way (`cardGap` → `--space-range-card-gap`). A
   * number is split from a word (`gap2` → `gap-2`) but not from a single
   * letter (`h1Gap` → `h1-gap`).
   */
  spaceRanges?: Record<string, SpaceRange>
} & (
  | {
      approach: 'coupled'
      tShirtScale: Partial<Record<TShirtScale, number>>
      numericScaleEnd: number
    }
  | {
      approach: 'independent'
      /** Multiplier of `baseGridSize` giving `--unit-macro`'s upper end (px) at `fluidScale.maxWidth`. The lower end is always `baseGridSize`, so the two units meet at `fluidScale.minWidth`. @default 2 */
      macroRangeMultiplier?: 1.25 | 1.5 | 1.75 | 2 | 2.25 | 2.5 | 2.75 | 3 | 3.25 | 3.5 | 3.75 | 4
      tShirtScaleMicro: Partial<Record<TShirtScale, number>>
      tShirtScaleMacro: Partial<Record<TShirtScale, number>>
      numericScaleMicroEnd: number
      numericScaleMacroEnd: number
    }
)

// ============================================================================
// Colors
// ============================================================================

/** Which scheme (light/dark) backs the static fallback tier for browsers without oklch()/light-dark() support. */
export type DefaultScheme = 'light' | 'dark'

/** CSS properties a color token can generate a utility class for (see `ColorToken.utilities`). */
// export type ColorUtilityProperty = 'color' | 'background-color' | 'border-color' | 'fill' | 'stroke'

type OklchColor = {
  /** Any valid `oklch()`: lightness as a percentage or a 0-1 number, hue as a number or an angle. */
  oklch: string
}

type FallbackColor = {
  /** The static fallback tier, for browsers without `oklch()`, so any legacy sRGB color works here: a hex, `rgb()`, `hsl()`, or a named keyword. */
  hex: string
}

/**
 * A single light-or-dark color value: `oklch` (used directly), `hex` (static
 * fallback), or both. One left out is derived from the other, and one given is
 * used as written. A color outside sRGB needs `oklch`, since a hex can't hold it.
 */
export type ColorDefinition = (OklchColor & Partial<FallbackColor>) | (FallbackColor & Partial<OklchColor>)

/** One value for both modes, or one per mode. */
export type PerMode<T> = T | { light: T; dark: T }

/** One base color token's light/dark definitions, plus optional opacity and which CSS properties to generate utility classes for. */
export type ColorToken = {
  light: ColorDefinition
  dark: ColorDefinition
  /** Absolute opacity (0-1), replacing any alpha written in the colors. One number for both modes, or one per mode. */
  opacity?: PerMode<number>
  // utilities?: ColorUtilityProperty[]
}

/** A named palette: a CSS custom-property prefix plus its color tokens. Used for both `baseColorTokens` and any custom `{name}ColorTokens` map. */
export type ColorTokensMap = {
  prefix: string
  tokens: Record<string, ColorToken>
}

/** A semantic name (e.g. 'text-muted') aliasing a token from `baseColorTokens` or a `customColorTokens` palette (named by its key there), with optional opacity/lightness/chroma overrides (single value, or per light/dark). */
export type SemanticAlias = {
  token: string
  /** `'baseColorTokens'` (default), or a key into `customColorTokens`. */
  tokenMap?: 'baseColorTokens' | (string & {})
  /** Absolute opacity (0-1), one number for both modes or one per mode. Replaces the token's own `opacity`, which carries over when this is left out. */
  opacity?: PerMode<number>
  /** Multiplier applied to the token's current lightness, NOT an absolute lightness value. */
  lightnessMultiplier?: PerMode<number>
  /** Multiplier applied to the token's current chroma, NOT an absolute chroma value. */
  chromaMultiplier?: PerMode<number>
}

/** Map of semantic alias name to its `SemanticAlias` definition. */
export type SemanticColorAliases = Record<string, SemanticAlias>

/**
 * The whole color axis: which scheme backs the static fallback tier, the
 * base palette, any extra palettes, and the semantic aliases derived from
 * them. See `TrimscaleConfig.colorSetup` for what omitting it means.
 */
export type ColorSetup = {
  defaultScheme: DefaultScheme
  // colorUtilityClasses?: ColorUtilityProperty[]
  baseColorTokens: ColorTokensMap
  /** Additional named palettes beyond `baseColorTokens` (e.g. a `campaign` palette), keyed by whatever name you like. Each gets its own `@include mx.generate-color-tokens(...)` alongside the base tokens. */
  customColorTokens?: Record<string, ColorTokensMap>
  semanticColorAliases?: SemanticColorAliases
}

/** Opt-out toggles for the config-driven utility-class groups in `styles/utilities/`. A `false` at the top level of a section also drops that section's fixed, non-looped classes (e.g. spacing's `.m-none`/`.mx-auto`), not just its scale loops. */
export type UtilitiesConfig = {
  spacing?:
    | boolean
    | {
        /** `.m-none`, `.p-none`, `.mx-auto`, `.my-auto`, `.ml-auto`, `.mr-auto`. */
        base?: boolean
        /** `.{m|p}{side?}-{3xs..9xl}`. */
        tShirt?: boolean
        /** `.{m|p}{side?}-{1..numericScaleEnd}`. */
        numeric?: boolean
        /** `.{m|p}{side?}-fixed-*`, for whichever of `tShirt`/`numeric` is on. No effect under `approach: 'coupled'`, which has no fixed scale. */
        fixed?: boolean
      }
  typography?:
    | boolean
    | {
        /** `.trim-text-*`. */
        trim?: boolean
        /** `.font-family-*`. */
        family?: boolean
        /** `.font-size-*`. */
        size?: boolean
        /** `.line-height-*`, plus `.line-height-dynamic`. */
        lineHeight?: boolean
        /** `.font-weight-*`. */
        weight?: boolean
        /** `.font-style-*`. */
        style?: boolean
        /** `.text-transform-*`. */
        textTransform?: boolean
        /** `.text-align-*`. */
        textAlign?: boolean
        /** `.num-*` (figure variants). */
        numericFigures?: boolean
      }
  /** `.sr-only`, `.sr-only-focusable`, `.focus-none`, `.focus-visible`, `.skip-link`, `.aria-live-polite`, `.aria-live-assertive`. Boolean only, not granular: `.sr-only-focusable`/`.aria-live-*` `@extend .sr-only`, so a partial opt-out would break the Sass compile. @default true */
  a11y?: boolean
}

// ============================================================================
// Output
// ============================================================================

/** Where and what `generate` writes: the output directory, the SCSS bridge file, an optional standalone CSS file, which utility-class groups to include (shared by both targets), whether to emit the package's own reset, and the project's own cascade layers. */
export type OutputConfig = {
  /**
   * Where `trimscale-css generate` writes this project's generated output
   * (the bridge file plus a `utility-classes.md` reference), relative to
   * the directory containing this config file. Font metrics and, if any
   * font sources need them, `@font-face` rules are passed into the bridge
   * file as SCSS values, not written as a separate file. The static parts
   * of the package (functions, mixins, and the rest of `styles/`) are
   * never written here — they stay in `node_modules` as normal package
   * internals. @default 'trimscale-generated'
   */
  dir?: string
  /** Emit the SCSS bridge file. @default true */
  scss?: boolean
  /** Emit a standalone, pre-compiled `.css` file, for consumers who don't want to configure Sass. @default false */
  css?:
    | boolean
    | {
        /** Also write a minified copy alongside the readable one. @default true */
        minify?: boolean
        /** URL prefix for `@font-face src`, as the browser requests it — not the filesystem path fonts are written to (see `AppFonts.publicDir`). @default '/fonts' */
        fontUrlBase?: string
      }
  /** Which utility-class groups to generate. Shared by both `scss` and `css` targets — every group defaults `true`, so omitting this field changes nothing. Set a group to `false` (or a sub-flag within it) to stop generating those classes entirely, or `false` here for no utility classes at all. Tokens, reset and base styles are unaffected either way. */
  utilities?: boolean | UtilitiesConfig
  /** Emit the package's own `@layer reset` block. @default true */
  reset?: boolean
  /**
   * The project's own cascade layers, lowest priority first, declared
   * between the package's `trim` and `utilities`. The package ships nothing
   * into them. Replaces the default list, so keep `layouts` and
   * `components` in it if you use them. See docs/cascade-layers.md.
   * @default ['layouts', 'components']
   */
  cascadeLayers?: string[]
}

// ============================================================================
// Full Config
// ============================================================================

/** The full trimscale-css configuration shape — see `trimscale.config.ts` for the actual values and field-by-field documentation. */
export type TrimscaleConfig = {
  /**
   * Font sources, fallbacks, and role assignment. Optional: a config with no
   * `appFonts` at all still gets the full fluid type scale, spacing,
   * breakpoints, and color tokens, it just has no leading trim and no
   * `--font-family-*` tokens, since both need font metrics to exist.
   */
  appFonts?: AppFonts
  fluidScale: FluidScale
  /**
   * Root font size (px) that this project's rem values are calculated
   * against. Anything other than 16 also emits `html { font-size }` in
   * `@layer base` as the matching percentage, which the host application's
   * own rule still overrides. @default 16
   */
  rootFontSize?: number
  breakpoints: Breakpoints
  /**
   * Viewport height (px) past which `--vwx` is capped by
   * `ultrawideAspectRatio`, so fluid sizes stop growing on very wide
   * monitors. @default 944
   */
  ultrawideHeightThresholdPx?: number
  /**
   * Widest aspect ratio `--vwx` scales for, past `ultrawideHeightThresholdPx`:
   * `--vwx` is `min(1vw, <ratio>vh)`, so fluid sizes never grow as if the
   * viewport were wider than this many times its height. Must be greater
   * than 1. @default 2
   */
  ultrawideAspectRatio?: number
  modularTypographicScale: ModularTypographicScale
  semanticFontSizes: SemanticFontSizes
  fontWeights: FontWeights
  lineHeights: LineHeights
  /** Curve for the self-scaling `--line-height-dynamic` token. Optional, every field falls back to its own default. */
  dynamicLineHeight?: DynamicLineHeight
  /* Spacing */
  spacingSetup: SpacingSetup
  /**
   * Named fluid values between two pixel sizes, each emitted as `--{name}`
   * with no prefix. Write the name in camelCase or kebab-case, it becomes
   * kebab-case either way (`mastheadHeight` → `--masthead-height`). A number
   * is split from a word (`fs900` → `--fs-900`) but not from a single letter
   * (`h1` → `--h1`).
   * `generate` warns when a name collides with a token the package emits;
   * yours is declared last and wins.
   */
  fluidRanges?: Record<string, FluidRange>
  /**
   * The color palette and everything derived from it. Optional: a config
   * with no `colorSetup` gets nothing color-related in its output at all,
   * no `--{prefix}-*` custom properties, no `color-scheme` declaration and
   * no `.theme-light`/`.theme-dark` switch, while the rest of the system is
   * unchanged. Declare `color-scheme` yourself in that case, to match
   * whichever palette the project uses instead.
   */
  colorSetup?: ColorSetup
  /** Where and what `generate` writes — output directory, SCSS/CSS targets, utility-class groups, and the reset block. */
  output?: OutputConfig
}
