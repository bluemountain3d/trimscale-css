"""Builds the two fonts `pnpm check:instancing` reads. See README.md.

Usage, from the repo root: python devScripts/fixtures/make-fonts.py
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

here = Path(__file__).parent
source = here.parent.parent / "fixtures/fonts/Roboto-VariableFont_wght-100-900_subset.woff2"

# Same axis range, with the default moved from 400 to 300.
font = instancer.instantiateVariableFont(TTFont(source), {"wght": (100, 300, 900)})

# Basic Latin only, which covers every character the metrics are measured from.
# The name records kept are the copyright, license and family names.
options = subset.Options()
options.layout_features = []
options.hinting = False
options.name_IDs = [0, 1, 2, 4, 6, 13, 14]
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=range(0x20, 0x7F))
subsetter.subset(font)

for flavor, extension in ((None, "ttf"), ("woff2", "woff2")):
    font.flavor = flavor
    font.save(here / f"Roboto-wght-default-300.{extension}")
