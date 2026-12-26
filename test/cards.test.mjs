import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass, SUBS, st } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const su = load({ now: NOW });
const { cards } = su;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));
const day = (y, m, d) => new Date(y, m - 1, d).getTime();
const TODAY = day(2026, 12, 20);

// A card whose shadow root answers every selector with nodes recording their click listeners; the calendar fetched
// (callApi) before the test reads it.
const make = async (tag, config, hass = makeHass()) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  await settle();
  return card;
};

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["subscriptions-card", "subscriptions-mini-card"]) {
    assert.ok(su.customElements.get(tag), tag);
    assert.ok(su.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(su.window.customCards.map((c) => c.type)), ["subscriptions-card", "subscriptions-mini-card"]);
  assert.equal(cards["subscriptions-card"].getStubConfig().subscriptions.length, 2);
});

test("renewals: months on the start's day (the last day of a short month), weeks, years, a start ahead", () => {
  assert.equal(su.suNext(day(2026, 1, 21), "monthly", TODAY), day(2026, 12, 21));
  assert.equal(su.suNext(day(2026, 1, 31), "monthly", day(2027, 2, 10)), day(2027, 2, 28), "31 January: 28 February");
  assert.equal(su.suNext(day(2026, 1, 31), "monthly", day(2027, 3, 1)), day(2027, 3, 31), "and 31 March again");
  assert.equal(su.suNext(day(2026, 12, 6), "weekly", TODAY), day(2026, 12, 20), "today counts");
  assert.equal(su.suNext(day(2026, 12, 7), "weekly", TODAY), day(2026, 12, 21));
  assert.equal(su.suNext(day(2026, 2, 14), "yearly", TODAY), day(2027, 2, 14));
  assert.equal(su.suNext(day(2026, 10, 5), "quarterly", TODAY), day(2027, 1, 5));
  assert.equal(su.suNext(day(2027, 3, 1), "monthly", TODAY), day(2027, 3, 1), "not started yet");
  assert.equal(su.suNext(null, "monthly", TODAY), null);
});

test("days: in Home Assistant's time zone, not the browser's", () => {
  // 20 December 15:30 in the browser is already the 21st in Auckland.
  const tz = "Pacific/Auckland";
  const today = su.rcDayStart(NOW, tz);
  assert.equal(su.suDay(makeHass(), "2026-12-21", tz), today);
  assert.equal(su.suNext(su.suDay(makeHass(), "2026-01-21", tz), "monthly", today, tz), today);
});

test("the list: a trial costs nothing until it ends, the month by kind, the dates from an entity", () => {
  const h = makeHass();
  const items = su.suFromConfig(h, SUBS, TODAY);
  const fit = items.find((s) => s.name === "Fitness app");
  assert.equal(fit.trial, day(2027, 1, 4));
  assert.equal(su.suMonthly(fit), 0);
  const month = items.reduce((t, s) => t + su.suMonthly(s), 0);
  assert.equal(month.toFixed(2), "64.97");
  assert.deepEqual(json(su.suSplit(items).map((x) => x.kind)), ["video", "music", "news", "cloud", "software"]);
  h.states["input_datetime.gym"] = st("input_datetime.gym", "2027-01-09", { has_date: true, has_time: false, year: 2027, month: 1, day: 9 });
  const [gym] = su.suFromConfig(h, [{ name: "Gym", amount: "29,90", entity: "input_datetime.gym" }], TODAY);
  assert.equal(gym.next, day(2027, 1, 9));
  assert.equal(gym.amount, 29.9);
  assert.equal(su.suFromConfig(h, [{ name: "Bad", url: "javascript:alert(1)", start: "2026-01-01" }], TODAY)[0].url, null, "http(s) links only");
});

test("a calendar: one subscription per summary, its amount, period and kind read from the event", () => {
  const items = su.suFromEvents([
    { summary: "Video streaming · 13.49 €", start: { date: "2026-12-21" }, rrule: "FREQ=MONTHLY", description: "kind: video" },
    { summary: "Video streaming · 13.49 €", start: { date: "2027-01-21" }, rrule: "FREQ=MONTHLY", description: "kind: video" },
    { summary: "Backup 24", start: { dateTime: "2027-03-02T09:00:00" }, rrule: "FREQ=YEARLY" },
    { summary: "Box 10", start: { date: "2027-01-05" }, rrule: "FREQ=MONTHLY;INTERVAL=3", description: "trial\nurl: https://example.com" },
  ]);
  assert.equal(items.length, 3);
  assert.deepEqual(json(items[0]), { name: "Video streaming", amount: 13.49, period: "monthly", kind: "video", url: null, trial: null, next: day(2026, 12, 21), from: "calendar" });
  assert.equal(items[1].name, "Backup");
  assert.equal(items[1].period, "yearly");
  assert.equal(items[2].period, "quarterly");
  assert.equal(items[2].url, "https://example.com");
  assert.equal(items[2].trial, day(2027, 1, 5));
});

test("full card: the totals, the next renewals, the trial, the split and the status", async () => {
  const card = await make("subscriptions-card", { subscriptions: SUBS });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-due">/);
  assert.match(html, /class="bpt">3 this week</);
  assert.match(html, /€64\.97 a month/);
  assert.match(html, /€779\.64/);
  assert.match(html, /Next 7 days<\/span><span class="sv">€34\.47/);
  assert.match(html, /Monthly · Tomorrow, Dec 21/);
  assert.match(html, /Family plan · Wed, Dec 23/);
  assert.match(html, /Free trial ends Jan 4/);
  assert.match(html, /class="tb">trial</);
  assert.doesNotMatch(html, /Movies and series/, "five renewals by default");
  assert.match(html, /Video <b>€31\.48<\/b>/);
  assert.match(html, /data-cancel="Fitness app"/);
  assert.doesNotMatch(html, /data-add/, "no calendar: no Add");
  assert.match(html, /class="notice"/);
});

test("states: a trial ending soon, nothing soon, no subscription", async () => {
  const trial = await make("subscriptions-card", { subscriptions: [{ name: "Box", amount: 5, trial_ends: "2026-12-22" }] });
  assert.match(trial.shadowRoot.innerHTML, /lvl-trial/);
  assert.match(trial.shadowRoot.innerHTML, /Trial ends in 2 days/);
  assert.doesNotMatch(trial.shadowRoot.innerHTML, /data-cancel/, "no url and no cancel_action: no button");
  const calm = await make("subscriptions-card", { subscriptions: [{ name: "Box", amount: 5, start: "2026-01-02" }] });
  assert.match(calm.shadowRoot.innerHTML, /lvl-calm/);
  assert.doesNotMatch(calm.shadowRoot.innerHTML, /class="notice"/);
  const none = await make("subscriptions-card", {});
  assert.match(none.shadowRoot.innerHTML, /No subscription yet/);
});

test("names are escaped", async () => {
  const card = await make("subscriptions-card", { title: "<b>t</b>", subscriptions: [{ name: '<img src=x onerror="1">', amount: 1, start: "2026-01-21", note: "<i>n</i>" }] });
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /<img src=x|<b>t<\/b>|<i>n<\/i>/);
  assert.match(html, /&lt;img src=x/);
});

test("cancel the trial: its page, else the script with the subscription's name", async () => {
  const opened = [];
  su.window.open = (...a) => opened.push(a);
  const hass = makeHass();
  const card = await make("subscriptions-card", { subscriptions: SUBS, cancel_action: "script.cancel_trial" }, hass);
  card._cancel("Fitness app");
  assert.deepEqual(json(opened), [["https://example.com/account", "_blank", "noopener"]]);
  const plain = await make("subscriptions-card", { subscriptions: [{ name: "Box", amount: 5, trial_ends: "2027-01-02" }], cancel_action: "script.cancel_trial" }, hass);
  plain._cancel("Box");
  assert.deepEqual(json(hass.calls.at(-1)), ["script", "turn_on", { entity_id: "script.cancel_trial", variables: { subscription: "Box" } }]);
});

test("a calendar: fetched a year ahead, its subscriptions listed, Add creates a recurring event", async () => {
  const events = [{ summary: "Radio · 4.99", start: { date: "2026-12-24" }, rrule: "FREQ=MONTHLY", description: "kind: music" }];
  const hass = makeHass({ events });
  const card = await make("subscriptions-card", { calendar: "calendar.subscriptions" }, hass);
  assert.match(hass.api[0][1], /^calendars\/calendar\.subscriptions\?start=/);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /Radio/);
  assert.match(html, /€4\.99 a month/);
  assert.match(html, /data-add/);
  card._adding = true;
  const values = { name: "Gym", amount: "29.90", period: "quarterly", next: "2027-01-05", kind: "fitness" };
  await card._save({ querySelector: (s) => ({ value: values[s.match(/name="(\w+)"/)[1]] }) });
  assert.deepEqual(json(hass.ws.at(-1)), {
    type: "calendar/event/create",
    entity_id: "calendar.subscriptions",
    event: { summary: "Gym · 29.9", dtstart: "2027-01-05", dtend: "2027-01-06", description: "kind: fitness", rrule: "FREQ=MONTHLY;INTERVAL=3" },
  });
  assert.equal(card._adding, false);
});

test("Add: a refused save or a missing field keeps the form open with what was typed, and says why", async () => {
  const hass = makeHass();
  hass.callWS = async () => {
    throw new Error("read-only calendar");
  };
  const card = await make("subscriptions-card", { calendar: "calendar.subscriptions" }, hass);
  card._adding = true;
  const values = { name: "Gym", amount: "29.90", period: "quarterly", next: "2027-01-05", kind: "fitness" };
  await card._save({ querySelector: (s) => ({ value: values[s.match(/name="(\w+)"/)[1]] }) });
  assert.equal(card._adding, true);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /role="alert">Could not add it to the calendar \(read-only calendar\)/);
  assert.match(html, /name="name" value="Gym"/);
  assert.match(html, /<option value="quarterly" selected>/);
  await card._save({ querySelector: (s) => ({ value: { ...values, amount: "" }[s.match(/name="(\w+)"/)[1]] }) });
  assert.match(card.shadowRoot.innerHTML, /role="alert">Fill in the name, the amount and the date/);
});

test("the add form is kept through updates, and closes when the card leaves the page", async () => {
  const hass = makeHass();
  const card = await make("subscriptions-card", { calendar: "calendar.subscriptions" }, hass);
  card._adding = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="pop"/);
  const before = card.shadowRoot.innerHTML;
  card.hass = { ...hass, states: { ...hass.states } };
  assert.equal(card.shadowRoot.innerHTML, before);
  card.disconnectedCallback();
  assert.equal(card._adding, false);
});

test("mini card: the banner alone, the month's cost and the status", async () => {
  const card = await make("subscriptions-mini-card", { subscriptions: SUBS });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /ha-card class="lvl-due bn"/);
  assert.match(html, /€64\.97 a month/);
  assert.doesNotMatch(html, /Next renewals/);
  const plain = await make("subscriptions-mini-card", { subscriptions: SUBS, illustration: false });
  assert.match(plain.shadowRoot.innerHTML, /class="mini"/);
});

test("night: the dark theme, or forced", async () => {
  const card = await make("subscriptions-card", { subscriptions: SUBS, illustration_theme: "night" });
  assert.match(card.shadowRoot.innerHTML, /class="banner night"/);
});

test("the currency: Home Assistant's, or the config's", async () => {
  const card = await make("subscriptions-card", { subscriptions: SUBS, currency: "usd" });
  assert.match(card.shadowRoot.innerHTML, /\$64\.97 a month/);
});
