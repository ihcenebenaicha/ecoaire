"""Browser checks for the study map, guide, charts, reader, exports and deep links."""

import argparse
import csv
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
DOCS = json.loads((ROOT / "data/passages.json").read_text())


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def visit(page, base, path):
    page.goto(base + "#/" + path)
    page.wait_for_function("() => document.querySelector('main h1') !== null")
    page.evaluate("document.fonts.ready")


def check_reader(page, code):
    study, key = code.split(".")
    ref = DOCS[study]["refs"][key]
    expect(page.locator(".location")).to_have_value(code)
    expect(page.locator(".sheet")).to_have_attribute("data-page", str(ref["page"]))
    expect(page.locator(".marked")).to_have_count(len(ref["boxes"]))
    expect(page.locator(".marked").first).to_be_in_viewport()
    expect(page.locator(".paper-note")).to_contain_text(ref["title"])
    expect(page.locator("#source")).to_have_class("tint-" + ref["facet"])
    assert page.locator(".sheet [role=img]").evaluate(
        "c => (c.naturalWidth || c.width) > 250 && (c.naturalHeight || c.height) > 300"
    )


def test_brandner_15(browser, base):
    """Check the text behind the marks even when one rendering path fails."""
    for fallback, width in [(False, 1440), (False, 390), (True, 1280)]:
        page = browser.new_page(viewport={"width": width, "height": 850})
        blocked = "**/assets/brandner-p15.webp*" if fallback else "**/vendor/pdfjs/*"
        page.route(blocked, lambda route: route.abort())
        visit(page, base, "explore/brandner")
        for key in ["resource", "limits"]:
            code = "brandner." + key
            page.locator(f'[data-source="{code}"]').click()
            check_reader(page, code)
            expect(page.locator(".sheet canvas" if fallback else ".sheet img")).to_be_visible()
            expect(page.locator(".marked").last).to_be_in_viewport()
            expect(page.locator("[data-original]")).to_have_attribute(
                "href", "papers/brandner.pdf#page=15"
            )
            # A correctly sized blank surface used to pass the geometry check.
            boxes = DOCS["brandner"]["refs"][key]["boxes"]
            assert page.locator(".sheet [role=img]").evaluate(
                """(surface, lines) => {
                    const w = surface.naturalWidth || surface.width;
                    const h = surface.naturalHeight || surface.height;
                    const canvas = document.createElement('canvas');
                    canvas.width = 256;
                    canvas.height = 20;
                    const ctx = canvas.getContext('2d', {willReadFrequently: true});
                    return lines.every(([x, y, dx, dy]) => {
                        ctx.drawImage(surface, w*x/100, h*y/100, w*dx/100, h*dy/100,
                                      0, 0, 256, 20);
                        const pixels = ctx.getImageData(0, 0, 256, 20).data;
                        let ink = 0;
                        for (let i = 0; i < pixels.length; i += 4)
                            if (pixels[i+3] > 200 && pixels[i] < 175) ink++;
                        return ink > 100 && ink < 4000;
                    });
                }""", boxes
            ), code
            page.keyboard.press("Escape")
        page.close()
    print("Brandner 30 and 31 passed with the PDF renderer or page image unavailable.", flush=True)


def test_app(browser, base, capture):
    page = browser.new_page(
        viewport={"width": 1440, "height": 920}, reduced_motion="reduce"
    )
    page.set_default_timeout(12000)
    expect.set_options(timeout=12000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "response",
        lambda r: (
            errors.append(str(r.status) + " " + r.url) if r.status >= 400 else None
        ),
    )
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

    def photo(name, full=True):
        if capture:
            page.screenshot(path=ROOT / f"docs/{name}.jpg", quality=90, full_page=full)

    visit(page, base, "explore")
    expect(page.locator("nav a")).to_have_count(2)
    expect(page.locator(".invite")).to_be_visible()
    page.locator(".invite a").click()
    for stop in range(1, 6):
        expect(page.locator(".guide")).to_contain_text(f"{stop} of 5")
        if stop == 4:
            page.locator(".result-page .tabs a").last.click()
            expect(page.locator(".dot strong")).to_have_text(
                ["27.3%", "6.8%", "58.2%", "16.4%"]
            )
        page.locator(".guide .primary").click()
    expect(page.locator(".guide")).to_have_count(0)
    page.reload()
    expect(page.locator(".node")).to_have_count(3)
    expect(page.locator(".edge")).to_have_count(3)
    expect(page.locator(".invite")).to_have_count(0)
    assert page.locator(".illustration").evaluate("img=>img.naturalWidth>0")
    photo("explore")
    records = json.loads((ROOT / "data/records.json").read_text())
    for study, doc in DOCS.items():
        page.locator(f'[data-study="{study}"]').click()
        expect(page.locator(".facet")).to_have_count(4)
        if study == "brandner":
            photo("study")
        for facet in "HOCE":
            items = records[study][facet]["parts"]
            rendered = page.locator(f"#facet-{facet} .record-item")
            expect(rendered).to_have_count(len(items))
            expect(rendered).to_contain_text([row[0] for row in items])
            cite = page.locator(f"#facet-{facet} .cite").first
            cite.focus()
            page.keyboard.press("Enter")
            check_reader(page, cite.get_attribute("data-source"))
            if study == "brandner" and facet == "C":
                photo("reader", False)
                page.reload()
                check_reader(page, "brandner.site")
                page.locator("[data-next]").click()
                expect(page.locator(".sheet")).to_have_attribute("data-page", "4")
                expect(page.locator(".marked")).to_have_count(0)
                page.locator("[data-return]").click()
                check_reader(page, "brandner.site")
                page.locator("[data-in]").click()
                expect(page.locator("[data-zoom]")).to_have_text("200%")
                page.locator("[data-zoom]").click()
                expect(page.locator("[data-zoom]")).to_have_text("100%")
            page.keyboard.press("Escape")
            expect(cite).to_be_focused()
        page.locator(".facet .cite").first.click()
        for key in doc["refs"]:
            code = study + "." + key
            page.locator(".location").select_option(code)
            check_reader(page, code)
            if code == "blonska.questions":
                page.locator("[data-continue]").click()
                expect(page.locator(".marked").last).to_be_in_viewport()
        page.locator("[data-close]").click()
        page.locator(".trail a").first.click()
        print(study, "verified", len(doc["refs"]), "locations", flush=True)

    for i in range(3):
        page.locator(f".edge-{i}").click()
        expect(page.locator(".compare-side")).to_have_count(2)
        expect(page.locator(".finding")).to_have_count(4)
        if i == 0:
            photo("compare")
        page.locator(".trail a").last.click()
        expect(page.locator("tbody tr")).to_have_count(4)
        expect(page.locator("thead th")).to_have_count(3)
        visit(page, base, "explore")
    page.locator(".map-head a").click()
    expect(page.locator("thead th")).to_have_count(4)
    with page.expect_download() as save:
        page.locator("[data-export]").click()
    with save.value.path().open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.reader(stream))
        assert len(rows) == 10 and all(len(r) == 4 for r in rows)
        assert all("ref=" in s for s in rows[2][1:])
        for col, study in enumerate(DOCS, 1):
            for i, dim in enumerate("HOCE"):
                parts = records[study][dim]["parts"]
                assert rows[2*i+1][col].splitlines() == [part[0] for part in parts]
                links = rows[2*i+2][col].splitlines()
                expected = [(text.split(" · ")[0], ref) for text, *refs in parts for ref in refs]
                assert len(links) == len(expected)
                for line, (label, ref) in zip(links, expected):
                    assert line.startswith(label + " · ") and line.endswith(f"ref={study}.{ref}")
    page.locator('header a[href="#/evidence"]').click()
    expect(page.locator("[data-claim]")).to_have_count(15)
    for button in page.locator(".matrix button").all():
        button.click()
        check_reader(page, button.get_attribute("data-source"))
        if button.get_attribute("data-origin"):
            expect(page.locator(".paper-note")).to_contain_text(
                "How we formed this claim"
            )
        else:
            expect(page.locator(".paper-note")).to_contain_text(
                button.locator(".result").inner_text()
            )
        page.keyboard.press("Escape")

    page.locator(".evidence-top a").last.click()
    expect(page.locator(".dot strong")).to_have_text(
        ["27.3%", "8.6%", "58.2%", "37.0%"]
    )
    photo("evidence")
    page.locator(".result-page .tabs a").last.click()
    expect(page.locator(".dot strong")).to_have_text(
        ["27.3%", "6.8%", "58.2%", "16.4%"]
    )
    page.go_back()
    expect(page.locator(".dot strong").nth(1)).to_have_text("8.6%")
    visit(page, base, "evidence/blonska")
    expect(page.locator(".original-plot canvas")).to_be_visible()
    page.locator(".result-page .tabs a").last.click()
    expect(page.locator("[data-crop=mass] canvas")).to_be_visible()
    page.locator(".figure-view").click()
    check_reader(page, "blonska.mass")
    page.keyboard.press("Escape")
    visit(page, base, "evidence/brandner")
    expect(page.locator(".ring strong")).to_have_text(["92%", "93%"])
    page.locator(".result-page .tabs a").last.click()
    expect(page.locator(".bounds")).to_contain_text(">45%")
    visit(page, base, "compare/missing")
    expect(page.locator(".map-inner")).to_be_visible()

    for width in [320, 360, 390, 600, 768, 861, 1024, 1280, 1440]:
        page.set_viewport_size({"width": width, "height": 844})
        for path in [
            "explore",
            "explore/beggel",
            "compare/blonska/beggel",
            "table/all",
            "evidence/matrix",
            "evidence/beggel",
            "evidence/blonska",
            "evidence/brandner",
            "guide/1",
            "guide/2",
        ]:
            visit(page, base, path)
            page.wait_for_timeout(55)
            assert page.evaluate(
                "document.body.scrollWidth <= document.body.clientWidth+1"
            ), (width, path)
            if path == "explore":
                assert page.locator(".node").evaluate_all(
                    "nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+2)"
                ), width
                if width == 390:
                    photo("mobile")
            if path == "explore/beggel":
                page.locator('[data-source="beggel.mixed"]').click()
                check_reader(page, "beggel.mixed")
                assert page.evaluate(
                    "document.body.scrollWidth <= document.body.clientWidth+1"
                ), width
                assert page.locator("#workspace").evaluate("e=>e.inert") == (
                    width <= 860
                )
                page.keyboard.press("Escape")
    assert not errors, errors[:4]
    page.close()
    print(
        "Guide, references, matrix, charts, CSV, deep links and nine screen widths passed."
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", help="Site root with a trailing slash")
    parser.add_argument(
        "--screenshots", action="store_true", help="Regenerate docs/*.jpg"
    )
    args = parser.parse_args()
    base = args.url
    if not base:
        server = ThreadingHTTPServer(
            ("127.0.0.1", 0), partial(QuietServer, directory=str(ROOT))
        )
        Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_port}/"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH") or None
        )
        try:
            test_brandner_15(browser, base)
            test_app(browser, base, args.screenshots)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
