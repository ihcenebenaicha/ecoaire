"""Rebuild or check the PDF overlay coordinates with PyMuPDF 1.26.6.

Line indices are zero-based nonempty PDF extraction lines, NOT printed line
numbers. Figure and table rectangles are measured in original PDF points.
Source keys stay stable even when the order of the links changes.
"""

from pathlib import Path
import json
import sys
import pymupdf

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data/passages.json"

# Key, dimension, PDF page, reader locator, explanation, line range or box.
SOURCES = {
    "brandner": [
        (
            "aim",
            "H",
            3,
            "Introduction · final paragraph",
            "The authors ask about invasive prey and propose generalist feeding as a reason for invasion success.",
            (2, 8),
        ),
        (
            "resource",
            "H",
            15,
            "Discussion · invasive prey",
            "The authors interpret introduced amphipods as a possible source of energy for invading gobies.",
            (54, 57),
        ),
        (
            "diet",
            "O",
            6,
            "Food importance · IFI",
            "The index combines the frequency of a prey item in guts with its estimated share of the volume.",
            [(0, 2), (9, 10)],
        ),
        (
            "river",
            "O",
            6,
            "Environmental importance · IEI",
            "The same calculation on bottom samples estimates the food available in the river.",
            (13, 18),
        ),
        (
            "site",
            "C",
            3,
            "Field sampling · opening paragraph",
            "Ten upper Danube stretches were sampled during two periods of 2010.",
            (11, 18),
        ),
        (
            "fish",
            "C",
            3,
            "Field sampling · fish collection",
            "The authors collected 235 bighead gobies and 283 round gobies.",
            (23, 26),
        ),
        (
            "bottom",
            "C",
            3,
            "Field sampling · benthic samples",
            "The 190 bottom samples describe prey availability.",
            (81, 85),
        ),
        (
            "known",
            "E",
            11,
            "Results · assigned origins",
            "The 92% and 93% shares exclude prey of unassigned origin. They measure food importance.",
            (28, 33),
        ),
        (
            "all",
            "E",
            11,
            "Results · all prey",
            "With unassigned prey included, the paper gives bounds for the invasive and native shares.",
            (15, 18),
        ),
        (
            "selection",
            "E",
            11,
            "Results · prey selection",
            "The authors detected no difference by origin between diet and availability.",
            (39, 49),
        ),
        (
            "fig6",
            "E",
            12,
            "Figure 6 · diet and availability",
            "Compare the two gobies with the river sample in each group. This figure includes unassigned prey.",
            (283, 53, 505, 270),
        ),
        (
            "limits",
            "E",
            15,
            "Discussion · food supply",
            "The authors also consider changes in river conditions that could favor both predator and prey.",
            (85, 94),
        ),
    ],
    "blonska": [
        (
            "aim",
            "H",
            1,
            "Summary · point 2",
            "The authors predict an effect of prey origin on preference and growth without specifying the direction.",
            (12, 17),
        ),
        (
            "questions",
            "H",
            2,
            "Introduction · questions i and ii",
            "The authors ask whether prey from the same region are preferred or more profitable. The second question continues in the right column.",
            [(55, 57), (58, 59)],
        ),
        (
            "choice",
            "O",
            3,
            "Experiment 1 · live prey",
            "Ten of each species were offered. The researchers counted prey eaten after three hours.",
            (45, 53),
        ),
        (
            "diet",
            "O",
            3,
            "Experiment 3 · three diets",
            "Two gammarids and chironomid larvae supplied the three diets.",
            (101, 104),
        ),
        (
            "growth",
            "O",
            3,
            "Experiment 3 · measurement",
            "The team measured and weighed each fish before and after four weeks. Each diet began with 24 fish.",
            (116, 127),
        ),
        (
            "survivors",
            "O",
            4,
            "Experiment 3 · inclusion",
            "Only survivors entered the growth analysis. The three groups retained 14, 15 and 18 fish, respectively.",
            (0, 5),
        ),
        (
            "fish",
            "C",
            2,
            "Study animals · racer goby",
            "Racer gobies came from Włocławek Reservoir on the lower Vistula in Poland.",
            (62, 71),
        ),
        (
            "tank",
            "C",
            3,
            "Experiment 3 · tank conditions",
            "Growth trials ran in July 2014 at 22–24 °C.",
            (96, 101),
        ),
        (
            "prey",
            "C",
            1,
            "Summary · prey species",
            "G. fossarum was native. D. villosus and P. robustoides were introduced.",
            (12, 14),
        ),
        (
            "preference",
            "E",
            4,
            "Experiment 1 · prey preference",
            "The native gammarid was preferred in both native–invasive pairings.",
            (70, 73),
        ),
        (
            "table1",
            "E",
            4,
            "Table 1 · prey species effects",
            "The species effects for the two native–invasive pairings are reported separately.",
            (47, 524, 559, 671),
        ),
        (
            "fig1",
            "E",
            5,
            "Figure 1 · prey consumed",
            "Panels b and c show comparisons with native G. fossarum. Panel a compares the two invaders.",
            (38, 51, 284, 603),
        ),
        (
            "length",
            "E",
            5,
            "Figure 2a · length gain",
            "All three diets show some length gain. The native diet has a larger mean gain than D. villosus.",
            (333, 52, 518, 229),
        ),
        (
            "mass",
            "E",
            5,
            "Figure 2b · mass change",
            "The mean change falls below zero on the D. villosus diet. The native diet shows a gain.",
            (333, 234, 518, 447),
        ),
        (
            "tests",
            "E",
            5,
            "Experiment 3 · F tests",
            "These are overall tests across three diets. The mass p-value continues onto the next page.",
            (13, 18),
        ),
        (
            "gains",
            "E",
            6,
            "Experiment 3 · results",
            "The growth comparison favors native prey and chironomid larvae over D. villosus.",
            (0, 3),
        ),
        (
            "loss",
            "E",
            7,
            "Discussion · weight loss",
            "The authors discuss the small length gain and weight loss on the invasive diet.",
            (2, 6),
        ),
        (
            "limits",
            "E",
            7,
            "Discussion · limits",
            "The authors question a dietary benefit here and leave the community-level hypothesis open.",
            (85, 91),
        ),
        (
            "caption",
            "E",
            5,
            "Figure 2 · caption",
            "The authors report mean growth with standard errors. Letters identify the diet comparisons.",
            (123, 126),
        ),
    ],
    "beggel": [
        (
            "choice",
            "H",
            2,
            "Background · hypothesis i",
            "The first prediction concerns a preference for indigenous amphipods.",
            (74, 76),
        ),
        (
            "risk",
            "H",
            2,
            "Background · hypothesis ii",
            "The second prediction concerns an increase in the native amphipod’s risk when the invasive amphipod is present.",
            (77, 80),
        ),
        (
            "groups",
            "O",
            3,
            "Predation experiments · groups",
            "There were 40 prey per aquarium. In mixed trials, 20 were native and 20 invasive. The charts use the matched size class.",
            (84, 89),
        ),
        (
            "time",
            "O",
            4,
            "Predation experiments · duration",
            "The fish fed for three hours after a one-hour settling period for prey.",
            (6, 13),
        ),
        (
            "ratio",
            "O",
            4,
            "Statistical analysis · ratios",
            "Consumption ratios permit a comparison across prey species and size classes.",
            (60, 62),
        ),
        (
            "fish",
            "C",
            2,
            "Test species · collection",
            "The round gobies came from Bad Abbach on the upper Danube in Germany.",
            (83, 85),
        ),
        (
            "dates",
            "C",
            3,
            "Test species · dates",
            "Collection and testing took place in August and September 2012.",
            (18, 20),
        ),
        (
            "shelter",
            "C",
            3,
            "Test conditions · shelter",
            "Pebbles provided shelter for amphipods in one treatment. Both treatments included a clay tube for the goby.",
            (38, 42),
        ),
        (
            "species",
            "E",
            7,
            "Mixed trials · preference",
            "The goby preferred native G. pulex in mixed tanks. The numerical comparisons follow on page 8.",
            (15, 18),
        ),
        (
            "mixed",
            "E",
            6,
            "Results · with shelter",
            "With pebbles, 27.3% of native prey were eaten in mixed trials versus 8.6% in native-only trials.",
            (18, 23),
        ),
        (
            "open",
            "E",
            6,
            "Results · without shelter",
            "The means were 58.2% and 37.0%. The reported test did not resolve this difference.",
            (13, 17),
        ),
        (
            "pairOpen",
            "E",
            8,
            "Mixed trials · without shelter",
            "Without pebbles, gobies ate 58.2% of native prey and 16.4% of invasive prey in mixed trials.",
            (9, 14),
        ),
        (
            "pairCover",
            "E",
            8,
            "Mixed trials · with shelter",
            "With pebbles, gobies ate 27.3% of native prey and 6.8% of invasive prey in mixed trials.",
            (17, 22),
        ),
        (
            "fig2a",
            "E",
            7,
            "Figure 2a · without shelter",
            "White boxes show single-species trials. Grey boxes show mixed trials. The app plots the means reported in the text.",
            (59, 88, 288, 331),
        ),
        (
            "fig2b",
            "E",
            7,
            "Figure 2b · with shelter",
            "Compare the first two boxes for native prey across trial types, or the two grey boxes across species.",
            (59, 332, 288, 570),
        ),
        (
            "table3",
            "E",
            6,
            "Table 3 · interaction",
            "The table reports p = 0.016 for the interaction between trial type and shelter.",
            (303, 85, 542, 264),
        ),
        (
            "interaction",
            "E",
            6,
            "Results · interaction",
            "The prose gives p = 0.03 for the interaction. The app preserves both reports.",
            (10, 13),
        ),
        (
            "conclusion",
            "E",
            11,
            "Conclusions · native risk",
            "The authors interpret feeding and behavior together as increasing risk to native prey.",
            (94, 99),
        ),
    ],
}


def line_boxes(page, intervals):
    lines = [
        line
        for b in page.get_text("dict", flags=0)["blocks"]
        for line in b.get("lines", [])
        if "".join(s["text"] for s in line["spans"]).strip()
    ]
    boxes = []
    for first, last in intervals:
        for i in range(first, last + 1):
            line = lines[i]
            box = pymupdf.Rect(line["bbox"])
            # Font bounding boxes can overlap the next line, particularly
            # around F statistics and subscripts. Use the main text baseline.
            run = max(line["spans"], key=lambda span: len(span["text"].strip()))
            baseline = run["origin"][1]
            box.y0 = baseline - 0.81 * run["size"]
            box.y1 = baseline + 0.235 * run["size"]
            if boxes and abs(box.y0 - boxes[-1].y0) < 2.5 and box.x0 > boxes[-1].x0:
                boxes[-1] |= box
            else:
                boxes.append(box)
    return boxes


def extract(study):
    with pymupdf.open(ROOT / "papers" / f"{study}.pdf") as pdf:
        refs = {}
        for n, (slug, facet, p, title, note, location) in enumerate(SOURCES[study], 1):
            page = pdf[p - 1]
            area = len(location) == 4
            boxes = (
                [pymupdf.Rect(location)]
                if area
                else line_boxes(
                    page, location if isinstance(location, list) else [location]
                )
            )
            w, h = page.rect.width, page.rect.height
            assert slug not in refs and all(page.rect.contains(r) for r in boxes)
            refs[slug] = dict(
                n=n,
                facet=facet,
                page=p,
                printed=p + 2186 if study == "blonska" else p,
                title=title,
                note=note,
                area=area,
                boxes=[
                    [
                        round(100 * v / scale, 3)
                        for v, scale in zip(
                            (r.x0, r.y0, r.width, r.height), (w, h, w, h)
                        )
                    ]
                    for r in boxes
                ],
            )
        return dict(pages=len(pdf), refs=refs)


if __name__ == "__main__":
    data = {study: extract(study) for study in SOURCES}
    if "--check" in sys.argv:
        assert data == json.loads(OUT.read_text()), "Recheck PDF coordinates"
    else:
        OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print("Verified", sum(len(x["refs"]) for x in data.values()), "source locations")
