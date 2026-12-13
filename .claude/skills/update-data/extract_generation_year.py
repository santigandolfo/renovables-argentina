# /// script
# requires-python = ">=3.10"
# dependencies = ["pypdf"]
# ///
"""Sum the 12 monthly net-generation rows by technology of a December CAMMESA "Informe Mensual".

The December report has a page "evolución de la generación neta por tecnología con paso mensual año
actual" (2020-2022 layouts; later ones are scanned images or use another layout). Output is the
annual GWh per technology label. Usage:

    uv run .claude/skills/update-data/extract_generation_year.py path/to/informe-diciembre.pdf
"""

import json
import re
import sys
from functools import lru_cache

from pypdf import PdfReader

LABELS = [
    "Biogas",
    "Biomasa",
    "Hidráulica Renovable",
    "Solar",
    "Eólica",
    "Nuclear",
    "Hidráulica",
    "Motor Diesel",
    "Turbina a gas",
    "Turbovapor",
    "Ciclos Combinados",
]


def merge(tokens: list[str], n: int) -> list[int]:
    """Split space-separated digits into n values; "1 192" is 1,192 but "35 33" is two values."""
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
        if "generación neta por tecnología con paso mensual año actual" in text:
            break
    else:
        sys.exit("monthly generation page not found (scanned PDF or different layout?)")

    body = text.split(" Dic ", 1)[1]
    def position(label: str, frm: int = 0) -> re.Match:
        # a label is followed by its first number; "Hidráulica" must not match "Hidráulica Renovable"
        return re.compile(re.escape(label) + r" (?=\d)").search(body, frm)

    annual = {}
    for idx, label in enumerate(LABELS):
        m = position(label)
        start = m.end()
        end = position(LABELS[idx + 1], start).start() if idx + 1 < len(LABELS) else body.index(" 0 2 000", start)
        annual[label] = sum(merge(body[start:end].split(), 12))
    print(json.dumps({"annual_gwh": annual, "total_gwh": sum(annual.values())}))


if __name__ == "__main__":
    main(sys.argv[1])
