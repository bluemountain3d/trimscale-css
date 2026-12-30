# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

## [1.0.0-beta.7] - 2026-12-30

### Added

- `opacity` on `ColorToken` and `SemanticAlias` takes `{ light, dark }` as well
  as a number, the same form as the two multipliers (shared type
  `PerMode<T>`). `fn.get-color-token`'s `$opacity` and the `opacity` key read by
  `mx.generate-color-tokens` accept the matching `(light:, dark:)` map. The two
  static fallback tiers take the value for `$default-scheme`, the same mode
  they take the color from.
- `ColorDefinition` takes `oklch`, `hex` or both. `complete-token` in
  `_fn_color-token-utils.scss` derives a missing one, for
  `mx.generate-color-tokens` and `fn.get-color-token` alike: `oklch` through
  `color.to-space`, `hex` through the same gamut-mapped fallback that aliases
  use. Derived chroma is rounded to four decimals rather than three, since
  three changed at least one 8-bit channel for 609 of 3000 random hex colors
  and four for none. A gray keeps its `none` hue.
- `assertColorDefinitions` in `loadConfig` stops on a definition with neither
  format, and on a lone one the browser has to resolve (`currentColor`,
  `var()`), naming the field.

### Changed

- `warnAboutClampedAliases` reads lightness from `hex` when a token has no
  `oklch`. Hex notation only; `rgb()`, `hsl()` and named colors are skipped.
- `warnAboutClampedAliases` names the overshooting mode and the multiplier,
  gives the highest multiplier that fits, says that a plain number applies to
  both modes, and for a plain number gives the mirrored multiplier (the same
  share of the available lightness, toward black).

### Fixed

- `fn.get-color-token` dropped the token's `opacity` as soon as any adjustment
  was passed: it read alpha from the `oklch()` value only and returned a map
  without the key. Alpha is now resolved per mode as the argument, else the
  token's `opacity`, else the color's own alpha.

### Internal

- `abstracts/functions/_fn_color-token-utils.scss` holds the per-mode lookup and
  the `> 1` normalization that existed in four copies, plus the sRGB fallback
  conversion moved from `_fn_get-color-token.scss`. It is not forwarded from
  `functions/_index.scss`, so it adds no public API.
- `pnpm check:instancing` runs the branch of `parseFontBuffer` that instances a
  variable font at weight 400, which no font in `fixtures/fonts/` reaches. A
  TTF has to match the original Roboto's metrics, and a WOFF2 has to warn and
  fall back. Its two fonts are in `devScripts/fixtures/`, outside `files`.

## [1.0.0-beta.6] - 2026-11-12

### Added

- `rootFontSize` (optional, `number`, default `16`): the root font size in px
  the project's rem values are calculated against. Reaches the bridge as
  `$root-font-size` and is read by `px-to-rem`/`rem-to-px` as their `$base`
  default, and by `breakpoints.ts` when it converts the breakpoint map at
  generate time. A value other than 16 also emits `html { font-size }` in
  `@layer base` as the matching percentage; 16 emits nothing, so a default
  config's output is unchanged. `loadConfig` throws on a non-positive value
  and warns outside 8-32px.
- `appFonts.leadingTrimFallbackDefault` (optional, `boolean`, default `true`)
  and a per-family `leadingTrimFallback` on all three `FontSource` shapes,
  resolved as `leadingTrimFallback ?? leadingTrimFallbackDefault ?? true`, the
  same relation as `nextFont`/`nextFontDefault`. The resolved value reaches the
  bridge as a `"leading-trim-fallback"` entry on the family's `$font-metrics`
  map, so the global flag needs no SCSS variable of its own. Named for the
  feature rather than as `trimFallback`, which reads as "trim the fallback
  font" next to `fallback`. `_leading-trim.scss` moves the
  `@supports not` block out of `%text-geometry` into a new
  `%text-trim-fallback`, which each `%{role}-text` extends unless its family's
  entry is `false`; a missing entry counts as `true`, so hand-written
  `$font-metrics` maps are unaffected. Opted-in roles still share one grouped
  rule, and when every role opts out no `@supports not` rule is emitted at
  all. Opted-out roles also skip `--_top-trim`/`--_bottom-trim`, which only
  the fallback reads; side-bearing margins and `display: flow-root` stay on
  every role. `warnIfTrimUncorrectable` is skipped for an opted-out family
  and names `leadingTrimFallback: false` as a way out otherwise, and the
  `manual` clause of `warnIfFamilyNameUnverifiable` is dropped for one.
- `ultrawideAspectRatio` (optional, `number`, default `2`), a sibling of
  `ultrawideHeightThresholdPx` with the same plumbing: `Config.ts`, both
  config files, `buildBridgeSource.ts`, `$ultrawide-aspect-ratio` in
  `_breakpoints.scss` and `trimscale.scss`'s `show` list. `_base-tokens.scss`
  raises an `@error` unless it is a unitless number above 1. The check is
  load-bearing: with the aspect-ratio condition gone from the media query,
  a ratio of 1 or less makes `min()` pick the height side on portrait
  viewports.
- `spacingSetup.spaceRanges` and top-level `fluidRanges` (backlog point 22),
  both optional `Record<string, ...>`. `spaceRanges` entries are
  `{ from, to, round? }` with string endpoints (t-shirt key or numeric step as
  `${number}`), emitted as `--space-range-{name}` in `_spacing-tokens.scss`
  through `fn.fluid-space-range`, `round` default `true`. `fluidRanges`
  entries are `{ from, to, round? }` in px, emitted as `--{name}` through
  `fn.fluid-value` from a new `tokens/_fluid-range-tokens.scss`, `round`
  default `false` so an entry is character-identical to the direct call. Two
  fields because the token namespace differs (scale-anchored vs. structural),
  and strings vs. numbers keep the endpoints unambiguous: a bare `96` would
  be a numeric step or px depending on `numericScaleMacroEnd`. New
  `scripts/ranges.ts` builds both maps (`$space-ranges`, `$fluid-ranges`,
  added to `trimscale.scss`'s `show` list): every key goes through `toKebabCase`
  like the rest of the config (`cardGap` and `card-gap` both give
  `card-gap`); a name that still isn't kebab-case, or
  two keys converting to the same name, throws. Numeric-step strings become
  Sass numbers, which is how `fluid-space-range` tells the two key kinds
  apart. `warnAboutRangeCollisions` (called from `generateBridge.ts`) warns
  when a `fluidRanges` name hits a fixed base token, a package prefix
  (`space-`, `font-weight-`, `line-height-`, `font-family-`,
  `avg-char-width-`, `next-font-`), a type scale step (plus `-uncapped`), a
  `semanticFontSizes` name or a color palette prefix. A warning, not an
  error: `_fluid-range-tokens.scss` is forwarded last in `tokens/_index.scss`,
  so the project's declaration wins in the same layer and on the same
  selector. Both SCSS paths `@error` on a range that would shrink, and
  `_fluid-range-tokens.scss` on non-number endpoints. `max()` is
  deliberately absent: an uncapped value is not a range. No utility classes
  yet. Verified by compiling both approaches: with no ranges the CSS is
  byte-identical to dev, and in Chromium `{ from: 'sm', to: 'xl' }` measures
  16px at 360 and 64px at 1440 under `independent` (16/40 under `coupled`),
  equal to `--space-sm`/`--space-xl` there.
- `appFonts.urlPrefix` (backlog point 23, optional `string`, default `''`):
  prepended by `buildLocalFontSrc` after `publicDir` is stripped, threaded
  through `computeFontData` → `parseFamilyFiles` the same way as
  `publicDir`. Trailing slashes are dropped, and `computeFontData` throws
  unless the prefix starts with `/`: `rewriteFontFacesForCss` only rebases a
  `src` starting with `/`, so an absolute URL would also bypass
  `output.css.fontUrlBase` in the bundle. Measured before implementing, in
  the Next.js sandbox with `basePath: '/sub'` and Next 16: the built CSS
  chunk kept `url(/fonts/inter/...)` unchanged. Vite rewrites to `base`
  (tested 2026-09-30), so the field is documented as Next-only in practice.
  Verified: unset gives a byte-identical bridge to dev; `'/sub'`, `'/sub/'`
  and `'/sub//'` all give `/sub/fonts/...`; the CSS bundle still uses
  `fontUrlBase`. End to end in the sandbox (`next build` + `next start`,
  Inter on `nextFont: false` and removed from `localFont`):
  `GET /sub/fonts/inter/Inter-Variable-100-900_subset.woff2` → 200.
- `output.cascadeLayers` (backlog point 15, optional `string[]`, default
  `['layouts', 'components']`): the project's own layers, declared between
  `trim` and `utilities`. Reaches the bridge as `$cascade-layers` (new in
  `_output.scss` and in `trimscale.scss`'s `show` list) through
  `scripts/cascadeLayers.ts`, as unquoted names that skip `toKebabCase`,
  since a layer has to be called exactly what the project's `@layer` blocks
  say. `_layer.scss` builds the statement with `list.join` rather than
  interpolating the list mid-statement, so an empty list gives
  `trim, utilities` instead of `trim, , utilities`. Both sides reject a
  package layer name and a duplicate (the TS side names the config field,
  the SCSS side covers `@use ... with` without `generate`); only the TS side
  checks the identifier syntax, and dotted sub-layer names are rejected
  there. `output.css` compiles the same bridge source, so it follows without
  changes. Verified: the default config's CSS is byte-identical to dev, a
  reordered list compiles to the matching statement, and in Chromium a
  layer listed earlier loses to a later one regardless of source order.

### Changed

- **Breaking:** `fn.fluid-space-step($min-level, $max-level, $unit-key,
  $type)` is replaced by `fn.fluid-space-range($from, $to, $unit-key)`. The
  old one computed `fluidScale`'s font-size × level / `baseGridSize`, the
  `coupled` model only, so under `independent` it matched no token (backlog
  point 22 has the measurement). The new one resolves each key through a
  private `_space-endpoints` against the approach in use: under
  `independent` `baseGridSize × factor` and `$macro-range-max × factor`
  (whole already), under `coupled` `fluidScale`'s min/max font-size × factor
  / `baseGridSize`, rounded, because each coupled `--space-*` is rounded per
  step. Keys validate against the fluid scale only (`$t-shirt-scale` or
  `$t-shirt-scale-macro`, numeric end per approach), so `--space-fixed-*`
  steps aren't valid ends. Renamed with the signature so old calls fail
  instead of compiling with a new meaning; `$type` dropped since `max()`
  makes it unbounded. Unrounded like the other fluid functions, the token
  adds `round()`.

- **Breaking:** `toKebabCase` (`scripts/helpers.ts`) splits a digit only
  from a run of two or more letters, `/([a-zA-Z]{2})(\d)/`, so `fs900` →
  `fs-900` and `heading1` → `heading-1` as before, but `h1` → `h1` and
  `a11yFocus` → `a11y-focus` (were `h-1`, `a-11y-focus`). Came up with
  `fluidRanges`, where `h1Gap` → `h-1-gap` read wrong and no rule could tell
  `fs900` from `h1` otherwise. Every config key that becomes a name goes
  through it, so any single-letter-plus-digit key renames its token. The
  `a11y` special case in `buildBridgeSource.ts`'s utility flag loop is gone,
  since the helper now gives `a11y` itself.

- **Breaking:** under `independent`, `--space-*` is the fluid namespace
  throughout and the `--unit-micro` steps move to `--space-fixed-*`
  (backlog point 24). `tShirtScaleMacro` and `numericScaleMacroEnd` drive
  `--space-*`, the numeric macro loop starts at 1 instead of
  `numericScaleMicroEnd + 1`; `tShirtScaleMicro` and `numericScaleMicroEnd`
  drive `--space-fixed-*`. Overlapping keys are intended: `$space-values`
  was `map.merge(micro, macro)` and `:root` emitted a shared key twice with
  macro silently winning, it is now the fluid map alone, beside new
  `$space-fixed-values`. The fluid name stays unprefixed so it means the same
  under both approaches and `coupled` → `independent` only adds names;
  `--space-fluid-*` with fixed unprefixed was weighed and dropped since it
  would rename `coupled` too. Config fields keep `Micro`/`Macro`, they name
  the units. `@property` registration follows the fixed scale. Defaults:
  fluid `3xs`–`9xl` (1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32) and
  `1`–`32`, fixed `3xs`–`xl` and `1`–`8`, both ending at 32px; the `coupled`
  `$t-shirt-scale` default and template example get the same 15 multipliers
  and `numericScaleEnd: 32`. The map fields are required, so an upgrader's
  config keeps its own values: old-default micro tiers vanish from
  `--space-*` (visible), `--space-1`–`6` turn fluid (silent).
- Under `coupled`, every `--space-*` is `round(nearest, calc(var(--unit) *
  N), 1px)`. Rounded per step, not on `--unit`: `--unit` spans 4px → 5px by
  default, so rounding it would move every step in one jump at the midpoint,
  per step climbs in 1px increments. `--unit-macro` already rounds, so
  `independent` needs nothing. Motivation is horizontal spacing (fractional
  `padding-inline` offsets text); vertical rhythm is fractional anyway via
  `line-height`, which is also why `--fs-*` stays unrounded. Coupled output
  vs dev differs in exactly the 63 `--space-*` declarations (15 + 48).
- `$space-numeric-end` and `$space-fixed-numeric-end` are public in
  `tokens/_spacing-tokens.scss` and `_spacing-utilities.scss` reads them
  instead of recomputing its own `if(coupled …)` end, so the two can't drift.
  The 14 hand-written classes per step become a `_spacing-classes` mixin over
  a property map in the old emission order, so `coupled` output is unchanged.
- `output.utilities.spacing.fixed` (default `true`): `.{m|p}{side?}-fixed-*`,
  an axis orthogonal to `tShirt`/`numeric` (fixed t-shirt classes need
  `tShirt && fixed`). No effect under `coupled`, documented rather than
  typed, since `UtilitiesConfig` sits under `output` and not in the
  `SpacingSetup` union. Reaches SCSS as `$utilities-spacing-fixed`, added to
  `trimscale.scss`'s `@forward ... show` list. `utility-classes.md` gets a
  separate fixed section, and the base classes' heading is "Spacing (base)"
  so "fixed" doesn't mean two things there.
- Dev dependency `sass-embedded` → `sass` (root and styleguide). Windows
  Smart App Control blocks the unsigned `dart.exe` in `sass-embedded`
  (`spawn UNKNOWN`). `generateCss.ts` already accepts either. The styleguide
  needs `pnpm install --ignore-workspace`, plain `pnpm install` there walks up
  to the root `pnpm-workspace.yaml`.
- **Breaking:** `defaultScheme`, `baseColorTokens`, `customColorTokens` and
  `semanticColorAliases` move from the top level of `TrimscaleConfig` into a
  new `colorSetup` group, the last axis that was still spread across the top
  level. `colorSetup` is optional in full, on the `appFonts` model: a config
  that omits it gets no color output at all rather than fewer tokens. The
  four old paths are in `LEGACY_TOP_LEVEL_FIELDS`, which now carries a
  release per field instead of hardcoding beta.5 in the message.
  `loadConfig`'s `normalizeConfig` also collapses a `colorSetup` holding no
  token in any palette to `undefined`, so nothing downstream has to check
  both spellings of "no colors". SCSS-side names (`$base-color-tokens`,
  `mx.generate-color-tokens`) are untouched, they have nothing to do with
  how the config groups its keys.
- The bridge emits the four color `with()` arguments unconditionally, with
  empty maps when `colorSetup` is absent, because
  `abstracts/variables/_colors.scss` declares a placeholder palette as its
  `!default`: omitting the arguments would emit that palette rather than
  nothing. Those empty maps are also the off switch itself. A new derived
  `$color-tokens-enabled` in `_colors.scss` (no `!default`, absent from
  `trimscale.scss`'s `show` list, so internal) is true as soon as one palette
  holds a token, and `tokens/_color-tokens.scss` is skipped in full when it
  is false. That takes `color-scheme` and the `.theme-light`/`.theme-dark`
  block with it, which is the point: the declaration has to match the palette
  in use, and a project supplying its own declares it itself. Deriving it
  rather than passing a flag keeps it from ever disagreeing with the maps it
  describes.
- **Breaking:** `.skip-link` sets `background: #fff` and `color: #000` as
  literals instead of `var(--color-surface-base, #fff)` /
  `var(--color-text-primary, #000)`. Token names come from the project's own
  `colorSetup`, so the old values resolved only for a config that happened to
  use those two names, the same guess the absent `.text-color-*` classes
  exist to avoid. It was also the one place left that put `--color-` in the
  output of a config with no colors at all.
- `$base-font-size` is renamed `$root-font-size` and moves from
  `abstracts/variables/_breakpoints.scss` to a new leaf module,
  `abstracts/variables/_root.scss`, which must never gain a `@use`:
  `_breakpoints.scss` reads `fn_unit-utils`, so letting `fn_unit-utils` read
  `abstracts/variables` back is a module loop Sass rejects
  (`Module loop: this module is already being loaded`, verified). The old
  name was absent from `trimscale.scss`'s `show` list, so it was unreachable
  from a config and this renames nothing a consumer could have set.
  `$base-grid-size` stays in `_breakpoints.scss`: its only function-side
  reader, `_fn_fluid-typography-and-spacing.scss`, already depends on the
  whole variables index and is not on the cycle.
- `breakpointsTree` takes the root size as a second argument and cuts its
  quotient to 10 decimals, matching where Sass cuts its own, so a breakpoint
  written as a map key and the same value passed bare to a breakpoint mixin
  print the same rem string under any root size.
- `_mx_breakpoints.scss` drops the explicit second argument to `px-to-rem`,
  which is now the same value as the default.
- **Breaking:** `get-fluid-clamp` is renamed `fluid-value`, and its
  `$value-key` argument `$unit-key`, matching the others. They share one
  implementation: `fluid-value` holds the interpolation, the redundancy check,
  the px-to-rem conversion and the rounding, and the scale-aware wrappers
  compute their own min/max pixel pair and delegate.
  `_fn_fluid-typography-and-spacing.scss` goes from 128 to 73 lines of code.
  The wrappers are byte-identical across eleven call shapes (levels 2/0/-1,
  `vw`/`cqw` units, `'max'`, and a degenerate pair that returns a flat value);
  the only diff in the package's own output is `--unit-macro`'s intercept,
  `0.1666666667rem` → `0.1667rem`, absorbed by the token's
  `round(nearest, …, 1px)`.
- `_validate-fluid-type` drops its `$fn` parameter. It existed to name the
  calling function in the message, which Sass's stack trace already does: an
  invalid `$type` on `fluid-space-step` prints a `fluid-value()` frame and a
  `fluid-space-step()` frame above the root stylesheet. With validation in one
  place a new fluid function cannot forget it.
- `fluid-value`'s redundant-input branch returns a Sass number instead of an
  interpolated string, which is what `get-fluid-clamp` did and the wrappers did
  not. It prints identically and survives arithmetic.
- `abstracts.md` states what `fluid-space-step` resolves against. It reads its
  two levels as multiples of `fluidScale`'s base font-size, which is what
  `spacingSetup`'s `'coupled'` approach does, so under the default
  `'independent'` its result corresponds to no `--space-*` token. The function
  is meant to be rewritten against the active token model rather than removed,
  since a config-side named range needs exactly that resolver, but the gap is
  real until then and now says so.
- `--vwx` is `min(1vw, #{$ultrawide-aspect-ratio}vh)` behind the height gate
  alone, replacing `@media (aspect-ratio >= 21/9) and (height >= …)` with a
  flat `2vh`. `1vw` and `2vh` are equal at 2:1, not at 21:9, so the old gate
  dropped `--vwx` by 14 % in one step (`--fs-900-uncapped` 164.4px → 145.6px
  at 2330 → 2340 × 1000, measured in Chromium). `min()` does the ratio check
  itself and is continuous by construction. Default 2 keeps the cap value:
  at 3440×1440 `--fs-900` is 112.2px before and after. The only change is
  the band between 2:1 and 21:9, which is now capped.
- `docs/design-tokens.md` gains "Registered and unregistered tokens": which
  tokens carry `@property`, what that changes for `transition` and for
  reading a token from JS, and the rule behind the split (register only
  values that compute the same on any element: `px`, `rem`, numbers,
  colors). The `--vwx` comment in `_base-tokens.scss` links to it and leads
  with the spec's root exemption rather than the Chromium bug, and
  `_leading-trim.scss` drops "unlike every other `<length>` token", which no
  longer held.
- `MIN_REPORTED_TRIM_ERROR` in `scripts/fontData.ts` is `0.5 / 16` (0.031em,
  half a pixel at 16px) instead of `0.01`. The error is in em, so a relative
  tolerance is the same share of the text at any size. Measured over the
  3814 Google Fonts files that pass the Latin coverage gate: warned files
  492 → 441, families 213 → 194. Only the warning moves, generated CSS is
  unchanged. `docs/adding-a-font.md` states the new threshold.

### Removed

- **Breaking:** `fluid-spacing`. It carried the same coupled-model assumption
  as `fluid-space-step`, one grid level at a time: `fluid-spacing(4)` runs 16px
  to 20px while `--space-4` is a static 16px, and `fluid-spacing(12)` runs 48px
  to 60px while `--space-12` runs 48px to 96px. Unlike `fluid-space-step` it
  has no capability worth keeping, because it is by definition
  `--fluid-base × level / baseGridSize` and `--fluid-base` is a token: any
  project, Sass or not, writes `calc(var(--fluid-base) * 3)` instead. Zero call
  sites in the package, and the output is byte-identical without it.

### Fixed

- `getCorrectedAscenderDescender` fits the typo ascender and descender to
  exactly 1em in both directions. It only clipped sums above 1em, so a font
  summing below it kept its raw values, and the fallback's `(1lh - 1em) / 2`
  per end left the box `1 - sum` em too tall, split evenly above the cap and
  below the baseline. The emitted overrides came from the same values, so
  they pinned the content area to the short sum rather than 1em. Measured in
  Firefox at 200px before the fix: Gluten 11.8 / 11.8px, Ubuntu Mono 14.4 /
  14.0px, Inter 0 / 0. 56 of the 3814 Latin-capable Google Fonts files sum
  below 1em by more than 0.02em. Because the correction is symmetric, as the
  browser's half-leading is, the trim is also right when the browser reads
  the font's own typo metrics without any override, which covers `manual`,
  `next/font` and `cdn` families with `USE_TYPO_METRICS` set. Sums of 1em
  and above are unchanged.
- `@font-face` `format()` hint. `base/_fonts.scss` interpolated the file
  extension (`getFontExtension`), so `.ttf`/`.otf` got `format("ttf")` /
  `format("otf")`, which no browser recognises: the `src` was skipped and the
  family silently fell back. woff/woff2 worked because extension and format
  name coincide. Found while testing backlog point 28 in the sandbox (Gluten
  and Ubuntu Mono rendered as Arial in Firefox; editing the live rule to
  `format("truetype")` loaded them). `getFontFormat` in `fontMetrics.io.ts`
  maps ttf → truetype, otf → opentype, woff, woff2, and the bridge's
  `$font-faces` entries carry `format` instead of `ext`. Any other extension
  yields no key and `_fonts.scss` writes `src: url(...)` without a hint, so a
  bridge file from before the change (which has `ext`, not `format`) also
  compiles to a working rule.
- Numeric spacing loops are guarded with `@if $end > 0`. `@for $i from 1
  through 0` counts down in Sass, so an end of 0 emitted `--space-1` and
  `--space-0`, and the old macro loop (`from micro-end + 1`) did the same
  whenever `numericScaleMacroEnd <= numericScaleMicroEnd`. Applies to the
  tokens, their `@property` blocks and the utility classes.
- `fluidScale.precision` was read by nothing. `fluidScaleTree` is
  `kebabKeys(data)`, so the key rode into `$fluid-scale` with the rest of the
  map and looked wired, while all four functions used `round()`'s hardcoded
  default of 4. `fluid-value` reads it once per call. Confirmed by compiling
  `tokens` through an entry that configures `abstracts/variables/fluid-scale`:
  byte-identical at precision 4 and 2 before, 19356 vs 19264 bytes after.
  Compiling `@use "tokens"` on its own tests the `!default` map and not the
  bridge, since nothing inside `styles/` loads `styles/generated/_index.scss`.
- Every `vw`-dependent token loses its `@property` registration: `--vwx`,
  `--fluid-base`, `--unit`, `--unit-macro`, all `--fs-*` (scale,
  `-uncapped` and semantic aliases) and every `--space-*` built on `--unit`
  or `--unit-macro`. With `html { scrollbar-gutter: stable }`, a registered
  `<length>` holding `vw` on `:root` gets the scrollbar subtracted twice in
  Chromium 145 to 152 (minimal repro in 152: `100vw` on `:root` computes to
  609px where `100vw` on an element is 624px, innerWidth 639). The same
  property on an element is correct, as is `scrollbar-gutter: auto`. No crbug
  report existed, and none was filed: the same repro is correct in Chrome
  154 and a current Brave, so it was fixed upstream in between. CSSWG #6026
  also exempts `vw` on the root from the scrollbar
  adjustment, so a registered `vw` on `:root` is off even per spec, and
  waiting for a Chromium fix wouldn't be enough. Unregistered, the tokens
  substitute into the `var()` call site and resolve there, which is where
  they were before beta.5 fixed the rejected `initial-value`s. Under
  `independent`, the micro steps and `--unit-micro` stay registered: the
  `--space-*` loops in `_spacing-tokens.scss` are split so only
  `$_space-micro` and `1..$numeric-scale-micro-end` register. Nothing
  validates that `tShirtScaleMicro` and `tShirtScaleMacro` have disjoint
  keys; a shared key would register and then get the fluid value.

### Internal

- `devScripts/measure/configs.ts` gains a `no colors` variant (the repo
  config minus `colorSetup`), so the on/off difference is measurable with
  `pnpm measure` rather than argued about. Compiled expanded, the repo's own
  palette accounts for 6851 B.
- `biome check` is clean across all 40 files; `check` and `format` had
  disagreed on nine. Import sorting, `biome.json` glob normalisation and
  `'path'` → `'node:path'` are mechanical. Two are not:
  `noApproximativeNumericConstant` on `'Augmented Fourth': 1.414` is
  suppressed, since `Math.SQRT2` would move the sixth scale step from
  159.86px to 160.00px at a 20px base, and `noExplicitAny` is resolved by
  deleting `const f = font as any` from `fontMetrics.parser.ts` entirely:
  `@types/fontkit` declares `"OS/2"`, `hhea`, `variationAxes` and
  `getVariation()`, which covers all six uses. `variationAxes` being a
  partial record, the axis is captured once as `wghtAxis`, and `isVariable`
  folds into it.

## [1.0.0-beta.5]

### Added

- `package.json` `exports` field, defining the package's public surface
  (`tokens`, `abstracts/variables`, `abstracts/functions`, `abstracts/mixins`,
  `base`, `utilities`, `models/Config.ts`) and enabling Sass's
  `pkg:` importer as an alternative to configuring `loadPaths`. `loadPaths`
  keeps working unchanged, this is additive. Also formally locks `scripts/`
  from external import, it was never meant to be consumer-facing; if
  anything relied on importing `trimscale-css/scripts/*` directly
  (undocumented, unlikely), that now fails.
  **The `pkg:` importer does not work in Next.js**, under Turbopack or
  webpack: a `NodePackageImporter` instance registered through
  `sassOptions` fails the build either way, with the same error.
  Reproduced against both bundlers. `loadPaths` is unaffected and stays
  the documented approach for Next.js.
- `FontSource.fallback` accepts `{ matched: ... }` (opt-in) alongside a
  generic keyword: generates a metric-matched `@font-face` override
  (`size-adjust`, `ascent-override`, `descent-override`,
  `line-gap-override`) that stands in for the webfont until it loads, to
  reduce layout shift on font swap. Takes a named chain (`'serif'`,
  recommended), a single system family, or your own list.
  The two forms are alternatives, not layers: `{ matched }` emits no generic
  keyword after it, because a generic needs no loading and would therefore
  win the swap window every time, leaving the override to render in the one
  moment it exists for. `next/font` builds its own fallbacks the same way.
  Don't combine `{ matched }` with `next/font`'s own `adjustFontFallback`
  (on by default for both `next/font/local` and `next/font/google`): both
  generate a metric-matched fallback independently, stacking two redundant
  fallback fonts in the same `font-family` list. Not broken, just
  unnecessary, pick one.
- `$container` parameter on all five breakpoint mixins (`up-to`, `and-up`,
  `and-down`, `between`, `only`): pass a container name, or `true` for the
  nearest anonymous container, to emit a `@container` query instead of
  `@media`. Defaults to `null`, existing calls are unaffected.
- `output.utilities` config option (`spacing`, `typography`, `a11y`): opt
  out of individual utility-class groups. `spacing`/`typography` are each a
  boolean or a per-flag object; `a11y` is boolean only, `.sr-only-focusable`
  and `.aria-live-*` both `@extend .sr-only`, so a partial opt-out would
  break the Sass compile. Defaults to everything enabled, so existing
  configs are unaffected.
- `output.reset` config option: opt out of the package's own `@layer reset`
  block, for a project that already has its own. Default `true`. The
  `@layer reset, tokens, ...` declaration itself is unaffected either way,
  only the block's contents are conditional. `reset: false` also makes
  `generate` write `<output.dir>/reset-requirements.md`, listing exactly
  what your own reset needs to cover (margin resets, `box-sizing`,
  `line-height`), since skipping the package's reset without replacing
  what it does compiles cleanly and fails silently otherwise.
- A `nextFont`-enabled family's `family` value carries the font's own name as
  the `var()` fallback: `var(--next-font-inter, "Inter"), sans-serif`, was
  `var(--next-font-inter), sans-serif`. An undefined custom property
  invalidates the whole `font-family` at computed-value time, generic fallback
  included, leaving the element on whatever its parent had; the name inside
  `var()` keeps a missing or misnamed `next/font` `variable` from costing you
  the declaration. It resolves for a `next/font/google` family (Next.js writes
  its `@font-face` under the real family name) and not for `next/font/local`
  (a generated name), so a Google font renders correctly even when the variable
  never arrives, which also means a mismatch there is invisible in the browser.
  `generate` prints the exact `variable` name each `nextFont` family expects
  (e.g. `"Inter" expects next/font's \`variable\` to be exactly
  "--next-font-inter"`), and since it never reads `layout.tsx`, that printed
  line is the only check there is.
- `appFonts` is optional. A config with none of it still gets the full
  fluid type scale, spacing, breakpoints, and color tokens, it just has no
  leading trim and no `--font-family-*` tokens, both need font metrics
  that don't exist without a configured font. `generate` skips font
  parsing entirely (no downloads, no `.trimscale-cache/` writes) when
  `appFonts` is absent or has no `families`, `mx.font-setup` errors with a
  message pointing at `appFonts` when called without any fonts configured
  instead of an empty "valid roles are:" list, and `generate` warns if
  `output.utilities.typography.trim`/`family` is left on with no
  `appFonts` configured, that combination is coherent (SCSS still compiles)
  but produces zero classes, which reads as a bug otherwise.
- `trimscale.config.mts` is accepted alongside `trimscale.config.ts`, and
  `init` writes the `.mts` name in a project whose `package.json` declares
  `"type": "commonjs"` (what `npm init -y` writes). Node reads a `.ts` config
  as CommonJS there, where the config's `export default` is a syntax error,
  and an explicit `type` skips the module detection that covers a
  `package.json` with no `type` at all, so the `.ts` name is a dead end in
  that one state. `.mts` is an ES module whatever the project declares, and
  nothing else about the project changes. A `.ts` config already sitting in
  such a project now fails with that explanation instead of Node's
  "Unexpected token 'export'".
- `generate` warns when a color token's `hex` value is one a browser without
  `oklch()` support can't parse (`color()`, `lab()`, `lch()`, `oklch()`,
  `color-mix()`). That tier exists for exactly those browsers, and a base
  token's value reaches it as written, so the mistake is invisible in any
  browser new enough to run a dev server: everything else matches one of the
  `oklch()` tiers below it and never reads the fallback. A hex, `rgb()`,
  `hsl()`, `hwb()` and the named keywords all pass. Only base tokens are
  checked; a `semanticColorAliases` entry with a multiplier derives its own
  fallback, gamut-mapped, and never uses a configured `hex`.
- `output.css` config option: `generate` compiles the same static SCSS the
  bridge file configures (via a Sass compiler installed in the project at
  generate time, `sass-embedded` or `sass`, there's no separate hand-written
  CSS emitter) and writes `trimscale.bundle.css` (and, unless
  `output.css: { minify: false }`, a minified `trimscale.bundle.min.css`)
  into `output.dir`, for consumers who don't want to configure Sass at all. Font
  file URLs are rewritten to `output.css.fontUrlBase` (default `'/fonts'`,
  distinct from `AppFonts.publicDir`: one is where the SCSS build's `src`
  is rebased from, the other is what URL a standalone CSS file requests).
  `output.utilities.typography.trim: false` is a function flag in this
  build, not a size flag, and `generate` warns about it: there's no SCSS
  escape hatch (`font-setup`, the placeholders) left to fall back on, and
  a role's trim metrics only reach the file through `.trim-text-*`.
  `family` needs no such warning, `--font-family-{role}` is emitted either
  way and your own CSS can use it. `generate` also warns per
  `nextFont`-enabled family, whose `var(--next-font-x)` value is never set
  outside Next.js's own runtime. Default `false`, opt-in.
  See [why-scss.md](../docs/why-scss.md) for why the file still needs
  `generate` and can't ship pre-built.
- `generate` prints the size of each CSS file it writes, including the
  gzipped size of the one you'd actually ship (`zlib.gzipSync`, no new
  dependency), so what an `output.utilities` flag costs is visible right
  when you change it rather than after a build. Reference figures for four
  configs, and what a spacing step, font role, color token and
  `@font-face` rule each cost, are in
  [getting-started.md](../docs/getting-started.md#output-size).
- `$type` on `get-fluid-clamp` and `fluid-space-step`, the two fluid
  functions that lacked it. `$type` arrived with the `uncapped` option in
  `modularTypographicScale` and was added to `fluid-font-size` and
  `fluid-spacing` only, which left `max()` reachable for type-scale tokens
  and nothing else: `get-fluid-clamp` is the sole entry point for an
  arbitrary min/max pair, so a consumer's own `--custom-size` could not be
  given the same treatment. Defaults to `'clamp'` on both, and the
  `clamp()` branches are byte-identical to what they emitted before, so no
  existing output moves. Documented in
  [abstracts.md](../docs/abstracts.md) for all four now; `@param $type` was
  missing from every one of them.
  Three related items are deliberately **not** in this release, because each
  one changes bytes in existing output or renames public surface: the shared
  math still lives in four copies rather than one private `_fluid-value`,
  `get-fluid-clamp` still rounds only the slope while the other three round
  all three values, and its unit argument is still named `$value-key` where
  the others say `$unit-key`.

### Changed

- **Breaking:** `appFonts.fallbackDefault` is renamed
  `appFonts.defaultFallback`. It has always been the default *value* of a
  family's `fallback` field rather than a last resort appended to every
  stack, and the old name read the other way round. `generate` fails with a
  message naming the new field if the old one is still there.

- **Breaking:** every `@font-face` trimscale writes now carries
  `ascent-override` and `descent-override`, pinning that font's content area
  to exactly 1em. Leading trim is calculated from a font's typographic
  metrics, but a font declares its vertical size in three tables that often
  disagree, and which one the browser reads is decided by the OS/2
  `USE_TYPO_METRICS` flag and then by the platform: with the flag clear,
  Windows reads `usWin` and macOS reads `hhea`. On such a font the trim was
  calculated against metrics the browser never used, and the text sat low
  inside a correctly sized box, by up to a fifth of an em. Measured across
  3793 Google Fonts files, roughly one family in nine was affected, Roboto
  among them; native `text-box-trim` never was, it reads cap height and
  baseline directly. **Migration:** text in an affected font that isn't
  leading-trimmed also gets the 1em content area, so `line-height: normal`
  resolves to `1` and inline boxes are shorter than before. Metric-matched
  `{ matched }` fallback faces are computed on the same basis, so the two stay
  aligned across a font swap. Where the `@font-face` belongs to someone else
  (`next/font`, `cdn` without `generateFontFace`, `manual`) trimscale can't
  write them, and `generate` warns with the two values and how to apply them,
  staying silent below a hundredth of an em. See
  [adding-a-font.md](../docs/adding-a-font.md#font-metric-overrides).
- **Breaking:** the cascade layer order gained a layer and `trim` moved. It is
  now `reset, tokens, functions, trim-defaults, base, trim, layouts,
  components, utilities` (was `reset, tokens, functions, trim, base, layouts,
  components, utilities`). The trim system straddles `base` because its two
  halves need opposite positions relative to it: the bare font-size/line-height
  baseline belongs below `base`, so `small { font-size: 0.875em }` still wins,
  while the `--_*` metrics and the role's `font-family` belong above it, so a
  base rule like `code { font-family: ... }` can't leave an element rendering
  in one typeface while trimmed by another's metrics. Previously
  `<code class="trim-text-body">` rendered in the code face with body metrics.
  **Migration:** if you declare the layer order yourself (component-scoped
  import without `@use 'layer'`), add `trim-defaults` and move `trim` after
  `base` to match. An undeclared layer name is not an error in CSS, it creates
  a new layer at the end with the highest priority, so a stale declaration
  fails silently rather than loudly.
- **Breaking:** `%text-properties` split into `%text-baseline` (in
  `@layer trim-defaults`) and `%text-geometry` (in `@layer trim`). Extend the
  role placeholders (`%heading-text` etc.) or use `mx.font-setup` as before,
  both pull in each half automatically. Only a direct `@extend
  %text-properties` needs changing, and that placeholder was never the
  documented entry point.
- **Breaking:** `.trim-text-*` is declared in `@layer trim` instead of
  `@layer utilities`. No output changes from this on its own: `@extend` emits
  into the placeholder's own position, so the class was already landing in the
  trim layer while leaving an empty `utilities` block behind. It matters only
  if you were relying on `.trim-text-*` outranking a rule in `layouts` or
  `components`, which it never did.
- `.trim-text-*` belongs on a `<span>` nested inside the sized element, not
  on the element itself. The fallback path (browsers without native
  `text-box-trim`) occupies that element's `::before`/`::after`, so putting
  the class directly on an element that has its own pseudo-elements makes
  them collide silently. Previously unstated; the constraint has always
  existed.
- After every trimscale-css version bump, re-run `generate` even if your
  config didn't change, in case a newer version changes which config fields
  exist. Previously only documented as a response to config edits.
- **Breaking:** `appFonts.fontRoles` moved from a top-level `TrimscaleConfig`
  field into `appFonts.fontRoles` (a property of `AppFonts` itself). The
  values in `fontRoles` are keys in `appFonts.families` (see below), nesting
  them together makes that relationship visible, and keeps "both exist or
  neither does" a fact the type enforces on its own, now that `appFonts`
  itself is optional (see below). `loadConfig` throws a clear error naming
  the new path if a config still sets `fontRoles` at the top level.
- **Breaking:** `outDir` and `utilities` (top-level config fields) collected
  under a new `output` object: `output.dir` (was `outDir`) and
  `output.utilities` (was `utilities`). `output` also declares `scss`,
  `css`, and `reset`; only `dir` and `utilities` affect anything today, the
  other three are reserved for standalone-CSS-output and opt-out-reset
  work. `loadConfig` throws a clear error naming the new path if a config
  still sets `outDir` or `utilities` at the top level, and throws if
  `output.scss` and `output.css` are both `false` (nothing would be
  generated).
- **Breaking:** `appFonts.fonts` renamed to `appFonts.families`. An entry
  describes a whole family, not a single file, `path`/`url` already accept
  multiple files to cover a family's full weight/style range, and every
  other property on `AppFonts`/`FontRoles` already talks about "family"
  rather than "font". `generate` names the rename if a config still uses the
  old key, the same as it does for the three top-level moves below; without
  that it surfaced as `Cannot convert undefined or null to object`, which
  names neither the field nor the release.
- **Breaking:** `utilities.spacing.tshirt` renamed to
  `output.utilities.spacing.tShirt`, matching `tShirtScale`'s existing
  casing elsewhere in the config.
- Lowered the Node requirement from `>=23.6.0` to `>=22.18.0`. Flagless
  TypeScript type stripping, which `generate` relies on to run
  `trimscale.config.ts` directly, became the default on the 22.x LTS line
  at 22.18.0, not just on 23.6.0.
- `avgCharWidth` font metric: replaced the unreliable `os2.xAvgCharWidth`
  with a frequency-weighted average over lowercase a-z and space.
  Regenerating shifts `--avg-char-width-*` and `--text-box-*` widths for
  fonts with OS/2 version 3 or 4 tables.
- `generate` now converts `breakpoints`' px values to rem itself, instead of
  emitting a `fn.px-to-rem(...)` call into the generated bridge file. Output
  is identical (`320px` still becomes `20rem`), but the bridge file no
  longer needs to `@use` anything beyond trimscale-css's main entry point,
  which is already part of the package's public `exports` surface.

### Fixed

- `body`'s `font-family: var(--font-family-body)` had no fallback, unlike
  `code`'s `var(--font-family-code, monospace)`. Found testing a config
  with no `appFonts`: `--font-family-body` is never defined in that case,
  so `body` fell through to the browser's raw default instead of a sane
  `sans-serif`. Added the same fallback pattern `code` already had.
- `next/font` integration (`nextFontDefault`/`nextFont: true`) generated
  invalid SCSS whenever the resulting `family` value had a fallback
  appended: `var(--next-font-x), "X Fallback", sans-serif` was emitted
  unquoted into a Sass map, and Sass reads each top-level comma there as a
  new map entry, causing a parse error (`expected ":"`). The non-`next/font`
  branch already worked because it manually wrapped its value in a Sass
  string; the `next/font` branch was missing that wrapping.
- `toKebabCase` (used to build the `next/font` CSS variable name from a
  family name) didn't convert spaces to hyphens, so a multi-word family
  like "Roboto Serif" produced `--next-font-roboto serif`, a CSS custom
  property name with a literal space in it, invalid and non-functional.
  Both bugs were only reachable together and were caught testing a
  multi-word `next/font` family end-to-end in a real Next.js project.
- No color token was registered with `@property`. `generate-color-tokens`
  looped over the outer `(prefix:, tokens:)` wrapper instead of the token
  map inside it, so each palette registered exactly two properties named
  after its own wrapper keys (`--color-prefix`, `--color-tokens`) and not
  one real token. Registration is what gives a custom property its type and
  `initial-value`, so every color property was an untyped string as far as
  the browser was concerned.
- A color token with an `opacity` key failed to compile at all.
  `generate-color-tokens` passed `$opacity` to `color.change()` for its two
  `oklch()` tiers, and `opacity` isn't a channel name in the oklch color
  space (`$alpha` is), so Sass stopped with "Color space oklch doesn't have
  a channel with this name". Only the plain-color tier, which builds its
  value through `rgba()`, was unaffected.
- The plain-color fallback tier for `semanticColorAliases` entries wasn't
  plain. `get-color-token` converted to the `srgb` space without
  gamut-mapping first, and Sass serializes that space as `color(srgb ...)`,
  a function with worse browser support than the `oklch()` this tier exists
  to back up. Out-of-gamut channels came through as-is
  (`color(srgb 2.66 2.10 2.25)`) whenever a multiplier pushed the color past
  sRGB. It now maps into gamut (`color.to-gamut`, `local-minde`) and rounds
  to 8-bit `rgb()`/`rgba()`.
- `generate` never removed output it stopped producing. Turning `output.css`
  off left the CSS files behind, still linkable and frozen at whatever the
  config said when they were last written; turning `output.reset` back on
  left a `reset-requirements.md` describing a requirement that no longer
  applied. Each run now removes the files in its own known set that it didn't
  write this time, and nothing else in the folder: `output.dir` belongs to
  the project, not to the generator. Changing `output.dir` still leaves the
  old folder behind, since nothing in the new run knows it existed.
- A font file without the characters the metrics are measured from produced
  fabricated metrics instead of an error. `getAvgAdvanceWidth` drops missing
  characters and renormalizes the rest, which is right for a font missing a
  `q` and wrong for one missing everything: with only a space glyph present
  it returned the width of a space as the average character (0.26 against a
  real 0.465 for Playfair Display). Side bearings were worse, averaging an
  empty list to `0`, a value that reads downstream as "needs no horizontal
  trim" rather than as a failure, so horizontal trim silently turned itself
  off. The `size-adjust` on the metric-matched fallback `@font-face` came out
  at 62.79% instead of 112.3%, which renders as the right font drawn far too
  small. `generate` now refuses a file it can't measure, and names the usual
  cause: a Google Fonts URL for a subset other than `latin`. Same for a
  missing cap height with no `H`/`I`/`E`/`T` to measure one from.
- A family whose every font file failed to parse was skipped silently, with
  `generate` reporting success and simply emitting no metrics, no
  `@font-face` and no `--font-family-*` token for it. One unreadable file
  among several is still survivable and now warns; all of them failing is an
  error.
- A `local` family's generated `@font-face` `src` was a path relative to
  `output.dir`, which resolves to the wrong place almost everywhere. Sass never
  rebases a `url()` to the partial it came from, so the literal string is
  resolved against whichever stylesheet ultimately `@use`s the bridge file, and
  that sits at a different depth than `output.dir` in the common case. The
  browser 404s the file and silently falls back. The `src` is root-relative now
  (leading `/`, resolved from the directory holding `trimscale.config.ts`),
  which resolves the same regardless of which stylesheet pulls it in.
  Root-relative on its own still wasn't a URL a bundler serves: Vite and its
  equivalents copy their static-passthrough folder's *contents* to the site
  root, so `public/fonts/x.woff2` is served at `/fonts/x.woff2`, not at
  `/public/fonts/x.woff2`. The new `appFonts.publicDir` (default `'public'`,
  `'static'` for SvelteKit) names the leading segment to strip when building
  `src`, and changes nothing about what `path`/`localFontsPath` mean. A font
  file outside `publicDir` still gets a root-relative path, which works in dev,
  where the whole project root is servable, and isn't guaranteed after a
  production build. Distinct from `output.css.fontUrlBase`, which is about what
  URL a standalone CSS file requests rather than where the SCSS build's `src`
  is rebased from.
- A `local` family discovered through `localFontsPath` built its
  `@font-face` `src` from the config key rather than from the folder on
  disk. On a case-insensitive filesystem an `Inter` key opens a folder named
  `inter` without complaint, so the URL came out as `/fonts/Inter/...` for a
  folder that is really `fonts/inter/`: correct in local dev, 404 as soon as
  it's served from a case-sensitive host, and invisible until then. The
  folder's own spelling is what reaches the `src` now, with a warning about
  the mismatch. A missing folder and a folder with no font files in it are
  also separate errors now, rather than one message for both.
- `output.utilities` was documented as accepting `boolean` or an object, but
  its type only accepted the object, so `utilities: false` (every group off
  at once, the shorthand the other three levels already had) didn't
  type-check. The type matches the documentation now, and the generated
  `utility-classes.md` says every group is off rather than printing an empty
  section list.
- `utility-classes.md` listed the accessibility classes whatever
  `output.utilities.a11y` was set to, the one section that never consulted
  its flag. A section whose classes are all turned off now leaves no heading
  behind either, rather than an empty one.
- Anything that stopped `generate` reached the terminal as a Node stack
  trace under an unhandled-rejection banner, with the message it was written
  to carry (a config field that moved, a font family with no `path`, no Sass
  compiler for `output.css`) somewhere in the middle. The message is now the
  whole output, one `❌` line plus the `cause` chain, and the stack is behind
  `TRIMSCALE_DEBUG=1`. A package manager still adds its own "command failed
  with exit code 1" line, which is correct: `generate` exits non-zero.
- A config that exists but won't parse reported the same "Run
  `npx trimscale-css init` first" as one that isn't there, which is wrong
  advice twice over: the file is there, and `init` refuses to overwrite it.
  Missing and unparseable are separate messages now, and the parse error's
  own text (`Expected ',', got '<eof>'`) comes through as the cause.
- A `lightnessMultiplier` that pushed OKLCH lightness past its 0-100%
  definition produced a color Sass can't write as `oklch()`, falling back to
  `color-mix(in oklch, color(xyz ...) 100%, black)` in the output. Lightness
  and chroma are clamped to what the color space holds, and `generate` warns
  which `semanticColorAliases` field overshot and whether it landed on white,
  black, or gray. Derived color channels are rounded to three decimals.
- `.trim-text-*` and the `%*-text` placeholders pinned an absolute
  `font-size: var(--text-base)` instead of following the size they inherit. A
  declared value beats inheritance, so on the `<span>` wrapper the docs
  recommend it overrode the size set on the parent:
  `<p class="font-size-text-lg"><span class="trim-text-body">` rendered the
  span at `--text-base`. The trim itself stays correct at whichever size
  wins, so the only symptom is text quietly rendering at the wrong size. The
  baseline is `font-size: 1em` now, which computes to the parent's size.
  **If you followed the old wrapper example**, which put `.font-size-*` on
  the outer element, that text changes size: it rendered at `--text-base`
  before and renders at the wrapper's size now, which is what the markup
  reads as meaning. Check the wrapper's size is the one you want, and set an
  explicit `.font-size-*` on the trimmed element where it isn't. Nothing
  changes where the two already sit together, `.font-size-*` in `utilities`
  wins there either way.
- `--line-height-dynamic`, and the `.line-height-dynamic` class that reads it,
  collapsed to one ratio for the whole document instead of tightening as text
  gets larger. It was registered with `@property` `syntax: "<number>"`, and a
  registered property computes at its declaration site, which forced the
  `tan(atan2(...))` expression's `1em` to resolve against the root font size
  rather than against each element that reads it. Every element got the ratio
  meant for `:root`. The property is left unregistered, which is what lets it
  substitute into the `var()` call site and resolve there.
- No `<length>` custom property was registered with `@property`. Each one
  declared a font-relative `initial-value` (`1rem` for the type scale and
  `--fluid-base`, `0.25rem` for the spacing units and every `--space-*`,
  `8rem` for `--header-height`, `0em` for the trim metrics), and `@property`
  requires an initial-value that is computationally independent, so the
  browser rejected the descriptor and discarded the whole rule. 107 of the
  108 `<length>` registrations were being dropped. Nothing looked broken,
  since every token is also declared on `:root` and an initial-value only
  applies to a token that isn't, but the registrations bought nothing: no
  type checking, no failing safe to the initial value, and no interpolation,
  because only registered custom properties can be transitioned. A
  `transition` on a length token therefore changes from a discrete jump to a
  smooth one. Two sets stay unregistered on purpose. `--avg-char-width-*`
  carries an em ratio that has to resolve against the consuming element, and
  a registered `<length>` computes at its declaration site, which would
  freeze it against the root font-size and throw off character-count line
  lengths. The four trim metrics (`--_top-trim`, `--_bottom-trim`,
  `--_lsb-adjust`, `--_rsb-adjust`) are the only ones set per element rather
  than once on `:root`, so registering them makes every trimmed element
  recompute all four on every resize frame, which is visible as lag while
  dragging a window in an engine on the fallback path. They are private,
  always declared explicitly, and never transitioned, so the registration
  bought nothing to weigh against that.
- `body`'s `font-size: var(--text-base, 1rem)` fell back to a static `1rem`
  when `semanticFontSizes.textBase` was left out of the config, which is
  allowed, every `semanticFontSizes` entry is optional. Body text then
  stopped scaling with the viewport, with no signal beyond looking static.
  The fallback is `var(--fluid-base)` now, the system's own base size, which
  is generated whatever the typography config says.
- The documented effect of a custom `display` on a trimmed element was wrong.
  Both `docs/utility-classes.md` and the doc comment in
  `styles/utilities/_typography-utilities.scss` said a `display` of your own
  breaks the fallback path while leaving native `text-box-trim` untouched.
  That holds for `block`, `inline-block` and `list-item`, which cost the
  fallback only its block formatting context. It does not hold for `flex`,
  `grid` or `table`: the spec is explicit that `text-box-trim` neither
  applies to nor propagates through those formatting contexts, so the trim is
  absent in every engine, native included. **If you put a `display: flex`,
  `grid` or `table` on an element carrying `.trim-text-*`**, that element is
  not trimmed anywhere; move the display to a wrapper and keep the class on
  the span.
- An unrecognized `$type` on a fluid function produced nothing at all, with
  no warning. `fluid-font-size` and `fluid-spacing` branched on
  `@if $type == 'clamp'` / `@else if $type == 'max'` with no `@else`; a Sass
  function that falls through every branch returns `null`, and a declaration
  whose value is `null` is omitted from the output, so `'Max'` or
  `'maximum'` cost you the rule rather than the build. All four functions
  validate through one private `_validate-fluid-type` and `@error` on
  anything but `'clamp'` or `'max'`. `@error` rather than `@warn` because an
  unknown `$type` has no sensible fallback: silently emitting `clamp()` when
  someone asked for `max()` is the same class of bug, only harder to see.
  The validation runs before the redundancy check that returns a static
  `rem` when `$min-size == $max-size` or `minWidth == maxWidth`, so the typo
  is caught in those configs too. That is the one input whose behavior
  changes rather than being repaired: a bogus `$type` in a config where the
  clamp is redundant used to return a usable static value and is an error
  now.
- `templates/trimscale.config.ts` marked `ascender`/`descender`/`lineGap` as
  optional for a `{ matched }` fallback, in an example that sets
  `fallback: { matched: 'sans-serif' }` itself. They are required there:
  without all three, `computeFallbackFontFaces` emits no faces, warns, and
  the family falls through to `defaultFallback`, which is the opposite of
  what the reader asked for. The wording is a leftover from
  `fallbackFamily`, where the three were genuinely optional.
  `docs/adding-a-font.md` had it right, so a reader comparing the two got
  two answers.
- The `{ matched }` requirements example in `docs/adding-a-font.md` carried
  invented Proxima Nova metrics (`avgCharWidth: 0.558`, `ascender: 0.924`,
  `descender: 0.287`) that disagree with the measured set in the same file's
  `source: 'manual'` example, and keyed the family `'Proxima Nova'` where
  Typekit loads it as `proxima-nova`, against the rule stated two sections
  above it.
- `README.md` named the standalone CSS output `trimscale.css` /
  `trimscale.min.css`. The files are `trimscale.bundle.css` /
  `trimscale.bundle.min.css`, and `trimscale.css` is specifically the name
  `generateBridge.ts` warns about, since a file by that name in `output.dir`
  shadows the package for the bridge file beside it.
- `README.md` linked to `devDocs/roadmap.md` and `devDocs/backlog.md`, both
  gitignored since planning moved out of this repository, so both links 404
  for anyone but the author.
- `docs/getting-started.md` claimed that anything absent from the `pkg:`
  subpath list was unreachable via `pkg:`. The `exports` field also carries
  `.` and `./models/Config.ts`, which `README.md` listed correctly.

### Removed

- `styles/components/` and its `.text-box` component. The package ships
  nothing into the `layouts` and `components` layers, both are declared in
  `_layer.scss` and left empty by design. `_index.scss` never forwarded the
  component, so it emitted no CSS, but the partial was in the published
  tarball and reachable via a `loadPaths` deep import. The recipe stays in
  [examples.md](../docs/examples.md) to copy into your own `components/` folder.
- The internal SCSS scaffolding partials (`_fn_[NAME].scss`,
  `_mx_[NAME].scss`, `_[NAME].scss`) no longer ship. They were copy-me
  starting points for this repo's own authoring, never forwarded from any
  index and never documented. Renamed to `_*template.scss` and excluded via
  `files`. Unrelated to `templates/trimscale.config.ts`, the config template
  `init` copies, which still ships.
- **Breaking:** `_z-index-tokens.scss` and its eleven `--z-*` custom
  properties (`dropdown`, `sticky`, `header`, `fixed`, `overlay`, `drawer`,
  `modal`, `popover`, `tooltip`, `toast`, `skip-link`). Only `skip-link`
  was ever used by the package itself (`.skip-link`'s `z-index`), the rest
  shipped a stacking-context design decision that's outside what a
  typography/spacing toolkit says it does. `.skip-link` now reads
  `var(--z-skip-link, 9999)`, copy the old values into your own project
  if you were using them directly.
- **Breaking:** gap utility classes (`.gap-*`, `.row-gap-*`,
  `.column-gap-*`). No opt-back-in. Gap utilities without a matching
  flex/grid utility set didn't fit the toolkit's scope.
- **Breaking:** `.text-color-inherit`, the one `.text-color-*` class that
  shipped. Color-token names are not a contract the system enforces anywhere
  else, unlike font roles, so a project is free to name its tokens however it
  likes and a fixed set of colour classes here would go silently dead the
  moment one doesn't use these exact names. That reasoning already applied to
  the rest of the set, which never shipped; this was the inconsistent one.
  `color: inherit` as a one-line rule of your own replaces it.

