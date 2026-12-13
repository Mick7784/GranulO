"""Teste la démonstration locale dans Chrome sans connexion à une carte."""

from pathlib import Path
from playwright.sync_api import expect, sync_playwright


with sync_playwright() as pw:
    navigateur = pw.chromium.launch(channel="chrome", headless=True)
    page = navigateur.new_page(offline=True)
    erreurs = []
    page.on("pageerror", lambda erreur: erreurs.append(str(erreur)))
    page.on("dialog", lambda dialogue: dialogue.accept())
    page.goto((Path(__file__).resolve().parents[1] / "apercu.html").as_uri())
    expect(page.locator("#pct")).to_have_text("64")
    expect(page.locator("#install")).to_be_hidden()
    expect(page.locator("#adminLink")).to_be_hidden()
    assert not page.locator('link[rel="manifest"]').count()
    expect(page.locator("#hours")).to_have_text("15 h 29")
    assert page.locator("h1 img").evaluate("img => img.naturalWidth") == 192
    for period in ("week", "day"):
        page.click("#" + period)
        expect(page.locator("#chart svg")).to_be_visible()
    for largeur in [320, 390, 768, 940, 1280]:
        page.set_viewport_size({"width": largeur, "height": 800})
        for onglet in ["#setup", "#view"]:
            page.click(onglet)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), largeur
        assert page.evaluate("""() => {
            const tank = document.querySelector('.hero').getBoundingClientRect();
            const chart = document.querySelector('.trend').getBoundingClientRect();
            return innerWidth >= 940 ? tank.right <= chart.left : tank.bottom <= chart.top;
        }"""), largeur

    for niveau, statut in [(21, "Niveau suffisant"), (20, "Niveau bas"), (0, "Réserve atteinte")]:
        page.fill("#simulation", str(niveau))
        expect(page.locator("#status")).to_have_text(statut)
    page.fill("#simulation", "64")
    page.click("#setup")
    page.fill("#rate", "0.8")
    page.click("#saveRate")
    page.click("#view")
    expect(page.locator("#hours")).to_have_text("12 h 00")
    assert not erreurs, erreurs
    navigateur.close()
