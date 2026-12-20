// Renders the subscriptions cards with mock subscriptions and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/subscriptions.mjs
// Renders subscriptions-due, subscriptions-trial, subscriptions-calm, subscriptions-add, subscriptions-narrow,
// subscriptions-mini-due, subscriptions-mini-trial and subscriptions-mini-zoom, each with its -dark twin (the GIFs:
// animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stills the phone's notice, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
const scenes = ["due", "trial", "calm"].flatMap((scene) => still(scene, { scene }));
await shoot({
  prefix: "subscriptions",
  tag: "subscriptions-card",
  shots: [...scenes, ...still("add", { scene: "due", open: "[data-add]" }), ...still("narrow", { scene: "due", width: 300 })],
  setup,
  ws: pageScript(),
});
await shoot({
  prefix: "subscriptions-mini",
  tag: "subscriptions-mini-card",
  shots: [...still("due", { scene: "due" }), ...still("trial", { scene: "trial" }), ...still("zoom", { scene: "due", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
