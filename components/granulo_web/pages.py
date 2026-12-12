"""Génération commune au firmware et aux tests navigateur."""

import base64
import hashlib
from pathlib import Path


MOBILE = Path(__file__).with_name("mobile")
ASSETS = (
    ("manifest.webmanifest", "application/manifest+json"),
    ("icon-192.png", "image/png"),
    ("icon-512.png", "image/png"),
    ("sw.js", "text/javascript; charset=utf-8"),
)


def build_page(path, dashboard):
    source = path.read_text(encoding="utf-8")
    resources = "img-src data:; "
    if dashboard:
        source = ('''<!doctype html><html lang="fr"><head><meta charset="utf-8">
<title>GranulO</title>
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" sizes="192x192" href="/icon-192.png">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<meta name="apple-mobile-web-app-title" content="GranulO">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
</head><body><script>''' + source + '</script></body></html>')
        resources = "img-src 'self' data:; manifest-src 'self'; worker-src 'self'; "
    script = source.split("<script>")[1].split("</script>")[0]
    digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
    policy = (f"default-src 'none'; script-src 'sha256-{digest}'; style-src 'unsafe-inline'; "
              f"{resources}connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    return source, policy
