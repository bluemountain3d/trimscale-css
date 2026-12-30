# Design Tokens

All tokens are CSS custom properties scoped to `:root` inside the `tokens` cascade layer (see [cascade-layers.md](cascade-layers.md)), generated from [`trimscale.config.ts`](../templates/trimscale.config.ts) by `npx trimscale-css generate` (see [getting-started.md](getting-started.md)).

Every specific number in the tables below (px values, ratios, scale steps, tiers) is the shipped _default_ config's value, not a fixed characteristic of trimscale-css. Change any of them in `trimscale.config.ts` and re-generate, see the `customizing-*.md` guides linked throughout for how.

## Base Tokens

| Token          | Description                                                                                                                                                                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--vwx`        | Adaptive viewport unit. `1vw`, capped at `2vh` on viewports at least 944px tall (`ultrawideAspectRatio` and `ultrawideHeightThresholdPx` in the config) to prevent runaway scaling                                                                                                                                                       |
| `--fluid-base` | Base font size. Scales between `fluidScale.minFontSize` and `maxFontSize` (16px to 20px by default) using `clamp()`                                                                                                                                                                                                |
| `--unit-micro` | Base spacing unit for the fixed `--space-fixed-*` scale, fixed at `spacingSetup.baseGridSize` (default `4`), not fluid. Always a whole pixel                                                                                                                                                                                                       |
| `--unit-macro` | Base spacing unit for the fluid `--space-*` scale, an independent fluid clamp (`fluid-value(baseGridSize, baseGridSize × macroRangeMultiplier)`), rounded to the nearest pixel. Scales `baseGridSize` (default `4`) up to `baseGridSize × spacingSetup.macroRangeMultiplier` (multiplier default `2`, so `8` at the default base) across `fluidScale`'s viewport range (`minWidth`–`maxWidth`) |

**Why `--vwx` exists:** plain `vw`-based scaling grows with viewport width forever, on very wide (ultrawide) monitors that makes text and spacing balloon past what's readable. On a viewport at least `ultrawideHeightThresholdPx` tall, `--vwx` is `min(1vw, 2vh)`: it follows the width until the viewport is more than `ultrawideAspectRatio` (default `2`) times as wide as it is tall, and the height past that. The two sides are equal at that ratio, so sizes never jump when a window is resized across it. The height threshold keeps a short laptop window, which can be just as wide relative to its height, on plain `1vw`. Every fluid function defaults to the `'vwx'` unit key, so this one custom property fixes ultrawide scaling everywhere at once, no per-function changes needed.

`--unit-micro` and `--unit-macro` only exist under the `'independent'` spacing approach. See [customizing-spacing.md](customizing-spacing.md) for the `'coupled'` alternative, which generates a single `--unit` instead.

## Spacing Tokens

Spacing comes in two scales. `--space-*` is fluid, multiples of `--unit-macro`, and grows with the viewport. `--space-fixed-*` is static, multiples of `--unit-micro`, and stays the same size everywhere. Both units are `4px` at their minimum, so a fluid step and its fixed counterpart (`--space-sm` and `--space-fixed-sm`) are equal at the low end, only the fluid one grows from there.

**Fluid t-shirt sizes** (default config):

| Token         | Multiplier | 360 px viewport | 1440 px viewport |
| ------------- | ---------- | --------------- | ---------------- |
| `--space-3xs` | × 1        | 4 px            | 8 px             |
| `--space-2xs` | × 2        | 8 px            | 16 px            |
| `--space-xs`  | × 3        | 12 px           | 24 px            |
| `--space-sm`  | × 4        | 16 px           | 32 px            |
| `--space-md`  | × 5        | 20 px           | 40 px            |
| `--space-lg`  | × 6        | 24 px           | 48 px            |
| `--space-xl`  | × 8        | 32 px           | 64 px            |
| `--space-2xl` | × 10       | 40 px           | 80 px            |
| `--space-3xl` | × 12       | 48 px           | 96 px            |
| `--space-4xl` | × 14       | 56 px           | 112 px           |
| `--space-5xl` | × 16       | 64 px           | 128 px           |
| `--space-6xl` | × 20       | 80 px           | 160 px           |
| `--space-7xl` | × 24       | 96 px           | 192 px           |
| `--space-8xl` | × 28       | 112 px          | 224 px           |
| `--space-9xl` | × 32       | 128 px          | 256 px           |

**Fixed t-shirt sizes** (default config): `--space-fixed-3xs` through `--space-fixed-xl`, with the same multipliers as their fluid namesakes (× 1 to × 8), so `4px` to `32px` at every viewport width.

**Numeric scale:** `--space-1` through `--space-32` by default, each equal to `calc(var(--unit-macro) * N)`, and `--space-fixed-1` through `--space-fixed-8`, each equal to `calc(var(--unit-micro) * N)`.

This is the default `'independent'` approach. Under `'coupled'`, every `--space-*` is a multiple of a single `--unit` instead, rounded to the nearest whole pixel, and there is no `--space-fixed-*`. All of it is config driven, see [customizing-spacing.md](customizing-spacing.md) to change tiers, the numeric ranges, or switch growth model entirely.

## Range Tokens

Two config fields name fluid values of your own. The default config has neither, so there are no range tokens until you add some.

- **`--space-range-*`**, from `spacingSetup.spaceRanges`, runs from one step of the fluid spacing scale to another. `{ from: 'sm', to: 'xl' }` is `--space-sm` at `fluidScale.minWidth` and `--space-xl` at `maxWidth`, which is 16px → 64px by default, and like every `--space-*` it lands on a whole pixel. See [customizing-spacing.md](customizing-spacing.md#named-ranges).
- **`--{name}`**, from the top-level `fluidRanges`, runs between two pixel sizes and has no prefix: the name is yours. `{ from: 56, to: 72 }` is the same `clamp()` as `fn.fluid-value(56, 72)`. See [full-config-reference.md#fluidranges](full-config-reference.md#fluidranges).

Both are `clamp()` values on `--vwx`, so they share the ultrawide cap with every other fluid token, and they follow `fluidScale` when its viewport range changes. A hand-written `clamp()` does neither.

## Typography Tokens

**Modular scale levels,** all computed with `clamp()` from Minor Third at mobile to Perfect Fourth at desktop by default. Both the ratios and the underlying viewport/font-size range are set in `trimscale.config.ts`'s `fluidScale`, not fixed characteristics of trimscale-css. See [customizing-type-scale.md](customizing-type-scale.md).

| Token      | Scale step | Role                             |
| ---------- | ---------- | -------------------------------- |
| `--fs-100` | −2         | Smallest (legal, captions)       |
| `--fs-200` | −1         | Small (secondary info, metadata) |
| `--fs-300` | 0          | Base font size                   |
| `--fs-350` | +0.5       | Slightly emphasized text         |
| `--fs-400` | +1         | Emphasized text                  |
| `--fs-500` | +2         | Small heading                    |
| `--fs-600` | +3         | Medium heading                   |
| `--fs-700` | +4         | Large heading                    |
| `--fs-800` | +5         | Extra large heading              |
| `--fs-900` | +6         | Display heading                  |

`--fs-900` and `--fs-800` also ship an uncapped sibling by default, `--fs-900-uncapped` and `--fs-800-uncapped`, built with `max()` instead of `clamp()` so they keep growing past `fluidScale.maxWidth` rather than settling at a fixed size. Useful for hero/display text on very large viewports; the plain `--fs-900`/`--fs-800` stay capped for everywhere else. Controlled per step via `uncapped: true` in `modularTypographicScale`, see [customizing-type-scale.md](customizing-type-scale.md#uncapped-steps-uncapped).

**Semantic size aliases:**

| Token         | Value                                                    |
| ------------- | -------------------------------------------------------- |
| `--display-1` | `--fs-900`                                               |
| `--display-2` | `--fs-800`                                               |
| `--heading-1` | `--fs-700`                                               |
| `--heading-2` | `--fs-600`                                               |
| `--heading-3` | `--fs-500`                                               |
| `--heading-4` | `--fs-400`                                               |
| `--text-lg`   | `--fs-400`                                               |
| `--text-md`   | `--fs-350` a half-step between `--fs-300` and `--fs-400` |
| `--text-base` | `--fs-300`                                               |
| `--text-sm`   | `--fs-300 × 0.875`                                       |
| `--text-xs`   | `--fs-300 × 0.75`                                        |

The `text-*` tokens intentionally do not follow the modular scale below base. Using the scale steps `--fs-200` and `--fs-100` for body text variants would shrink too aggressively, at mobile with the default 1.2 ratio, `--fs-200` is already ~13 px and `--fs-100` ~11 px. Instead, `--text-sm` and `--text-xs` are gentle fractions of `--text-base`, giving you predictable and readable small text. The `--fs-100` and `--fs-200` tokens remain available for cases where that level of size contrast is genuinely needed, such as legal disclaimers or dense data tables. All of this comes from `semanticFontSizes` in the config, see [customizing-type-scale.md](customizing-type-scale.md).

**Font families:** one `--font-family-{role}` custom property per key you define in `appFonts.fontRoles`. `FontRoles` in [`models/Config.ts`](../models/Config.ts) knows twelve names: `primary` and `body` are required, and `secondary`, `tertiary`, `display`, `heading`, `subheading`, `decorative`, `quote`, `code`, `ui`, `mono` are optional. Any custom key you add works the same way. You get a token only for a role you actually assign a family to, so the starter config's `primary` + `body` produce two, not twelve. See [adding-a-font.md](adding-a-font.md) and [utility-classes.md](utility-classes.md#one-class-per-role-you-define).

**Font weights:** `--font-weight-thin` (100) through `--font-weight-black` (900) by default, from `fontWeights` in the config.

**Line heights:** `--line-height-100` through `--line-height-200` by default, named by value × 100, stored as a unitless `<number>` (e.g. `--line-height-155` = `1.55`), from `lineHeights` in the config.

These static tokens are opt-in. By default, text styled through `font-setup` or any `%*-text` placeholder gets a _dynamic_, self-scaling line-height instead, computed once by the `dynamic-line-height()` Sass function (see [abstracts.md](abstracts.md)) and exposed as the `--line-height-dynamic` token, unless you pass an explicit `$line-height` to `font-setup` or a `--line-height-*` token. The curve itself (where the ratio is pinned, where it bottoms out, its cap for small sizes) comes from `dynamicLineHeight` in the config, every field optional and independently defaulted, see [full-config-reference.md#dynamiclineheight](full-config-reference.md#dynamiclineheight).

`--text-base` (and every other `semanticFontSizes` entry) is optional in the config type, unlike `appFonts.fontRoles.primary`/`body` which are required. `body`'s own `font-size: var(--text-base, 1rem)` in `styles/base/_typography.scss` falls back to a plain `1rem` if you never define `semanticFontSizes.textBase`, this is intentional, not a bug, but worth knowing if body text looks unexpectedly static-sized.

## Color Tokens

The token _names_ below (`surface-base`, `accent`, `text-muted`, etc.) come from `colorSetup`'s three palettes in `trimscale.config.ts`: `baseColorTokens`, `customColorTokens` (an optional field, not present in the starter template, for extra palettes such as a `campaign` palette), and `semanticColorAliases`. The starter palette shipped in the default config is meant to be replaced with your own values, not treated as fixed brand colors.

Each `baseColorTokens`/`customColorTokens` entry has a color per light/dark mode, written as `oklch`, `hex` or both. `oklch` is what current browsers use, `hex` is the fallback for browsers without `oklch()`. Leave one out and it is derived from the other:

```ts
accent: {
  light: { hex: '#5b6bab' }, // oklch derived
  dark: { oklch: 'oklch(0.733 0.045 74)' }, // hex derived, mapped into sRGB
},
```

Give both when you want to choose the fallback yourself: they are then used exactly as written, and nothing checks that they are the same color. A color outside sRGB has to be written as `oklch`, since a hex can't hold it. `currentColor` and `var()` can't be converted, so they need the other format next to them, and `generate` stops and names the field if it is missing. [oklch.com](https://oklch.com/) is a convenient picker for choosing OKLCH values.

A token can also set an `opacity`, one number for both modes or one per mode. Shadows are the typical case for the second form, since a dark surface needs a denser shadow for it to show at all:

```ts
shadow: {
  light: { hex: '#000' },
  dark: { hex: '#000' },
  opacity: { light: 0.1, dark: 0.5 },
},
```

`semanticColorAliases` entries don't need their own hand-picked pair: instead of duplicating oklch math for a near-duplicate color, they reference an existing token by name and can adjust its `opacity` (absolute, the token's own carries over when left out) and `lightnessMultiplier`/`chromaMultiplier` (multipliers, not absolute values), each as one number or per mode, via the `get-color-token()` function (see [abstracts.md](abstracts.md)) under the hood.

**Nothing in the package reads a color token.** The reset, the base element styles and the utility classes all get by without one, `body` included: it sets `font-family` and `font-size`, not `color`. Color tokens exist for your own CSS to use, which is also what makes the whole axis optional, see [Turning colors off](#turning-colors-off) below.

Colors use `light-dark()` for automatic theme switching driven by `prefers-color-scheme`. You can override the automatic detection by adding a class to `:root`:

```html
<html class="theme-light">
  <!-- force light -->
</html>
<html class="theme-dark">
  <!-- force dark -->
</html>
```

**Scoping a theme to part of the page:** every color token is generated on both `:root` and `.app-theme-container`, and `.theme-light`/`.theme-dark` work on either one. Add `app-theme-container` (plus, optionally, `theme-light`/`theme-dark`) to any element to give that subtree its own independently-controlled theme, regardless of what the rest of the page is set to:

```html
<div class="app-theme-container theme-dark">
  <!-- this subtree stays dark even if :root is theme-light or follows the system scheme -->
</div>
```

Every token gets a triple-layered fallback (plain hex → static `oklch()` → `light-dark(oklch(), oklch())`) so the palette degrades gracefully on older browsers, plus a typed `@property` registration so invalid overrides fail safe to the fallback color instead of silently breaking the cascade. This is generated by `mx.generate-color-tokens` under the hood, see [abstracts.md](abstracts.md) for the mixin itself and how to add your own token map alongside the config-driven defaults.

### Turning colors off

A project whose colors live somewhere else (a design-token pipeline, a component library, a Tailwind theme) omits `colorSetup` from its config entirely. The output then contains nothing color-related at all: no `--{prefix}-*` custom properties, no `color-scheme`, and no `.theme-light`/`.theme-dark` rules. Everything above this section is unaffected, as is the type scale, spacing, leading trim and every utility class.

Two things move to your side of the line when you do that:

- **Declare `color-scheme` yourself**, on `:root`, to match the palette you actually ship. It is what tells the browser which way to render form controls, scrollbars and the default canvas, so a `light dark` left behind by trimscale over a light-only palette would render dark form controls on light surfaces. A light-only palette declares `color-scheme: light`, a palette with both declares `light dark`.
- **The theme switch is yours too.** `.theme-light`/`.theme-dark` only ever forced `color-scheme` for trimscale's own `light-dark()` tokens, so they have nothing left to switch.

Everything else keeps working as documented, including `mx.generate-color-tokens` if you want to run your own palette through the same three-tier fallback from your own SCSS.

## Registered and unregistered tokens

Some tokens are registered with `@property`, some are not, and the split is deliberate. It decides two things you can observe: whether a `transition` on the token animates, and what JavaScript reads back from `:root`.

| Registered | Unregistered |
| --- | --- |
| `--unit-micro` and every `--space-fixed-*`, `--header-height`, `--font-weight-*`, `--line-height-*`, every color token | `--vwx`, `--fluid-base`, `--unit`, `--unit-macro`, every `--fs-*` and `--text-*`, every `--space-*` including `--space-range-*`, every `fluidRanges` token, `--line-height-dynamic`, `--avg-char-width-*`, `--font-family-*` |

A registered token transitions smoothly and reads back as a computed value, such as `16px`. An unregistered one jumps when transitioned, and reading it from `:root` returns its expression: `getComputedStyle(document.documentElement).getPropertyValue('--fs-600')` gives `clamp(...)`. To get a number, read a real property, such as `font-size`, off an element that uses the token.

The reason for the split is where each kind of token resolves. A registered property is computed **where it is declared**, and every token here is declared on `:root`. From there, descendants inherit the finished value. An unregistered property is substituted as text at each `var()` and computed **on the element that uses it**. So a token is registered only when it comes out the same wherever it is computed:

- **Safe to register:** `px`, `rem`, plain numbers, colors.
- **Keep unregistered:** anything that depends on the element or on where it sits. `em` and `lh` resolve against the root's font size, so every element inherits the root's ratio. `%` and container units resolve against the root's box. `vw` on the root is exempt from the scrollbar adjustment that `vw` elsewhere gets (CSSWG [#6026](https://github.com/w3c/csswg-drafts/issues/6026)), and Chromium 145 to 152 subtracted the scrollbar twice there instead.

The same applies to tokens you add in your own CSS. One more trap when you do register: an `@property` whose `initial-value` isn't computationally independent (`1em`, `1rem`, a `var()`) is dropped entirely by the browser, with no warning.
