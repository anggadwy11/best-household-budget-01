# take-shots.py — renders the site's own pages in headless Chromium and
# saves the four competition screenshots. JPEG at quality 82 keeps each
# file far under the gate's 256 KiB cap while staying crisp at the
# judge's contact-sheet size. Run: pw python take-shots.py
import json
import pathlib

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).parent
SHOTS = json.loads((ROOT / "shots.json").read_text())
BASE = "http://localhost:8091/"

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for shot in SHOTS:
        page = browser.new_page(viewport=shot["viewport"])
        page.goto(BASE + shot["path"], wait_until="networkidle")
        page.wait_for_timeout(350)
        page.screenshot(
            path=str(ROOT / "screenshots" / shot["file"]),
            type="jpeg",
            quality=82,
        )
        page.close()
    browser.close()

for shot in SHOTS:
    target = ROOT / "screenshots" / shot["file"]
    print(shot["file"], target.stat().st_size, "bytes")
