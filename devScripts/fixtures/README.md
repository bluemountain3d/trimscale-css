# Fonts for `pnpm check:instancing`

`Roboto-wght-default-300.ttf` and `.woff2` are the Roboto from `fixtures/fonts/`, cut down to basic Latin, with the default of its `wght` axis moved from 400 to 300. That is what makes `parseFontBuffer` instance them at 400, which none of the fonts in `fixtures/fonts/` need.

They live here rather than in `fixtures/` because that folder is part of the published package.

Built by `make-fonts.py`, which needs `fonttools` and `brotli`. Roboto is licensed under the [SIL Open Font License 1.1](https://openfontlicense.org), and the files keep its copyright and license records.
