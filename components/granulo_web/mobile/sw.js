// Seule la navigation vers la jauge a une page de repli. Aucun cache de données.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.mode !== "navigate" ||
      request.url !== self.location.origin + "/") return;
  event.respondWith(fetch(request).catch(() => new Response(`<!doctype html>
    <html lang="fr"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>GranulO · Hors connexion</title>
    <style>
      body{margin:12vh auto;padding:0 24px;max-width:380px;background:#091710;color:#f5e3c5;font:16px/1.5 system-ui}
      h1{letter-spacing:-.05em}span{color:#ff7925}p{color:#aec2b2}
      a{display:inline-block;background:#42c77a;color:#091710;border-radius:12px;padding:12px 24px;font-weight:700;text-decoration:none}
    </style>
    <h1>Granul<span>O</span></h1><h2>Carte inaccessible</h2>
    <p>Vérifiez que la carte est alimentée et que votre téléphone est connecté au Wi-Fi de la maison.</p>
    <a href="/">Réessayer</a></html>`, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
    },
  })));
});
