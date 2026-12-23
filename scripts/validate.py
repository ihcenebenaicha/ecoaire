"""Check the links between the three papers, H–O–C–E entries and comparisons."""

import json
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    return json.loads((ROOT / "data" / f"{name}.json").read_text(encoding="utf-8"))


def check(condition, message):
    if not condition:
        raise ValueError(message)


def check_study(study, records, paper):
    refs = paper["refs"]
    check((ROOT / "papers" / f"{study}.pdf").is_file(), f"{study}: missing PDF")
    check(set(records) == set("HOCE"), f"{study}: expected four H–O–C–E panels")
    offset = 2186 if study == "blonska" else 0
    numbers = sorted(ref["n"] for ref in refs.values())
    check(numbers == list(range(1, len(refs) + 1)), f"{study}: check reference numbers")
    for key, ref in refs.items():
        source = f"{study}.{key}"
        check(1 <= ref["page"] <= paper["pages"], f"{source}: page outside paper")
        check(ref["printed"] == ref["page"] + offset, f"{source}: check printed page")
        check(ref["boxes"], f"{source}: missing highlight")
        for x, y, w, h in ref["boxes"]:
            check(0 <= x < x + w <= 100 and 0 <= y < y + h <= 100, f"{source}: invalid box")

    # The label before “ · ” identifies the item, e.g. “E4 → RQ2”.
    questions = {part[0].split(" · ")[0] for part in records["H"]["parts"]}
    for dimension, panel in records.items():
        check(panel["parts"] and panel["locators"], f"{study}: incomplete {dimension}")
        for text, *links in panel["parts"]:
            item, _, target = text.split(" · ")[0].partition(" → ")
            label = f"{study} {item}"
            check(links and all(k in refs for k in links), f"{label}: missing reference")
            if dimension == "H":
                check(all(refs[k]["facet"] == "H" for k in links),
                      f"{label}: check hypothesis provenance")
            if dimension == "E":
                for question in target.split(", "):
                    check(question in questions or question == "Meltdown",
                          f"{label}: unknown question {question}")


def check_comparisons(ids, passages, comparisons):
    pairs = comparisons["pairs"]
    expected = {frozenset(pair) for pair in combinations(ids, 2)}
    check(len(pairs) == 3 and {frozenset(p["ids"]) for p in pairs} == expected,
          "Each study pair must appear once")
    for pair in pairs:
        for i, study in enumerate(pair["ids"]):
            refs = passages[study]["refs"]
            measure = pair["measureRefs"][i]
            check(refs[measure]["facet"] == "O", f"{study}: check measurement source")
            for side in ("contrast", "shared"):
                links = pair[side][i][2:]
                check(links and all(k in refs for k in links), f"{study}: missing {side} source")

    # Matrix columns follow the order of studies.json.
    check(len(comparisons["matrix"]) == 5, "Expected five claims")
    for row in comparisons["matrix"]:
        study, key = row["source"].split(".")
        check(passages[study]["refs"][key]["facet"] == "H", f"{row['id']}: check claim origin")
        for study, key, cell in zip(ids, row["targets"], row["cells"], strict=True):
            verdict, reason, dimension = cell
            label = f"{row['id']} / {study}"
            check(reason and passages[study]["refs"][key]["facet"] == dimension,
                  f"{label}: check evidence and source")
            if verdict == "Untested":
                check(dimension != "E", f"{label}: check design source")
            else:
                check(dimension == "E", f"{label}: missing result")


def check_measurements(results):
    # These are spot checks against the source locations in docs/verification.md.
    shares = [item["value"] for item in results["brandner"]["data"]]
    check(shares == [92, 93], "Brandner: check shares among prey of known origin")
    growth = results["blonska"]["endpoints"]
    check(growth["length"]["unit"] == "mm" and growth["mass"]["unit"] == "g",
          "Błońska: check growth units")

    risk = results["beggel"]
    starts = {key: group["start"] for key, group in risk["groups"].items()}
    check(starts == {"nativeMixed": 20, "nativeSingle": 40, "invasiveMixed": 20},
          "Beggel: check initial prey counts")
    for comparison, baseline in [("trials", "nativeSingle"), ("species", "invasiveMixed")]:
        check(risk["comparisons"][comparison]["groups"] == ["nativeMixed", baseline],
              f"Beggel: check {comparison} baseline")
    for condition in ("shelter", "open"):
        observations = risk["conditions"][condition]["observations"]
        for group in starts:
            check(0 <= observations[group]["mean"] <= 100,
                  f"Beggel: {condition} / {group} outside 0–100%")
    check(risk["conditions"]["shelter"]["observations"]["nativeMixed"]["mean"] == 27.3,
          "Beggel: check the value shared by both comparisons")


def main():
    ids = [study["id"] for study in read("studies")]
    check(ids == ["brandner", "blonska", "beggel"], "Check study order in the matrix")
    records, passages = read("records"), read("passages")
    for study in ids:
        check_study(study, records[study], passages[study])
    check_comparisons(ids, passages, read("comparisons"))
    check_measurements(read("results"))
    count = sum(len(passages[study]["refs"]) for study in ids)
    print(f"Checked {count} references, H–O–C–E links, comparisons and selected measurements.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, IndexError, TypeError, OSError) as error:
        raise SystemExit(f"Check failed: {error}")
