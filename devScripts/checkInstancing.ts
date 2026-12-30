import fs from 'node:fs'
import path from 'node:path'
import type { RawFontMetrics } from '../models/Config.ts'
import { parseFontBuffer } from '../scripts/fontMetrics.parser.ts'

/**
 * Runs the branch of `parseFontBuffer` that instances a variable font at
 * weight 400, which `generate` never reaches in this repo: every font in
 * `fixtures/fonts/` has 400 as its axis default already.
 *
 * Both outcomes are checked against the original Roboto, which the two test
 * fonts are made from (see devScripts/fixtures/README.md):
 *
 * - The TTF instances, so its metrics have to match the original's.
 * - The WOFF2 makes fontkit throw, so it has to warn and fall back to weight
 *   300, whose glyphs are narrower.
 *
 * A failing WOFF2 check can be good news: once fontkit can instance WOFF2, the
 * fallback in `parseFontBuffer` has nothing left to catch.
 *
 * Usage: `pnpm check:instancing`
 */

const repoRoot = path.join(import.meta.dirname, '..')

/** Instancing rounds glyph outlines to whole font units, so the averages can differ in the last decimal. */
const TOLERANCE = 0.001

type Result = { metrics: RawFontMetrics; warnings: string[] }

/** Parses one font, collecting its warnings instead of printing them. */
const parse = async (file: string): Promise<Result> => {
  const warnings: string[] = []
  const originalWarn = console.warn
  console.warn = (...args: unknown[]) => warnings.push(args.join(' '))

  try {
    const { metrics } = await parseFontBuffer(fs.readFileSync(path.join(repoRoot, file)), path.basename(file))
    return { metrics, warnings }
  } finally {
    console.warn = originalWarn
  }
}

/** The metrics that differ from the original's by more than the tolerance, as readable lines. */
const differences = (actual: RawFontMetrics, expected: RawFontMetrics): string[] =>
  (Object.keys(expected) as (keyof RawFontMetrics)[])
    .filter((key) => !(Math.abs(Number(actual[key]) - Number(expected[key])) <= TOLERANCE))
    .map((key) => `${key} is ${actual[key]}, the original has ${expected[key]}`)

const original = await parse('fixtures/fonts/Roboto-VariableFont_wght-100-900_subset.woff2')
const ttf = await parse('devScripts/fixtures/Roboto-wght-default-300.ttf')
const woff2 = await parse('devScripts/fixtures/Roboto-wght-default-300.woff2')

const isInstancingWarning = (warning: string) => warning.startsWith('Could not instance wght 400')

const checks: { name: string; problems: string[] }[] = [
  {
    name: 'TTF: instanced at 400, same metrics as the original',
    problems: [
      ...ttf.warnings.map((warning) => `unexpected warning: ${warning}`),
      ...differences(ttf.metrics, original.metrics),
    ],
  },
  {
    name: 'WOFF2: warns and falls back to the default weight, 300',
    problems: [
      woff2.warnings.some(isInstancingWarning)
        ? []
        : 'no warning. If fontkit can instance WOFF2 now, the fallback in parseFontBuffer may no longer be needed.',
      woff2.metrics.avgCharWidth < original.metrics.avgCharWidth - TOLERANCE
        ? []
        : `avgCharWidth is ${woff2.metrics.avgCharWidth}, expected less than the original's ${original.metrics.avgCharWidth}`,
    ].flat(),
  },
]

for (const { name, problems } of checks) {
  console.log(`${problems.length === 0 ? 'ok  ' : 'FAIL'} ${name}`)
  for (const problem of problems) console.log(`     ${problem}`)
}

if (checks.some(({ problems }) => problems.length > 0)) process.exitCode = 1
