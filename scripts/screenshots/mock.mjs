// The mock home of the screenshots and animations: a list of subscriptions with generic names (two video services,
// music, cloud storage, daily news, a fitness app on a free trial, a yearly password manager) and an empty local
// calendar that can take new ones. The clock is fixed, so that a capture only changes when the card does.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-12-01T00:00:00Z" });

const NOW = new Date(2026, 11, 20, 15, 30).getTime();

const SUBS = [
  { name: "Video streaming", amount: 13.49, period: "monthly", start: "2026-01-21", kind: "video" },
  { name: "Movies and series", amount: 17.99, period: "monthly", start: "2026-02-08", kind: "video" },
  { name: "Music", amount: 17.99, period: "monthly", start: "2025-06-23", kind: "music", note: "Family plan" },
  { name: "Cloud storage", amount: 2.99, period: "monthly", start: "2026-03-26", kind: "cloud", note: "2 TB" },
  { name: "Daily news", amount: 9.99, period: "monthly", start: "2026-04-02", kind: "news" },
  { name: "Fitness app", amount: 19.99, period: "monthly", trial_ends: "2027-01-04", kind: "fitness", url: "https://example.com/account" },
  { name: "Password manager", amount: 30.24, period: "yearly", start: "2026-02-14", kind: "software" },
];

// `scene`: due (three renewals this week), trial (the fitness trial ends in two days), calm (nothing this week).
const SCENES = {
  due: SUBS,
  trial: SUBS.map((s) => (s.trial_ends ? { ...s, trial_ends: "2026-12-22" } : s)),
  calm: SUBS.filter((s) => !["Video streaming", "Music", "Cloud storage"].includes(s.name)).map((s) => (s.trial_ends ? { ...s, trial_ends: "2027-01-14" } : s)),
};

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async () => null;
  window.__api = async () => [];
})();`;

export const setup = (s) => ({
  hass: {
    language: "en",
    locale: { language: "en" },
    config: { currency: "EUR" },
    states: { "calendar.subscriptions": st("calendar.subscriptions", "off", { friendly_name: "Subscriptions", supported_features: 7 }) },
  },
  config: { subscriptions: SCENES[s.scene], calendar: "calendar.subscriptions", ...s.config },
  open: s.open,
});
