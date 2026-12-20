// A mock Home Assistant and a mock list of subscriptions (generic names): a few monthly ones, a yearly one and a free
// trial, and a local calendar whose recurring events callApi answers.
export const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });

export const SUBS = [
  { name: "Video streaming", amount: 13.49, period: "monthly", start: "2026-01-21", kind: "video" },
  { name: "Movies and series", amount: 17.99, period: "monthly", start: "2026-02-08", kind: "video" },
  { name: "Music", amount: 17.99, period: "monthly", start: "2025-06-23", kind: "music", note: "Family plan" },
  { name: "Cloud storage", amount: 2.99, period: "monthly", start: "2026-03-26", kind: "cloud", note: "2 TB" },
  { name: "Daily news", amount: 9.99, period: "monthly", start: "2026-04-02", kind: "news" },
  { name: "Fitness app", amount: 19.99, period: "monthly", trial_ends: "2027-01-04", kind: "fitness", url: "https://example.com/account" },
  { name: "Password manager", amount: 30.24, period: "yearly", start: "2026-02-14", kind: "software" },
];

export const makeHass = ({ events = [], ...overrides } = {}) => {
  const hass = {
    language: "en",
    locale: { language: "en" },
    config: { currency: "EUR" },
    themes: { darkMode: false },
    states: {
      "calendar.subscriptions": st("calendar.subscriptions", "off", { friendly_name: "Subscriptions", supported_features: 7 }),
      "script.cancel_trial": st("script.cancel_trial", "off", { friendly_name: "Cancel trial" }),
    },
    calls: [],
    api: [],
    ws: [],
    callService(domain, service, data) {
      this.calls.push([domain, service, data]);
    },
    async callApi(method, path) {
      this.api.push([method, path]);
      return events;
    },
    async callWS(msg) {
      this.ws.push(msg);
      return null;
    },
    ...overrides,
  };
  return hass;
};
