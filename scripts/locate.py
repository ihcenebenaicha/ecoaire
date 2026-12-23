"""Rebuild or check the PDF overlay coordinates with PyMuPDF 1.26.6.

Line indices are zero-based nonempty PDF extraction lines, NOT printed line
numbers. Text spans specify first and last line plus optional inclusive start
and end strings on those lines. Figure and table rectangles are measured in original PDF points.
Source keys stay stable even when the order of the links changes.
"""

from pathlib import Path
import json
import sys
import pymupdf

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data/passages.json"

SOURCES = json.loads((ROOT / "scripts/anchors.json").read_text(encoding="utf-8"))


def text_lines(page):
    """Retain the coordinates of each glyph, including ligatures and accents."""
    result = []
    for block in page.get_text("rawdict", flags=0)["blocks"]:
        for line in block.get("lines", []):
            chars = [(ch, span["size"]) for span in line["spans"] for ch in span["chars"]]
            text = "".join(ch["c"] for ch, _ in chars)
            if text.strip():
                result.append((text, chars))
    return result


def line_boxes(lines, intervals):
    boxes = []
    for first, last, start, end in intervals:
        for i in range(first, last + 1):
            text, chars = lines[i]
            lo = text.index(start) if i == first and start else 0
            hi = text.index(end, lo) + len(end) if i == last and end else len(text)
            glyphs = [(ch, size) for ch, size in chars[lo:hi] if ch["c"].strip()]
            if not glyphs:
                raise ValueError(f"Empty selection on line {i}")
            # Baselines keep the underline clear of the line below. Join adjacent
            # PDF runs only on the same baseline, never across a column or gap.
            main, size = max(glyphs, key=lambda g: g[1])
            baseline = main["origin"][1]
            box = pymupdf.Rect(min(ch["bbox"][0] for ch, _ in glyphs),
                               baseline - 0.81 * size,
                               max(ch["bbox"][2] for ch, _ in glyphs),
                               baseline + 0.235 * size)
            if (boxes and abs(box.y0 - boxes[-1].y0) < 2.5
                    and -1 < box.x0 - boxes[-1].x1 < size * 2):
                boxes[-1] |= box
            else:
                boxes.append(box)
    return boxes


def extract(study):
    with pymupdf.open(ROOT / "papers" / f"{study}.pdf") as pdf:
        refs = {}
        by_page = {}
        for n, (slug, facet, p, title, note, location) in enumerate(SOURCES[study], 1):
            page = pdf[p - 1]
            area = isinstance(location[0], (float, int))
            try:
                if area:
                    boxes = [pymupdf.Rect(location)]
                else:
                    if p not in by_page:
                        by_page[p] = text_lines(page)
                    boxes = line_boxes(by_page[p], location)
            except (ValueError, IndexError) as err:
                raise ValueError(f"Invalid source {study}.{slug} on p. {p} {location}") from err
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
    if sys.argv[1:] == ["--check"]:
        if data != json.loads(OUT.read_text(encoding="utf-8")):
            raise SystemExit("Recheck PDF coordinates")
    elif len(sys.argv) == 1:
        OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    else:
        raise SystemExit("Usage: python scripts/locate.py [--check]")
    print("Verified", sum(len(x["refs"]) for x in data.values()), "source locations")
