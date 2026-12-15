"""Rendu des pages intégrées, avec réponses simulées et sans appareil connecté."""

from pathlib import Path
import sys
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
component = root / "components/granulo_web"
sys.path.insert(0, str(component))
from pages import MOBILE, build_page
page_html = build_page(root / "pellet.js", True)
wifi_html = build_page(component / "wifi.html", False)


def serve(route, page):
    source, policy = page
    route.fulfill(body=source, content_type="text/html; charset=utf-8",
                  headers={"Content-Security-Policy": policy, "Referrer-Policy": "no-referrer",
                           "Cache-Control": "no-store", "X-Frame-Options": "DENY",
                           "X-Content-Type-Options": "nosniff"})


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width": 390, "height": 720})
    errors, writes = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    data = dict(admin=False, r=0.62, c=15, t=20, e=60, f=10, d=28, kg=9.6, p=64, q=100, ok=True)
    page.route("**/*", lambda route: route.abort())
    page.route("http://granulo.test/", lambda route: serve(route, page_html))
    page.route("http://granulo.test/state", lambda route: route.fulfill(json=data))
    page.route("http://granulo.test/icon-192.png", lambda route: route.fulfill(path=MOBILE / "icon-192.png"))

    def apply(route):
        assert route.request.method == "POST"
        assert route.request.headers["x-granulo"] == "1"
        assert route.request.headers["origin"] == "http://granulo.test"
        change = route.request.post_data_json
        writes.append(change)
        data.update(change)
        route.fulfill(status=202, body="")

    page.route("http://granulo.test/settings", apply)
    page.goto("http://granulo.test/")
    expect(page.locator("#pct")).to_have_text("64")
    expect(page.locator("#hint")).to_contain_text("Lecture seule")
    expect(page.locator("#setup")).to_be_hidden()
    expect(page.locator("#tech")).to_be_hidden()
    expect(page.locator("#saveRate")).to_be_disabled()
    page.click("#install")
    expect(page.locator("#guide")).to_be_visible()
    expect(page.locator("#installInfo")).to_contain_text("--pwa")
    expect(page.locator("#installLabel")).to_have_text("Créer un raccourci")
    page.click("#guide button")
    expect(page.locator("#guide")).to_be_hidden()
    assert not writes

    # L'onglet de consultation conserve ses droits pendant l'administration.
    page.context.route("http://granulo.test/admin/", lambda route: serve(route, page_html))
    admin_data = {**data, "admin": True}
    page.context.route("http://granulo.test/admin/state", lambda route: route.fulfill(json=admin_data))
    def save_admin(route):
        assert route.request.method == "POST"
        assert route.request.headers["x-granulo"] == "1"
        admin_data.update(route.request.post_data_json)
        route.fulfill(status=202, body="")
    page.context.route("http://granulo.test/admin/settings", save_admin)
    with page.expect_popup() as popup:
        page.click("#adminLink")
    admin = popup.value
    admin.on("dialog", lambda dialog: dialog.accept())
    admin.on("pageerror", lambda error: errors.append(str(error)))
    expect(admin).to_have_url("http://granulo.test/admin/")
    expect(admin.locator("#tech")).to_be_visible()
    expect(admin.locator("#adminLink")).to_be_hidden()
    expect(page.locator("#tech")).to_be_hidden()
    expect(page.locator("#saveRate")).to_be_disabled()
    admin.fill("#rate", "0.9")
    admin.click("#saveRate")
    expect(admin.locator("#note")).to_contain_text("confirmé")
    assert admin_data["r"] == 0.9
    admin.click("#view")
    expect(admin.locator("#home")).to_be_visible()
    admin.close()
    assert not writes

    data.update(admin=True, ssid="Maison", ip="192.168.1.42", signal=-62, drops=0)
    page.reload()
    expect(page.locator("#setup")).to_be_visible()
    expect(page.locator("#adminLink")).to_be_hidden()
    expect(page.locator("#install")).to_be_hidden()
    page.click("#setup")
    page.fill("#rate", "0.8")
    page.click("#saveRate")
    expect(page.locator("#note")).to_contain_text("confirmé")
    assert writes == [{"r": 0.8}]
    page.click("#view")
    expect(page.locator("#hours")).to_have_text("12 h 00")
    page.click("#setup")
    for field, button, value in [("capacity", "saveCap", "20"), ("alert", "saveAlert", "25")]:
        page.fill("#" + field, value)
        page.click("#" + button)
        expect(page.locator("#note")).to_contain_text("confirmé")
    page.click("#empty")
    expect(page.locator("#zero")).to_have_text("28 cm")
    data.update(d=12.4)
    expect(page.locator("#distance")).to_contain_text("12,4", timeout=8000)
    page.click("#full")
    expect(page.locator("#max")).to_have_text("12,5 cm")
    data.update(d=0.2)
    expect(page.locator("#distance")).to_contain_text("0,2", timeout=8000)
    page.click("#full")
    expect(page.locator("#max")).to_have_text("0 cm")
    assert writes == [{"r": 0.8}, {"c": 20}, {"t": 25}, {"e": 28}, {"f": 12.5}, {"f": 0}]
    data.update(ok=False)
    expect(page.locator("#empty")).to_be_disabled(timeout=8000)
    expect(page.locator("#full")).to_be_disabled()
    page.click("#view")
    for field in ("pct", "hours", "mass", "missing"):
        expect(page.locator("#" + field)).to_have_text("—")

    page.route("http://secours.test/wifi", lambda route: serve(route, wifi_html))
    page.goto("http://secours.test/wifi")
    expect(page.locator("#key")).to_have_attribute("type", "password")
    assert page.locator("h1 img").evaluate("img => img.naturalWidth") == 192
    assert not page.locator('#install, link[rel="manifest"]').count()
    assert page.locator("input[type=file]").count() == 0
    assert page.locator("input[name]").count() == 0
    assert not errors, errors
    browser.close()
