# /// script
# requires-python = ">=3.10"
# dependencies = ["pypdf"]
# ///
"""Extract the yearly installed-capacity table (2002-N) from a CAMMESA "Informe Mensual" PDF.

Works for the Dec 2021/Dec 2022 layout ("Potencia Instalada Distribución por Tecnología/Región",
page 12). Newer reports only carry the current month (see SKILL.md). Usage:

    uv run .claude/skills/update-data/extract_capacity_series.py path/to/informe.pdf
"""

import json
import re
import sys
from functools import lru_cache

from pypdf import PdfReader

CODES = ["HR", "BM", "BG", "EO", "FV", "DI", "TV", "TG", "CC", "NU", "HI"]


def merge(tokens: list[str], n: int) -> list[int]:
    """Split space-separated digits into n values; "7 109" may be 7,109 or two values."""
    toks = tuple(tokens)

    @lru_cache(maxsize=None)
    def best(i: int, k: int, prev: int):
        if i == len(toks):
            return (0, ()) if k == 0 else (10**9, ())
        if k == 0:
            return (10**9, ())
        v = int(toks[i])
        c, rest = best(i + 1, k - 1, v)
        options = [(c + abs(v - prev), (v,) + rest)]
        if i + 1 < len(toks) and len(toks[i]) <= 2 and len(toks[i + 1]) == 3 and toks[i] != "0":
            v2 = int(toks[i] + toks[i + 1])
            c2, rest2 = best(i + 2, k - 1, v2)
            options.append((c2 + abs(v2 - prev), (v2,) + rest2))
        return min(options, key=lambda o: o[0])

    return list(best(0, n, 0)[1])


def main(path: str) -> None:
    for page in PdfReader(path).pages:
        text = re.sub(r"\s+", " ", page.extract_text() or "")
        if "Potencia Instalada Distribución por Tecnología" in text and " HR " in text:
            break
    else:
        sys.exit("capacity table page not found (scanned PDF or newer layout?)")

    header, rest = text.split("paso anual [MW] ", 1)[1].split(" HR ", 1)
    years = [int(y) for y in header.split()]
    rest = "HR " + rest
    series = {}
    for idx, code in enumerate(CODES):
        start = rest.index(code + " ") + len(code) + 1
        end = (
            rest.index(CODES[idx + 1] + " ", start)
            if idx + 1 < len(CODES)
            else rest.index(" 0 5 000", start)
        )
        series[code] = merge(rest[start:end].split(), len(years))
    print(json.dumps({"years": years, "series": series}))


if __name__ == "__main__":
    main(sys.argv[1])
