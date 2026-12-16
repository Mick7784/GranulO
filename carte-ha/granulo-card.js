// Carte GranulO pour Home Assistant · by DomotiK Studio
// Niveau de granulés d'un capteur GranulO, version Zigbee ou Wi-Fi.
// La carte retrouve seule les entités de l'appareil choisi.
// Usage non commercial, voir LICENSE : https://github.com/Mick7784/GranulO
(() => {
  const TAG = 'granulo-card';
  const VERSION = '1.0.0';
  if (customElements.get(TAG)) return;

  const H = 3600000;
  const DEAD = ['unavailable', 'unknown', 'none', ''];
  const alive = (s) => !!s && !DEAD.includes(String(s.state).toLowerCase());
  const num = (s) => (alive(s) ? parseFloat(s.state) : NaN);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fr = (v, d = 0) => (Number.isFinite(v) ? v.toLocaleString('fr-FR', { maximumFractionDigits: d }) : '—');
  const plain = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const hm = (t) => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  // Rôle -> domaines, fin du nom de l'entité, puis identifiant Zigbee2MQTT si l'entité a été renommée
  const ROLES = {
    level: [['sensor'], /niveau pellets$/, /_analog_input_2$/],
    kg: [['sensor'], /pellets restants$/, /_analog_input_3$/],
    distance: [['sensor'], /distance pellets$/, /_analog_input_1$/],
    uptime: [['sensor'], /uptime$/, /_analog_in_duration_7$/],
    hangs: [['sensor'], /blocages capteur$/, /_analog_input_8$/],
    cause: [['sensor'], /cause dernier blocage$/, /_analog_input_9$/],
    valid: [['binary_sensor'], /(mesure valide|capteur distance ok)$/, /_binary_input_1$/],
    low: [['binary_sensor'], /pellets niveau bas$/, /_binary_input_2$/],
    hot: [['binary_sensor'], /boitier trop chaud$/, /_binary_input_3$/],
    empty_cm: [['number'], /distance tremie vide$/, /_analog_output_1$/],
    full_cm: [['number'], /distance tremie pleine$/, /_analog_output_2$/],
    capacity: [['number'], /capacite (utile|tremie)$/, /_analog_output_3$/],
    threshold: [['number'], /seuil niveau bas$/, /_analog_output_4$/],
    cal_empty: [['switch', 'button'], /calibrer vide( \(.*\))?$/, /_binary_output_1$/],
    cal_full: [['switch', 'button'], /calibrer plein( \(.*\))?$/, /_binary_output_2$/],
  };

  const rolesOf = (hass, ids) => {
    const out = {};
    for (const [role, [domains, name, id]] of Object.entries(ROLES)) {
      const mine = ids.filter((e) => domains.includes(e.split('.')[0]));
      out[role] = mine.find((e) => name.test(plain(hass.states[e]?.attributes.friendly_name))) || mine.find((e) => id.test(e));
    }
    return out;
  };

  // Appareils GranulO : ceux qui ont à la fois un niveau, un poids et une distance
  const findDevices = (hass) => {
    const by = {};
    for (const e of Object.values(hass.entities || {})) if (e.device_id && hass.states[e.entity_id]) (by[e.device_id] ||= []).push(e.entity_id);
    return Object.entries(by).map(([id, ids]) => {
      const named = (role) => ids.some((e) => e.startsWith('sensor.') && ROLES[role][1].test(plain(hass.states[e].attributes.friendly_name)));
      if (!(named('level') && named('kg') && named('distance'))) return null;
      const d = hass.devices?.[id];
      // En Wi-Fi, la surveillance de la carte est sur un sous-appareil relié à celui-ci
      const sub = Object.entries(by).filter(([k]) => k !== id && hass.devices?.[k]?.via_device_id === id).flatMap(([, e]) => e);
      return { id, name: d?.name_by_user || d?.name || id, roles: rolesOf(hass, [...ids, ...sub]) };
    }).filter(Boolean).sort((a, b) => Number(alive(hass.states[b.roles.level])) - Number(alive(hass.states[a.roles.level])));
  };

  const CAUSES = {
    1: 'Il ne répondait plus : vérifiez les fils SDA et SCL.',
    2: 'Il avait perdu sa configuration : vérifiez les fils 3V3, GND et SHUT.',
    3: 'Il répondait mais ne mesurait plus.',
  };

  // a : haut du dégradé, c : couleur principale
  const STATES = {
    ok: { a: '#6ee7b7', c: '#059669', label: 'Niveau correct', icon: 'mdi:check-circle' },
    mid: { a: '#fcd34d', c: '#d97706', label: 'À surveiller', icon: 'mdi:alert-circle-outline' },
    low: { a: '#fca5a5', c: '#dc2626', label: 'Niveau bas', icon: 'mdi:bell-ring' },
    lost: { a: '#c4b5fd', c: '#7c3aed', label: 'Mesure absente', icon: 'mdi:eye-off' },
    off: { a: '#9ca3af', c: '#6b7280', label: 'Hors ligne', icon: 'mdi:lan-disconnect' },
  };

  // Trémie : bac droit puis entonnoir. 0 % = réserve, qui reste au fond.
  const HOPPER = 'M14 12 H106 V92 L76 140 H44 L14 92 Z';
  const Y_FULL = 14, Y_EMPTY = 107, Y_BOTTOM = 140;
  const yOf = (p) => Y_EMPTY - (p / 100) * (Y_EMPTY - Y_FULL);
  const wave = (amp, period) => {
    let d = 'M-240 0';
    for (let x = -240; x < 240; x += period) d += ` q${period / 4} ${-amp} ${period / 2} 0 t${period / 2} 0`;
    return d + ' V200 H-240 Z';
  };

  const CSS = `
:host{display:block}
*{box-sizing:border-box}
[hidden]{display:none!important}
ha-card{--c:#059669;--c1:#6ee7b7;--bg:var(--ha-card-background,var(--card-background-color,#fff));position:relative;overflow:hidden;padding:16px;height:100%;color:var(--primary-text-color);
  background:radial-gradient(130% 90% at 0 0,color-mix(in srgb,var(--c) 15%,transparent),transparent 62%),var(--bg)}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0}
button:focus-visible,input:focus-visible,.main:focus-visible{outline:2px solid var(--c);outline-offset:2px}
.top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.name{font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chip{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:14px;font-size:12px;font-weight:600;white-space:nowrap;background:color-mix(in srgb,var(--c) 18%,transparent)}
.chip ha-icon{--mdc-icon-size:15px;color:var(--c);display:inline-flex}
.main{display:grid;grid-template-columns:116px 1fr;gap:14px;align-items:center;margin-top:8px;cursor:pointer;border-radius:8px}
.hop{width:116px;height:auto;display:block;overflow:visible}
.shell{fill:rgba(127,127,127,.08);stroke:rgba(127,127,127,.45);stroke-width:2;stroke-linejoin:round}
.lvl{transition:transform 1.6s cubic-bezier(.22,1,.36,1)}
.s1{stop-color:var(--c1)}.s2{stop-color:var(--c)}
.w1{animation:drift 6s linear infinite}
.w2{fill:var(--c1);opacity:.55;animation:drift 9s linear infinite reverse}
@keyframes drift{from{transform:translateX(0)}to{transform:translateX(60px)}}
.dead .w1,.dead .w2{animation:none}.dead .lvl{filter:saturate(.35)}
.tick{stroke:rgba(127,127,127,.5);stroke-width:1}
.tl{fill:var(--secondary-text-color);font-size:7px;font-family:inherit}
.rs{fill:rgba(255,255,255,.8);font-size:8px;font-weight:600;font-family:inherit;letter-spacing:.3px}
.thr{stroke:rgba(239,68,68,.75);stroke-width:1.2;stroke-dasharray:3 3}
.bar{position:relative;height:6px;margin:10px 0 9px;border-radius:3px;background:rgba(127,127,127,.18);overflow:hidden}
.bar div{height:100%;border-radius:3px;background:linear-gradient(90deg,var(--c),var(--c1));transition:width 1.6s cubic-bezier(.22,1,.36,1)}
.bar i{position:absolute;top:0;bottom:0;width:2px;background:rgba(239,68,68,.85)}
.pct{font-size:50px;font-weight:700;line-height:1;letter-spacing:-1.5px}
.pct span{background:linear-gradient(180deg,var(--c1),var(--c));-webkit-background-clip:text;background-clip:text;color:transparent}
.pct small{font-size:22px;font-weight:600;letter-spacing:0;color:var(--secondary-text-color);margin-left:4px}
.kg{margin-top:6px;font-size:16px}
.line{display:flex;align-items:center;gap:6px;margin-top:7px;font-size:13px;color:var(--secondary-text-color)}
.line b{color:var(--primary-text-color);font-weight:600}
.line ha-icon{--mdc-icon-size:17px;flex:none}
.note{display:flex;gap:8px;align-items:flex-start;margin-top:12px;padding:9px 11px;border-radius:10px;font-size:13px;line-height:1.4;background:color-mix(in srgb,var(--c) 15%,transparent)}
.note ha-icon{--mdc-icon-size:18px;flex:none;color:var(--c)}
.hist{margin-top:14px}
.hh{display:flex;align-items:center;justify-content:space-between;font-size:13px;color:var(--secondary-text-color)}
.seg{display:inline-flex;padding:2px;border-radius:9px;background:color-mix(in srgb,var(--secondary-text-color) 16%,transparent)}
.seg button{padding:4px 11px;border-radius:7px;font-size:12px;font-weight:600;color:var(--secondary-text-color)}
.seg button[aria-pressed=true]{background:var(--bg);color:var(--primary-text-color)}
.plot{position:relative;height:74px;margin-top:8px;touch-action:pan-y}
.plot svg{width:100%;height:100%;display:block;overflow:visible}
.ln{fill:none;stroke:var(--c);stroke-width:2;vector-effect:non-scaling-stroke;stroke-linejoin:round}
.ar{fill:var(--c);opacity:.16}
.gr{stroke:#ef4444;stroke-opacity:.7;stroke-dasharray:4 4;vector-effect:non-scaling-stroke}
.fill{position:absolute;transform:translate(-50%,-50%);width:10px;height:10px;border-radius:50%;background:#ff7925;border:2px solid var(--bg)}
.cur{position:absolute;top:0;bottom:0;width:1px;background:var(--secondary-text-color);pointer-events:none}
.tip{position:absolute;top:-6px;transform:translateX(-50%);padding:2px 7px;border-radius:6px;font-size:11px;white-space:nowrap;pointer-events:none;background:var(--primary-text-color);color:var(--bg)}
.msg{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;color:var(--secondary-text-color)}
.ax{position:relative;height:18px;font-size:11px;color:var(--secondary-text-color)}
.ax span{position:absolute;top:3px;transform:translateX(-50%);white-space:nowrap}
.lg{font-size:11px;color:var(--secondary-text-color);margin-top:2px}
.lg i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#ff7925;margin-right:5px}
.more{display:flex;align-items:center;justify-content:space-between;width:100%;margin-top:12px;padding-top:8px;border-top:1px solid var(--divider-color,rgba(127,127,127,.25));font-size:13px;font-weight:600;min-height:40px}
.more span{display:flex;align-items:center;gap:7px}.more ha-icon{--mdc-icon-size:18px;color:var(--secondary-text-color)}
.more[aria-expanded=true] .ch{transform:rotate(180deg)}
.set{display:grid;gap:12px;margin-top:6px}
.row{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:13px}
.row small{display:block;margin-top:1px;color:var(--secondary-text-color);font-size:12px;line-height:1.35}
.row label{flex:1}
.in2{display:flex;align-items:center;gap:6px}.in2 span{width:16px}
input{width:76px;height:36px;padding:0 8px;border-radius:8px;border:1px solid var(--divider-color,rgba(127,127,127,.35));background:transparent;color:inherit;font:inherit;font-size:14px;text-align:right}
.bt{min-height:36px;padding:0 13px;border-radius:9px;font-size:13px;font-weight:600;background:color-mix(in srgb,var(--secondary-text-color) 18%,transparent);white-space:nowrap}
.bt.go{background:#ff7925;color:#2b1200}.bt:disabled{opacity:.45;cursor:default}
.ask{padding:11px;border-radius:10px;font-size:13px;line-height:1.45;background:color-mix(in srgb,#ff7925 14%,transparent)}
.ask div{display:flex;gap:8px;margin-top:9px}
.res{font-size:13px;line-height:1.4}
.vide{padding:8px 0;font-size:14px;line-height:1.5}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

  const HTML = `<style>${CSS}</style><ha-card>
<div class="top"><div class="name"></div><div class="chip"><ha-icon></ha-icon><span></span></div></div>
<div class="vide" hidden></div>
<div class="corps">
 <div class="main" role="button" tabindex="0">
  <svg class="hop" viewBox="0 0 126 144" role="img">
   <defs><clipPath id="clip"><path d="${HOPPER}"/></clipPath>
    <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop class="s1" offset="0"/><stop class="s2" offset="1"/></linearGradient>
    <pattern id="pel" width="12" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)"><rect x="1" y="2" width="8" height="3.2" rx="1.6" fill="rgba(0,0,0,.16)"/><rect x="7" y="6.5" width="7" height="3" rx="1.5" fill="rgba(255,255,255,.12)"/></pattern>
    <linearGradient id="shine" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
   <path class="shell" d="${HOPPER}"/>
   <g clip-path="url(#clip)">
    <g class="lvl"><path class="w2" d="${wave(2.6, 60)}"/><path class="w1" d="${wave(3.2, 60)}" fill="url(#lg)"/><path class="w1" d="${wave(3.2, 60)}" fill="url(#pel)"/></g>
    <g class="rsv"><rect y="${Y_EMPTY}" width="120" height="${Y_BOTTOM - Y_EMPTY + 2}" fill="#78716c"/><rect y="${Y_EMPTY}" width="120" height="${Y_BOTTOM - Y_EMPTY + 2}" fill="url(#pel)"/><line x1="14" x2="106" y1="${Y_EMPTY}" y2="${Y_EMPTY}" stroke="rgba(255,255,255,.35)" stroke-dasharray="2 2"/><text class="rs" x="60" y="${Y_EMPTY + 14}" text-anchor="middle">réserve</text></g>
    <rect x="14" y="12" width="92" height="130" fill="url(#shine)"/><line class="thr" x1="14" x2="106"/>
   </g>
   ${[25, 50, 75].map((v) => `<line class="tick" x1="106" x2="111" y1="${yOf(v)}" y2="${yOf(v)}"/><text class="tl" x="113" y="${yOf(v) + 2.4}">${v}</text>`).join('')}
  </svg>
  <div><div class="pct"><span></span><small>%</small></div><div class="kg"></div><div class="bar"><div></div><i></i></div>
   <div class="line l-add"><ha-icon icon="mdi:tray-arrow-down"></ha-icon><span></span></div>
   <div class="line l-auto"><ha-icon icon="mdi:timer-sand"></ha-icon><span></span></div>
   <div class="line l-fill"><ha-icon icon="mdi:history"></ha-icon><span></span></div></div>
 </div>
 <div class="notes"></div>
 <div class="hist"><div class="hh"><span>Niveau</span><div class="seg"><button data-d="1">24 h</button><button data-d="7">7 jours</button></div></div>
  <div class="plot"></div><div class="ax"></div><div class="lg" hidden><i></i>Remplissage</div></div>
 <button class="more" aria-expanded="false"><span><ha-icon icon="mdi:tune-variant"></ha-icon>Réglages</span><ha-icon class="ch" icon="mdi:chevron-down"></ha-icon></button>
 <div class="set" hidden>
  <div class="row r-capacity"><label for="cap">Capacité utile<small>Ce que vous versez entre la réserve et le plein</small></label><div class="in2"><input id="cap" type="number" inputmode="decimal"><span>kg</span></div></div>
  <div class="row r-threshold"><label for="thr">Seuil niveau bas<small>À partir de quand être prévenu</small></label><div class="in2"><input id="thr" type="number" inputmode="numeric"><span>%</span></div></div>
  <div class="row r-empty"><div>Trémie à la réserve<small></small></div><button class="bt" data-cal="empty">Calibrer vide</button></div>
  <div class="row r-full"><div>Trémie pleine<small></small></div><button class="bt" data-cal="full">Calibrer plein</button></div>
  <div class="ask" hidden></div><div class="res" role="status" hidden></div>
  <div class="row r-sensor"><div>Capteur<small></small></div></div>
 </div>
</div></ha-card>`;

  class GranuloCard extends HTMLElement {
    static getConfigElement() { return document.createElement(TAG + '-editor'); }
    static getStubConfig(hass) { const d = hass && findDevices(hass)[0]; return d ? { device: d.id } : {}; }

    setConfig(config) {
      this._config = { show_history: true, show_autonomy: true, show_settings: true, ...(config || {}) };
      this._days = this._config.days === 7 ? 7 : 1;
      this._ents = null; this._r = {}; this._hist = null; this._histAt = 0; this._sig = null;
      if (!this.shadowRoot) this._build();
      if (this._hass) this.hass = this._hass;
    }
    getCardSize() { return this._config?.show_history === false ? 4 : 6; }
    getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }
    connectedCallback() {
      clearInterval(this._tick);
      this._tick = setInterval(() => { this._sig = null; if (this._hass) this.hass = this._hass; }, 60000);
    }
    disconnectedCallback() { clearInterval(this._tick); clearTimeout(this._calT); this._cal = null; }

    _build() {
      const r = this.attachShadow({ mode: 'open' }); r.innerHTML = HTML;
      this.$ = (q) => r.querySelector(q);
      const info = () => this._r.level && this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: this._r.level }, bubbles: true, composed: true }));
      this.$('.main').addEventListener('click', info);
      this.$('.main').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); info(); } });
      r.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => { this._days = Number(b.dataset.d); this._graph(); }));
      this.$('.more').addEventListener('click', () => {
        const open = this.$('.set').hidden; this.$('.set').hidden = !open; this.$('.more').setAttribute('aria-expanded', open);
      });
      for (const [q, role] of [['#cap', 'capacity'], ['#thr', 'threshold']]) this.$(q).addEventListener('change', (e) => this._setNumber(role, e.target));
      r.querySelectorAll('[data-cal]').forEach((b) => b.addEventListener('click', () => this._ask(b.dataset.cal)));
      const plot = this.$('.plot');
      plot.addEventListener('pointermove', (e) => this._hover(e));
      plot.addEventListener('pointerleave', () => this._hover(null));
    }

    _state(role) { return this._hass.states[this._r[role]]; }

    set hass(hass) {
      this._hass = hass;
      if (!this._config) return;
      // L'appareil n'est recherché que si la liste des entités a changé, ou tant qu'il manque
      if (this._ents !== hass.entities || !this._r.level) {
        this._ents = hass.entities;
        const all = findDevices(hass), want = this._config.device;
        this._dev = want ? all.find((d) => d.id === want) : all[0];
        this._r = { ...(this._dev?.roles || {}), ...(this._config.entities || {}) };
        this._sig = null;
      }
      const sig = Object.values(this._r).map((e) => { const s = hass.states[e]; return s ? s.state + s.last_updated : '-'; }).join('|');
      if (sig !== this._sig) { this._sig = sig; this._render(); }
      const wants = this._config.show_history !== false || this._config.show_autonomy !== false;
      if (this._r.level && wants && Date.now() - this._histAt > 10 * 60000) this._load();
    }

    _status() {
      const lv = this._state('level');
      if (!alive(lv)) return 'off';
      // L'uptime change sans cesse : sans lui depuis 20 min, la carte est injoignable
      const up = this._state('uptime');
      if (up && (!alive(up) || Date.now() - new Date(up.last_updated) > 20 * 60000)) return 'off';
      if (this._state('valid') && this._state('valid').state !== 'on') return 'lost';
      const thr = num(this._state('threshold'));
      const t = Number.isFinite(thr) ? thr : 20;
      return this._state('low')?.state === 'on' || num(lv) <= t ? 'low' : num(lv) <= t * 2 ? 'mid' : 'ok';
    }

    _render() {
      const $ = this.$, c = this._config, found = !!this._r.level;
      $('.name').textContent = c.name || this._dev?.name || 'GranulO';
      $('.vide').hidden = found; $('.corps').hidden = !found; $('.chip').hidden = !found;
      if (!found) {
        $('.vide').textContent = c.device ? 'Cet appareil GranulO est introuvable. Choisissez-en un autre dans la configuration de la carte.' : 'Aucun capteur GranulO trouvé. Ajoutez d’abord le capteur à Home Assistant, puis revenez ici.';
        return;
      }

      const key = this._status(), st = STATES[key], dead = key === 'off' || key === 'lost';
      const pct = clamp(num(this._state('level')), 0, 100), kg = num(this._state('kg')), cap = num(this._state('capacity')), thr = num(this._state('threshold'));
      $('ha-card').style.setProperty('--c', st.c); $('ha-card').style.setProperty('--c1', st.a);
      $('.chip ha-icon').setAttribute('icon', st.icon); $('.chip span').textContent = st.label;
      $('.hop').classList.toggle('dead', dead);
      $('.hop').setAttribute('aria-label', Number.isFinite(pct) ? `Trémie remplie à ${fr(pct)} %` : 'Niveau inconnu');
      const known = Number.isFinite(pct);
      $('.lvl').style.transform = `translateY(${known ? yOf(pct) : Y_BOTTOM + 6}px)`; $('.rsv').style.display = known ? '' : 'none';
      $('.bar div').style.width = `${known ? pct : 0}%`; $('.bar i').style.left = `${thr}%`; $('.bar i').hidden = !Number.isFinite(thr);
      const line = $('.thr'); line.style.display = Number.isFinite(thr) ? '' : 'none';
      if (Number.isFinite(thr)) { line.setAttribute('y1', yOf(thr)); line.setAttribute('y2', yOf(thr)); }
      $('.pct span').textContent = fr(pct); $('.pct').style.opacity = dead ? .5 : 1;
      $('.kg').textContent = Number.isFinite(kg) ? `${fr(kg, 1)} kg${Number.isFinite(cap) ? ` sur ${fr(cap, 1)}` : ' restants'}` : 'Poids inconnu';

      const put = (q, show, a, b, z = '') => {
        $(q).hidden = !show; if (!show) return;
        const s = $(q + ' span'), e = document.createElement('b'); s.textContent = a; e.textContent = b; s.append(e, z);
      };
      const add = cap - kg;
      put('.l-add', !dead && add >= 0.5, 'À verser : ', `${fr(add, 1)} kg`);
      const left = dead || c.show_autonomy === false ? null : this._autonomy(kg);
      put('.l-auto', !!left, 'Encore ', left || '', ' à ce rythme');
      const last = this._refills().pop();
      put('.l-fill', !!last, 'Rempli ', last ? this._ago(last) : '');

      const notes = [], keep = Number.isFinite(pct) ? ' Le niveau affiché est le dernier connu.' : '';
      if (key === 'off') notes.push(['mdi:lan-disconnect', 'GranulO ne donne plus de nouvelles. Vérifiez son alimentation et le réseau.' + keep]);
      if (key === 'lost') notes.push(['mdi:eye-off', 'Le capteur ne mesure plus. GranulO essaie de le relancer tout seul.' + keep]);
      if (key === 'low') notes.push(['mdi:sack', 'Pensez à remettre des granulés.']);
      if (this._state('hot')?.state === 'on') notes.push(['mdi:thermometer-alert', 'Le boîtier est trop chaud. Vérifiez son emplacement.']);
      $('.notes').replaceChildren(...notes.map(([i, t]) => {
        const n = document.createElement('div'), ic = document.createElement('ha-icon'), s = document.createElement('span');
        n.className = 'note'; ic.setAttribute('icon', i); s.textContent = t; n.append(ic, s); return n;
      }));

      $('.hist').hidden = c.show_history === false;
      this._settings(dead); this._graph();
    }

    // ---- Réglages ----
    _settings(dead) {
      const $ = this.$, root = this.shadowRoot, show = this._config.show_settings !== false;
      $('.more').hidden = !show;
      if (!show) { $('.set').hidden = true; return; }
      for (const [q, role] of [['#cap', 'capacity'], ['#thr', 'threshold']]) {
        const s = this._state(role), el = $(q); $('.r-' + role).hidden = !s; if (!s) continue;
        el.min = s.attributes.min ?? 0; el.max = s.attributes.max ?? 100; el.step = s.attributes.step ?? 1; el.disabled = !alive(s);
        if (root.activeElement !== el) el.value = alive(s) ? parseFloat(s.state) : '';
      }
      for (const k of ['empty', 'full']) {
        const s = this._state(k + '_cm'), row = $('.r-' + k);
        row.hidden = !this._r['cal_' + k];
        row.querySelector('small').textContent = alive(s) ? `Mémorisée à ${fr(num(s), 1)} cm` : 'Pas encore mémorisée';
        row.querySelector('button').disabled = dead;
      }
      const d = num(this._state('distance')), n = num(this._state('hangs')), cause = CAUSES[num(this._state('cause'))];
      $('.r-sensor small').textContent = `Distance actuelle : ${fr(d, 1)} cm.` + (n > 0 ? ` Déjà bloqué ${fr(n)} fois, puis relancé. ${cause || ''}` : '');
      // Fin d'une calibration : la distance mémorisée a changé
      const w = this._cal, s = w && this._state(w.k + '_cm');
      if (w && alive(s) && s.state !== w.before) this._calEnd(`✅ C’est mémorisé : ${fr(num(s), 1)} cm.`);
    }

    async _setNumber(role, el) {
      const s = this._state(role), v = parseFloat(String(el.value).replace(',', '.'));
      if (!Number.isFinite(v) || v < Number(el.min) || v > Number(el.max)) {
        el.value = parseFloat(s.state); this._say(`Choisissez une valeur entre ${fr(Number(el.min), 1)} et ${fr(Number(el.max), 1)}.`); return;
      }
      try { await this._hass.callService('number', 'set_value', { entity_id: this._r[role], value: v }); this._say('✅ Réglage envoyé.'); }
      catch (e) { el.value = parseFloat(s.state); this._say('Le réglage n’a pas pu être envoyé. Réessayez.'); }
    }

    _ask(k) {
      const box = this.$('.ask'), d = num(this._state('distance')); this.$('.res').hidden = true;
      const p = document.createElement('span'), a = document.createElement('div'), yes = document.createElement('button'), no = document.createElement('button');
      p.textContent = (k === 'empty' ? 'La trémie est-elle à votre niveau de réserve' : 'Venez-vous de remplir la trémie') + `, couvercle fermé depuis une minute ? La distance actuelle, ${fr(d, 1)} cm, deviendra le ${k === 'empty' ? '0' : '100'} %.`;
      yes.className = 'bt go'; yes.textContent = 'Oui, mémoriser'; no.className = 'bt'; no.textContent = 'Annuler';
      no.onclick = () => { box.hidden = true; };
      yes.onclick = async () => {
        const id = this._r['cal_' + k], dom = id.split('.')[0];
        box.hidden = true; this._cal = { k, before: this._state(k + '_cm')?.state }; this._say('Calibration en cours…');
        clearTimeout(this._calT);
        this._calT = setTimeout(() => this._cal && this._calEnd('La valeur n’a pas changé. Soit la distance était déjà la même, soit la calibration a été refusée : il faut une mesure récente et au moins 1 cm entre le vide et le plein.'), 20000);
        try { await this._hass.callService(dom, dom === 'button' ? 'press' : 'turn_on', { entity_id: id }); }
        catch (e) { this._calEnd('La demande n’est pas partie. Réessayez.'); }
      };
      a.append(yes, no); box.replaceChildren(p, a); box.hidden = false;
    }
    _calEnd(t) { this._cal = null; clearTimeout(this._calT); this._say(t); }
    _say(t) { const r = this.$('.res'); r.textContent = t; r.hidden = false; }

    // ---- Historique ----
    async _load() {
      if (this._loading) return;
      this._loading = true; this._histAt = Date.now();
      const { level, kg, valid } = this._r, now = Date.now();
      try {
        const r = await this._hass.callWS({
          type: 'history/history_during_period', entity_ids: [level, kg, valid].filter(Boolean), minimal_response: true, no_attributes: true,
          start_time: new Date(now - 7 * 24 * H).toISOString(), end_time: new Date(now).toISOString(),
        });
        const pts = (id) => (r[id] || []).map((p) => ({ t: (p.lu ?? p.lc) * 1000, v: parseFloat(p.s) })).filter((p) => Number.isFinite(p.t));
        // Capteur bloqué : le niveau garde sa dernière valeur, seule la validité change
        const ev = [...pts(level), ...(r[valid] || []).map((p) => ({ t: (p.lu ?? p.lc) * 1000, ok: p.s !== 'off' }))].filter((p) => Number.isFinite(p.t)).sort((a, b) => a.t - b.t);
        let ok = true, v = NaN;
        const lv = ev.map((p) => { if ('ok' in p) ok = p.ok; else v = p.v; return { t: p.t, v: ok ? v : NaN }; });
        this._hist = { level: lv, kg: pts(kg) };
      } catch (e) {
        this._hist ||= { level: [], kg: [], error: true };
        this._histAt = Date.now() - 9 * 60000; // nouvel essai dans une minute
      }
      this._loading = false; this._render();
    }

    // Remplissage : au moins 10 points de plus en deux heures. On garde la fin de la montée.
    _refills() {
      const p = (this._hist?.level || []).filter((x) => Number.isFinite(x.v)), out = [];
      for (let i = 1; i < p.length; i++) {
        if (p[i].v <= p[i - 1].v) continue;
        let lo = p[i - 1].v;
        for (let j = i - 1; j >= 0 && p[i].t - p[j].t < 2 * H; j--) lo = Math.min(lo, p[j].v);
        if (p[i].v - lo < 10) continue;
        if (out.length && p[i].t - out[out.length - 1] < 2 * H) out[out.length - 1] = p[i].t; else out.push(p[i].t);
      }
      return out;
    }

    // Autonomie d'après ce qui a été brûlé sur 24 h, arrêts du poêle compris
    _autonomy(kg) {
      const now = Date.now(), t0 = now - 24 * H, all = (this._hist?.kg || []).filter((x) => Number.isFinite(x.v));
      const p = all.slice(Math.max(0, all.findLastIndex((x) => x.t <= t0)));
      if (p.length < 3 || !Number.isFinite(kg)) return null;
      let used = 0;
      for (let i = 1; i < p.length; i++) { const d = p[i - 1].v - p[i].v; if (d > -1) used += d; } // hausse d'1 kg ou plus : remplissage
      const h = (now - Math.max(t0, p[0].t)) / H;
      if (h < 6 || used < 0.5) return null;
      const left = kg / (used / h);
      return left < 1 ? 'moins d’une heure' : left < 36 ? `${fr(left)} h` : `${fr(left / 24, left < 96 ? 1 : 0)} jours`;
    }

    _ago(t) {
      const day = (x) => new Date(x).setHours(0, 0, 0, 0), n = Math.round((day(Date.now()) - day(t)) / (24 * H));
      return n === 0 ? `à ${hm(t)}` : n === 1 ? `hier à ${hm(t)}` : `il y a ${n} jours`;
    }

    _graph() {
      if (this._config.show_history === false) return;
      const $ = this.$, now = Date.now(), span = this._days * 24 * H, t0 = now - span, W = 300, HH = 74;
      this.shadowRoot.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.d) === this._days));
      const all = this._hist?.level || [];
      const pts = all.slice(Math.max(0, all.findLastIndex((p) => p.t <= t0))).map((p) => ({ t: Math.max(p.t, t0), v: p.v }));
      const X = (t) => ((t - t0) / span) * W, Y = (v) => HH - 3 - (clamp(v, 0, 100) / 100) * (HH - 8);
      this._pts = pts; this._x = { t0, span };
      if (!pts.some((p) => Number.isFinite(p.v))) {
        $('.plot').innerHTML = `<div class="msg">${!this._hist ? 'Chargement…' : this._hist.error ? 'Historique indisponible' : 'La courbe arrive après quelques mesures'}</div>`;
        $('.ax').textContent = ''; $('.lg').hidden = true; return;
      }
      // Courbe en escalier, coupée quand la mesure manque
      let d = '', a = '', start = null;
      pts.forEach((p, i) => {
        const end = X(pts[i + 1]?.t ?? now).toFixed(1), x = X(p.t).toFixed(1);
        if (!Number.isFinite(p.v)) { if (start !== null) a += `V${HH}H${start}Z`; start = null; return; }
        const y = Y(p.v).toFixed(1), go = start === null ? `M${x} ${y}H${end}` : `V${y}H${end}`;
        if (start === null) start = x;
        d += go; a += go;
      });
      if (start !== null) a += `V${HH}H${start}Z`;
      const thr = num(this._state('threshold')), rf = this._refills().filter((t) => t >= t0);
      $('.plot').innerHTML = `<svg viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" role="img" aria-label="Niveau sur ${this._days === 1 ? '24 heures' : '7 jours'}"><path class="ar" d="${a}"/>${Number.isFinite(thr) ? `<line class="gr" x1="0" x2="${W}" y1="${Y(thr)}" y2="${Y(thr)}"/>` : ''}<path class="ln" d="${d}"/></svg>`
        + rf.map((t) => { const p = pts.findLast((q) => q.t <= t && Number.isFinite(q.v)); return p ? `<i class="fill" style="left:${X(t) / W * 100}%;top:${Y(p.v) / HH * 100}%"></i>` : ''; }).join('');
      $('.lg').hidden = !rf.length;
      const marks = [];
      if (this._days === 1) for (let i = 1; i < 25; i++) { const t = new Date(t0); t.setHours(t.getHours() + i, 0, 0, 0); if (t.getHours() % 6 === 0) marks.push([t, `${t.getHours()} h`]); }
      else for (let i = 0; i < 8; i++) { const t = new Date(t0); t.setDate(t.getDate() + i); t.setHours(12, 0, 0, 0); marks.push([t, t.toLocaleDateString('fr-FR', { weekday: 'short' })]); }
      $('.ax').innerHTML = marks.map(([t, l]) => [X(+t) / W * 100, l]).filter(([x]) => x > 4 && x < 96).map(([x, l]) => `<span style="left:${x}%">${l}</span>`).join('');
    }

    _hover(e) {
      const plot = this.$('.plot'); plot.querySelectorAll('.cur,.tip').forEach((n) => n.remove());
      if (!e || !this._pts?.length || !plot.querySelector('svg')) return;
      const b = plot.getBoundingClientRect(), f = clamp((e.clientX - b.left) / b.width, 0, 1), t = this._x.t0 + f * this._x.span;
      const p = this._pts.findLast((q) => q.t <= t); if (!p) return;
      const cur = document.createElement('div'), tip = document.createElement('div'); cur.className = 'cur'; tip.className = 'tip';
      cur.style.left = f * 100 + '%'; tip.style.left = clamp(f * 100, 16, 84) + '%';
      tip.textContent = (this._days === 7 ? new Date(t).toLocaleDateString('fr-FR', { weekday: 'short' }) + ' ' : '') + hm(t) + ' · ' + (Number.isFinite(p.v) ? fr(p.v) + ' %' : 'pas de mesure');
      plot.append(cur, tip);
    }
  }

  class GranuloCardEditor extends HTMLElement {
    setConfig(c) { this._config = c; this._draw(); }
    set hass(h) { this._hass = h; this._draw(); }
    _draw() {
      if (!this._hass || !this._config) return;
      if (!this._form) {
        const L = { device: 'Capteur GranulO', name: 'Titre de la carte (facultatif)', show_history: 'Afficher la courbe', show_autonomy: 'Afficher l’autonomie estimée', show_settings: 'Afficher les réglages et la calibration' };
        this._form = document.createElement('ha-form');
        this._form.computeLabel = (s) => L[s.name];
        this._form.addEventListener('value-changed', (e) => {
          e.stopPropagation(); const config = { ...this._config, ...e.detail.value };
          if (!config.name) delete config.name;
          this.dispatchEvent(new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true }));
        });
        this.append(this._form);
      }
      const devices = findDevices(this._hass), key = devices.map((d) => d.id + d.name).join('|');
      if (key !== this._key) {
        this._key = key;
        this._form.schema = [
          { name: 'device', selector: { select: { mode: 'dropdown', options: devices.map((d) => ({ value: d.id, label: d.name })) } } },
          { name: 'name', selector: { text: {} } },
          ...['show_history', 'show_autonomy', 'show_settings'].map((name) => ({ name, selector: { boolean: {} } })),
        ];
      }
      this._form.hass = this._hass;
      this._form.data = { show_history: true, show_autonomy: true, show_settings: true, device: devices[0]?.id, ...this._config };
    }
  }

  customElements.define(TAG, GranuloCard);
  customElements.define(TAG + '-editor', GranuloCardEditor);
  (window.customCards ||= []).push({ type: TAG, name: 'GranulO', description: `Niveau de granulés, autonomie et réglages (v${VERSION})`, preview: true, documentationURL: 'https://github.com/Mick7784/GranulO' });
})();
