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

    pairs = db["comparisons"]["pairs"]
    check(
        {frozenset(p["ids"]) for p in pairs}
        == {frozenset(x) for x in combinations(ids, 2)},
        "Every pair must appear once",
    )
    for pair in pairs:
        check(pair["next"] in pair["ids"], "Unrelated next study")
        check(set(pair["focus"]) <= set("HOCE"), "Bad highlight")
    routes = {"compare/" + "/".join(pair["ids"]) for pair in pairs}
    routes |= {section + "/" + i for section in ("explore", "evidence") for i in ids}
    check(all(stop["route"] in routes for stop in db["story"]), "Unknown tour target")
    matrix = db["comparisons"]["matrix"]
    check(len({row["id"] for row in matrix}) == len(matrix), "Duplicate prediction")
    for row in matrix:
        for i, (state, reason, key) in enumerate(row["cells"]):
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
                check((path.parent / asset).exists(), "Missing asset " + asset)


if __name__ == "__main__":
    try:
        validate({k: read(k) for k in read("schema")["required"]})
    except (ValueError, KeyError, OSError, jsonschema.ValidationError) as error:
        sys.exit(str(error))
    print(
        "Validated 3 studies, 12 H-O-C-E records, 3 pairs, 15 cells, 4 tour stops and study results."
    )
