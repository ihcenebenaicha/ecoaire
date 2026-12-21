"""Check the release data and scientific invariants. No network or raw papers needed."""

from itertools import combinations
import json
from pathlib import Path
import re
import sys
import jsonschema

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


def unique_object(entries):
    result = {}
    for key, value in entries:
        if key in result:
            raise ValueError(f"Duplicate key {key}")
        result[key] = value
    return result


def read(name):
    return json.loads(
        (DATA / (name + ".json")).read_text(encoding="utf-8"),
        object_pairs_hook=unique_object,
    )


def check(valid, note):
    if not valid:
        raise ValueError(note)


def validate(db):
    schema = read("schema")
    jsonschema.Draft202012Validator.check_schema(schema)
    jsonschema.validate(db, schema)
    studies = db["studies"]
    ids = [s["id"] for s in studies]
    # The array order is also the column order in the claim matrix.
    check(ids == ["brandner", "blonska", "beggel"], "Check study IDs and column order")
    check(set(ids) == set(db["records"]) == set(db["results"]), "Unmatched study")
    check(len({s["doi"] for s in studies}) == 3, "Duplicate DOI")
    for s in studies:
        check(s["year"] == s["annotation"]["Study date"], "Check citation year")
        for record in db["records"][s["id"]].values():
            check(all(record.values()), "Missing record or source locator")
        check(db["results"][s["id"]]["source"] == "E", "Missing evidence reference")

    for study, count in zip(ids, [19, 9, 13]):
        doc = db["passages"][study]
        pdf = ROOT / "papers" / f"{study}.pdf"
        check(pdf.read_bytes().startswith(b"%PDF-"), "Missing PDF")
        check(doc["pages"] == count, "Wrong page count")
        refs = doc["refs"]
        check(
            {r["n"] for r in refs.values()} == set(range(1, len(refs) + 1)),
            "Duplicate or missing reference number",
        )
        for r in refs.values():
            check(1 <= r["page"] <= count, "Reference outside PDF")
            check(
                r["printed"] == r["page"] + (2186 if study == "blonska" else 0),
                "Check printed pagination",
            )
            check(
                r["facet"] in db["hypothesis"]["dimensions"]
                and r["note"]
                and r["title"]
                and r["boxes"],
                "Incomplete highlight",
            )
            for x, y, w, h in r["boxes"]:
                check(
                    0 <= x < x + w <= 100 and 0 <= y < y + h <= 100,
                    "Invalid PDF coordinates",
                )
        questions = {
            part[0].partition(" · ")[0] for part in db["records"][study]["H"]["parts"]
        }
        for dimension, record in db["records"][study].items():
            check(
                record["summary"] == " ".join(part[0] for part in record["parts"]),
                "Summary and export diverge",
            )
            seen = set()
            for text, *links in record["parts"]:
                label, _, body = text.partition(" · ")
                item, _, target = label.partition(" → ")
                pattern = r"(?:H|RQ)\d+[ab]?" if dimension == "H" else dimension + r"\d+"
                check(body and re.fullmatch(pattern, item) and item not in seen,
                      "Invalid or duplicate item ID")
                seen.add(item)
                if dimension == "E":
                    check(set(target.split(", ")) <= questions | {"Meltdown"},
                          "Evidence must address an existing question or hypothesis")
                if dimension == "H":
                    check(all(refs.get(link, {}).get("facet") == "H" for link in links),
                          "Check hypothesis provenance")
                check(
                    links and all(link in refs for link in links),
                    "Missing sentence reference",
                )
    pairs = db["comparisons"]["pairs"]
    check(
        {frozenset(p["ids"]) for p in pairs}
        == {frozenset(x) for x in combinations(ids, 2)},
        "Every pair must appear once",
    )
    for pair in pairs:
        check(pair["next"] in pair["ids"], "Unrelated next study")
        check(set(pair["focus"]) <= set("HOCE"), "Bad highlight")
        check(len(pair["measureRefs"]) == 2, "Incomplete measurement links")
        for study, ref in zip(pair["ids"], pair["measureRefs"]):
            check(
                db["passages"][study]["refs"][ref]["facet"] == "O",
                "Check measure reference",
            )
        for kind in ("contrast", "shared"):
            check(len(pair[kind]) == 2, "Incomplete pairing")
            for study, (name, _, *links) in zip(pair["ids"], pair[kind]):
                check(
                    name == studies[ids.index(study)]["name"], "Exchanged study names"
                )
                check(
                    links and all(k in db["passages"][study]["refs"] for k in links),
                    "Unlinked comparison",
                )
    routes = {"explore"} | {"compare/" + "/".join(pair["ids"]) for pair in pairs}
    routes |= {section + "/" + i for section in ("explore", "evidence") for i in ids}
    routes.add("evidence/matrix")
    check(all(stop["route"] in routes for stop in db["story"]), "Unknown tour target")
    matrix = db["comparisons"]["matrix"]
    check(len({row["id"] for row in matrix}) == len(matrix), "Duplicate prediction")
    for row in matrix:
        source_id, source_key = row["source"].split(".")
        check(
            row["origin"]
            and db["passages"][source_id]["refs"][source_key]["facet"] == "H",
            "Missing claim origin",
        )
        check(len(row["targets"]) == len(ids), "Incomplete citation targets")
        for i, (state, reason, key) in enumerate(row["cells"]):
            ref = db["passages"][ids[i]]["refs"][row["targets"][i]]
            check(ref["facet"] == key, "Wrong source dimension for cell")
            check(reason and key in db["records"][ids[i]], "Missing cell justification")
            check(
                (key == "E") == (state != "Untested"),
                "Separate missing tests and results",
            )

    field, growth, risk = (db["results"][i] for i in ids)
    check(
        [d["value"] for d in field["data"]] == [92, 93] and field["denominator"],
        "Check the known-origin IFI shares",
    )
    for key, unit, f in [("length", "mm", 12.07), ("mass", "g", 38.91)]:
        endpoint = growth["endpoints"][key]
        check(
            (endpoint["unit"], endpoint["f"], endpoint["df"]) == (unit, f, [2, 44]),
            "Check growth measure against Experiment 3",
        )
    check(sum(growth["survivors"].values()) == 47, "Check survivor counts")
    check(
        {k: g["start"] for k, g in risk["groups"].items()}
        == {"nativeMixed": 20, "nativeSingle": 40, "invasiveMixed": 20},
        "Check initial counts",
    )
    for c, ref in [("species", "invasiveMixed"), ("trials", "nativeSingle")]:
        comp = risk["comparisons"][c]
        check(comp["groups"] == ["nativeMixed", ref], "Wrong reference group")
        check(
            set(comp["tests"]) == set(risk["conditions"]) == {"open", "shelter"},
            "Missing condition or test",
        )
        check(bool(comp["locator"]), "No contrast locator")
        for condition, data in risk["conditions"].items():
            check(
                set(data["observations"]) == set(risk["groups"]), "Missing observation"
            )
            test = comp["tests"][condition]
            unresolved = c == "trials" and condition == "open"
            check((test["p"] is None) == unresolved, "Check nonsignificant contrast")
    check(
        risk["conditions"]["shelter"]["observations"]["nativeMixed"]["mean"] == 27.3,
        "Check the shared observation",
    )
    check(
        [risk["interaction"][k] for k in ("tableP", "textP")] == [0.016, 0.03],
        "Keep both interaction reports",
    )
    check(
        db["hypothesis"]["workbook"]["rows"] == dict(zip(ids, [123, 182, 207])),
        "Wrong workbook rows",
    )
    for path in (ROOT / "css/style.css", ROOT / "index.html"):
        for asset in re.findall(r'(?:url\(|src=|href=)"([^"]+)"', path.read_text()):
            if not asset.startswith(("http", "#")):
                check(
                    (path.parent / asset.split("?", 1)[0]).exists(),
                    "Missing asset " + asset,
                )


if __name__ == "__main__":
    try:
        validate({k: read(k) for k in read("schema")["required"]})
    except (ValueError, KeyError, OSError, jsonschema.ValidationError) as error:
        sys.exit(str(error))
    print(
        "Validated 3 studies, 12 H-O-C-E records, 3 pairs, 15 cells, 5 tour stops, PDF targets and study results."
    )
