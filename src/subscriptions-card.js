/**
 * subscriptions-card / subscriptions-mini-card: the subscriptions of the home on a desk, illustrated. What they cost a
 * month, a year and in the next days, the next renewals with the trials that end, and the month split by kind.
 * https://github.com/juju35/ha-subscriptions-card
 */

// One loop of the phone's renewal notice (s).
const SU_LOOP = 3;
// A calendar's events are fetched again every hour.
const SU_REFRESH = 60 * 60 * 1000;
// How far ahead a calendar is read: a year and a month, so that a yearly renewal shows once.
const SU_AHEAD = 400;
// A calendar entity that can create events (CalendarEntityFeature.CREATE_EVENT).
const SU_CREATE = 1;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80, drawn to the banner's right edge. A wall calendar with the renewal days
// marked, a desk with its lamp, an open laptop showing a grid of apps, a phone on its stand with a renewal notice, a
// mug, a bank card and a sticky note. When a renewal or a trial's end is near, the notice pops up on the phone and its
// dot pulses (animated). By night (the dark theme) the scene is dimmed, the screens and the lamp still glow.
const suGlow = (uid, k, x, y, r, c, o) =>
  `<defs><radialGradient id="su${uid}g${k}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#su${uid}g${k})"/>`;
const SU_APPS = ["#d64545", "#2b8a52", "#4f63c9", "#c27400", "#7c4fc9", "#11849a", "#e8590c", "#5d6472"];
const suScene = ({ night, notice, tone, animate, uid }) => {
  const g = (id, a, b) => `<linearGradient id="su${uid}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const marks = { 3: "#d64545", 9: "#2b8a52", 15: "#c27400", 20: "#4f63c9", 27: "#7c4fc9" };
  const days = Array.from({ length: 31 }, (_, i) => {
    const x = (10.5 + (i % 7) * 4.9).toFixed(1);
    const y = (21 + Math.floor(i / 7) * 5.6).toFixed(1);
    return `<rect x="${x}" y="${y}" width="3.4" height="3.4" rx=".5" fill="${marks[i] || "#eef0f3"}"/>`;
  }).join("");
  const apps = SU_APPS.map((c, k) => {
    const x = 88 + (k % 4) * 15.4;
    const y = 28.5 + Math.floor(k / 4) * 14.6;
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="11" height="9.4" rx="2.2" fill="${c}"/><rect x="${(x + 2).toFixed(1)}" y="${(y + 11).toFixed(1)}" width="7" height="1" rx=".5" fill="#5b6475"/>`;
  }).join("");
  const lines = [0, 1, 2].map((k) => `<rect x="175" y="${(45 + k * 3.6).toFixed(1)}" width="12" height="2.2" rx=".6" fill="#e3e7ef"/>`).join("");
  const base = `<defs>${g("d", "#c69a6a", "#a37b50")}${g("s", "#1e2533", "#141a26")}${g("m", "#d6dae0", "#aab1ba")}</defs>
    <g transform="translate(50 8) scale(.72)"><rect x="8" y="10" width="38" height="40" rx="1.4" fill="#fff" stroke="#c9bfae" stroke-width=".9"/><rect x="8" y="10" width="38" height="8" rx="1.4" fill="#4f63c9"/>${days}</g>
    <rect x="56" y="66" width="174" height="4" rx="1" fill="url(#su${uid}d)"/><rect x="62" y="70" width="3" height="10" fill="#8a6a46"/><rect x="222" y="70" width="3" height="10" fill="#8a6a46"/>
    <path d="M208 66 H220 M214 66 L210 44 L222 36" stroke="#2e3440" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M216 32 L230 38 L226 44 Z" fill="#2e3440"/>
    <path d="M76 66 H160 L156 63 H80 Z" fill="url(#su${uid}m)"/><rect x="82" y="22" width="72" height="41" rx="2" fill="#2b313d"/><rect x="84.5" y="24.5" width="67" height="36" rx="1" fill="url(#su${uid}s)"/>${apps}
    <path d="M88 33 l2.4 -1.8 v3.6 Z" fill="#fff"/><circle cx="108.6" cy="33.2" r="2" fill="none" stroke="#fff" stroke-width=".8"/>
    <path d="M172 66 L176 58 H186 L190 66 Z" fill="#5d6472"/><rect x="172" y="30" width="18" height="30" rx="2.6" fill="#1b1f27"/><rect x="173.4" y="32" width="15.2" height="26" rx="1.6" fill="#f4f6fb"/>${lines}
    <path d="M64 52 H74 L73 66 H65 Z" fill="#f4f1ea" stroke="#d6cfc2" stroke-width=".5"/><path d="M74 55 q4 0 4 4 q0 3 -4 3" stroke="#d6cfc2" stroke-width="1.2" fill="none"/><path d="M67 49 q1 -3 0 -5 M71 49 q1 -3 0 -5" stroke="#cfd5de" stroke-width=".7" fill="none"/>
    <g transform="translate(194 61) rotate(-8)"><rect width="16" height="10" rx="1.4" fill="#2f6fc4"/><rect y="2.4" width="16" height="1.8" fill="#1b3f78"/><rect x="2" y="6.4" width="4" height="2.4" rx=".4" fill="#e9b949"/></g>
    <g transform="rotate(5 202 24)"><rect x="196" y="18" width="12" height="12" fill="#fff1a8"/><path d="M198 22 H206 M198 25 H204" stroke="#c4a62a" stroke-width=".6"/></g>`;
  // The renewal notice on the phone: shown when a renewal or a trial's end is near, popping up and pulsing.
  const dot = tone === "amber" ? "#c27400" : "#2f6fc4";
  const pop = animate
    ? `<animate attributeName="opacity" values="0;1;1;1;0" keyTimes="0;.15;.5;.85;1" dur="${SU_LOOP}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 -3;0 0;0 0;0 0;0 -3" keyTimes="0;.15;.5;.85;1" dur="${SU_LOOP}s" repeatCount="indefinite"/>`
    : "";
  const pulse = animate ? `<animate attributeName="r" values="1.3;2;1.3" dur="${SU_LOOP / 2}s" repeatCount="indefinite"/>` : "";
  const note = notice
    ? `<g class="notice">${pop}<rect x="174.6" y="35" width="12.8" height="7.4" rx="1.4" fill="#fff" stroke="#d6dbe5" stroke-width=".4"/><rect x="175.6" y="36.2" width="3" height="3" rx=".8" fill="${dot}"/><rect x="179.6" y="36.6" width="6.6" height=".9" rx=".4" fill="#5d6472"/><rect x="179.6" y="38.6" width="4.6" height=".8" rx=".4" fill="#a3aab8"/></g><circle cx="188" cy="33" r="1.3" fill="${dot}">${pulse}</circle>`
    : "";
  const glow = `${suGlow(uid, 1, 118, 44, 30, "#8fb4ff", 0.22)}${suGlow(uid, 2, 181, 44, 12, "#fff", 0.25)}${suGlow(uid, 3, 224, 46, 18, "#ffe3a0", 0.45)}<path d="M216 32 L230 38 L226 44 Z" fill="#2e3440"/>`;
  // By night the scene is dimmed by a filter, the screens and the lamp glowing over it.
  const dim = `<filter id="su${uid}n"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope=".55"/>`).join("")}</feComponentTransfer></filter>`;
  return night ? `<defs>${dim}</defs><g filter="url(#su${uid}n)">${base}</g>${glow}${note}` : `${base}${note}`;
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const suTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const suPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? suTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (suTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// The add form's fields.
const SU_FIELDS = ["name", "amount", "period", "next", "kind"];

// ── Card ─────────────────────────────────────────────────────────────────────
class SubscriptionsCard extends RcCard {
  static tag = "subscriptions-card";
  static i18n = SU_I18N;
  static defaults = {
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    show_split: true,
    animations: true,
    count: 5,
    soon: 7,
  };

  // Two subscriptions to start from (the picker's preview, a new card): to replace with the home's own.
  static getStubConfig() {
    return {
      subscriptions: [
        { name: "Video streaming", amount: 13.49, period: "monthly", start: "2026-01-21", kind: "video" },
        { name: "Cloud storage", amount: 2.99, period: "monthly", start: "2026-03-26", kind: "cloud" },
      ],
    };
  }

  getCardSize() {
    return 6;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), SU_REFRESH);
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
    // Left (another dashboard view, a conditional card hidden): the add form closes, nothing saved.
    if (this._adding) {
      this._adding = false;
      this._draft = null;
      this._addError = null;
      this._sig = null;
    }
  }

  // No redraw while the add form is open: it would wipe what is being typed.
  set hass(hass) {
    if (this._adding) {
      this._hass = hass;
      return;
    }
    super.hass = hass;
  }

  get hass() {
    return this._hass;
  }

  // The calendar's events from today to SU_AHEAD days ahead.
  async _fetch() {
    const h = this._hass;
    const id = this._config?.calendar;
    if (!h?.callApi || !id || this._busy) return;
    this._busy = true;
    const tz = rcZone(h);
    const day = rcDayStart(Date.now(), tz);
    try {
      const end = rcDayStart(day, tz, SU_AHEAD);
      const events = await h.callApi("GET", `calendars/${id}?start=${encodeURIComponent(new Date(day).toISOString())}&end=${encodeURIComponent(new Date(end).toISOString())}`).catch(() => null);
      this._cal = { id, day, items: suFromEvents(Array.isArray(events) ? events : [], tz) };
    } finally {
      this._busy = false;
    }
    this._sig = null;
    this._render();
  }

  // An amount in the home's currency (or `currency`).
  _money(v) {
    const currency = String(this._config.currency || this._hass.config?.currency || "EUR").toUpperCase();
    try {
      return suIntl(Intl.NumberFormat, this._lang(), { style: "currency", currency }).format(v);
    } catch {
      return `${v.toFixed(2)} ${currency}`;
    }
  }

  _date(t, opts) {
    try {
      return suIntl(Intl.DateTimeFormat, this._lang(), { ...opts, timeZone: rcZone(this._hass) }).format(new Date(t));
    } catch {
      return new Date(t).toDateString();
    }
  }

  // The subscriptions, their next renewals, the totals and the state.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const tz = rcZone(h);
    const now = Date.now();
    const today = rcDayStart(now, tz);
    const cal = this._cal;
    // Fetched at first, every SU_REFRESH, and on a new day or a new calendar.
    if (c.calendar && h.callApi && !this._busy && (!cal || cal.id !== c.calendar || cal.day !== today)) this._fetch();
    const fromCal = cal && cal.id === c.calendar ? cal.items : [];
    const items = [...suFromConfig(h, c.subscriptions, today, tz), ...fromCal.filter((s) => s.next >= today)]
      .filter((s) => s.next != null)
      .sort((a, b) => a.next - b.next || a.name.localeCompare(b.name));
    const soon = Math.max(1, Number(c.soon) || 7);
    const month = items.reduce((t, s) => t + suMonthly(s), 0);
    const near = items.filter((s) => suDays(today, s.next) < soon);
    const due = near.filter((s) => s.trial == null);
    const trialEnding = near.find((s) => s.trial != null);
    let state;
    if (!items.length) state = "none";
    else if (trialEnding) state = "trial";
    else if (due.length) state = "due";
    else state = "calm";
    const cal0 = c.calendar ? h.states[c.calendar] : undefined;
    return {
      none: state === "none",
      state,
      items,
      today,
      soon,
      month,
      year: month * 12,
      next: due.reduce((t, s) => t + (s.amount || 0), 0),
      due: due.length,
      trialEnding,
      trial: items.find((s) => s.trial != null && (s.url || c.cancel_action)),
      split: suSplit(items),
      canAdd: !!cal0 && ((cal0.attributes?.supported_features || 0) & SU_CREATE) !== 0,
      name: c.title || this._t("title"),
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // Unique per card: the SVG ids of several cards on one page never clash.
  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  // The illustrated header: the badge (the card's icon, in the state's colour), the title and `sub` at the left, the
  // desk at the right, a 10 px parquet strip edge to edge.
  _banner(m, sub, pill = "") {
    const nav = this._config.navigation_path;
    const night = this._night();
    const notice = m.state === "due" || m.state === "trial";
    const scene = suScene({ night, notice, tone: m.state === "trial" ? "amber" : "blue", animate: this._animate(), uid: this._id() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge"><ha-icon icon="mdi:calendar-sync"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="0 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see suPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      suPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  // "Today", "Tomorrow", "in 3 days".
  _when(t, today) {
    const n = suDays(today, t);
    if (n <= 0) return this._t("today");
    if (n === 1) return this._t("tomorrow");
    return this._tn("in", n);
  }

  _status(m) {
    if (m.state === "trial") return this._t("st_trial", { when: this._when(m.trialEnding.next, m.today).toLocaleLowerCase(this._lang()) });
    if (m.state === "due") return m.soon === 7 ? this._tn("st_week", m.due) : this._tn("st_soon", m.due, { d: m.soon });
    if (m.state === "calm") return this._t("st_calm");
    return "";
  }

  _sub(m) {
    return m.none ? "" : rcEsc(this._t("a_month", { v: this._money(m.month) }));
  }

  // A renewal's date: "Tomorrow, 21 Dec", "Wed 23 Dec" within the next days, else "2 Jan".
  _day(t, m) {
    const n = suDays(m.today, t);
    const short = this._date(t, n < m.soon ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });
    if (n <= 0) return this._t("today");
    if (n === 1) return this._t("tomorrow_on", { d: this._date(t, { day: "numeric", month: "short" }) });
    return short;
  }

  _totals(m) {
    const box = (label, value, cls = "") => `<div class="sb${cls}"><span class="sl">${rcEsc(label)}</span><span class="sv">${rcEsc(value)}</span></div>`;
    return `<div class="sts">${box(this._t("per_month"), this._money(m.month))}${box(this._t("per_year"), this._money(m.year))}${box(this._tn("next_days", m.soon), this._money(m.next), m.next > 0 ? " blue" : "")}</div>`;
  }

  _row(s, m) {
    const k = SU_KINDS[s.kind];
    const soon = suDays(m.today, s.next) < m.soon;
    const line = s.trial != null ? this._t("trial_ends", { d: this._day(s.next, m) }) : `${s.note || this._t(`p_${s.period}`)} · ${this._day(s.next, m)}`;
    const tone = s.trial != null ? (soon ? " amber" : "") : soon ? " blue" : "";
    const badge = s.trial != null ? `<span class="tb">${rcEsc(this._t("trial"))}</span>` : "";
    const attr = s.entity ? ` data-id="${rcEsc(s.entity)}"` : "";
    return `<button class="rw"${attr}><span class="ri" style="--t:${k.color}"><ha-icon icon="${rcEsc(s.icon || k.icon)}"></ha-icon></span>
      <span class="rx"><span class="rn"><span class="rt">${rcEsc(s.name)}</span>${badge}</span><span class="rl">${rcEsc(line)}</span></span>
      <span class="ra${tone}">${s.amount == null ? "" : rcEsc(this._money(s.amount))}</span></button>`;
  }

  _list(m) {
    const n = Math.max(1, Number(this._config.count) || 5);
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("next_renewals"))}</span></div><div class="rows">${m.items
      .slice(0, n)
      .map((s) => this._row(s, m))
      .join("")}</div></div>`;
  }

  // The month split by kind: one bar, then each kind with its amount.
  _split(m) {
    if (this._config.show_split === false || !m.split.length) return "";
    const bar = m.split.map((x) => `<span style="flex:${x.value.toFixed(2)};background:${SU_KINDS[x.kind].color}"></span>`).join("");
    const legend = m.split
      .map((x) => `<span class="lg"><span class="ld" style="background:${SU_KINDS[x.kind].color}"></span>${rcEsc(this._t(`k_${x.kind}`))} <b>${rcEsc(this._money(x.value))}</b></span>`)
      .join("");
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("by_kind"))}</span><span class="tot">${rcEsc(this._money(m.month))}</span></div><div class="bar">${bar}</div><div class="lgs">${legend}</div></div>`;
  }

  _actions(m) {
    const out = [];
    if (m.trial) out.push(`<button class="btn amber" data-cancel="${rcEsc(m.trial.name)}"><ha-icon icon="mdi:cancel"></ha-icon><span>${rcEsc(this._t("cancel_trial"))}</span></button>`);
    if (m.canAdd) out.push(`<button class="btn" data-add><ha-icon icon="mdi:credit-card-plus-outline"></ha-icon><span>${rcEsc(this._t("add"))}</span></button>`);
    return out.length ? `<div class="acts">${out.join("")}</div>` : "";
  }

  // "Cancel the trial": its page (`url`), else `cancel_action` run with the subscription's name.
  _cancel(name) {
    const s = this._items?.items.find((x) => x.name === name && x.trial != null);
    if (!s) return;
    if (s.url) {
      window.open(s.url, "_blank", "noopener");
      return;
    }
    const id = this._config.cancel_action;
    if (id?.startsWith("script.")) rcCall(this._hass, "script", "turn_on", { entity_id: id, variables: { subscription: s.name } });
  }

  // The form's values, kept to draw them again.
  _keepDraft(root) {
    const v = Object.fromEntries(SU_FIELDS.map((f) => [f, root.querySelector(`[name="${f}"]`)?.value?.trim() || ""]));
    this._draft = v;
    return v;
  }

  // A save that did not go through: the form stays open with what was typed, and says why.
  _failed(text) {
    this._addError = text;
    this._sig = null;
    this._render();
  }

  // The add form, at the top of the card: a recurring event on the calendar.
  _form() {
    if (!this._adding) return "";
    const opt = (list, key, pick) => list.map((v) => `<option value="${v}"${v === pick ? " selected" : ""}>${rcEsc(this._t(`${key}_${v}`))}</option>`).join("");
    const label = (f, input) => `<label class="fl"><span>${rcEsc(this._t(`f_${f}`))}</span>${input}</label>`;
    const next = rcParts(rcDayStart(Date.now(), rcZone(this._hass), 1), rcZone(this._hass));
    const p = (n) => String(n).padStart(2, "0");
    // What was typed stays when the card is drawn again (a state update, a failed save).
    const d = this._draft || {};
    const val = (f, fallback = "") => ` value="${rcEsc(d[f] ?? fallback)}"`;
    return `<div class="pop" role="dialog" aria-label="${rcEsc(this._t("add"))}">
      ${label("name", `<input name="name"${val("name")} required>`)}${label("amount", `<input name="amount" inputmode="decimal"${val("amount")} required>`)}
      ${label("period", `<select name="period">${opt(Object.keys(SU_PERIODS), "p", d.period || "monthly")}</select>`)}${label("next", `<input name="next" type="date"${val("next", `${next.y}-${p(next.mo + 1)}-${p(next.d)}`)}>`)}
      ${label("kind", `<select name="kind">${opt(Object.keys(SU_KINDS), "k", d.kind || "other")}</select>`)}
      ${this._addError ? `<div class="err" role="alert">${rcEsc(this._addError)}</div>` : ""}
      <div class="acts"><button class="btn" data-save><ha-icon icon="mdi:check"></ha-icon><span>${rcEsc(this._t("save"))}</span></button><button class="btn" data-close><span>${rcEsc(this._t("close"))}</span></button></div></div>`;
  }

  // The form's subscription as a calendar event: "Name · 13.49" every period from its next renewal.
  async _save(root) {
    const v = this._keepDraft(root);
    const amount = suAmount(v.amount);
    if (!v.name || amount == null || !/^\d{4}-\d{2}-\d{2}$/.test(v.next)) {
      this._failed(this._t("add_invalid"));
      return;
    }
    const [y, mo, d] = v.next.split("-").map(Number);
    const after = new Date(Date.UTC(y, mo - 1, d + 1)).toISOString().slice(0, 10);
    const rrule = { weekly: "FREQ=WEEKLY", monthly: "FREQ=MONTHLY", quarterly: "FREQ=MONTHLY;INTERVAL=3", yearly: "FREQ=YEARLY" }[v.period] || "FREQ=MONTHLY";
    const error = await Promise.resolve(
      this._hass.callWS({
        type: "calendar/event/create",
        entity_id: this._config.calendar,
        event: { summary: `${v.name} · ${amount}`, dtstart: v.next, dtend: after, description: `kind: ${suKind(v.kind)}`, rrule },
      }),
    ).then(
      () => null,
      (e) => e?.message || String(e || ""),
    );
    if (error != null) {
      this._failed(`${this._t("add_failed")}${error ? ` (${error})` : ""}`);
      return;
    }
    this._adding = false;
    this._draft = null;
    this._addError = null;
    this._cal = null;
    this._sig = null;
    this._render();
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    const parts = [m.state, m.items, m.month, m.next, m.canAdd, this._adding, this._addError, this._night(), this._dark()];
    if (!this._changed(parts)) return;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${sub}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="mdi:calendar-sync"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${status ? `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>` : ""}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none) {
      this._paint(m.state, `${head}${this._form()}<div class="hint">${rcEsc(this._t("none"))}</div>${this._actions(m)}`, "", dk);
      this._fitPill();
      return;
    }
    this._paint(m.state, head + this._form() + this._totals(m) + this._list(m) + this._split(m) + this._actions(m), "", dk);
    this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll("[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
    for (const b of root.querySelectorAll("[data-cancel]") || []) b.addEventListener("click", () => this._cancel(b.dataset.cancel));
    for (const b of root.querySelectorAll("[data-add]") || [])
      b.addEventListener("click", () => {
        this._adding = true;
        this._sig = null;
        this._render();
      });
    for (const b of root.querySelectorAll("[data-save]") || []) b.addEventListener("click", () => this._save(root));
    for (const b of root.querySelectorAll("[data-close]") || [])
      b.addEventListener("click", () => {
        this._adding = false;
        this._draft = null;
        this._addError = null;
        this._sig = null;
        this._render();
      });
  }

  static styles = `
    ha-card.lvl-trial { --c: #e67700; }
    ha-card.lvl-due { --c: #1c7ed6; }
    ha-card.lvl-calm { --c: #2f9e44; }
    ha-card.lvl-none { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .hint { margin-top: 10px; border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--secondary-text-color); background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .blue { --t: #1c7ed6; } .amber { --t: #e67700; }
    /* The totals: three boxes, the next days' in blue. */
    .sts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
    .sb { display: flex; flex-direction: column; min-width: 0; padding: 8px 10px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .sl { font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sv { font-size: 15px; font-weight: 700; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sb.blue .sv { color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); }
    .sec { margin-top: 12px; }
    .sh { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 0 2px 6px; }
    .sh .st { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
    .tot { font-size: 12px; font-weight: 700; color: var(--primary-text-color); }
    /* The renewals: a tinted pastille, the name (and the trial's badge), the period and the date, the amount. */
    .rw { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 10px; padding: 7px 2px; cursor: default;
          border-bottom: 1px solid color-mix(in srgb, var(--primary-text-color) 7%, transparent); }
    .rw:last-child { border-bottom: none; }
    .rw[data-id] { cursor: pointer; }
    .rw:focus-visible, .btn:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .ri { flex: none; width: 30px; height: 30px; border-radius: 50%; display: grid; place-items: center; color: var(--t); background: color-mix(in srgb, var(--t) 16%, transparent); }
    .ri ha-icon { --mdc-icon-size: 17px; }
    .rx { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .rn { display: flex; align-items: center; gap: 6px; min-width: 0; }
    .rt { font-size: 13px; font-weight: 600; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tb { flex: none; font-size: 10.5px; font-weight: 700; padding: 1px 7px; border-radius: 999px; color: #c27400; background: color-mix(in srgb, #e67700 12%, transparent); }
    .rl { font-size: 11.5px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ra { flex: none; font-size: 13px; font-weight: 700; color: var(--primary-text-color); white-space: nowrap; }
    .ra.blue, .ra.amber { color: color-mix(in srgb, var(--t) 85%, var(--primary-text-color)); }
    /* The split by kind. */
    .bar { display: flex; gap: 2px; height: 10px; border-radius: 5px; overflow: hidden; }
    .lgs { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 7px; font-size: 11.5px; color: var(--primary-text-color); }
    .lg { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
    .ld { width: 8px; height: 8px; border-radius: 50%; }
    /* Actions: outlined, never filled. */
    .acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .btn { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; box-sizing: border-box; border-radius: 999px;
           font-size: 12px; font-weight: 500; color: var(--primary-text-color); background: transparent;
           border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .btn:hover { background: color-mix(in srgb, var(--c) 8%, transparent); }
    .btn ha-icon { --mdc-icon-size: 16px; color: var(--c); }
    .btn.amber { color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); border-color: color-mix(in srgb, var(--t) 45%, transparent); }
    .btn.amber ha-icon { color: var(--t); }
    /* The add form, at the top of the card under its header. */
    .pop { margin-top: 12px; padding: 12px; border-radius: 10px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;
           background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .pop .acts { grid-column: 1 / -1; margin-top: 4px; }
    .pop .err { grid-column: 1 / -1; color: var(--error-color, #db4437); font-size: 13px; }
    .fl { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-size: 11px; color: var(--secondary-text-color); }
    .fl input, .fl select { font: inherit; font-size: 13px; color: var(--primary-text-color); background: var(--card-background-color, #fff);
                             border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); border-radius: 8px; padding: 6px 8px; min-width: 0; }
    @container (max-width: 300px) { .pop { grid-template-columns: minmax(0, 1fr); } .sts { gap: 6px; } .sb { padding: 7px 8px; } .sv { font-size: 13px; } }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the wall at the left, the desk at the right, a
       10 px parquet strip under a baseboard at the bottom. The badge's icon is in the state's colour, grey when idle. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: linear-gradient(#efe8de, #e4dace);
              --bt: #2a2016; --bs: #5d5143; --ic: color-mix(in srgb, var(--c) 85%, #2a2016); --sw: min(230px, 60%); }
    .banner.night { background: linear-gradient(#2a2f3a, #232833); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: repeating-linear-gradient(90deg, #b98f63 0 37px, #a07a52 37px 38px); box-shadow: 0 -2px 0 #d2c6b6; }
    .banner.night .ground { background: repeating-linear-gradient(90deg, #4a3a2c 0 37px, #3b2e23 37px 38px); box-shadow: 0 -2px 0 #363b47; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see cpPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(230px, 50%); }
    /* Narrower cards: the scene is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 172px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 129px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 80px; --sk: .5; } }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
// The subscriptions list is YAML only (a list of objects); the calendar and the numbers are in the form.
const suSchema = (booleans) => (lang) => [
  { name: "calendar", selector: { entity: { domain: "calendar" } } },
  { name: "currency", selector: { text: {} } },
  { name: "cancel_action", selector: { entity: { domain: "script" } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "count", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } },
  { name: "soon", selector: { number: { min: 1, max: 60, step: 1, mode: "box" } } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(SU_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(SU_I18N, lang, "language"),
];

const SU_HELPERS = ["calendar", "currency", "cancel_action", "count", "soon", "zoom", "language"];

const SubscriptionsCardEditor = rcEditor({
  card: SubscriptionsCard,
  helpers: SU_HELPERS,
  schema: suSchema(["show_title", "show_subtitle", "illustration", "show_split", "animations"]),
});

rcRegister(SubscriptionsCard, SubscriptionsCardEditor, "Subscriptions Card", "The subscriptions of the home on a desk: the monthly and yearly cost, the next renewals and the trials that end");

// ── Mini card ────────────────────────────────────────────────────────────────
// The banner alone: the title, the month's cost and the status; the zoom button opens the full card.
class SubscriptionsMiniCard extends rcMini(SubscriptionsCard, "subscriptions-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    if (!this._changed(["mini", m.state, m.month, m.due, m.trialEnding?.next, night, this._dark()])) return;
    const status = this._status(m);
    const c = this._config;
    const sub = c.show_subtitle !== false ? this._sub(m) : "";
    // `illustration: false`: the plain mini card, like the full card's plain header.
    if (c.illustration !== false) {
      this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, sub ? `<div class="subt">${sub}</div>` : "", status));
      if (c.navigation_path) rcBindNav(this.shadowRoot.querySelector(".head"), c.navigation_path);
    } else {
      const chip = m.none ? this._t("none") : this._t("a_month", { v: this._money(m.month) });
      this._paintMini({ level: m.state, icon: "mdi:calendar-sync", status, chips: `<span class="r"><span>${rcEsc(chip)}</span></span>`, cls: this._dark() ? " dk" : "", title: m.name });
    }
    this._fitPill();
  }
}

const SubscriptionsMiniCardEditor = rcEditor({
  card: SubscriptionsMiniCard,
  helpers: SU_HELPERS,
  schema: suSchema(["show_title", "show_subtitle", "illustration", "show_split", "animations", "zoom"]),
});

rcRegister(SubscriptionsMiniCard, SubscriptionsMiniCardEditor, "Subscriptions Mini Card", "The subscriptions on one line: the month's cost and the renewals of the week, with a zoom to the full card");
