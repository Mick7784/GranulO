// GranulO by DomotiK Studio · Interface locale ESPHome
const demo = document.body.hasAttribute("data-demo");
const adminPage = !demo && location.pathname === "/admin/";
const apiPath = adminPage ? "/admin/" : "/";
document.documentElement.lang = "fr";
document.title = "GranulO · DomotiK Studio";

const logo = demo ? "components/granulo_web/mobile/icon-192.png" : "/icon-192.png";
const symbol = `<img alt="" src="${logo}">`;
document.head.insertAdjacentHTML(
  "beforeend",
  `
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#091710">`,
);

const icon = (path) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="` + path + `"/></svg>`;
document.body.innerHTML = /* HTML */ ` <style>
    [hidden] {display: none !important;}
    * {
      box-sizing: border-box;
    }
    :root {
      color-scheme: dark;
      --base: #091710;
      --pine: #116343;
      --green: #42c77a;
      --orange: #ff7925;
      --cream: #fff1d9;
      --muted: #afc6bb;
      --line: #2c4839;
    }
    body {
      margin: 0;
      min-height: 100vh;
      background:
        radial-gradient(ellipse at 12% 0, #10442d55, transparent 55%),
        radial-gradient(ellipse at 94% 95%, #a1420014, transparent 46%), var(--base);
      color: var(--cream);
      font:
        400 16px/1.45 "Segoe UI",
        system-ui,
        sans-serif;
      font-variant-numeric: tabular-nums;
    }
    main {
      width: min(100%, 650px);
      margin: auto;
      padding: 22px 16px max(24px, env(safe-area-inset-bottom));
    }
    header,
    nav,
    .row,
    footer,
    button,
    #link,
    h2,
    .metric {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    header,
    .row,
    footer {
      justify-content: space-between;
    }
    header {
      margin-bottom: 20px;
    }
    h1 {
      margin: 0;
      font:
        900 clamp(34px, 10.6vw, 48px) / 1 "Segoe UI",
        "Arial Black",
        system-ui,
        sans-serif;
      letter-spacing: -0.06em;
    }
    h1 img {
      vertical-align: -.14em;
      width: 1.02em;
      margin-left: -.07em;
      clip-path: circle(41%);
      filter: drop-shadow(0 0 6px #42c77a33);
    }
    h1 small {
      display: block;
      color: var(--muted);
      margin: 4px 0 0 2px;
      font:
        600 0.29em/1.1 "Segoe UI",
        system-ui,
        sans-serif;
      letter-spacing: 0.02em;
    }
    #link {
      font-size: 12px;
      color: #90ebb2;
      gap: 6px;
      white-space: nowrap;
    }
    #link:before {
      content: "";
      width: 7px;
      height: 8px;
      border-radius: 50%;
      background: currentColor;
      box-shadow: 0 0 10px currentColor;
    }
    #link.warn,
    #status.low,
    #note {
      color: #ffa56a;
    }
    nav {
      background: #06120d;
      padding: 4px;
      gap: 4px;
      margin: 22px 0 16px;
      border: 1px solid var(--line);
      border-radius: 16px;
    }
    button,
    input {
      font: inherit;
      color: inherit;
      border: 0;
      border-radius: 11px;
      min-height: 44px;
    }
    button {
      justify-content: center;
      cursor: pointer;
      font-size: 14px;
      font-weight: 700;
      background: var(--green);
      color: var(--base);
      padding: 8px 13px;
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    button:enabled:hover {
      filter: brightness(1.13);
    }
    :focus-visible {
      outline: 3px solid var(--orange);
      outline-offset: 2px;
    }
    nav button {
      flex: 1;
      background: none;
      color: var(--muted);
      padding: 6px;
    }
    button[aria-pressed="true"] {
      background: var(--pine);
      color: #fff3dc;
    }
    .icon {
      width: 20px;
      height: 20px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.9;
      stroke-linecap: round;
      stroke-linejoin: round;
      flex: none;
    }
    section,
    details {
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 6px 18px;
      margin-bottom: 14px;
      background: #10241c;
    }
    .hero {
      --level: #59dfa0;
      background: radial-gradient(ellipse at 8% 0, #1a5038bb, transparent 68%), #112820;
      border: 1px solid #315741;
      padding: 18px 20px 8px;
      box-shadow: 0 10px 24px #0002;
    }
    .hero.alert {
      --level: #ffac6e;
      background: radial-gradient(ellipse at 8% 0, #603518aa, transparent 70%), #24221b;
      border-color: #825034;
    }
    .hero h2 {
      margin: 0;
      color: var(--cream);
      font-size: 17px;
      letter-spacing: 0;
      text-transform: none;
    }
    .hero h2 .icon {
      color: var(--level);
      width: 23px;
      height: 23px;
    }
    .hero .row {
      padding: 0;
      flex-wrap: wrap;
    }
    #status {
      font-size: 13px;
      font-weight: 700;
      background: #22cf8020;
      color: var(--level);
      padding: 5px 11px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    #status:before {
      content: "✓";
      font-size: 11px;
      background: var(--level);
      border-radius: 50%;
      color: #082218;
      width: 15px;
      text-align: center;
    }
    #status.low {
      background: #ff79251c;
      color: var(--level);
    }
    #status.low:before {
      content: "!";
    }
    .summary {
      display: grid;
      grid-template-columns: 31% minmax(0, 1fr);
      align-items: center;
      gap: 14px;
      margin: 10px 0 18px;
    }
    #tank {
      width: 100%;
      overflow: visible;
    }
    #pct {
      font-size: clamp(52px, 15vw, 74px);
      line-height: 1.15;
      letter-spacing: -0.03em;
      color: var(--level);
      font-weight: 700;
    }
    em {
      font: 600 26px system-ui;
      color: var(--level);
    }
    .mass {
      font-size: 16px;
      margin-top: 3px;
      color: var(--muted);
    }
    #mass {
      color: var(--cream);
      font-weight: 700;
    }
    .sub,
    #rateText,
    aside {
      font-size: 13px;
      color: var(--muted);
    }
    .bar {
      height: 8px;
      background: #051710;
      position: relative;
      overflow: hidden;
      border-radius: 10px;
      margin: 14px 0 11px;
    }
    #progress {
      height: 100%;
      background: linear-gradient(90deg, #129663, var(--level));
    }
    .alert #progress {
      background: linear-gradient(90deg, #d85808, var(--level));
    }
    #mark {
      height: 100%;
      width: 3px;
      box-shadow: 0 0 0 1px #351800;
      position: absolute;
      top: 0;
      background: var(--orange);
    }
    .metric {
      font-size: 14px;
      color: var(--muted);
      gap: 6px;
      flex-wrap: wrap;
    }
    .metric .icon {
      width: 16px;
      height: 16px;
    }
    #hours {
      color: var(--cream);
      white-space: nowrap;
      font-size: 16px;
    }
    #rateText {
      margin: 5px 0 0;
    }
    .history,
    .stats {
      font-size: 12px;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .period {
      display: flex;
      background: #ffffff0b;
      border-radius: 11px;
      padding: 3px;
    }
    .period button {
      min-height: 34px;
      background: none;
      color: var(--muted);
      padding: 5px 13px;
      border-radius: 8px;
      font-size: 13px;
    }
    .period button[aria-pressed="true"] {
      color: var(--cream);
      background: #101712;
    }
    #chart {
      display: grid;
      place-items: center;
      min-height: 92px;
      font-size: 14px;
      color: var(--muted);
      text-align: center;
    }
    #chart svg {
      width: 100%;
      height: 84px;
    }
    .trend {
      padding: 0 18px 6px;
    }
    #chart:not(:has(svg)) {
      min-height: 72px;
      border-top: 1px dashed var(--line);
    }
    .axis {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      width: 100%;
      margin-bottom: 10px;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-top: 1px solid #ffffff1a;
      text-align: center;
      padding: 15px 0 9px;
    }
    .stats b {
      display: block;
      text-transform: none;
      font-size: 19px;
      color: var(--cream);
      margin-top: 5px;
    }
    .stats div + div {
      border-left: 1px solid #ffffff12;
    }
    @media (prefers-reduced-motion: no-preference) {
      #fill {
        transition: y 0.4s ease-out;
      }
      #progress {
        transition: width 0.4s ease-out;
      }
    }
    .row {
      padding: 13px 0;
      font-size: 14px;
    }
    .row + .row {
      border-top: 1px solid var(--line);
    }
    .row b {
      text-align: right;
      overflow-wrap: anywhere;
    }
    h2 {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
    h2 {
      margin: 10px 0 0;
      color: var(--green);
    }
    summary {
      padding: 11px 0;
      cursor: pointer;
      font-size: 16px;
      font-weight: 700;
    }
    #tech h2 .icon {
      width: 17px;
      height: 17px;
    }
    #tech h2 {
      margin-bottom: 4px;
    }
    #tech .row {
      color: #c6dbcf;
    }
    #tech .row b {
      color: var(--cream);
    }
    #tech details[open] summary {
      border-bottom: 1px solid var(--line);
    }
    summary::marker {
      color: var(--orange);
    }
    input {
      background: var(--base);
      border: 1px solid #587765;
      width: 80px;
      text-align: center;
      font-size: 16px;
    }
    label {
      flex: 1;
    }
    a {
      color: var(--green);
    }
    p {
      font-size: 14px;
      line-height: 1.55;
      color: var(--muted);
      margin: 8px 2px 16px;
    }
    #note:not(:empty) {
      padding: 10px 0;
      font-size: 14px;
    }
    aside {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      column-gap: 8px;
      text-align: center;
      margin-top: 20px;
    }
    #adminLink {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-height: 44px;
      padding: 0 8px;
      border-radius: 9px;
      color: var(--muted);
      text-decoration: none;
      font-weight: 600;
    }
    #adminLink .icon {
      width: 15px;
      height: 15px;
    }
    #adminLink:hover, #adminLink:focus-visible {
      background: #10241c;
      color: #90ebb2;
    }
    #install {
      margin: 14px auto 0;
      color: #90ebb2;
      border: 1px solid #347551;
      background: #10241c;
      padding-inline: 18px;
    }
    dialog {
      width: min(390px, 94vw);
      border: 1px solid #347551;
      border-radius: 22px;
      padding: 22px;
      background: #10241c;
      color: var(--cream);
    }
    dialog::backdrop {
      background: #030b08cc;
    }
    dialog h2 {
      margin: 0;
      gap: 12px;
      font-size: 19px;
      text-transform: none;
      letter-spacing: normal;
      color: var(--cream);
    }
    dialog img {
      border-radius: 12px;
    }
    dialog h3 {
      color: #90ebb2;
      font-size: 15px;
      margin: 16px 0 6px;
    }
    dialog ol {
      margin: 0;
      padding-left: 22px;
      font-size: 15px;
    }
    dialog li {
      padding: 3px 0 3px 4px;
    }
    dialog li::marker {
      color: #ffa56a;
      font-weight: bold;
    }
    dialog button {
      width: 100%;
    }
    @media (min-width: 940px) {
      main {
        width: min(100%, 1080px);
        padding: 46px 32px;
      }
      nav {
        max-width: 400px;
        margin: 28px 0 22px;
      }
      #home, #tech {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px;
      }
      #home > *, #tech > * {
        margin: 0;
      }
      #home p {
        grid-column: span 2;
      }
      .hero, .trend {
        padding: 24px;
      }
      .trend {
        display: flex;
        flex-direction: column;
      }
      .trend .row {
        padding-top: 0;
      }
      #chart {
        flex: 1;
        grid-template-rows: 1fr auto;
      }
      #chart svg {
        height: 208px;
      }
      #tech {
        align-items: start;
      }
      #tech details[open] {
        grid-column: span 2;
      }
      #install {
        min-width: 244px;
      }
    }
    @media (max-width: 500px) {
      .summary {
        gap: 12px;
        grid-template-columns: 32% minmax(0, 1fr);
      }
      .mass,
      .metric,
      #chart {
        font-size: 13px;
      }
      .sub,
      #rateText {
        font-size: 12px;
      }
      #hours {
        font-size: 14px;
      }
      .history,
      .stats {
        font-size: 11px;
      }
      .stats b {
        font-size: 16px;
      }
      .hero h2 {
        font-size: 15px;
      }
      .hero {
        padding-inline: 13px;
      }
      #status {
        font-size: 12px;
      }
    }
    @media (max-width: 365px) {
      main {
        padding: 20px 10px;
      }
      section,
      details,
      .hero {
        padding-inline: 13px;
      }
      button {
        font-size: 13px;
        gap: 5px;
        padding-inline: 9px;
      }
      #link {
        font-size: 11px;
      }
      .row {
        font-size: 13px;
      }
      .hero h2 {
        font-size: 14px;
        gap: 4px;
      }
      .hero h2 .icon {
        width: 17px;
      }
      #status {
        font-size: 11px;
        padding: 5px 8px;
      }
      .period button {
        padding: 4px 9px;
      }
      .stats b {
        font-size: 15px;
      }
      .history,
      .stats {
        font-size: 10px;
      }
      input {
        width: 70px;
      }
    }
  </style>
  <main>
    <header>
      <h1 aria-label="GranulO by DomotiK Studio">Granul${symbol}<small>by DomotiK Studio</small></h1>
      <span id="link" role="status">Connexion…</span>
    </header>
    <nav hidden aria-label="Affichage">
      <button aria-pressed="true" id="view">
        ${icon("M3 18a10 10 0 1 1 18 0H3ZM12 14l4-5M6 13h1m5-7v1m5 6h1")}Suivi
      </button>
      <button aria-pressed="false" id="setup">
        ${icon(
          "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
        )}Configuration
      </button>
    </nav>
    <div id="home">
      <section class="hero">
        <div class="row">
          <h2>${icon("M4 20V6L10 2l6 4v14M4 7h12M4 12h12M4 17h12M16 8l5 4v8")}Trémie à pellets</h2>
          <span id="status" role="status">En attente</span>
        </div>
        <div class="summary">
          <svg id="tank" viewBox="0 0 140 178" aria-hidden="true">
            <defs>
              <clipPath id="bin"><path d="M5 6H114V100L80 158H39L5 100Z" /></clipPath>
              <pattern
                id="wood"
                width="25"
                height="16"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-13)"
              >
                <rect width="25" height="16" fill="#81441d" />
                <g fill="url(#timber)">
                  <rect x="1" y="1" width="14" height="6" rx="3" />
                  <rect x="16" y="1" width="8" height="6" rx="3" />
                  <rect x="1" y="9" width="9" height="6" rx="3" />
                  <rect x="11" y="9" width="13" height="6" rx="3" />
                </g>
              </pattern>
              <linearGradient id="timber" x2="0" y2="1">
                <stop stop-color="#ffe2a1"/><stop offset=".45" stop-color="#eca85c"/><stop offset="1" stop-color="#b86a32"/>
              </linearGradient>
              <linearGradient id="glass">
                <stop stop-color="#fff" stop-opacity=".33" />
                <stop offset=".34" stop-color="#fff" stop-opacity=".02" />
                <stop offset="1" stop-color="#fff" stop-opacity=".08" />
              </linearGradient>
              <linearGradient id="ash" x2="0" y2="1">
                <stop stop-color="#847e72" />
                <stop offset="1" stop-color="#534e48" />
              </linearGradient>
            </defs>
            <path d="M3 5H116" stroke="#bad9cc" stroke-width="6" stroke-linecap="round"/>
            <g clip-path="url(#bin)">
              <rect id="fill" x="5" y="118" width="109" height="112" fill="url(#wood)" />
              <rect x="5" y="118" width="109" height="41" fill="url(#ash)" />
              <path
                d="M29 123l7-1m8 3 12-3m7 3 8-2m10 1 11-2M41 148l12-3m8 5 10-3"
                stroke="#b3a68e"
                stroke-opacity=".45"
                stroke-width="5"
                stroke-linecap="round"
              />
              <rect x="5" y="6" width="109" height="152" fill="url(#glass)" />
              <path id="limit" stroke="#ff7026" stroke-width="3" stroke-dasharray="6 3" style="filter:drop-shadow(0 1px 1px #321605)" />
            </g>
            <path d="M5 6H114V100L80 158H39L5 100Z" fill="none" stroke="#b2d8c8" stroke-opacity=".72" stroke-width="2" />
            <text x="60" y="139" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">
              réserve
            </text>
            <path d="M114 34h6m-6 28h6m-6 28h6" stroke="#ffffff80" />
            <g fill="#c6d6c9" font-size="11">
              <text x="122" y="37">75</text>
              <text x="122" y="65">50</text>
              <text x="122" y="93">25</text>
            </g>
          </svg>
          <div>
            <div><b id="pct">—</b> <em>%</em></div>
            <div class="mass"><span id="mass">—</span> <span id="cap"></span></div>
            <div class="sub">Hors réserve</div>
            <div class="bar">
              <div id="progress"></div>
              <div id="mark"></div>
            </div>
            <div class="metric">
              ${icon("M5 3h14M5 21h14M7 3v4l10 10v4M17 3v4L7 17v4")}Autonomie ≈ <b id="hours">—</b>
            </div>
            <div id="rateText"></div>
          </div>
        </div>
        <div class="stats">
          <div>Seuil bas<b id="threshold">—</b></div>
          <div>À ajouter<b id="missing">—</b></div>
          <div>Capteur<b id="live">—</b></div>
        </div>
      </section>
      <section class="trend">
        <div class="row">
          <span class="history" id="periodTitle">Niveau sur 24 h</span>
          <div class="period" role="group" aria-label="Période de suivi">
            <button id="day" aria-pressed="true">24 h</button>
            <button id="week" aria-pressed="false">7 j</button>
          </div>
        </div>
        <div id="chart"></div>
      </section>
      <p>
        Poids et autonomie estimés selon vos réglages. Le trait orange indique le seuil bas.
      </p>
    </div>
    <div id="tech" hidden>
      <section>
        <h2>${icon("M2 12h5l3-8 4 16 3-8h5")}Capteur</h2>
        <div class="row">Distance mesurée <b id="distance">—</b></div>
        <div class="row">Mesures valides sur 1 min <b id="quality">—</b></div>
        <div class="row">État du capteur <b id="health">—</b></div>
      </section>
      <section>
        <h2>${icon("M2 8q10-9 20 0M5 12q7-6 14 0M8 16q4-3 8 0M12 20h.1")}Wi-Fi</h2>
        <div class="row">Réseau <b id="ssid">—</b></div>
        <div class="row">Adresse IP <b id="ip">—</b></div>
        <div class="row">Signal <b id="signal">—</b></div>
        <div class="row">Coupures depuis le démarrage <b id="drops">—</b></div>
      </section>
      <details>
        <summary>Configurer le Wi-Fi</summary>
        <p>
          Au premier démarrage autonome, le réseau « granulo fallback » est disponible 5 minutes.
          Si la carte est déconnectée, maintenez BOOT 3 secondes après le démarrage pour le rouvrir.
          Rejoignez-le puis ouvrez ${demo ? "http:" : location.protocol}//192.168.4.1/wifi avec votre compte administrateur.
        </p>
        <p>
          Reconnectez ensuite le téléphone au réseau choisi et ouvrez
          <a href="${demo ? "http://granulo.local/" : "/"}">la jauge GranulO</a> à l’adresse habituelle.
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
    <aside>
      <span id="hint"></span>
      <a id="adminLink" href="/admin/" target="_blank" rel="noopener noreferrer" hidden
         aria-label="Admin · Ouvrir la configuration dans un nouvel onglet">
        ${icon("M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3")}Admin
      </a>
    </aside>
    <button id="install" hidden>
      ${icon("M15 5V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2M8 18h2M12 11h10M17 6v10")}<span id="installLabel"></span>
    </button>
    <dialog id="guide" aria-labelledby="guide-title">
      <h2 id="guide-title">
        <img alt="" width="50" height="50" ${demo ? "" : 'src="/icon-192.png"'}>
        GranulO sur l’écran d’accueil
      </h2>
      <p id="installInfo" role="status"></p>
      <div id="android">
        <h3>Android · Chrome</h3>
        <ol>
          <li>Ouvrez le menu <b>⋮</b> de Chrome.</li>
          <li>Choisissez <b>Ajouter à l’écran d’accueil</b>.</li>
          <li id="chromeStep"></li>
        </ol>
      </div>
      <div id="ios">
        <h3>iPhone ou iPad · Safari</h3>
        <ol>
          <li>Ouvrez la jauge dans Safari et touchez <b>Partager</b>.</li>
          <li>Choisissez <b>Sur l’écran d’accueil</b>.</li>
          <li>Activez <b>Ouvrir comme app web</b> si proposé, puis touchez <b>Ajouter</b>.</li>
        </ol>
      </div>
      <p>Pour voir le niveau, restez sur le Wi-Fi de la maison et utilisez le compte de consultation.</p>
      <form method="dialog"><button>Fermer</button></form>
    </dialog>
  </main>`;
const $ = (id) => document.getElementById(id);
let installPrompt, installed = false, workerFailed = false;
const standalone = matchMedia("(display-mode: standalone)");
function updateInstall() {
  $("install").hidden = demo || !online || s.admin !== false || installed ||
    standalone.matches || navigator.standalone === true;
  $("installLabel").textContent = installPrompt ? "Installer GranulO"
    : isSecureContext ? "Ajouter à mon téléphone" : "Créer un raccourci";
  $("installInfo").textContent = !isSecureContext
    ? "Cette adresse HTTP permet seulement un raccourci dans Chrome. Pour installer l’application, utilisez l’option --pwa de l’assistant USB et ouvrez GranulO en HTTPS avec un certificat reconnu."
    : workerFailed
      ? "Le mode hors connexion est indisponible. Vérifiez le certificat et les autorisations du navigateur."
      : "Si Chrome ne propose pas encore l’installation, touchez la jauge et laissez-la ouverte au moins 30 secondes hors navigation privée.";
  if ($("install").hidden && $("guide").open) $("guide").close();
}
function mobileSetup() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  $("android").hidden = ios;
  $("ios").hidden = !ios && /Android/i.test(navigator.userAgent);
  $("chromeStep").textContent = isSecureContext
    ? "Choisissez Installer si proposé, puis confirmez."
    : "Choisissez Créer un raccourci et confirmez le nom GranulO.";
  if (ios) $("installInfo").hidden = true;
  standalone.addEventListener("change", updateInstall);
  if (isSecureContext) {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      installPrompt = event;
      if ($("guide").open) $("guide").close();
      updateInstall();
    });
    window.addEventListener("appinstalled", () => {
      installed = true;
      installPrompt = null;
      updateInstall();
    });
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {
        workerFailed = true;
        updateInstall();
      });
    else workerFailed = true;
  }
  $("install").onclick = async () => {
    if ($("install").hidden) return;
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      updateInstall();
      try {
        await prompt.prompt();
        return;
      } catch {
        // Une invitation expirée laisse place aux instructions du navigateur.
      }
    }
    if (!$("install").hidden) $("guide").showModal();
  };
}
function switchPage(tech) {
  tech = tech && (demo || (online && s.admin === true));
  $("home").hidden = tech;
  $("tech").hidden = !tech;
  $("view").setAttribute("aria-pressed", String(!tech));
  $("setup").setAttribute("aria-pressed", String(tech));
}
$("view").onclick = () => switchPage(false);
$("setup").onclick = () => switchPage(true);
// Libellés des cinq réglages autorisés par la carte.
const names = {
  r: "Consommation de référence",
  c: "Capacité trémie",
  t: "Seuil niveau bas",
  e: "Distance trémie vide",
  f: "Distance trémie pleine",
};
const s = {};
let online = false,
  busy = false;
const fmt = (v, unit) =>
  Number.isFinite(v)
    ? v.toLocaleString("fr-FR", { maximumFractionDigits: unit === "kg/h" ? 2 : 1 }) + " " + unit
    : "—";
let period = "day";
function plot() {
  const daily = period === "day";
  $("day").setAttribute("aria-pressed", String(daily));
  $("week").setAttribute("aria-pressed", String(!daily));
  $("periodTitle").textContent = daily ? "Niveau sur 24 h" : "Niveau sur 7 jours";
  const chart = $("chart");
  const raw = online && s[period];
  if (!raw || !/^\d{1,3}:(?:[\dA-F]{2}){2,96}$/.test(raw)) {
    chart.textContent = demo
      ? "Historique disponible sur la carte"
      : online
        ? "Pas encore assez de relevés"
        : "En attente de connexion";
    return;
  }
  const [age, data] = raw.split(":");
  const values = data.match(/../g).map((hex) => parseInt(hex, 16));
  const step = daily ? 15 : 120;
  const span = daily ? 1440 : 10080;
  const x = (i) => 100 - (100 * (+age + step * (values.length - 1 - i))) / span;
  const points = [];
  let previous = false;
  let path = "", area = "", start, end;
  values.forEach((value, i) => {
    if (value <= 100) {
      if (!previous) start = x(i);
      end = x(i);
      path += (previous ? "L" : "M") + x(i) + " " + (100 - value);
      points.push(value);
      area += (previous ? "L" : "M" + start + " 100L") + end + " " + (100 - value);
      if (!(values[i + 1] <= 100)) area += "L" + end + " 100Z";
    }
    previous = value <= 100;
  });
  if (points.length < 2 || !path.includes("L")) {
    chart.textContent = "Pas encore assez de relevés";
    return;
  }
  chart.innerHTML = `<svg role="img" aria-label="Niveau relevé entre ${Math.min(...points)} et ${Math.max(...points)} %" viewBox="0 -5 100 110" preserveAspectRatio="none">
    <defs><linearGradient id="waterfall" x2="0" y2="1">
      <stop stop-color="#56e199" stop-opacity=".33"/><stop offset="1" stop-color="#56e199" stop-opacity="0"/>
    </linearGradient></defs>
    <path d="${area}" fill="url(#waterfall)"/>
    <path stroke-dasharray="3 4" d="M0 0H100M0 50H100M0 100H100" stroke="#ffffff19" vector-effect="non-scaling-stroke"/>
    <path d="${path}" fill="none" stroke="#59dfa0" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    </svg><div class="axis"><span>−${daily ? "24 h" : "7 j"}</span><span>${Math.min(...points)} à ${Math.max(...points)} %</span><span>Maintenant</span></div>`;
}
for (const key of ["day", "week"])
  $(key).onclick = () => {
    period = key;
    plot();
  };
function render() {
  const admin = demo || (online && s.admin === true);
  $("adminLink").hidden = demo || adminPage || !online || s.admin !== false;
  updateInstall();
  document.querySelector("nav").hidden = !admin;
  if (!admin) switchPage(false);
  const fresh = online && s.ok === true && Number.isFinite(s.d);
  const ready = fresh && Number.isFinite(s.p) && Number.isFinite(s.kg) && [s.e, s.f, s.c].every(Number.isFinite) && s.e - s.f >= 1 && s.c > 0;
  const low = ready && s.p <= s.t;
  $("link").textContent = demo ? "Démonstration" : online ? "En ligne" : "Déconnecté";
  $("link").classList.toggle("warn", demo || !online);
  $("pct").textContent = ready ? Math.round(s.p) : "—";
  $("mass").textContent = ready ? fmt(s.kg, "kg") : "—";
  $("cap").textContent = ready ? "utilisables sur " + fmt(s.c, "kg") : "";
  $("fill").setAttribute("y", ready ? 118 - 1.12 * s.p : 118);
  const threshold = online && Number.isFinite(s.t);
  $("progress").style.width = ready ? s.p + "%" : "0";
  $("mark").hidden = !threshold;
  $("mark").style.left = threshold ? "min(" + s.t + "%, 100% - 2px)" : "";
  $("limit").setAttribute("d", threshold ? "M5 " + (118 - 1.12 * s.t) + "H114" : "");
  $("live").textContent = fresh ? fmt(s.d, "cm") : "—";
  document.querySelector(".hero").classList.toggle("alert", low || !ready);
  plot();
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
  $("threshold").textContent = threshold ? fmt(s.t, "%") : "—";
  $("missing").textContent = ready ? fmt(Math.max(0, s.c - s.kg), "kg") : "—";
  $("distance").textContent = fresh ? fmt(s.d, "cm") : "—";
  const minutes = ready && s.r > 0 ? Math.round((s.kg / s.r) * 60) : null;
  $("hours").textContent =
    minutes === null ? "—" : Math.floor(minutes / 60) + " h " + String(minutes % 60).padStart(2, "0");
  $("rateText").textContent = online && s.r > 0 ? "Référence · " + fmt(s.r, "kg/h") : "";
  $("health").textContent = fresh ? "Opérationnel" : "En attente";
  for (const id of ["ssid", "ip"]) $(id).textContent = online && s[id] ? s[id] : "—";
  $("signal").textContent = online ? fmt(s.signal, "dBm") : "—";
  $("drops").textContent = online ? fmt(s.drops, "") : "—";
  $("quality").textContent = online ? fmt(s.q, "%") : "—";
  $("zero").textContent = fmt(s.e, "cm");
  $("max").textContent = fmt(s.f, "cm");
  $("hint").textContent = demo
    ? "Données simulées · Aucun appareil connecté"
    : !online
      ? "En attente de la carte"
      : admin
        ? "Administration · Fermez le navigateur après usage"
        : "Consultation · Lecture seule";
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
    b.disabled = !admin || busy || !online || ![s.c, s.t, s.e, s.f].every(Number.isFinite);
  if (!fresh) $("empty").disabled = $("full").disabled = true;
}
async function setNumber(k, value, input) {
  if (busy || (!demo && (!online || s.admin !== true))) return;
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
      window.historyDemo?.();
      if ($("simulation")) $("simulation").value = s.p;
    } else {
      clearTimeout(timer);
      const response = await fetch(apiPath + "settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Granulo": "1" },
        body: JSON.stringify({ [k]: value }),
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) throw Error();
      for (let i = 0; i < 4; i++) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        await refresh();
        if (online && s.admin && Number.isFinite(s[k]) && Math.abs(s[k] - value) < 0.0001) break;
      }
      if (!online || !s.admin || !Number.isFinite(s[k]) || Math.abs(s[k] - value) >= 0.0001)
        throw Error();
    }
    if (input) delete input.dataset.edited;
    $("note").textContent = demo ? "Simulation uniquement." : "Réglage confirmé par le module.";
  } catch {
    $("note").textContent = "Réglage non confirmé. Vérifiez la connexion et la valeur.";
  } finally {
    busy = false;
    render();
    if (!demo) schedule();
  }
}
$("saveRate").onclick = () => setNumber("r", $("rate").valueAsNumber, $("rate"));
$("saveCap").onclick = () => setNumber("c", $("capacity").valueAsNumber, $("capacity"));
$("saveAlert").onclick = () => setNumber("t", $("alert").valueAsNumber, $("alert"));
$("empty").onclick = () => setNumber("e", Math.round(s.d * 2) / 2);
$("full").onclick = () => setNumber("f", Math.round(s.d * 2) / 2);
let timer, pending, openConfig = adminPage;
function schedule() {
  clearTimeout(timer);
  if (!document.hidden && !busy) timer = setTimeout(refresh, 5000);
}
function refresh() {
  if (pending) return pending;
  pending = (async () => {
    try {
      const response = await fetch(apiPath + "state", {cache: "no-store", signal: AbortSignal.timeout(6000)});
      if (!response.ok) throw Error();
      const state = await response.json();
      if (typeof state.admin !== "boolean" || (adminPage && !state.admin)) throw Error();
      for (const key of Object.keys(s)) delete s[key];
      Object.assign(s, state);
      online = true;
    } catch {
      online = false;
      for (const key of Object.keys(s)) delete s[key];
    } finally {
      pending = null;
      render();
      if (openConfig && online) {
        switchPage(true);
        openConfig = false;
      }
      schedule();
    }
  })();
  return pending;
}
if (!demo) {
  mobileSetup();
  render();
  refresh();
  document.addEventListener("visibilitychange", () => {
    clearTimeout(timer);
    if (!document.hidden && !busy) {
      online = false;
      render();
      refresh();
    }
  });
}
