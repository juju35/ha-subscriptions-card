// ── Subscriptions ────────────────────────────────────────────────────────────
// The subscriptions' periods, kinds, dates and next renewals: shared by the full and the mini card, and read by the
// tests. A subscription comes from the YAML list or from a calendar's recurring events.
export const SU_DAY = 24 * 3.6e6;
// Each period: its step (months or days) and its share of a month.
export const SU_PERIODS = {
  weekly: { days: 7, month: 52 / 12 },
  monthly: { months: 1, month: 1 },
  quarterly: { months: 3, month: 1 / 3 },
  yearly: { months: 12, month: 1 / 12 },
};
// Each kind: its icon and its colour (the split bar and the row's pastille).
export const SU_KINDS = {
  video: { icon: "mdi:filmstrip", color: "#d64545" },
  music: { icon: "mdi:music", color: "#2b8a52" },
  news: { icon: "mdi:newspaper-variant-outline", color: "#c27400" },
  cloud: { icon: "mdi:cloud-outline", color: "#2f6fc4" },
  fitness: { icon: "mdi:dumbbell", color: "#7c4fc9" },
  games: { icon: "mdi:gamepad-variant-outline", color: "#11849a" },
  software: { icon: "mdi:application-outline", color: "#e8590c" },
  phone: { icon: "mdi:cellphone", color: "#4f63c9" },
  other: { icon: "mdi:credit-card-outline", color: "#6b717c" },
};

// The kind of a subscription: its own, when known, else "other".
export const suKind = (k) => (k && SU_KINDS[String(k).toLowerCase()] ? String(k).toLowerCase() : "other");

// A day (its midnight in `tz`) from a date in YAML (2026-12-21), an input_datetime, or a date / timestamp sensor.
export const suDay = (hass, value, tz) => {
  if (!value) return null;
  const st = typeof value === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(value) ? hass.states[value] : undefined;
  if (st) {
    if (["unavailable", "unknown", ""].includes(st.state)) return null;
    const a = st.attributes || {};
    if (a.has_date && a.year) return rcWall(a.year, a.month - 1, a.day, 0, 0, tz);
    return suDay(hass, st.state, tz);
  }
  const s = String(value).trim();
  const day = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (day) return rcWall(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 0, 0, tz);
  const t = new Date(s.includes("T") || !s.includes(" ") ? s : s.replace(" ", "T")).getTime();
  return Number.isFinite(t) ? rcDayStart(t, tz) : null;
};

// The `n`-th renewal after `start` (a midnight in `tz`): months added on the start's day (31 January, then the last
// day of February), or weeks.
export const suStep = (start, period, n, tz) => {
  const p = rcParts(start, tz);
  const step = SU_PERIODS[period] || SU_PERIODS.monthly;
  if (step.days) return rcWall(p.y, p.mo, p.d + step.days * n, 0, 0, tz);
  const mo = p.mo + step.months * n;
  const last = rcParts(rcWall(p.y, mo + 1, 0, 0, 0, tz), tz).d;
  return rcWall(p.y, mo, Math.min(p.d, last), 0, 0, tz);
};

// The first renewal on or after `today` (a midnight in `tz`).
export const suNext = (start, period, today, tz) => {
  if (start == null) return null;
  if (start >= today) return start;
  const step = SU_PERIODS[period] || SU_PERIODS.monthly;
  const a = rcParts(start, tz);
  const b = rcParts(today, tz);
  let n = step.days
    ? Math.floor(Math.round((today - start) / SU_DAY) / step.days)
    : Math.floor(((b.y - a.y) * 12 + b.mo - a.mo) / step.months);
  n = Math.max(0, n - 1);
  let t = suStep(start, period, n, tz);
  while (t < today) t = suStep(start, period, ++n, tz);
  return t;
};

// Calendar days from midnight `a` to midnight `b`.
export const suDays = (a, b) => Math.round((b - a) / SU_DAY);

// A number from YAML or a text (13.49, "13,49"); null when there is none.
export const suAmount = (v) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const m = String(v ?? "").match(/(\d+(?:[.,]\d{1,2})?)/);
  return m ? Number(m[1].replace(",", ".")) : null;
};

// A link the card may open: http(s) only.
export const suUrl = (u) => (typeof u === "string" && /^https?:\/\//i.test(u.trim()) ? u.trim() : null);

// A calendar event's period: its recurrence rule, else a word of its description, else monthly.
export const suEventPeriod = (ev) => {
  const rule = String(ev.rrule || "");
  const freq = rule.match(/FREQ=(\w+)/)?.[1];
  const every = Number(rule.match(/INTERVAL=(\d+)/)?.[1] || 1);
  if (freq === "WEEKLY") return "weekly";
  if (freq === "YEARLY") return "yearly";
  if (freq === "MONTHLY") return every === 3 ? "quarterly" : every === 12 ? "yearly" : "monthly";
  const d = String(ev.description || "").toLowerCase();
  return Object.keys(SU_PERIODS).find((p) => d.includes(p)) || "monthly";
};

// A `key: value` line of a calendar event's description (kind: music, url: https://…).
const suLine = (text, key) => String(text || "").match(new RegExp(`^\\s*${key}\\s*:\\s*(.+)$`, "im"))?.[1]?.trim();

// The subscriptions of a calendar: one per summary (its next occurrence), the amount read from the summary or the
// description, the name without it ("Video streaming · 13.49 €" → Video streaming).
export const suFromEvents = (events, tz) => {
  const out = new Map();
  for (const ev of events || []) {
    const summary = String(ev.summary || "").trim();
    if (!summary) continue;
    const s = ev.start?.date || ev.start?.dateTime || ev.start;
    const day = s ? rcDayStart(/^\d{4}-\d{2}-\d{2}$/.test(s) ? rcWall(...s.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), 0, 0, tz) : new Date(s).getTime(), tz) : null;
    if (day == null || !Number.isFinite(day)) continue;
    const name = summary.replace(/[\s·:–—-]*\d+(?:[.,]\d{1,2})?\s*\S{0,3}\s*$/u, "").trim() || summary;
    const known = out.get(name);
    if (known && known.next <= day) continue;
    const desc = ev.description || "";
    out.set(name, {
      name,
      amount: suAmount(summary.slice(name.length)) ?? suAmount(suLine(desc, "amount")),
      period: suEventPeriod(ev),
      kind: suKind(suLine(desc, "kind")),
      url: suUrl(suLine(desc, "url")),
      trial: /\btrial\b/i.test(desc) ? day : null,
      next: day,
      from: "calendar",
    });
  }
  return [...out.values()];
};

// The subscriptions of the YAML list, each with its next renewal (or its trial's end) on or after `today`.
export const suFromConfig = (hass, list, today, tz) =>
  (Array.isArray(list) ? list : [])
    .filter((s) => s && typeof s === "object" && s.name)
    .map((s) => {
      const period = SU_PERIODS[s.period] ? s.period : "monthly";
      const trialEnd = suDay(hass, s.trial_ends, tz);
      const trial = trialEnd != null && trialEnd >= today ? trialEnd : null;
      const fixed = s.entity ? suDay(hass, s.entity, tz) : null;
      const next = trial ?? fixed ?? suNext(suDay(hass, s.start, tz), period, today, tz);
      return {
        name: String(s.name),
        amount: suAmount(s.amount),
        period,
        kind: suKind(s.kind),
        icon: typeof s.icon === "string" ? s.icon : null,
        note: s.note ? String(s.note) : "",
        url: suUrl(s.url),
        entity: s.entity || null,
        trial,
        next,
      };
    });

// What a subscription costs a month (a trial costs nothing yet).
export const suMonthly = (s) => (s.trial != null || s.amount == null ? 0 : s.amount * (SU_PERIODS[s.period] || SU_PERIODS.monthly).month);

// The month's cost by kind, largest first.
export const suSplit = (items) => {
  const by = new Map();
  for (const s of items) {
    const v = suMonthly(s);
    if (v > 0) by.set(s.kind, (by.get(s.kind) || 0) + v);
  }
  return [...by.entries()].map(([kind, value]) => ({ kind, value })).sort((a, b) => b.value - a.value || a.kind.localeCompare(b.kind));
};

// The Intl formats, made once per language and options (a render formats many amounts and dates).
export const suIntlCache = new Map();
export const suIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!suIntlCache.has(key)) suIntlCache.set(key, new Kind(lang, opts));
  return suIntlCache.get(key);
};
