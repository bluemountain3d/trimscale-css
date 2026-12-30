import type { TrimscaleConfig } from './models/Config.ts'

/**
 * Trimscale design-system configuration. Edit values here to customize the
 * generated tokens. This is the package's own config, so every docs/ path
 * below is relative to the repository root; docs/full-config-reference.md is
 * the single-page property-by-property index.
 *
 * Where to find the docs for each section below:
 * - output
 *   → docs/getting-started.md#generate
 * - appFonts (incl. fontRoles)
 *   → docs/adding-a-font.md
 * - breakpoints
 *   → docs/customizing-breakpoints.md
 * - rootFontSize
 *   → docs/full-config-reference.md#rootfontsize
 * - ultrawideHeightThresholdPx, ultrawideAspectRatio
 *   → docs/design-tokens.md#base-tokens
 * - fluidScale, modularTypographicScale, semanticFontSizes
 *   → docs/customizing-type-scale.md
 * - fontWeights, lineHeights, dynamicLineHeight
 *   → docs/design-tokens.md#typography-tokens
 * - spacingSetup
 *   → docs/customizing-spacing.md
 * - colorSetup (defaultScheme, baseColorTokens, customColorTokens,
 *   semanticColorAliases)
 *   → docs/design-tokens.md#color-tokens
 *     (semanticColorAliases' derivation logic: docs/abstracts.md)
 */
const config: TrimscaleConfig = {
  /**
   * Where and what `trimscale-css generate` writes.
   * → docs/getting-started.md
   */
  output: { dir: './styles/generated' },

  /**
   * Font sources (local file, CDN URL, or hand-entered metrics), keyed by
   * family name, and their fallback stacks.
   * → docs/adding-a-font.md · docs/full-config-reference.md#appfonts
   */
  appFonts: {
    localFontsPath: './fixtures/fonts',
    nextFontDefault: false, // if using Next.js `next/font` (local or google)
    nextFontPrefix: 'next-font', // if using Next.js, font `variable` must be `--{prefix}-{family-name}`
    defaultFallback: 'sans-serif', // used when a font entry below has no `fallback` of its own
    families: {
      Roboto: {
        source: 'local',
        path: [
          './fixtures/fonts/Roboto-VariableFont_wght-100-900_subset.woff2',
          './fixtures/fonts/Roboto-VariableFont_wght-100-900-Italic_subset.woff2',
        ],
        fallback: 'sans-serif',
      },
      'Roboto Serif': {
        source: 'local',
        path: [
          './fixtures/fonts/RobotoSerif-VariableFont_wght-100-900_subset.woff2',
          './fixtures/fonts/RobotoSerif-VariableFont_wght-100-900-Italic_subset.woff2',
        ],
        fallback: 'serif',
      },
      'Roboto Mono': {
        source: 'local',
        path: [
          './fixtures/fonts/RobotoMono-VariableFont_wght-100-700_subset.woff2',
          './fixtures/fonts/RobotoMono-VariableFont_wght-100-700-Italic_subset.woff2',
        ],
        fallback: 'monospace',
      },
      // CDN example (metrics auto-extracted, no @font-face written by default):
      // 'Open Sans': {
      //   source: 'cdn',
      //   url: ['https://fonts.gstatic.com/s/opensans/v40/....woff2'],
      //   fallback: 'sans-serif',
      // },
      // Manual example, for CDNs that don't expose a downloadable file. Get
      // the metrics from precisionspec.dev:
      // 'proxima-nova': {
      //   source: 'manual',
      //   fallback: 'sans-serif',
      //   metrics: {
      //     // Required: what leading trim and side-bearing correction read
      //     avgCharWidth: 0.452,
      //     topTrim: 0.123,
      //     bottomTrim: 0.21,
      //     lsbAdjust: -0.061,
      //     rsbAdjust: -0.06,
      //     // Required for a { matched } fallback, optional otherwise:
      //     ascender: 0.79,
      //     descender: 0.21,
      //     lineGap: 0,
      //   },
      // },
    },
    /**
     * Maps semantic font roles (primary, heading, body, etc.) to font family
     * names defined in appFonts.families. primary and body are required, the rest optional.
     * → docs/full-config-reference.md#appfontsfontroles
     */
    fontRoles: {
      // System Default
      // Hierarchical
      primary: 'Roboto',
      secondary: 'Roboto Serif',
      tertiary: 'Roboto Mono',
      // Contextual
      display: 'Roboto Serif',
      heading: 'Roboto Serif',
      subheading: 'Roboto',
      body: 'Roboto',
      quote: 'Roboto Serif',
      code: 'Roboto Mono',
      ui: 'Roboto',
      mono: 'Roboto Mono',
      // Custom
      // E.g. ink: 'Some Font Name',
    },
  },

  /**
   * Named viewport breakpoints (px), converted to rem for the $breakpoints
   * SCSS map. Keys become kebab-case (e.g. tabletLg → tablet-lg). Must be
   * added smallest to largest.
   * → docs/customizing-breakpoints.md · docs/full-config-reference.md#breakpoints
   */
  breakpoints: {
    // System Default (optional)
    mobile: 320,
    phablet: 540,
    tablet: 720,
    tabletLg: 1024,
    laptop: 1280,
    desktop: 1440,
    // Custom:
    // E.g. xSmall: 360 or mobileLarge: 480
  },

  /**
   * Root font size (px) that this project's rem values are calculated against.
   * Optional, defaults to 16. Anything else also emits html { font-size } as
   * the matching percentage, which your own rule still overrides.
   * → docs/full-config-reference.md#rootfontsize
   */
  // rootFontSize: 16,

  /**
   * Past this viewport height (px), --vwx is capped at ultrawideAspectRatio
   * times 1vh, so fluid sizes stop growing on very wide screens. Optional,
   * defaults to 944 and 2.
   * → docs/design-tokens.md#base-tokens
   */
  // ultrawideHeightThresholdPx: 944,
  // ultrawideAspectRatio: 2,

  /**
   * Fluid clamp() boundaries: base font-size and modular-scale ratio at the min/max viewport widths.
   * → docs/customizing-type-scale.md · docs/full-config-reference.md#fluidscale
   */
  fluidScale: {
    minWidth: 360,
    maxWidth: 1440,
    minFontSize: 16,
    maxFontSize: 20,
    minTypeScale: 1.2, // scale name (e.g "Minor Third") or scale value (e.g 1.2)
    maxTypeScale: 1.333, // scale name (e.g "Perfect Fourth") or scale value (e.g 1.333)
    precision: 4, // integer 1-6
  },

  /**
   * The base modular scale (fs100..fs900). Each entry generates a --fs-*
   * fluid clamp() custom property from step/unit, referenced by
   * semanticFontSizes' `from` field for `type: 'scale'` entries.
   * → docs/customizing-type-scale.md · docs/full-config-reference.md#modulartypographicscale
   */
  modularTypographicScale: {
    // System Default (optional)
    fs900: { step: 6, unit: 'vwx', uncapped: true },
    fs800: { step: 5, unit: 'vwx', uncapped: true },
    fs700: { step: 4, unit: 'vwx' },
    fs600: { step: 3, unit: 'vwx' },
    fs500: { step: 2, unit: 'vwx' },
    fs400: { step: 1, unit: 'vwx' },
    fs350: { step: 0.5, unit: 'vwx' },
    fs300: { step: 0, unit: 'vwx' },
    fs200: { step: -1, unit: 'vwx' },
    fs100: { step: -2, unit: 'vwx' },
    // Custom
    // E.g: stepName: {step: 2.5, unit: 'cqw'}
  },

  /**
   * Named roles (display1, heading1, textBase, etc.), generates CSS custom
   * properties like --display-1, --text-base. Each role's `from` either
   * aliases a modularTypographicScale key (`type: 'scale'`) or multiplies
   * another semanticFontSizes role via calc() (`type: 'linear'`).
   * → docs/customizing-type-scale.md · docs/full-config-reference.md#semanticfontsizes
   */
  semanticFontSizes: {
    // System Default (optional)
    display1: { type: 'scale', from: 'fs900' },
    display2: { type: 'scale', from: 'fs800' },
    heading1: { type: 'scale', from: 'fs700' },
    heading2: { type: 'scale', from: 'fs600' },
    heading3: { type: 'scale', from: 'fs500' },
    heading4: { type: 'scale', from: 'fs400' },
    textLg: { type: 'scale', from: 'fs400' },
    textMd: { type: 'scale', from: 'fs350' },
    textBase: { type: 'scale', from: 'fs300' }, // --text-base: clamp(min, preferred, max);
    textSm: { type: 'linear', from: 'textBase', multiplier: 0.875 }, // --text-sm: calc(var(--text-base) * 0.875);
    textXs: { type: 'linear', from: 'textBase', multiplier: 0.75 }, // --text-xs: calc(var(--text-base) * 0.75);
    // Custom
    // E.g: heading5: {type: 'scale', from: 'fs350'}
  },

  /**
   * Named font-weight scale. Generates --font-weight-* custom properties.
   * → docs/full-config-reference.md#fontweights
   */
  fontWeights: {
    // System Default (optional)
    thin: 100,
    extralight: 200,
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
    // Custom
    // string: number,
  },

  /**
   * Named line-height scale (percent-based keys, e.g. "125" = 1.25).
   * Generates --line-height-* custom properties, e.g. "--line-height-125".
   * → docs/full-config-reference.md#lineheights
   */
  lineHeights: {
    // System Default (optional)
    '100': 1,
    '105': 1.05,
    '110': 1.1,
    '115': 1.15,
    '120': 1.2,
    '125': 1.25,
    '130': 1.3,
    '135': 1.35,
    '140': 1.4,
    '145': 1.45,
    '150': 1.5,
    '155': 1.55,
    '160': 1.6,
    '165': 1.65,
    '170': 1.7,
    '175': 1.75,
    '180': 1.8,
    '185': 1.85,
    '190': 1.9,
    '195': 1.95,
    '200': 2,
  },

  /**
   * Curve for the self-scaling --line-height-dynamic token. Optional, every
   * field falls back to its own default (shown below, commented out).
   * → docs/design-tokens.md#typography-tokens
   */
  // dynamicLineHeight: {
  //   fsBase: 16,
  //   ratioBase: 1.5,
  //   fsCeil: 64,
  //   ratioCeil: 1.05,
  //   ratioCap: 1.6,
  // },

  /**
   * How --space-* tokens grow across viewport widths: 'coupled' (spacing
   * tracks the fluid type scale) or 'independent' (its own two-unit
   * system, --unit-micro/--unit-macro). The two shapes aren't combinable.
   * → docs/customizing-spacing.md · docs/full-config-reference.md#spacingsetup
   */
  spacingSetup: {
    baseGridSize: 4,
    approach: 'independent',
    macroRangeMultiplier: 2,
    tShirtScaleMicro: {
      '3xs': 1, '2xs': 2, xs: 3, sm: 4, md: 5, lg: 6, xl: 8,
    },
    tShirtScaleMacro: {
      '3xs': 1, '2xs': 2, xs: 3, sm: 4, md: 5, lg: 6, xl: 8,
      '2xl': 10, '3xl': 12, '4xl': 14, '5xl': 16, '6xl': 20,
      '7xl': 24, '8xl': 28, '9xl': 32,
    },
    numericScaleMicroEnd: 8,
    numericScaleMacroEnd: 32,
    // Coupled example, remove/comment the independent-only fields above
    // (macroRangeMultiplier, tShirtScaleMicro, tShirtScaleMacro, numericScaleMicroEnd,
    // numericScaleMacroEnd) if you uncomment this, the two shapes can't coexist:
    // approach: 'coupled',
    // tShirtScale: {
    //   '3xs': 1, '2xs': 2, xs: 3, sm: 4, md: 5, lg: 6, xl: 8,
    //   '2xl': 10, '3xl': 12, '4xl': 14, '5xl': 16, '6xl': 20,
    //   '7xl': 24, '8xl': 28, '9xl': 32,
    // },
    // numericScaleEnd: 32,
  },

  /**
   * The color palette and everything derived from it. Optional as a whole: a
   * config without colorSetup gets nothing color-related in its output, not
   * even color-scheme, and declares color-scheme itself to match whichever
   * palette it uses instead.
   * → docs/design-tokens.md#color-tokens · docs/full-config-reference.md#colorsetup
   */
  colorSetup: {
    /**
     * Which scheme (light/dark) backs the static fallback tier for browsers
     * without oklch()/light-dark() support.
     * → docs/full-config-reference.md#colorsetup
     */
    defaultScheme: 'light',

    /**
     * Base color palette. Each token generates a CSS custom property
     * (--{prefix}-{name}) with light/dark values and an optional opacity
     * (single value, or per light/dark). Each mode takes oklch, hex or both, and
     * one left out is derived. Referenced by name in semanticColorAliases.
     * → docs/full-config-reference.md#colorsetupbasecolortokens
     */
    baseColorTokens: {
      // Examples
      prefix: 'color',
      tokens: {
        surfaceBase: {
          light: { oklch: 'oklch(0.973 0.003 264)', hex: '#f5f6f8' },
          dark: { oklch: 'oklch(0.214 0.008 274)', hex: '#18191d' },
          // opacity: 0.8,
        },
        surfaceElevated: {
          light: { oklch: 'oklch(1 0 0)', hex: '#ffffff' },
          dark: { oklch: 'oklch(0.29 0.021 270)', hex: '#272B36' },
          // opacity: 0.8,
        },
        surfaceMid: {
          light: { oklch: 'oklch(0.949 0.008 271)', hex: '#eceef4' },
          dark: { oklch: 'oklch(0.253 0.015 274)', hex: '#20222a' },
          // opacity: 0.8,
        },
        goldLight: {
          light: { oklch: 'oklch(0.921 0.07 100)', hex: '#efe7b1' },
          dark: { oklch: 'oklch(0.921 0.07 100)', hex: '#efe7b1' },
          // opacity: 0.8,
        },
        goldDark: {
          light: { oklch: 'oklch(0.551 0.099 81)', hex: '#8F6B22' },
          dark: { oklch: 'oklch(0.351 0.037 48)', hex: '#4b352a' },
          // opacity: 0.8,
        },
        accent: {
          light: { oklch: 'oklch(0.543 0.102 272)', hex: '#5B6BAB' },
          dark: { oklch: 'oklch(0.733 0.045 74)', hex: '#baa58a' },
        },
        action: {
          light: { oklch: 'oklch(0.485 0.105 271)', hex: '#495a9a' },
          dark: { oklch: 'oklch(0.66 0.057 270)', hex: '#8491b6' },
          // opacity: 0.8,
        },
        actionHover: {
          light: { oklch: 'oklch(0.651 0.085 270)', hex: '#7b8dc4' },
          dark: { oklch: 'oklch(0.78 0.067 270)', hex: '#a6b6e3' },
          // opacity: 0.8,
        },
        actionMuted: {
          light: { oklch: 'oklch(0.734 0.0543 269)', hex: '#9ba8cc' },
          dark: { oklch: 'oklch(0.559 0.048 270)', hex: '#697391' },
          // opacity: 0.8,
        },
        textPrimary: {
          light: { oklch: 'oklch(0.228 0.014 273)', hex: '#1a1c23' },
          dark: { oklch: 'oklch(0.943 0 0)', hex: '#ececec' },
        },
        textMuted: {
          light: { oklch: 'oklch(0.39 0 0)', hex: '#454545' },
          dark: { oklch: 'oklch(0.783 0 0)', hex: '#b8b8b8' },
        },
        textContrast: {
          light: { oklch: 'oklch(0 0 0)', hex: '#000000' },
          dark: { oklch: 'oklch(1 0 0)', hex: '#ffffff' },
        },
        a11yFocus: {
          light: { oklch: 'oklch(0.526 0.135 251)', hex: '#1f6db5' },
          dark: { oklch: 'oklch(0.68 0.106 246)', hex: '#5e9ed6' },
        },
      },
    },

    /**
     * Optional. Extra color maps alongside baseColorTokens, keyed by whatever
     * name you like (e.g. `campaign`). Referenced from semanticColorAliases
     * via `tokenMap`.
     * → docs/full-config-reference.md#colorsetupcustomcolortokens
     */
    customColorTokens: {
      campaign: {
        prefix: 'campaign',
        tokens: {
          goldLight: {
            light: { oklch: 'oklch(0.949 0.0877 104.44)', hex: '#f7f2ad' },
            dark: { oklch: 'oklch(0.949 0.0877 104.44)', hex: '#f7f2ad' },
            // opacity: 0.8,
          },
          goldMid: {
            light: { oklch: 'oklch(0.7598 0.1258 88.23)', hex: '#d2ac47' },
            dark: { oklch: 'oklch(0.7598 0.1258 88.23)', hex: '#d2ac47' },
            // opacity: 0.8,
          },
          goldDark: {
            light: { oklch: 'oklch(0.642 0.119 84.75)', hex: '#ae8625' },
            dark: { oklch: 'oklch(0.642 0.119 84.75)', hex: '#ae8625' },
            // opacity: 0.8,
          },
        },
      },
    },

    /**
     * Optional. Semantic names (e.g. "text-muted") that alias a token from
     * baseColorTokens or a tokenMap, with an optional absolute opacity plus
     * optional lightness/chroma MULTIPLIERS (not absolute values) applied to
     * the aliased token's existing channels (single value, or per light/dark).
     * → docs/design-tokens.md#color-tokens · docs/full-config-reference.md#colorsetupsemanticcoloraliases
     */
    semanticColorAliases: {
      scrollThumb: {
        token: 'action',
        tokenMap: 'baseColorTokens',
        opacity: 1,
        chromaMultiplier: { light: 0.8, dark: 1.25 },
      },
      scrollThumbHover: {
        token: 'action',
        tokenMap: 'baseColorTokens',
        opacity: 1,
        chromaMultiplier: { light: 0.8, dark: 1.25 },
        lightnessMultiplier: { light: 0.9, dark: 1.1 },
      },
      scrollThumbActive: {
        token: 'action',
        tokenMap: 'baseColorTokens',
        opacity: 1,
        chromaMultiplier: { light: 0.8, dark: 1.25 },
        lightnessMultiplier: { light: 1.1, dark: 0.9 },
      },
      scrollBackground: {
        token: 'surfaceBase',
        tokenMap: 'baseColorTokens',
      },
    },
  },
}

export default config
