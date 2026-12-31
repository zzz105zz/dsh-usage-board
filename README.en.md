<div align="center">

# DSH Usage Board

**A local, cross-session token usage dashboard plugin for DeepSeek Harness. Zero dependencies, zero telemetry, read-only over session logs.**

[![License](https://img.shields.io/badge/license-MIT-22c55e)](LICENSE)
[![Node](https://img.shields.io/badge/node-%E2%89%A522.5-339933)](package.json)
[![Tests](https://img.shields.io/badge/tests-22%20passing-16a34a)](#development--testing)
[![Dependencies](https://img.shields.io/badge/dependencies-0-0ea5e9)](#how-it-works)
[![Telemetry](https://img.shields.io/badge/telemetry-none-8b5cf6)](#privacy-and-data-boundaries)

English · [简体中文](README.md)

![Light theme](docs/screenshot-light.png)

</div>

---

## Contents

- [Why this exists](#why-this-exists)
- [Features](#features)
- [Screenshots](#screenshots)
- [Install](#install)
- [Metric definitions](#metric-definitions)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [How it works](#how-it-works)
- [Privacy and data boundaries](#privacy-and-data-boundaries)
- [Development & testing](#development--testing)
- [Project layout](#project-layout)
- [Troubleshooting](#troubleshooting)
- [Roadmap](#roadmap)
- [Credits](#credits)
- [License](#license)

## Why this exists

DeepSeek Harness shows your sessions one by one. It does not tell you how many tokens a month cost, how well prompt caching worked, or which day and model were the heaviest. Getting that picture today means digging through compressed logs under `~/.dsh/sessions` by hand.

Usage dashboards for coding agents are clearly a real need — `ccusage` and `Claude-Code-Usage-Monitor` have shown that. But they are terminal CLIs or target Claude Code / Codex, and none of them live inside the Harness UI.

**This plugin fills that exact gap:**

- Reads Harness' own `sessionQuery` service instead of parsing half-written files or cloning a database;
- Counts only natively reported usage fields — missing, malformed or overflowing reports are **never inferred or filled in**, and are listed separately under *Data quality*;
- Does every calculation locally: no network requests, no model calls, no writes back to session logs;
- Renders as a board that follows the host's light and dark themes, in Chinese and English.

## Features

**Numbers**
- Total tokens split into input / cache read / cache write / output; the total is always the sum of the four.
- **KPI cards** — daily average over active days, average per call, cache hit rate and peak day, each with a mini sparkline.
- **Period over period** — compares against the immediately preceding window of equal length (same model / session scope), as a percentage change and a hit-rate percentage-point delta.
- Reported calls, sessions, models. *All history* spans the actual recorded data range.

**Charts**
- **Daily trend** — stacked bars (input / cache read / cache write / output) with a 7-day moving average overlay. Hover-highlight, click to filter a day; the full series stays visible as context while filtering.
- **Hourly distribution** — 24 hourly bars with hover values; click to filter by hour.
- **Token composition** — proportion bar, four-way breakdown, hit-rate and share cards.
- **Activity calendar** — a GitHub-contribution-style heatmap laid out by week with month and weekday labels; darker cells mean more tokens; click to filter a day. Active days, longest streak and busiest weekday are derived alongside.
- **Insights** — cache reuse, peak hour, top model and heaviest session cards, all derived locally from the current range.
- **Model / session rankings** — share bars with totals and percentages; click to focus.
- **Usage details** — one row per native report (time, session, model, the four token counters, total), paginated, with CSV export.

**Interaction**
- Date presets (7 / 30 / 90 days, all history) and custom range; day, hour, model and session filters compose, with one-click clear.
- **Copy summary** — turns the current range into a Markdown digest ready for chat or a weekly report.
- **CSV export** — UTF-8 with BOM, spreadsheet-formula-injection safe (`= + - @` escaped), opens directly in Excel.
- Keyboard shortcuts, skeleton loading, empty / error states and a toast; light and dark themes follow the host automatically.

**Engineering**
- Zero runtime dependencies and no bundler: `build.mjs` concatenates `style.css`, locale dictionaries, `lib/client-runtime.js` and `lib/client-view.js` into `client.js`, byte-identical across rebuilds (checked in CI).
- 22 automated tests: pure accounting, time zones / DST, cache and corruption recovery, incremental scan reuse, Cordis registration contract, headless rendering in both languages, cached-first paint ordering, no-rescan on range switch, compact short-range trend, shortcuts and stale-context hint, plus replay tests over real compressed session logs.
- Read-only probes that decode multi-frame zstd logs (`test/native-log.mjs`) exist only for tests and tooling.

## Screenshots

| Dark theme | Full page |
| --- | --- |
| ![Dark theme](docs/screenshot-dark.png) | Open [`docs/screenshot-full.png`](docs/screenshot-full.png) for the full-length page from overview to data quality. |

## Install

The plugin mounts as a local Harness **bundle**; nothing needs to be published to npm.

1. Clone or copy this repository anywhere, e.g. `~/plugins/dsh-usage-board`; replace the `link:` path below with its absolute path on your machine.
2. Edit the active profile's `package.json` (Windows: `%USERPROFILE%\.dsh\profiles\desktop\package.json`, macOS / Linux: `~/.dsh/profiles/desktop/package.json`):

   ```json
   {
     "name": "dsh-profile-desktop",
     "private": true,
     "dependencies": {
       "@dsh-community/usage-board": "link:/absolute/path/to/dsh-usage-board"
     },
     "dsh": {
       "profile": {
         "bundles": [
           "@deepseek-ai/dsh-base",
           "@deepseek-ai/dsh-web-app",
           "@deepseek-ai/dsh-desktop-host",
           "@dsh-community/usage-board"
         ]
       }
     }
   }
   ```

3. **Fully quit** DeepSeek Harness (quit from the tray, or end every `DeepSeek Harness.exe` process, including the background `--expose-internals ... dsh-desktop-host`), then start it again.
4. A **Usage board** entry appears in the sidebar. The first open scans history and writes `~/.dsh/profiles/desktop/usage-board-cache.json`; later opens are instant.

> After changing only `client.js` / `style.css`, reopening the board is enough. Changes to `index.js` (or the very first activation) require a full host restart, because Node caches loaded plugin modules.

## Metric definitions

| Metric | Definition |
| --- | --- |
| Total tokens | `input + cache read + cache write + output`, counting only `ready` native usage reports |
| Reported calls | Valid `assistant/message` reports (`assistant/attempt` is excluded) |
| Cache hit rate | `cache read ÷ (input + cache read + cache write)` |
| Active days | Days in the range with at least one valid report |
| Daily average | `total tokens ÷ active days` |
| Average per call | `total tokens ÷ reported calls` |
| Peak day | Day with the highest total in the range |
| vs previous | Compares with the immediately preceding window of equal length; model / session filters carry over, day / hour filters do not |
| Data quality | Missing usage, malformed, unsafe totals, conflicting reports, invalid timestamps, unreadable sessions — counted, **never estimated** |

Days and hours are sliced in the client's local time zone; DST transitions use the event instant. A single range is capped at 366 days (*All history* spans the real recorded range).

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `R` | Refresh usage (re-scan sessions) |
| `C` | Copy a Markdown summary of the current range |
| `E` | Export the current selection as CSV |
| `1` `2` `3` `4` | Switch range: last 7 / 30 / 90 days / all history |

Shortcuts are ignored while focus is inside an input.

## How it works

```
~/.dsh/sessions/**/session.v4.jsonl.zstd
        │  read-only; loaded through Harness' sessionQuery service
        ▼
sessionQuery (filterSessions / readSession / readTitle)
        │
        ▼
lib/usage.js   parseLog → aggregate → filtered      pure functions
        │
        ▼
lib/core.js    UsageBoard                           validation, cache, deltas, paging
        │      usage-board-cache.json (atomic write, no prompt bodies)
        ▼
/usage-board RPC    attach / scan / view
        │  registered via ctx.inject(['connection','webServer'])
        ▼
client.js        React provided by the host, no bundler; style.css injected at runtime
```

Design notes:

- **The cache stores numbers only** — provider, model, four counters, timestamps and titles. Structural validation (`validCache`) runs on load; a corrupt file is backed up as `.invalid` and rebuilt.
- **`webServer` injection is mandatory** — `connection.rpc.handle` binds `this.ctx` to the calling scope. Without an injected `webServer` it throws `RPC channels require a WebServer`, which surfaces as HTTP 405.
- **Native report boundaries** — only session-owned events count (the inherited prefix before `inheritedEventCount` is excluded); a `seq` whose content changed is dropped entirely and reported as a *conflict*.
- **Charts keep their context** — selecting a day or hour highlights it while the trend and calendar keep the full series; KPIs and totals narrow to the selection.
- **Cached first, scanned incrementally** — the panel paints the last cached snapshot from one round trip, then verifies logs on disk in the background. A session whose file (`size` + `mtimeMs`) is unchanged reuses its parsed rows — no `readSession`, decompress or re-parse — while `live` sessions and edited files are always re-read.
- **Timezone formatting happens once** — `Intl.DateTimeFormat` instances and each timestamp's local date/hour are memoized per session, cutting one `filtered` pass from ~160 ms to ~4 ms.

Measured on one machine (5 sessions, 1,383 reports, ~7 MB of compressed logs): cold scan ~0.2 s, incremental scan ~20 ms, `view` ~4 ms, cached panel load ~20 ms. Reproduce with `npm run bench`.

## Privacy and data boundaries

- No network requests, no model calls, no telemetry.
- Session logs are never modified, moved or renamed; every read is read-only.
- Exported CSV and copied summaries contain only the numbers already shown on screen.
- The cache lives in your local profile directory and can be deleted at any time; it is rebuilt on the next open.

## Development & testing

Requires Node ≥ 22.5 (built-in `node:test` and zstd decoding).

```bash
npm run build                      # generate client.js from style.css + lib/*.js + locale/*.js
npm test                           # 22 tests: accounting, host contract, headless rendering, shortcuts
npm run bench                      # real-session benchmark: cold scan / incremental scan / view
node test/preview.mjs zh           # render the real view with sample data to static HTML
node test/preview.mjs en           # English; also emits light/dark/selected/empty/loading/notice/copied states
```

There is no browser automation dependency: `test/preview.mjs` writes `test/preview-*.html`, which you can open in any browser for visual review. Real-session replay is opt-in:

```bash
DSH_USAGE_SESSION=/path/to/session.v4.jsonl.zstd node --test test/usage.test.js
```

| File | Coverage |
| --- | --- |
| `test/usage.test.js` | counters and totals, inherited prefixes, malformed / overflow / conflicting reports, time zones and DST, filters and paging, model / session filters, cache lifecycle, incremental scan reuse, previous period / all history / day-hour context, real session replay |
| `test/host.test.mjs` | Cordis service injection and the `webServer` constraint, synchronous registration during `apply`, full attach / scan / view flow |
| `test/client.test.mjs` | headless rendering in zh / en, structural class names, no leaked placeholders, cached-first paint order, no-rescan on range switch, compact short-range trend, shortcuts, error notice and busy reset |
| `test/bench.mjs` | real-session benchmark: cold scan, incremental scan and view timings |
| `test/preview.mjs` | real components + sample data → static HTML for screenshots and visual review |

## Project layout

```
dsh-usage-board/
├─ index.js              host entry: Cordis plugin, /usage-board RPC registration
├─ client.js             build artifact (generated by build.mjs — do not edit)
├─ build.mjs             zero-dependency bundler for the browser module
├─ style.css             all styles; colors derived from host theme tokens
├─ locale/               board-zh.js / board-en.js (124 message keys)
├─ lib/
│  ├─ usage.js           pure accounting: parseLog / aggregate / filtered
│  ├─ core.js            UsageBoard: scan, cache, view query, previous period
│  ├─ payload.js         payload helpers
│  ├─ client-entry.js    browser module shell (sidebar entry + main panel)
│  ├─ client-runtime.js  fetching, filter state, copy / export / shortcuts
│  └─ client-view.js     view components: KPIs, trend, heatmap, insights, table…
├─ test/                 tests, probes and the preview generator
├─ docs/                 README screenshots
└─ package.json          DSH bundle declaration
```

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| `transport failure ... HTTP 405` / "Host has not loaded this plugin yet" | The host process cached an older `index.js`, or was not fully restarted | Fully quit Harness (including the background host process) and reopen; the UI shows a restart hint |
| Board stays on the loading state | Large history; the first scan takes a while | Wait for the status dot to settle; the cache makes subsequent opens instant |
| Numbers are empty though usage exists | No valid reports in the selected range | Click *All history* or widen the range; check the *Data quality* panel for excluded reports |
| A session shows as unreadable | Its native log structure or version field is inconsistent | Only that session is affected; other totals are unchanged and the log is untouched |
| Cache warning | `usage-board-cache.json` is corrupt or from another time zone | The plugin backs it up as `.invalid` and rebuilds automatically |
| Picking a range longer than 366 days | Single-query cap is 366 days | Use *All history*, or split the range |

## Roadmap

- [ ] Cost estimation from a model price table (offline-updatable)
- [ ] Weekly / monthly comparison views and cumulative curves
- [ ] Per-session context growth per turn (cache hits vs. context size)
- [ ] PNG / share-card export
- [ ] Optional daily budget alerts
- [ ] Marketplace template and one-line install

Issues and PRs are welcome. When adding a chart, add a state to `test/preview.mjs` and run `npm test`.

## Credits

Design and feature choices borrow from these excellent open-source projects:

- [ccusage](https://github.com/ccusage/ccusage) — multi-source, multi-granularity token accounting
- [Claude-Code-Usage-Monitor](https://github.com/Maciek-roboblog/Claude-Code-Usage-Monitor) — forecasting and provenance labels
- [token-tracker](https://github.com/pepperonas/token-tracker) — dashboard information architecture and cost attribution
- [tokenglass](https://github.com/replikduplik/tokenglass) — "today / week / rhythm / why" framing

## License

[MIT](LICENSE)
