"""Browser regression checks. Optional flags can capture README images or target a live URL."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def visit(page, base, path):
    page.goto(base + "#/" + path)
    page.wait_for_function("() => document.querySelector('main h1') !== null")
    page.evaluate("document.fonts.ready")


def test_app(browser, base, capture):
    page = browser.new_page(
        viewport={"width": 1440, "height": 940}, reduced_motion="reduce"
    )
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "response",
        lambda r: errors.append(f"{r.status} {r.url}") if r.status >= 400 else None,
    )
    visit(page, base, "explore")
    expect(page.locator(".node")).to_have_count(3)
    expect(page.locator(".edge")).to_have_count(3)
    expect(page.locator(".node[aria-current]")).to_contain_text("Błońska")
    assert page.locator(".illustration").evaluate("img=>img.naturalWidth>0")
    if capture:
        page.screenshot(path=ROOT / "docs/explore.jpg", quality=92, full_page=True)
    for name in ["brandner", "beggel", "blonska"]:
        page.locator(f"[data-study={name}]").click()
        expect(page.locator(".node[aria-current]")).to_have_attribute(
            "data-study", name
        )
        for key in ["O", "C", "E", "H"]:
            btn = page.locator(f"[data-facet={key}]")
            btn.focus()
            page.keyboard.press("Enter")
            cite = page.locator(f"#facet-{key} .cite")
            cite.click()
            expect(page.locator("dialog")).to_be_visible()
            expect(page.locator("dialog .locators li").first).to_be_visible()
            expect(page.locator("dialog .reference a")).to_have_attribute(
                "target", "_blank"
            )
            page.keyboard.press("Escape")
            expect(cite).to_be_focused()
    page.locator(".edge-0").click()
    expect(page.locator("h1")).to_contain_text("Who benefits")
    page.locator("[data-highlight]").click()
    expect(page.locator(".highlight")).to_have_count(2)
    page.reload()
    expect(page.locator(".highlight")).to_have_count(2)
    if capture:
        page.screenshot(path=ROOT / "docs/compare.jpg", quality=90, full_page=True)
    for pair in ["brandner/blonska", "brandner/beggel", "all"]:
        page.locator(f'.pairs a[href*="{pair}"]').click()
        expect(page.locator(".comparison .cite")).to_have_count(
            12 if pair == "all" else 8
        )
    page.locator('header a[href="#/evidence"]').click()
    expect(page.locator(".matrix-row button")).to_have_count(15)
    for button in page.locator(".matrix-row button").all():
        button.click()
        expect(page.locator("dialog .callout")).to_be_visible()
        page.keyboard.press("Escape")
    page.locator('.toolbar a[href*="beggel"]').click()
    expect(page.locator(".bar b")).to_have_text(["27.3%", "8.6%", "58.2%", "37.0%"])
    if capture:
        page.screenshot(path=ROOT / "docs/evidence.jpg", quality=90, full_page=True)
    page.get_by_text("Compare species", exact=True).click()
    expect(page.locator(".bar b")).to_have_text(["27.3%", "6.8%", "58.2%", "16.4%"])
    page.locator("summary").first.click()
    expect(page.locator("table")).to_contain_text("18.2")
    page.go_back()
    expect(page.locator(".bar b").nth(1)).to_have_text("8.6%")
    page.locator('.toolbar a[href*="blonska"]').click()
    page.get_by_text("Mass change · g", exact=True).click()
    expect(page.locator(".metric")).to_contain_text("38.91")
    page.locator('.toolbar a[href*="brandner"]').click()
    expect(page.locator(".bar b")).to_have_text(["92%", "93%"])
    page.get_by_text("All prey", exact=True).click()
    expect(page.locator(".thresholds")).to_contain_text(">45%")
    page.locator('header a[href="#/methods"]').click()
    page.locator("details").first.locator("summary").click()
    expect(page.locator(".counts")).to_contain_text("(47)")
    page.locator("header .btn").click()
    for i in range(1, 5):
        expect(page.locator(".guide .kicker")).to_contain_text(f"{i} of 4")
        if i == 3:
            page.get_by_text("Compare species", exact=True).click()
            expect(page.locator(".bar b").nth(1)).to_have_text("6.8%")
        page.locator(".guide .primary").click()
    expect(page.locator(".matrix")).to_be_visible()
    page.locator("header .btn").click()
    page.locator("[data-exit]").click()
    expect(page.locator(".guide")).to_have_count(0)
    visit(page, base, "compare/missing")
    expect(page.locator(".study-map")).to_be_visible()

    for width in [320, 360, 390, 768, 1024, 1100, 1440]:
        page.set_viewport_size({"width": width, "height": 844})
        for path in [
            "explore/blonska",
            "compare/all",
            "compare/blonska/beggel",
            "evidence/matrix",
            "evidence/beggel",
            "evidence/blonska",
            "evidence/brandner",
            "methods",
        ]:
            visit(page, base, path)
            page.wait_for_timeout(60)
            assert page.evaluate(
                "document.body.scrollWidth <= document.body.clientWidth + 1"
            ), (width, path)
            if path == "explore/blonska" and width == 390:
                if capture:
                    page.screenshot(path=ROOT / "docs/mobile.jpg", quality=92)
                page.locator("[data-study=beggel]").click()
                expect(page.locator("#details")).to_be_in_viewport()
                page.locator(".facet-body:visible .cite").click()
                expect(page.locator("dialog")).to_be_visible()
                page.keyboard.press("Escape")
    assert not errors, errors
    page.close()
    print("All interface, source, chart, navigation and responsive checks passed.")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", help="Site root with a trailing slash, or file URL")
    parser.add_argument(
        "--screenshots", action="store_true", help="Regenerate docs/*.jpg"
    )
    args = parser.parse_args()
    base = args.url
    if not base:
        # Bind only to loopback and serve only this repository.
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
            test_app(browser, base, args.screenshots)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
