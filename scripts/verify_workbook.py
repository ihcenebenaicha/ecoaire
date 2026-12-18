"""Reproduce the Hi Knowledge annotations and habitat counts without publishing the workbook."""

from collections import Counter
import hashlib
import json
import math
from pathlib import Path
import sys
import unicodedata

import openpyxl

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
URL = "https://v2020.hi-knowledge.org/invasion-biology/excel/Hi-K_Invasional_meltdown.xlsx"
ROWS = {"brandner": 123, "blonska": 182, "beggel": 207}


def normalize(title):
    # The English article “an” is transposed in the sheet for two papers.
    title = unicodedata.normalize("NFKC", title).casefold().replace(" na ", " an ")
    return " ".join(title.split())


def extract(path):
    book = openpyxl.load_workbook(path, data_only=True, read_only=True)
    sheet = book["Relevant papers"]
    rows = list(sheet.iter_rows(min_row=4, values_only=True))
    studies = json.loads((DATA / "studies.json").read_text(encoding="utf-8"))
    for study in studies:
        i = ROWS[study["id"]]
        row = rows[i - 4]
        assert normalize(row[2]) == normalize(
            study["title"]
        ), f"Title changed in row {i}"
        assert row[1] == study["year"]
        for field, column in [
            ("stand of hypothesis", 4),
            ("Type of interaction", 5),
            ("Ecological Level of evidence", 7),
            ("Outcome of interaction", 8),
            ("Number of species", 25),
            ("Research Method", 36),
            ("type of experiment", 37),
        ]:
            expected = str(study["annotation"][field]).replace(" ", "")
            assert expected == str(row[column]).replace(" ", ""), (i, field)
    for i, row in enumerate(rows, 4):
        # Weight factors AM, AN and AO. This verifies arithmetic, not reliability.
        product = math.sqrt(min(row[25], 100)) * row[38] * row[39] * row[40]
        assert math.isclose(product, row[41]), f"Weight mismatch in row {i}"
    groups = {
        "all": rows,
        "fresh": [r for r in rows if "Freshwater" in r[34].split("/")],
        "exclusive": [r for r in rows if r[34] == "Freshwater"],
    }
    return {
        "url": URL,
        "sheet": sheet.title,
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        "rows": ROWS,
        "counts": {
            name: dict(Counter(r[4] for r in group)) for name, group in groups.items()
        },
    }


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit("Pass the local path of Hi-K_Invasional_meltdown.xlsx")
    observed = extract(Path(sys.argv[1]))
    print(json.dumps(observed, indent=2))
    expected = json.loads((DATA / "hypothesis.json").read_text(encoding="utf-8"))[
        "workbook"
    ]
    if observed != expected:
        raise SystemExit("Snapshot differs. Check the source version and annotations.")
    print("Workbook checked against the saved snapshot.")
