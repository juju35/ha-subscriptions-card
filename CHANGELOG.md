# Changelog

## 1.0.3 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.2 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-20

### Features
- **Subscriptions Card** (`custom:subscriptions-card`): the cost of the subscriptions per month, per year and in the next 7 days, the next renewals in date order (the ones of the week in blue), the free trials that end (amber, with a *trial* badge) and the month split by kind.
- **From YAML or a calendar**: a list of subscriptions (amount, period, start day or a date entity, trial end, kind, note, account link), or the recurring events of a calendar; **Add** creates a recurring event on a calendar that can take one.
- **Cancel the trial**: opens the trial's account page, or runs `cancel_action` with the subscription's name.
- **Illustrated header**: a desk with its laptop, phone, mug, bank card and wall calendar; a notice pops up on the phone when a renewal is near; night with a dark theme.
- Renewal days in Home Assistant's time zone, amounts in its currency (or `currency`).
- **Subscriptions Mini Card** (`custom:subscriptions-mini-card`): the banner alone, the month's cost and the status, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
