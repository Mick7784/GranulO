"""Teste les ressources réelles du firmware sur une origine locale reconnue par Chrome."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "components/granulo_web"))
from pages import ASSETS, asset_bytes, build_page

dashboard, policy = build_page(root / "pellet.js", True)
assets = {"/" + name: (mime, asset_bytes(name)) for name, mime in ASSETS}
state = dict(admin=False, r=0.62, c=15, t=20, e=60, f=10, d=28, kg=9.6, p=64, q=100, ok=True)


class Card(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        # Le navigateur doit pouvoir renouveler son authentification après installation.
        if self.path in ("/", "/state") and not self.headers.get("Authorization", "").startswith("Digest "):
            self.send_response(401)
            self.send_header("WWW-Authenticate", 'Digest realm="GranulO", qop="auth", nonce="test"')
            self.end_headers()
            return
        if self.path == "/":
            mime, data = "text/html; charset=utf-8", dashboard.encode()
        elif self.path == "/state":
            mime, data = "application/json", json.dumps(state).encode()
        elif self.path in assets:
            mime, data = assets[self.path]
        else:
            self.send_error(404)
            return
        self.send_response(200)
        if self.path == "/":
            self.send_header("Content-Security-Policy", policy)
        self.send_header("Content-Type", mime)
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def check(browser, url):
    errors = []
    credentials = {"username": "lecture", "password": "simule"}
    for platform, visible, hidden in [("iPhone", "ios", "android"), ("Android", "android", "ios")]:
        page = browser.new_page(viewport={"width": 320, "height": 568}, is_mobile=True,
                                has_touch=True, user_agent=f"Mozilla/5.0 ({platform})", http_credentials=credentials)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url)
        expect(page.locator("#pct")).to_have_text("64")
        page.click("#install")
        expect(page.locator("#" + visible)).to_be_visible()
        expect(page.locator("#" + hidden)).to_be_hidden()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth && guide.scrollWidth <= guide.clientWidth")
        page.click("#guide button")
        expect(page.locator("#guide")).to_be_hidden()
        page.close()

    # Un contexte privé ne peut pas installer une application.
    page = pw.chromium.launch_persistent_context("", channel="chrome", headless=True, http_credentials=credentials,
                                                 viewport={"width": 390, "height": 720}).new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    client = page.context.new_cdp_session(page)
    client.send("Page.enable")
    page.goto(url)
    expect(page.locator("#install")).to_be_visible()
    page.wait_for_function("navigator.serviceWorker.getRegistration().then(r => !!r?.active)", timeout=10000)
    page.reload()
    assert page.evaluate("!!navigator.serviceWorker.controller")
    manifest = client.send("Page.getAppManifest")
    assert not manifest["errors"], manifest["errors"]
    app = json.loads(manifest["data"])
    assert app["display"] == "standalone" and app["start_url"] == app["scope"] == app["id"] == "/"
    assert {icon["sizes"] for icon in app["icons"]} == {"192x192", "512x512"}
    for icon in app["icons"]:
        dimensions = page.evaluate("""async src => {
          const img = new Image(); img.src = src; await img.decode();
          return img.width + 'x' + img.height;
        }""", icon["src"])
        assert dimensions == icon["sizes"]
    issues = client.send("Page.getInstallabilityErrors")["installabilityErrors"]
    assert not issues, issues
    page.evaluate("""() => {
      const event = new Event('beforeinstallprompt', {cancelable: true});
      event.prompt = async () => { window.promptCalled = true; };
      window.dispatchEvent(event);
    }""")
    expect(page.locator("#installLabel")).to_have_text("Installer GranulO")
    page.click("#install")
    assert page.evaluate("window.promptCalled")
    page.evaluate("window.dispatchEvent(new Event('appinstalled'))")
    expect(page.locator("#install")).to_be_hidden()
    page.context.set_offline(True)
    page.reload()
    expect(page.locator("h2")).to_have_text("Carte inaccessible")
    assert page.locator("h1 img").evaluate("img => img.naturalWidth") == 192
    assert not page.locator("#pct, #tech").count()
    assert page.evaluate("caches.keys()") == []
    page.context.set_offline(False)
    state["p"] = 48
    page.click("a")
    expect(page.locator("#pct")).to_have_text("48")
    page.add_init_script("Object.defineProperty(navigator, 'standalone', {value: true})")
    page.reload()
    expect(page.locator("#pct")).to_have_text("48")
    expect(page.locator("#install")).to_be_hidden()
    expect(page.locator("#adminLink")).to_be_visible()
    assert not errors, errors
    page.context.close()


with ThreadingHTTPServer(("127.0.0.1", 0), Card) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        check(browser, f"http://127.0.0.1:{server.server_port}/")
        browser.close()
    finally:
        server.shutdown()
