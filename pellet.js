// DomotiK • Pellet Level — interface locale ESPHome 2026.11
const demo = location.protocol === "file:" || document.body.hasAttribute("data-demo");
document.documentElement.lang = "fr";
document.title = "Pellet Level · DomotiK";
document.head.insertAdjacentHTML(
  "beforeend",
  '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#f5f4ed">',
);
document.body.innerHTML = /* HTML */ ` <style>
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      background: #f5f4ed;
      color: #173c34;
      font:
        16px system-ui,
        sans-serif;
    }
    main {
      width: min(100%, 480px);
      padding: 20px;
      margin: auto;
    }
    header,
    .row,
    summary,
    footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    header {
      margin: 4px 0 25px;
      font-weight: 750;
      letter-spacing: -0.4px;
    }
    header svg {
      width: 37px;
      vertical-align: middle;
      margin-right: 8px;
    }
    #link {
      font-size: 12px;
      letter-spacing: 0;
      border-radius: 20px;
      padding: 6px 11px;
      background: #d9ecdd;
    }
    #link:before {
      content: "";
      display: inline-block;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: currentColor;
      margin-right: 6px;
    }
    nav {
      display: flex;
      padding: 4px;
      background: #e6e9e1;
      border-radius: 15px;
      margin-bottom: 16px;
    }
    nav button {
      flex: 1;
      background: transparent;
    }
    nav button[aria-pressed="true"] {
      background: white;
      box-shadow: 0 2px 6px #143f3520;
    }
    h2 {
      font-size: 18px;
      margin: 0;
      padding: 16px 0 8px;
    }
    section {
      overflow: hidden;
    }
    #ssid {
      overflow-wrap: anywhere;
      text-align: right;
    }
    #hours {
      font-size: 22px;
    }
    #rateText {
      font-size: 13px;
      font-weight: 400;
      display: block;
      color: #567268;
    }
    h1 {
      font-size: 32px;
      letter-spacing: -1.5px;
      margin: 0 0 16px;
    }
    section,
    details {
      background: white;
      border-radius: 22px;
      padding: 0 20px;
      margin-bottom: 14px;
    }
    .hero {
      background: #123e35;
      color: white;
      padding: 24px 20px 19px;
      box-shadow: 0 8px 18px #133d3414;
    }
    small {
      font-size: 12px;
      letter-spacing: 1.6px;
      font-weight: 700;
      color: #c1dacb;
    }
    #pct {
      font-size: clamp(50px, 16vw, 80px);
      letter-spacing: -3px;
      line-height: 1.3;
    }
    em {
      font-size: 24px;
      font-style: normal;
      color: #c1dacb;
    }
    #mass {
      font-weight: 650;
    }
    #cap {
      color: #c1dacb;
      font-size: 14px;
    }
    #tank {
      width: 36%;
      max-width: 130px;
    }
    #fill {
      transition: y 0.5s;
    }
    footer {
      border-top: 1px solid #ffffff38;
      padding-top: 16px;
      margin-top: 18px;
      font-size: 13px;
      color: #c1dacb;
    }
    #status {
      color: #b4efbd;
      font-weight: 700;
      font-size: 15px;
    }
    .warn,
    #link.warn {
      background: #ffe5cb;
      color: #88390c;
    }
    #status.low {
      color: #ffc480;
    }
    section .row,
    summary {
      min-height: 56px;
      font-size: 15px;
    }
    section .row + .row {
      border-top: 1px solid #edf0ea;
    }
    summary {
      font-weight: 700;
      cursor: pointer;
      list-style: none;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    summary:after {
      content: "+";
      font-size: 22px;
    }
    details[open] summary:after {
      content: "−";
    }
    p {
      font-size: 14px;
      line-height: 1.5;
      color: #51665f;
      margin: 6px 0 14px;
    }
    details[open] {
      padding-bottom: 18px;
    }
    button,
    input {
      font: inherit;
      color: inherit;
      padding: 11px;
      border: 1px solid #d5dfd9;
      border-radius: 12px;
      background: white;
    }
    button {
      background: #e5f1e7;
      border: 0;
      cursor: pointer;
      font-weight: 650;
      min-height: 44px;
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    input {
      width: 84px;
    }
    label {
      flex: 1;
      font-size: 14px;
    }
    details .row {
      margin: 10px 0;
    }
    #note {
      font-size: 14px;
      font-weight: 600;
    }
    aside {
      font-size: 12px;
      text-align: center;
      color: #63746e;
      padding: 5px;
    }
  </style>
  <main>
    <header>
      <span
        ><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 288 164">
          <title>DK</title>
          <path
            fill="currentColor"
            d="M0 0 H93 C140 0 174 34 174 82 C174 129 140 164 93 164 H0 V53 H22 C38 53 48 64 48 81 V124 H87 C111 124 126 105 126 82 C126 57 109 39 83 39 H33 C13 39 0 27 0 9 Z"
          />
          <path
            fill="currentColor"
            d="M181 46 L221 6 Q227 0 235 0 H288 L208 84 L278 164 H219 Q211 164 205 157 L177 125 C192 102 193 69 181 46 Z"
          />
        </svg>
        DomotiK</span
      ><span id="link" role="status">Connexion…</span>
    </header>
    <h1>Pellet Level</h1>
    <nav aria-label="Affichage">
      <button aria-pressed="true" id="view">Suivi</button
      ><button aria-pressed="false" id="setup">Configuration</button>
    </nav>
    <div id="home">
      <section class="hero">
        <div class="row">
          <div>
            <small>MA TRÉMIE</small>
            <div><b id="pct">—</b> <em>%</em></div>
            <span id="mass">—</span> <span id="cap"></span>
          </div>
          <svg id="tank" viewBox="0 0 120 148" aria-hidden="true">
            <defs>
              <clipPath id="bin"><path d="M10 13H110V97L77 133H43L10 97Z" /></clipPath>
              <pattern id="wood" width="48" height="32" patternUnits="userSpaceOnUse">
                <rect width="48" height="32" fill="#99512b" />
                <g fill="#e69c56" stroke="#794528" stroke-width="1.2">
                  <rect x="1" y="3" width="26" height="10" rx="4" transform="rotate(-14 14 8)" />
                  <rect
                    x="29"
                    y="3"
                    width="18"
                    height="10"
                    rx="4"
                    transform="rotate(22 38 8)"
                    fill="#f3bd76"
                  />
                  <rect
                    x="0"
                    y="18"
                    width="19"
                    height="10"
                    rx="4"
                    transform="rotate(22 10 23)"
                    fill="#f6c587"
                  />
                  <rect x="20" y="18" width="28" height="10" rx="4" transform="rotate(-17 34 23)" />
                </g>
                <path
                  d="M5 8l15 -4m14 2 9 4M5 20l10 4m10 1 17 -5"
                  stroke="#ffd99e"
                  stroke-linecap="round"
                  stroke-width="2"
                />
              </pattern>
            </defs>
            <path d="M10 13H110V97L77 133H43L10 97Z" fill="#28594e" stroke="#a9cbbd" stroke-width="3" />
            <rect
              id="fill"
              x="10"
              y="134"
              width="100"
              height="130"
              fill="url(#wood)"
              clip-path="url(#bin)"
            />
            <path d="M6 6H114M43 141H77" stroke="#d3e6dc" stroke-width="7" stroke-linecap="round" />
            <path d="M11 37h13M11 61h19M11 85h13" stroke="white" stroke-width="2.5" />
          </svg>
        </div>
        <footer><span id="status" role="status">En attente</span><span id="threshold"></span></footer>
      </section>
      <section>
        <div class="row" style="min-height:74px">
          <div>Autonomie estimée<span id="rateText"></span></div>
          <b id="hours">—</b>
        </div>
        <div class="row">À ajouter pour le plein <b id="missing">—</b></div>
      </section>
      <p>
        Le poids indique les granulés utilisables avant la réserve. L’autonomie correspond aux heures de
        chauffe à consommation constante.
      </p>
    </div>
    <div id="tech" hidden>
      <section>
        <h2>Initialisation</h2>
        <div class="row">Distance mesurée <b id="distance">—</b></div>
        <div class="row">Mesures valides sur 1 min <b id="quality">—</b></div>
        <div class="row">État du capteur <b id="health">—</b></div>
      </section>
      <section>
        <h2>Wi-Fi</h2>
        <div class="row">Réseau <b id="ssid">—</b></div>
        <div class="row">Adresse IP <b id="ip">—</b></div>
        <div class="row">Signal <b id="signal">—</b></div>
        <div class="row">Coupures depuis le démarrage <b id="drops">—</b></div>
      </section>
      <details>
        <summary>Configurer le Wi-Fi</summary>
        <p>
          Au premier démarrage autonome ou si le réseau est indisponible, rejoignez « pellet-level
          fallback » depuis le téléphone. Ouvrez http://192.168.4.1/wifi et choisissez votre réseau 2,4
          GHz.
        </p>
        <p>
          Reconnectez ensuite le téléphone au réseau choisi et ouvrez http://pellet-level.local/ ou
          l’adresse IP du module.
        </p>
      </details>
      <details open>
        <summary>Réglages et calibration</summary>
        <div class="row">
          <label for="rate">Conso. (kg/h)</label
          ><input id="rate" type="number" step=".01" min=".01" max="10" required /><button id="saveRate">
            Valider
          </button>
        </div>
        <p>
          Divisez les kilos consommés par les heures de chauffe. La valeur de départ de 0,62 kg/h est un
          exemple.
        </p>
        <div class="row">
          <label for="capacity">Capacité utile (kg)</label
          ><input id="capacity" type="number" step=".5" min=".5" max="100" required /><button
            id="saveCap"
          >
            Valider
          </button>
        </div>
        <div class="row">
          <label for="alert">Seuil bas (%)</label
          ><input id="alert" type="number" min="0" max="100" required /><button id="saveAlert">
            Valider
          </button>
        </div>
        <p>
          Fermez le couvercle et attendez une minute pour stabiliser la mesure. À l’arrêt sur réserve,
          mémorisez le zéro. Après remplissage, mémorisez le plein.
        </p>
        <div class="row"><button id="empty">Mémoriser le zéro</button><b id="zero"></b></div>
        <div class="row"><button id="full">Mémoriser le plein</button><b id="max"></b></div>
        <div id="note" role="status"></div>
      </details>
    </div>
    <aside id="hint"></aside>
  </main>`;
const $ = (id) => document.getElementById(id);
function switchPage(tech) {
  $("home").hidden = tech;
  $("tech").hidden = !tech;
  $("view").setAttribute("aria-pressed", String(!tech));
  $("setup").setAttribute("aria-pressed", String(tech));
}
$("view").onclick = () => switchPage(false);
$("setup").onclick = () => switchPage(true);
// Ces libellés doivent suivre les noms des entités ESPHome.
const names = {
  r: "Consommation de référence",
  ssid: "Réseau WiFi actuel",
  ip: "Adresse IP",
  signal: "Signal WiFi",
  drops: "Coupures WiFi",
  p: "Niveau pellets",
  kg: "Pellets restants",
  d: "Distance pellets",
  q: "Mesures valides",
  c: "Capacité trémie",
  t: "Seuil niveau bas",
  e: "Distance trémie vide",
  f: "Distance trémie pleine",
  ok: "Capteur distance OK",
};
const s = {};
let online = false,
  busy = false;
const fmt = (v, unit) =>
  Number.isFinite(v)
    ? v.toLocaleString("fr-FR", { maximumFractionDigits: unit === "kg/h" ? 2 : 1 }) + " " + unit
    : "—";
function render() {
  const fresh = online && s.ok === true && Number.isFinite(s.d);
  const ready = fresh && Number.isFinite(s.p) && Number.isFinite(s.kg) && s.e - s.f >= 1 && s.c > 0;
  const low = ready && s.p <= s.t;
  $("link").textContent = demo ? "Démonstration" : online ? "En ligne" : "Déconnecté";
  $("link").classList.toggle("warn", demo || !online);
  $("pct").textContent = ready ? Math.round(s.p) : "—";
  $("mass").textContent = ready ? fmt(s.kg, "kg") : "—";
  $("cap").textContent = ready ? "sur " + fmt(s.c, "kg") : "";
  $("fill").setAttribute("y", ready ? 133 - 1.2 * s.p : 134);
  $("tank").style.visibility = ready ? "visible" : "hidden";
  $("status").textContent = !online
    ? "Connexion en cours…"
    : !fresh
      ? "En attente du capteur"
      : s.e - s.f < 1
        ? "Calibration à vérifier"
        : !ready
          ? "Initialisation…"
          : s.p <= 0
            ? "Réserve atteinte"
            : low
              ? "Niveau bas"
              : "Niveau suffisant";
  $("status").classList.toggle("low", low || !ready);
  $("threshold").textContent = online && Number.isFinite(s.t) ? "Seuil · " + fmt(s.t, "%") : "";
  $("missing").textContent = ready ? fmt(Math.max(0, s.c - s.kg), "kg") : "—";
  $("distance").textContent = fresh ? fmt(s.d, "cm") : "—";
  const minutes = ready && s.r > 0 ? Math.round((s.kg / s.r) * 60) : null;
  $("hours").textContent =
    minutes === null ? "—" : Math.floor(minutes / 60) + " h " + String(minutes % 60).padStart(2, "0");
  $("rateText").textContent = online && s.r > 0 ? "À " + fmt(s.r, "kg/h") : "";
  $("health").textContent = fresh ? "Opérationnel" : "En attente";
  for (const id of ["ssid", "ip"]) $(id).textContent = online && s[id] ? s[id] : "—";
  $("signal").textContent = online ? fmt(s.signal, "dBm") : "—";
  $("drops").textContent = online ? fmt(s.drops, "") : "—";
  $("quality").textContent = online ? fmt(s.q, "%") : "—";
  $("zero").textContent = fmt(s.e, "cm");
  $("max").textContent = fmt(s.f, "cm");
  $("hint").textContent = demo
    ? "Données simulées · Aucun appareil connecté"
    : "Poids estimé avant réserve · Mise à jour auto";
  for (const [id, k] of [
    ["rate", "r"],
    ["capacity", "c"],
    ["alert", "t"],
  ]) {
    const input = $(id);
    if (!input.dataset.edited && document.activeElement !== input && Number.isFinite(s[k]))
      input.value = s[k];
    input.oninput = () => (input.dataset.edited = "1");
  }
  for (const b of document.querySelectorAll("details button"))
    b.disabled = busy || !online || !Number.isFinite(s.c + s.t + s.e + s.f);
  if (!fresh) $("empty").disabled = $("full").disabled = true;
}
async function setNumber(k, value, input) {
  if (input && !input.reportValidity()) return;
  if (
    (k === "e" && (value < s.f + 1 || value < 5 || value > 130)) ||
    (k === "f" && (value > s.e - 1 || value < 2 || value > 120))
  ) {
    $("note").textContent =
      "Vérifiez les distances. Zéro de 5 à 130 cm, plein de 2 à 120 cm, écart minimum de 1 cm.";
    return;
  }
  if (!Number.isFinite(value)) return;
  if (
    !confirm(
      names[k] +
        " : " +
        fmt(value, k === "r" ? "kg/h" : k === "c" ? "kg" : k === "t" ? "%" : "cm") +
        " ?",
    )
  )
    return;
  busy = true;
  render();
  $("note").textContent = "Enregistrement…";
  try {
    if (demo) {
      s[k] = value;
      s.p = Math.min(100, Math.max(0, (100 * (s.e - s.d)) / (s.e - s.f)));
      s.kg = (s.c * s.p) / 100;
      if ($("simulation")) $("simulation").value = s.p;
    } else {
      const response = await fetch("/number/" + encodeURIComponent(names[k]) + "/set?value=" + value, {
        method: "POST",
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) throw Error();
      for (let i = 0; i < 30 && s[k] !== value; i++)
        await new Promise((resolve) => setTimeout(resolve, 150));
      if (!online || s[k] !== value) throw Error();
    }
    if (input) delete input.dataset.edited;
    $("note").textContent = demo ? "Simulation uniquement." : "Réglage confirmé par le module.";
  } catch {
    $("note").textContent = "Réglage non confirmé. Vérifiez la connexion et la valeur.";
  } finally {
    busy = false;
    render();
  }
}
$("saveRate").onclick = () => setNumber("r", $("rate").valueAsNumber, $("rate"));
$("saveCap").onclick = () => setNumber("c", $("capacity").valueAsNumber, $("capacity"));
$("saveAlert").onclick = () => setNumber("t", $("alert").valueAsNumber, $("alert"));
$("empty").onclick = () => setNumber("e", Math.round(s.d * 2) / 2);
$("full").onclick = () => setNumber("f", Math.round(s.d * 2) / 2);
let stream, timer;
function connect() {
  clearTimeout(timer);
  stream?.close();
  for (const key of Object.keys(s)) delete s[key];
  online = false;
  render();
  stream = new EventSource("/events");
  function heartbeat() {
    clearTimeout(timer);
    timer = setTimeout(connect, 26000);
  }
  heartbeat();
  stream.addEventListener("ping", heartbeat);
  stream.addEventListener("state", (event) => {
    heartbeat();
    const data = JSON.parse(event.data);
    const key = Object.keys(names).find((k) => names[k] === data.id?.split("/").pop());
    if (!key) return;
    online = true;
    s[key] = ["ssid", "ip"].includes(key)
      ? data.value
      : key === "ok"
        ? data.value === true || data.state === "ON"
        : data.value == null || data.value === ""
          ? NaN
          : Number(data.value);
    render();
  });
  stream.onerror = () => {
    stream.close();
    online = false;
    render();
    clearTimeout(timer);
    timer = setTimeout(connect, 5000);
  };
}
if (demo) {
  Object.assign(s, {
    r: 0.62,
    ssid: "Maison",
    ip: "192.168.1.42",
    signal: -62,
    drops: 0,
    p: 64,
    kg: 9.6,
    c: 15,
    t: 20,
    e: 60,
    f: 10,
    d: 28,
    q: 100,
    ok: true,
  });
  online = true;
  render();
} else {
  connect();
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) connect();
  });
}
