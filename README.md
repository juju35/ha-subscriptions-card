# ha-subscriptions-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-subscriptions-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-subscriptions-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-subscriptions-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-subscriptions-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-subscriptions-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-subscriptions-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-subscriptions-card)](https://github.com/juju35/ha-subscriptions-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-subscriptions-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/images/icon.svg" alt="Subscriptions Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-subscriptions-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.home-assistant.io/integrations/local_calendar/"><img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/images/home_assistant.png" alt="Local Calendar" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/integrations/caldav/"><img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/images/caldav.png" alt="CalDAV" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/integrations/google/"><img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/images/google_calendar.png" alt="Google Calendar" height="48"></a>
</p>

An illustrated Lovelace card for **subscriptions**: what they cost a month, a year and in the next days, the next renewals with the free trials that end, and the month split by kind.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-subscriptions-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Subscriptions](#screenshots) | `custom:subscriptions-card` | The cost per month, per year and in the next 7 days, the next renewals (the ones of the week in blue, a free trial that ends in amber), the month split by kind, and *Cancel the trial* and *Add* buttons, under a desk drawn with its laptop, phone and wall calendar. |
| [Subscriptions mini](#subscriptions-mini) | `custom:subscriptions-mini-card` | The banner alone: the month's cost and the status, with a zoom to the full card. |

| Renewals this week | A trial ends |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-due.png" alt="Three renewals this week" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-trial.png" alt="A trial ends in two days" width="400"> |

## Features

- **What it costs**: the subscriptions' total per month and per year (a weekly one counts 52/12 times a month, a yearly one a twelfth), and what the renewals of the next days (`soon`, 7 by default) will take
- **Next renewals**: the next `count` (5) renewals in date order — the name, the period or a note (*Family plan*, *2 TB*), the day (*Tomorrow*, *Wed 23 Dec*, *2 Jan*) and the amount; the ones within `soon` days in blue
- **Free trials**: a subscription with `trial_ends` costs nothing until then, shows *Free trial ends 4 Jan* with a *trial* badge, in amber once it is near; **Cancel the trial** opens its `url`, or runs `cancel_action` (a script) with the subscription's name
- **A month, by kind**: one bar split by kind (video, music, news, cloud, fitness, games, software, phone & internet, other), each kind with its amount
- **From YAML or a calendar**: a list of subscriptions in the card's YAML, or the recurring events of a calendar (*Video streaming · 13.49*, the period from the event's recurrence); **Add** creates a new recurring event on that calendar from a short form; when the calendar refuses it, the form stays open with what was typed and says why
- **Renewal days from an entity**: a subscription can take its next renewal from an input_datetime or a date sensor (`entity`) instead of `start` and `period`
- **Status**: a trial that ends soon (amber), renewals this week (blue), nothing due soon (green)
- **Illustrated header**: a desk with its lamp, an open laptop showing a grid of apps, a phone on its stand, a mug, a bank card, a sticky note and a wall calendar with the renewal days marked; when a renewal is near, a **notice pops up** on the phone and its dot pulses; night with a dark theme, the screens and the lamp glowing
- **Currency**: Home Assistant's (`currency` sets another), amounts and dates in Home Assistant's language and time zone
- Visual editor for both cards (the list itself is YAML only), light and dark themes, 22 languages, no external dependency

## Supported integrations

The card needs no integration: the subscriptions can be listed in its YAML. To keep them in a calendar instead, any calendar with recurring events works, and one that can create events gets the *Add* button:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/images/home_assistant.png" alt="Local Calendar" width="16"> | [Local Calendar](https://www.home-assistant.io/integrations/local_calendar/) (built in) | The subscriptions as recurring events, *Add* creates them |
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/images/caldav.png" alt="CalDAV" width="16"> | [CalDAV](https://www.home-assistant.io/integrations/caldav/) (built in) | The recurring events of a CalDAV calendar, *Add* creates them where the server allows it |
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/images/google_calendar.png" alt="Google Calendar" width="16"> | [Google Calendar](https://www.home-assistant.io/integrations/google/) (built in) | The recurring events of a Google calendar |
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/images/home_assistant.png" alt="Input datetime" width="16"> | [Input datetime](https://www.home-assistant.io/integrations/input_datetime/) (built in) | A subscription's next renewal day (`entity`) |

## Prerequisites

- Home Assistant 2024.8 or later
- For the calendar: a calendar entity; the *Add* button needs one that can create events (Local Calendar)

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-subscriptions-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-subscriptions-card` — Type: **Dashboard**
3. Open **Subscriptions Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-subscriptions-card/ha-subscriptions-card.js`.

### Manual

1. Download `ha-subscriptions-card.js` and the `ha-subscriptions-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-subscriptions-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-subscriptions-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option but the list is in the visual editor. In YAML:

```yaml
# The subscriptions in YAML (the list is YAML only)
type: custom:subscriptions-card
subscriptions:
  - name: Video streaming
    amount: 13.49
    period: monthly
    start: "2026-01-21"
    kind: video
  - name: Music
    amount: 17.99
    start: "2025-06-23"
    kind: music
    note: Family plan
  - name: Password manager
    amount: 30.24
    period: yearly
    start: "2026-02-14"
    kind: software
  - name: Fitness app
    amount: 19.99
    trial_ends: "2027-01-04"
    kind: fitness
    url: https://example.com/account

# The subscriptions in a local calendar, Add creating new ones there
type: custom:subscriptions-card
calendar: calendar.subscriptions

# The banner alone on a phone dashboard
type: custom:subscriptions-mini-card
calendar: calendar.subscriptions
```

In a calendar, a subscription is a recurring event: its summary is the name and the amount (*Video streaming · 13.49*), its recurrence the period (monthly, every 3 months, yearly, weekly), and its description may hold `kind: music`, `url: https://…` and the word `trial` (the event's day is then the trial's end).

| Option | Type | Default | Description |
|---|---|---|---|
| `subscriptions` | list | | Both, **YAML only**: the subscriptions (see below) |
| `calendar` | string | | Both: a calendar whose recurring events are subscriptions; *Add* creates them there |
| `currency` | string | Home Assistant's | Both: a currency code (`EUR`, `USD`…) |
| `cancel_action` | string | | Both: a script run by *Cancel the trial* (with `subscription`, its name) when the trial has no `url` |
| `count` | number | `5` | Both: how many of the next renewals the list shows |
| `soon` | number | `7` | Both: renewals within these days are in blue, counted in the status and in the next days' total |
| `title` | string | `Subscriptions` | Card title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the month's cost under the title |
| `show_split` | boolean | `true` | Both: the month split by kind |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the notice popping up on the phone. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

Each subscription of the list:

| Key | Type | Description |
|---|---|---|
| `name` | string | Its name (required) |
| `amount` | number | What a renewal costs |
| `period` | string | `weekly`, `monthly` (default), `quarterly` or `yearly` |
| `start` | string | A renewal day (`2026-01-21`): the next ones follow it, on the same day of the month (the month's last day when it is shorter) |
| `entity` | string | An input_datetime or a date sensor holding the next renewal day, instead of `start` |
| `trial_ends` | string | The end of a free trial (`2027-01-04`): until then it costs nothing, and that day is its next renewal |
| `kind` | string | `video`, `music`, `news`, `cloud`, `fitness`, `games`, `software`, `phone` or `other` (default): its icon, colour and place in the split |
| `icon` | string | Another icon (`mdi:…`) |
| `note` | string | Shown instead of the period (*Family plan*) |
| `url` | string | Its account page, opened by *Cancel the trial* (http and https only) |

## Screenshots

| Renewals this week | A trial ends | Nothing due soon |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-due.png" alt="Three renewals this week" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-trial.png" alt="A trial ends in two days" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-calm.png" alt="Nothing due soon" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-due-dark.png" alt="Three renewals this week, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-trial-dark.png" alt="A trial ends in two days, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-calm-dark.png" alt="Nothing due soon, dark" width="400"> |

| Add | Narrow |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-add.png" alt="Add a subscription" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-add-dark.png" alt="Add a subscription, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-narrow-dark.png" alt="Narrow, dark" width="300"> |

### Animations

**Notice**: when a renewal or a trial's end is near, a notice pops up on the phone and its dot pulses (still with `animations: false`, or when the system asks for reduced motion; with nothing near nothing moves).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-notice.gif" alt="Notice animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-notice-dark.gif" alt="Notice animation, dark" width="400"> |

### Subscriptions mini

| Renewals this week | A trial ends | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-mini-due.png" alt="Mini, renewals this week" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-mini-trial.png" alt="Mini, a trial ends" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-mini-zoom.png" alt="Mini, zoomed in" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-mini-due-dark.png" alt="Mini, renewals this week, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-mini-trial-dark.png" alt="Mini, a trial ends, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-subscriptions-card/main/screenshots/subscriptions-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> |

## How it works

- **Renewals**: from `start` and `period`, the first renewal on or after today — months added on the start's day (31 January, then 28 February, then 31 March), weeks counted in days; a trial's end, or the day of `entity`, comes first. Days are Home Assistant's, in its time zone
- **Calendar**: its events from today to 400 days ahead (`GET /api/calendars/<calendar>`), fetched at first, every hour and on a new day; one subscription per name, at its next occurrence; the amount is the last number of the summary (or an `amount:` line), the period the event's recurrence rule
- **Add**: `calendar/event/create` with the name and the amount as summary, the next renewal as an all-day event, the period as its recurrence rule and `kind:` in the description; the card reads the calendar again
- **Totals**: a month is the sum of each subscription's amount times its share of a month (trials left out), a year twelve months; the next days' total sums the renewals within `soon` days
- **Status**: a trial that ends within `soon` days, else the renewals within `soon` days, else nothing due soon
- **Refresh**: the card redraws on each change of Home Assistant's state (the add form is kept while it is open, and closes when the card leaves the page)

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-subscriptions-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with mock subscriptions into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/subscriptions-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-subscriptions-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-subscriptions-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-subscriptions-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
