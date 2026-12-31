/* DSH web module; generated from style.css, localized dictionaries, runtime, and view. */
window.__ModuleLoader__.load({
 id: '@dsh-community/usage-board',
 factory(require) {
  const React=require('react'), h=React.createElement, {useState,useEffect,useRef,useMemo,useCallback}=React;
  const NS='usage-board', ID='usage-board';
  const STYLE=`/* Usage board — visual layer.
   Every color derives from host theme tokens, so light and dark hosts both stay
   correct without a second stylesheet. Local --ub-* variables are defined once
   on .ub-page and inherited by everything inside. */
.ub-page {
  --ub-bg: var(--dsw-alias-bg-base);
  --ub-ink: var(--dsw-alias-label-primary);
  --ub-ink-2: var(--dsw-alias-label-secondary);
  --ub-ink-3: var(--dsw-alias-label-tertiary);
  --ub-surface: color-mix(in srgb, var(--ub-ink) 3%, var(--ub-bg));
  --ub-surface-2: color-mix(in srgb, var(--ub-ink) 6%, var(--ub-bg));
  --ub-line: color-mix(in srgb, var(--ub-ink) 9%, transparent);
  --ub-line-2: color-mix(in srgb, var(--ub-ink) 15%, transparent);
  --ub-accent: var(--dsw-static-deepseek-500);
  --ub-accent-soft: color-mix(in srgb, var(--dsw-static-deepseek-500) 11%, transparent);
  --ub-accent-line: color-mix(in srgb, var(--dsw-static-deepseek-500) 38%, transparent);
  --ub-c-input: var(--dsw-static-deepseek-500);
  --ub-c-cache-read: var(--dsw-static-deepseek-400);
  --ub-c-cache-write: var(--dsw-static-violet-400);
  --ub-c-output: var(--dsw-static-green-500);
  --ub-r: 16px;
  --ub-ease: cubic-bezier(.22, .68, .28, 1);
  --ub-shadow: 0 1px 2px rgba(15, 17, 21, .04), 0 16px 36px -24px rgba(15, 17, 21, .26);
  --ub-shadow-hover: 0 1px 2px rgba(15, 17, 21, .05), 0 22px 46px -24px rgba(15, 17, 21, .34);

  position: relative;
  box-sizing: border-box;
  height: 100%;
  overflow: auto;
  color: var(--ub-ink);
  background:
    radial-gradient(980px 420px at 88% -8%, color-mix(in srgb, var(--dsw-static-deepseek-500) 10%, transparent), transparent 72%),
    linear-gradient(180deg, color-mix(in srgb, var(--dsw-static-deepseek-500) 5%, var(--ub-bg)) 0, var(--ub-bg) 440px);
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--ub-ink) 22%, transparent) transparent;
  -webkit-font-smoothing: antialiased;
}
.ub-page *, .ub-page *::before, .ub-page *::after { box-sizing: border-box; }
.ub-page::-webkit-scrollbar { width: 10px; height: 10px; }
.ub-page::-webkit-scrollbar-thumb { border: 3px solid transparent; border-radius: 999px; background: color-mix(in srgb, var(--ub-ink) 20%, transparent); background-clip: padding-box; }
.ub-page::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--ub-ink) 32%, transparent); background-clip: padding-box; }

.ub-container { width: 100%; max-width: 1180px; margin: 0 auto; padding: 34px clamp(20px, 3.4vw, 48px) 44px; }

/* ── Header ─────────────────────────────────────────────────────────────── */
.ub-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px 24px; margin-bottom: 22px; }
.ub-hero { min-width: 0; }
.ub-eyebrow { display: inline-flex; align-items: center; gap: 8px; margin-bottom: 10px; color: var(--ub-accent); font-size: 10.5px; font-weight: 650; letter-spacing: .16em; text-transform: uppercase; }
.ub-eyebrow::before { content: ""; width: 18px; height: 2px; border-radius: 2px; background: currentColor; opacity: .85; }
.ub-hero h1 { margin: 0 0 7px; font-size: clamp(26px, 2.5vw, 34px); font-weight: 700; line-height: 1.24; letter-spacing: -.025em; text-wrap: balance; }
.ub-subtitle { margin: 0; max-width: 62ch; color: var(--ub-ink-2); font-size: 13px; line-height: 1.6; }
.ub-actions { display: flex; flex-wrap: wrap; gap: 8px; }

.ub-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  min-height: 34px; padding: 6px 13px;
  color: var(--ub-ink); background: var(--ub-bg);
  border: 1px solid var(--ub-line); border-radius: 10px;
  font: inherit; font-size: 12.5px; font-weight: 500; line-height: 1.2; white-space: nowrap;
  box-shadow: 0 1px 1.5px rgba(15, 17, 21, .04);
  cursor: pointer;
  transition: background .18s var(--ub-ease), border-color .18s var(--ub-ease), box-shadow .18s var(--ub-ease), transform .12s var(--ub-ease), color .18s var(--ub-ease);
}
.ub-btn:hover:not(:disabled) { background: var(--ub-surface); border-color: var(--ub-line-2); }
.ub-btn:active:not(:disabled) { transform: translateY(1px); }
.ub-btn svg { flex: none; opacity: .78; }
.ub-btn.primary {
  color: var(--dsw-alias-label-on-color, #fff);
  background: linear-gradient(180deg, var(--dsw-static-deepseek-400) -40%, var(--dsw-static-deepseek-500) 90%);
  border-color: color-mix(in srgb, var(--dsw-static-deepseek-500) 82%, #000);
  box-shadow: 0 1px 2px rgba(15, 17, 21, .12), 0 8px 18px -10px color-mix(in srgb, var(--dsw-static-deepseek-500) 70%, transparent);
}
.ub-btn.primary:hover:not(:disabled) { background: linear-gradient(180deg, var(--dsw-static-deepseek-400) -30%, var(--dsw-static-deepseek-500) 78%); border-color: var(--dsw-static-deepseek-500); }
.ub-btn.primary svg { opacity: 1; }
.ub-btn.quiet { border-color: transparent; background: transparent; box-shadow: none; color: var(--ub-ink-2); padding: 6px 9px; }
.ub-btn.quiet:hover:not(:disabled) { background: var(--ub-surface-2); color: var(--ub-ink); }
.ub-btn:disabled, .ub-link:disabled { opacity: .45; cursor: default; }
.ub-page button:focus-visible, .ub-page input:focus-visible, .ub-day-bars:focus-visible, .ub-chart-scroll:focus-visible, .ub-link:focus-visible {
  outline: 2px solid var(--dsw-static-deepseek-500); outline-offset: 2px;
}

/* ── Toolbar ────────────────────────────────────────────────────────────── */
.ub-toolbar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px 20px; padding: 14px 16px; border: 1px solid var(--ub-line); border-radius: 14px; background: color-mix(in srgb, var(--ub-bg) 82%, transparent); backdrop-filter: blur(6px); box-shadow: 0 1px 2px rgba(15, 17, 21, .03); }
.ub-date { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px; padding: 2px; border-radius: 10px; background: var(--ub-surface); }
.ub-fieldname { margin: 0 6px 0 8px; font-size: 11px; font-weight: 500; color: var(--ub-ink-3); }
.ub-preset { padding: 5px 11px; border: 0; border-radius: 8px; line-height: 20px; color: var(--ub-ink-2); background: transparent; font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: color .18s var(--ub-ease), background .18s var(--ub-ease), box-shadow .18s var(--ub-ease); }
.ub-preset:hover:not(:disabled) { color: var(--ub-ink); background: color-mix(in srgb, var(--ub-ink) 5%, transparent); }
.ub-preset[aria-pressed='true'] { color: var(--ub-accent); background: var(--ub-bg); box-shadow: 0 1px 2px rgba(15, 17, 21, .08), 0 0 0 1px color-mix(in srgb, var(--ub-accent) 26%, transparent); font-weight: 650; }
.ub-date-fields { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; color: var(--ub-ink-3); font-size: 11px; }
.ub-date-field { display: inline-flex; align-items: center; gap: 6px; }
.ub-date-field > span { color: var(--ub-ink-3); }
.ub-date-field input {
  min-width: 116px; max-width: 150px; min-height: 32px; padding: 4px 9px;
  border: 1px solid var(--ub-line); border-radius: 9px;
  background: var(--ub-bg); color: var(--ub-ink); font: inherit; font-size: 12px;
  font-variant-numeric: tabular-nums; color-scheme: light dark;
  transition: border-color .18s var(--ub-ease), box-shadow .18s var(--ub-ease);
}
.ub-date-field input:hover { border-color: var(--ub-line-2); }
.ub-date-field input:focus { border-color: var(--ub-accent-line); box-shadow: 0 0 0 3px var(--ub-accent-soft); outline: none; }

/* ── Status / progress / notice ─────────────────────────────────────────── */
.ub-status { min-height: 18px; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px 14px; padding: 12px 2px 13px; color: var(--ub-ink-2); font-size: 11.5px; }
.ub-status-live { display: inline-flex; align-items: center; gap: 6px; font-weight: 500; }
.ub-status-dot { width: 7px; height: 7px; margin-right: 1px; border-radius: 50%; background: var(--dsw-alias-state-success-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary) 18%, transparent); }
.ub-status-dot.is-busy { background: var(--ub-accent); box-shadow: 0 0 0 3px var(--ub-accent-soft); animation: ub-breathe 1.1s ease-in-out infinite; }
.ub-status-dot.is-error { background: var(--dsw-alias-state-error-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent); }
.ub-status-meta { font-variant-numeric: tabular-nums; color: var(--ub-ink-3); }
.ub-progress { height: 3px; overflow: hidden; margin: -3px 2px 12px; border-radius: 999px; background: var(--ub-surface-2); }
.ub-progress i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--dsw-static-deepseek-400), var(--dsw-static-deepseek-500)); transition: width .2s ease; }
.ub-notice { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 6px 8px 13px; margin: 0 0 14px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 7%, var(--ub-bg)); font-size: 12px; }
.ub-notice > span { display: inline-flex; align-items: flex-start; gap: 7px; line-height: 1.55; }
.ub-notice svg { flex: none; margin-top: 2px; color: var(--dsw-alias-state-error-primary); }

/* ── Overview card ──────────────────────────────────────────────────────── */
.ub-overview {
  position: relative; display: flex; flex-wrap: wrap; align-items: stretch; overflow: hidden;
  border: 1px solid var(--ub-line); border-radius: var(--ub-r);
  background:
    radial-gradient(480px 240px at 0% 0%, color-mix(in srgb, var(--dsw-static-deepseek-500) 13%, transparent), transparent 72%),
    linear-gradient(180deg, color-mix(in srgb, var(--ub-ink) 1.4%, var(--ub-bg)), var(--ub-bg));
  box-shadow: var(--ub-shadow);
}
.ub-overview-lead { flex: 1.05 1 260px; display: flex; flex-direction: column; justify-content: center; gap: 4px; min-height: 142px; padding: 22px 26px; }
.ub-overview-label { color: var(--ub-ink-2); font-size: 12px; font-weight: 500; letter-spacing: .01em; }
.ub-overview-value {
  margin: 2px 0 3px;
  font-size: clamp(34px, 4.4vw, 50px); line-height: 1.08; font-weight: 700; letter-spacing: -.045em;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(120deg, var(--ub-ink) 32%, color-mix(in srgb, var(--dsw-static-deepseek-500) 82%, var(--ub-ink)));
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.ub-overview-value.is-placeholder { background: none; color: var(--ub-ink-3); -webkit-text-fill-color: var(--ub-ink-3); }
.ub-overview-lead > span:last-child, .ub-overview-lead > span:nth-last-child(2) { color: var(--ub-ink-2); font-size: 11.5px; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.ub-overview-lead > span:last-child { color: var(--ub-ink-3); font-size: 11px; }
.ub-overview-top { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.ub-overview-delta { display: inline-flex; align-items: center; gap: 6px; }
.ub-overview-delta small { color: var(--ub-ink-3); font-size: 10.5px; }
.ub-delta { display: inline-flex; align-items: center; gap: 2px; padding: 2px 7px; border-radius: 999px; font-size: 10.5px; font-weight: 650; line-height: 1.5; font-variant-numeric: tabular-nums; white-space: nowrap; }
.ub-delta.is-up { color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 68%, var(--ub-ink)); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 13%, transparent); }
.ub-delta.is-down { color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 78%, var(--ub-ink)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.ub-delta.is-flat { color: var(--ub-ink-3); background: var(--ub-surface-2); }

.ub-metrics { flex: 2 1 480px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-left: 1px solid var(--ub-line); }
.ub-metric { position: relative; min-width: 0; padding: 20px 18px; display: flex; flex-direction: column; justify-content: center; gap: 0; }
.ub-metric + .ub-metric { border-left: 1px solid var(--ub-line); }
.ub-metric-label { display: flex; align-items: center; gap: 0; margin-bottom: 9px; color: var(--ub-ink-2); font-size: 11px; font-weight: 500; }
.ub-metric strong, .ub-metric small { display: block; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
.ub-metric strong { font-size: clamp(17px, 1.7vw, 21px); font-weight: 650; line-height: 1.35; letter-spacing: -.01em; }
.ub-metric-track { display: block; height: 4px; margin: 7px 0 5px; border-radius: 999px; overflow: hidden; background: var(--ub-surface-2); }
.ub-metric-track i { display: block; height: 100%; border-radius: inherit; transition: width .4s var(--ub-ease); }
.ub-metric small { margin-top: 0; color: var(--ub-ink-3); font-size: 10.5px; line-height: 1.5; }

.ub-dot { display: inline-block; flex: none; width: 7px; height: 7px; margin-right: 6px; border-radius: 50%; background: var(--ub-ink-3); }
.ub-dot.ub-input { background: var(--ub-c-input); }
.ub-dot.ub-cacheRead { background: var(--ub-c-cache-read); }
.ub-dot.ub-cacheWrite { background: var(--ub-c-cache-write); }
.ub-dot.ub-output { background: var(--ub-c-output); }
.ub-track.ub-input { background: var(--ub-c-input); }
.ub-track.ub-cacheRead { background: var(--ub-c-cache-read); }
.ub-track.ub-cacheWrite { background: var(--ub-c-cache-write); }
.ub-track.ub-output { background: var(--ub-c-output); }

.ub-scope { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 7px 16px; padding: 12px 4px; color: var(--ub-ink-3); font-size: 11.5px; }
.ub-scope-end { display: flex; align-items: center; gap: 10px; font-variant-numeric: tabular-nums; }
.ub-scope-end .ub-link { font-size: 11.5px; }
.ub-link { padding: 3px 0; border: 0; background: transparent; color: var(--ub-accent); font: inherit; font-size: inherit; text-align: left; cursor: pointer; transition: color .15s; }
.ub-link:hover:not(:disabled) { text-decoration: underline; text-underline-offset: 2px; }

/* ── Panels ─────────────────────────────────────────────────────────────── */
.ub-panel {
  display: flex; flex-direction: column; min-width: 0; padding: 20px 22px;
  border: 1px solid var(--ub-line); border-radius: var(--ub-r);
  background: linear-gradient(180deg, color-mix(in srgb, var(--ub-ink) 1.2%, var(--ub-bg)), var(--ub-bg));
  box-shadow: var(--ub-shadow);
  transition: border-color .2s var(--ub-ease), box-shadow .2s var(--ub-ease);
}
.ub-panel:hover { border-color: var(--ub-line-2); box-shadow: var(--ub-shadow-hover); }
.ub-panel > .ub-chart-hint { margin-top: auto; padding-top: 12px; }
.ub-panel-title { margin: 0; display: flex; align-items: center; gap: 8px; color: var(--ub-ink); font-size: 14.5px; font-weight: 650; line-height: 1.45; letter-spacing: -.01em; }
.ub-panel-title::before { content: ""; width: 3px; height: 14px; border-radius: 2px; background: linear-gradient(180deg, var(--dsw-static-deepseek-400), var(--dsw-static-deepseek-500)); }
.ub-panel-note { color: var(--ub-ink-2); font-size: 11.5px; margin: 5px 0 0; line-height: 1.55; }
.ub-panel-head { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 8px 16px; margin-bottom: 14px; }
.ub-legend { display: flex; gap: 6px 14px; align-items: center; flex-wrap: wrap; padding-top: 2px; color: var(--ub-ink-2); font-size: 11px; }
.ub-legend > span { display: inline-flex; align-items: center; white-space: nowrap; }

/* ── Trend chart ────────────────────────────────────────────────────────── */
.ub-chart-scroll { width: 100%; overflow-x: auto; padding-bottom: 2px; scrollbar-width: thin; border-radius: 6px; }
.ub-chart { display: block; width: 100%; overflow: visible; }
.ub-gridlines line { stroke: var(--ub-line); stroke-width: 1; stroke-dasharray: 2 5; }
.ub-gridlines .ub-baseline { stroke: var(--ub-line-2); stroke-dasharray: none; }
.ub-chart text { fill: var(--ub-ink-3); font-family: inherit; font-size: 10px; font-variant-numeric: tabular-nums; }
.ub-day-bars { cursor: pointer; }
.ub-day-bars:focus { outline: none; }
.ub-day-hit { fill: transparent; transition: fill .16s var(--ub-ease); }
.ub-day-bars:hover .ub-day-hit, .ub-day-bars:focus-visible .ub-day-hit { fill: color-mix(in srgb, var(--ub-ink) 5%, transparent); }
.ub-day-bars.is-active .ub-day-hit { fill: color-mix(in srgb, var(--dsw-static-deepseek-500) 13%, transparent); }
.ub-day-bars:hover rect:not(.ub-day-hit) { filter: brightness(1.06); }
.ub-fill-input { fill: var(--ub-c-input); }
.ub-fill-cacheRead { fill: var(--ub-c-cache-read); }
.ub-fill-cacheWrite { fill: var(--ub-c-cache-write); }
.ub-fill-output { fill: var(--ub-c-output); }
.ub-day-label-active { fill: var(--ub-ink); font-weight: 600; }
.ub-chart text.ub-day-value { fill: var(--ub-ink-2); font-size: 10.5px; font-weight: 600; pointer-events: none; }
.ub-chart-hint { min-height: 18px; margin: 9px 0 0; color: var(--ub-ink-3); font-size: 11px; line-height: 1.5; }

/* ── Composition + hours ────────────────────────────────────────────────── */
.ub-comparison, .ub-split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 16px; align-items: stretch; }
.ub-compose-kv { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 22px; margin-top: 22px; }
.ub-compose-kv > div { display: flex; justify-content: space-between; align-items: center; gap: 8px; color: var(--ub-ink-2); font-size: 11.5px; }
.ub-compose-kv > div > span { display: inline-flex; align-items: center; }
.ub-compose-kv strong { color: var(--ub-ink); font-size: 12.5px; font-weight: 650; font-variant-numeric: tabular-nums; }
.ub-compose { display: flex; height: 12px; gap: 2px; overflow: hidden; border-radius: 6px; margin: 18px 0 10px; background: var(--ub-surface-2); }
.ub-compose > i { display: block; height: 100%; min-width: 0; transition: filter .15s; }
.ub-compose > i:hover { filter: brightness(1.08); }
.ub-compose .ub-compose-input { background: var(--ub-c-input); }
.ub-compose .ub-compose-cacheRead { background: var(--ub-c-cache-read); }
.ub-compose .ub-compose-cacheWrite { background: var(--ub-c-cache-write); }
.ub-compose .ub-compose-output { background: var(--ub-c-output); }
.ub-compose-rates { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; margin-top: 18px; }
.ub-rate-card { display: flex; flex-direction: column; gap: 3px; padding: 11px 13px; border: 1px solid var(--ub-line); border-radius: 12px; background: var(--ub-surface); }
.ub-rate-card span { color: var(--ub-ink-2); font-size: 11px; }
.ub-rate-card strong { color: var(--ub-ink); font-size: 18px; font-weight: 650; line-height: 1.3; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
.ub-rate-card:first-child strong { color: var(--dsw-static-deepseek-500); }
.ub-hit { display: flex; align-items: baseline; flex-wrap: wrap; gap: 4px 10px; margin-top: auto; padding-top: 14px; font-size: 11px; color: var(--ub-ink-2); }
.ub-hit strong { font-size: 15px; font-weight: 600; color: var(--ub-ink); font-variant-numeric: tabular-nums; }
.ub-hit > span:last-child { flex-basis: 100%; font-size: 10px; line-height: 1.6; }

.ub-hours { display: flex; flex-direction: column; min-width: 0; }
.ub-hours-grid { display: grid; grid-template-columns: repeat(24, minmax(0, 1fr)); gap: 3px; align-items: end; height: 176px; padding: 22px 0 0; }
.ub-hour { position: relative; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; height: 100%; padding: 0; border: 0; border-radius: 6px; background: transparent; font: inherit; color: var(--ub-ink-3); cursor: pointer; }
.ub-hour:hover:not(:disabled) { z-index: 2; }
.ub-hour:disabled { cursor: default; }
.ub-hour-bar { display: flex; align-items: flex-end; width: 100%; height: 100%; border-radius: 5px; background: color-mix(in srgb, var(--ub-ink) 2.6%, transparent); overflow: hidden; }
.ub-hour-bar i { display: block; width: 100%; min-height: 3px; border-radius: 5px 5px 2px 2px; background: linear-gradient(180deg, var(--dsw-static-deepseek-400), var(--dsw-static-deepseek-500)); opacity: .62; transition: height .3s var(--ub-ease), opacity .18s var(--ub-ease); }
.ub-hour:hover:not(:disabled) .ub-hour-bar i { opacity: .95; }
.ub-hour.is-active .ub-hour-bar { background: var(--ub-accent-soft); box-shadow: 0 0 0 1px var(--ub-accent-line) inset; }
.ub-hour.is-active .ub-hour-bar i { opacity: 1; }
.ub-hour.is-empty .ub-hour-bar i { min-height: 0; opacity: 0; }
.ub-hour-value {
  position: absolute; left: 50%; bottom: 100%; margin-bottom: 5px; transform: translateX(-50%) translateY(3px);
  padding: 2px 7px; border-radius: 8px; white-space: nowrap;
  background: var(--ub-ink); color: var(--ub-bg);
  font-size: 10px; font-weight: 600; line-height: 1.4; font-variant-numeric: tabular-nums;
  opacity: 0; pointer-events: none; transition: opacity .16s var(--ub-ease), transform .16s var(--ub-ease);
}
.ub-hour:hover:not(:disabled) .ub-hour-value, .ub-hour.is-active .ub-hour-value { opacity: 1; transform: translateX(-50%) translateY(0); }
.ub-hour-tick { display: block; height: 12px; margin-top: 6px; font-size: 9.5px; line-height: 12px; color: var(--ub-ink-3); font-variant-numeric: tabular-nums; }
.ub-hour.is-active .ub-hour-tick { color: var(--ub-accent); font-weight: 650; }

/* ── Model and session lists ────────────────────────────────────────────── */
.ub-model-list, .ub-session-list { display: grid; gap: 5px; margin-top: 14px; }
.ub-model, .ub-session { display: flex; align-items: center; gap: 12px; width: 100%; min-width: 0; padding: 9px 10px; border: 1px solid transparent; border-radius: 11px; color: inherit; background: transparent; font: inherit; text-align: left; cursor: pointer; transition: background .18s var(--ub-ease), border-color .18s var(--ub-ease), box-shadow .18s var(--ub-ease); }
.ub-model:hover:not(:disabled), .ub-session:hover:not(:disabled) { background: var(--ub-surface); }
.ub-model.selected, .ub-session.selected { border-color: var(--ub-accent-line); background: var(--ub-accent-soft); box-shadow: inset 3px 0 0 var(--ub-accent); }
.ub-model-name, .ub-session-name { flex: 1 1 40%; display: flex; flex-direction: column; min-width: 0; font-size: 12.5px; font-weight: 500; overflow-wrap: anywhere; line-height: 1.5; }
.ub-model-name small, .ub-session-name small { display: block; margin-top: 1px; color: var(--ub-ink-3); font-size: 10.5px; font-weight: 400; line-height: 1.5; overflow-wrap: anywhere; }
.ub-model-bar { flex: 1 1 26%; height: 6px; background: var(--ub-surface-2); border-radius: 999px; overflow: hidden; }
.ub-model-bar i { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--dsw-static-deepseek-400), var(--dsw-static-deepseek-500)); transition: width .35s var(--ub-ease); }
.ub-model-value, .ub-session-value { min-width: 60px; text-align: right; font-size: 13px; font-weight: 650; letter-spacing: -.01em; font-variant-numeric: tabular-nums; white-space: nowrap; }
.ub-model-value small, .ub-session-value small { display: block; margin-top: 1px; font-size: 10.5px; font-weight: 400; color: var(--ub-ink-3); }

.ub-muted { margin: 0; font-size: 11.5px; line-height: 1.65; color: var(--ub-ink-2); }
.ub-pad { padding: 16px 0 8px; }

/* ── Empty / loading ────────────────────────────────────────────────────── */
.ub-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 9px; min-height: 200px; padding: 28px 12px; text-align: center; }
.ub-empty-icon { display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 14px; color: var(--dsw-static-deepseek-500); background: var(--ub-accent-soft); }
.ub-empty strong { font-size: 15px; font-weight: 650; }
.ub-empty p { max-width: 520px; margin: 0; font-size: 12px; line-height: 1.7; color: var(--ub-ink-2); }
.ub-loading { display: flex; flex-direction: column; align-items: stretch; gap: 14px; min-height: 200px; color: var(--ub-ink-2); font-size: 12px; }
.ub-loading-row { display: flex; justify-content: center; align-items: center; gap: 9px; }
.ub-loading-row i { width: 12px; height: 12px; border: 1.5px solid var(--ub-line-2); border-top-color: var(--dsw-static-deepseek-500); border-radius: 50%; animation: ub-pulse 1s linear infinite; }
.ub-skeleton { position: relative; overflow: hidden; border: 1px solid var(--ub-line); border-radius: var(--ub-r); background: var(--ub-surface); }
.ub-skeleton::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--ub-ink) 7%, transparent), transparent); animation: ub-shimmer 1.5s infinite; }
.ub-skeleton i { display: block; border-radius: 6px; background: color-mix(in srgb, var(--ub-ink) 6%, transparent); }
.ub-skeleton-overview { display: flex; flex-direction: column; justify-content: center; gap: 10px; height: 146px; padding: 22px 26px; }
.ub-skeleton-overview i { height: 10px; }
.ub-skeleton-overview i:nth-child(1) { width: 26%; }
.ub-skeleton-overview i:nth-child(2) { width: 44%; height: 30px; border-radius: 9px; }
.ub-skeleton-overview i:nth-child(3) { width: 34%; }
.ub-skeleton-panel { display: flex; flex-direction: column; gap: 9px; height: 266px; padding: 22px; }
.ub-skeleton-panel i { height: 10px; }
.ub-skeleton-panel i:nth-child(1) { width: 20%; height: 13px; }
.ub-skeleton-panel i:nth-child(2) { width: 34%; }
.ub-skeleton-panel i:nth-child(3) { width: 100%; height: 124px; margin-top: 6px; border-radius: 12px; }
.ub-skeleton-panel i:nth-child(4) { width: 52%; }

/* ── Detail table ───────────────────────────────────────────────────────── */
.ub-table-scroll { overflow-x: auto; margin: 0 -8px; padding: 0 8px; scrollbar-width: thin; border-radius: 8px; }
.ub-table { width: 100%; min-width: 780px; border-collapse: collapse; text-align: left; font-variant-numeric: tabular-nums; }
.ub-table th { position: sticky; top: 0; z-index: 1; padding: 9px 7px; border-bottom: 1px solid var(--ub-line-2); background: color-mix(in srgb, var(--ub-bg) 92%, transparent); backdrop-filter: blur(6px); color: var(--ub-ink-3); font-size: 10.5px; font-weight: 550; letter-spacing: .02em; line-height: 1.4; white-space: nowrap; }
.ub-table td { padding: 9px 7px; border-bottom: 1px solid var(--ub-line); font-size: 11.5px; line-height: 1.5; white-space: nowrap; vertical-align: middle; transition: background .15s; }
.ub-table tbody tr:last-child td { border-bottom: 0; }
.ub-table tbody tr:hover td { background: color-mix(in srgb, var(--ub-ink) 2.6%, transparent); }
.ub-table th.num, .ub-table td.num { text-align: right; }
.ub-table td.num { font-size: 11px; }
.ub-time-cell { min-width: 112px; color: var(--ub-ink-2); font-size: 10.5px; }
.ub-row-session { white-space: normal !important; min-width: 120px; max-width: 210px; width: 26%; }
.ub-row-session .ub-link { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; max-width: 100%; color: var(--ub-ink); font-size: 11.5px; line-height: 1.45; font-weight: 550; overflow-wrap: anywhere; }
.ub-provider { display: block; margin-top: 2px; color: var(--ub-ink-3); font-size: 10px; }
.ub-strong { font-weight: 650; }
.ub-detail-foot { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px 15px; padding-top: 13px; color: var(--ub-ink-3); font-size: 11px; }

/* ── Data quality ───────────────────────────────────────────────────────── */
.ub-quality { margin-top: 16px; }
.ub-quality-cards { display: flex; flex-wrap: wrap; gap: 10px; }
.ub-quality-cards > div { display: flex; align-items: center; gap: 8px; min-width: 150px; flex: 1 1 150px; padding: 12px 14px; border: 1px solid var(--ub-line); border-radius: 12px; background: var(--ub-surface); }
.ub-quality-cards .ub-q-dot { width: 8px; height: 8px; margin: 0; flex: none; border-radius: 50%; background: var(--ub-ink-3); }
.ub-quality-cards .ub-q span { display: inline-flex; align-items: center; gap: 8px; color: var(--ub-ink-2); font-size: 11.5px; }
.ub-quality-cards .ub-q strong { margin-left: auto; font-size: 16px; font-weight: 650; font-variant-numeric: tabular-nums; }
.ub-quality-cards .ub-q-missing, .ub-quality-cards .ub-q-overflow, .ub-quality-cards .ub-q-invalidTime { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 26%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 6%, var(--ub-bg)); }
.ub-quality-cards .ub-q-missing .ub-q-dot, .ub-quality-cards .ub-q-overflow .ub-q-dot, .ub-quality-cards .ub-q-invalidTime .ub-q-dot { background: var(--dsw-alias-state-warn-primary); }
.ub-quality-cards .ub-q-malformed, .ub-quality-cards .ub-q-conflict { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 26%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 6%, var(--ub-bg)); }
.ub-quality-cards .ub-q-malformed .ub-q-dot, .ub-quality-cards .ub-q-conflict .ub-q-dot { background: var(--dsw-alias-state-error-primary); }

/* ── KPI cards ──────────────────────────────────────────────────────────── */
.ub-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-bottom: 16px; }
.ub-kpi {
  position: relative; display: flex; flex-direction: column; min-width: 0; padding: 15px 16px 0; overflow: hidden;
  border: 1px solid var(--ub-line); border-radius: 14px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--ub-ink) 1.4%, var(--ub-bg)), var(--ub-bg));
  box-shadow: 0 1px 2px rgba(15, 17, 21, .03), 0 12px 26px -22px rgba(15, 17, 21, .3);
  transition: border-color .2s var(--ub-ease), box-shadow .2s var(--ub-ease), transform .2s var(--ub-ease);
  animation: ub-rise .36s var(--ub-ease) both;
}
.ub-kpi:hover { border-color: var(--ub-line-2); box-shadow: var(--ub-shadow); transform: translateY(-1px); }
.ub-kpi-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 24px; margin-bottom: 10px; }
.ub-kpi-label { display: inline-flex; align-items: center; gap: 8px; min-width: 0; color: var(--ub-ink-2); font-size: 11.5px; font-weight: 550; white-space: nowrap; }
.ub-kpi-ico { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 24px; height: 24px; border-radius: 8px; background: var(--ub-accent-soft); color: var(--ub-accent); }
.ub-kpi-ico-input { background: color-mix(in srgb, var(--ub-c-input) 13%, transparent); color: var(--ub-c-input); }
.ub-kpi-ico-cacheRead { background: color-mix(in srgb, var(--ub-c-cache-read) 15%, transparent); color: color-mix(in srgb, var(--ub-c-cache-read) 78%, var(--ub-ink)); }
.ub-kpi-ico-cacheWrite { background: color-mix(in srgb, var(--ub-c-cache-write) 16%, transparent); color: color-mix(in srgb, var(--ub-c-cache-write) 82%, var(--ub-ink)); }
.ub-kpi-ico-output { background: color-mix(in srgb, var(--ub-c-output) 14%, transparent); color: color-mix(in srgb, var(--ub-c-output) 70%, var(--ub-ink)); }
.ub-kpi-value { color: var(--ub-ink); font-size: clamp(20px, 2vw, 26px); font-weight: 680; line-height: 1.15; letter-spacing: -.025em; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.ub-kpi-sub { margin-top: 4px; color: var(--ub-ink-3); font-size: 10.5px; line-height: 1.5; overflow-wrap: anywhere; }
.ub-spark { display: block; width: calc(100% + 32px); height: 36px; margin: 10px -16px 0; color: var(--ub-accent); }
.ub-spark.is-flat { height: 36px; margin: 10px 0 0; }
.ub-spark-input { color: var(--ub-c-input); }
.ub-spark-cacheRead { color: var(--ub-c-cache-read); }
.ub-spark-cacheWrite { color: var(--ub-c-cache-write); }
.ub-spark-output { color: var(--ub-c-output); }
.ub-spark-line { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; }
.ub-spark-area { fill: currentColor; opacity: .13; }

/* ── Moving average overlay ─────────────────────────────────────────────── */
.ub-ma { pointer-events: none; }
.ub-ma-line { fill: none; stroke: var(--ub-ink); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; opacity: .52; }
.ub-ma-dot { fill: var(--ub-bg); stroke: var(--ub-ink); stroke-width: 2; }
.ub-ma-key { display: inline-block; width: 14px; height: 0; margin-right: 6px; border-top: 2px solid var(--ub-ink); opacity: .52; vertical-align: middle; }

/* ── Activity calendar ──────────────────────────────────────────────────── */
.ub-duo { display: grid; grid-template-columns: minmax(0, .96fr) minmax(0, 1.04fr); gap: 16px; margin-top: 16px; align-items: stretch; }
.ub-calendar-body { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 20px; }
.ub-heat-scroll { max-width: 100%; overflow-x: auto; padding: 2px 2px 4px; scrollbar-width: thin; border-radius: 6px; }
.ub-heat { --ub-hm: 14px; --ub-cols: 10; display: inline-flex; flex-direction: column; gap: 5px; }
.ub-heat-months { display: grid; grid-template-columns: repeat(var(--ub-cols), var(--ub-hm)); gap: 3px; height: 14px; margin-left: 28px; }
.ub-hm-month { grid-row: 1; align-self: end; color: var(--ub-ink-3); font-size: 10px; line-height: 14px; white-space: nowrap; }
.ub-heat-main { display: flex; gap: 6px; }
.ub-heat-days { display: grid; grid-template-rows: repeat(7, var(--ub-hm)); gap: 3px; width: 22px; color: var(--ub-ink-3); font-size: 9.5px; text-align: right; }
.ub-heat-days span { display: block; height: var(--ub-hm); line-height: var(--ub-hm); }
.ub-heat-grid { display: grid; grid-auto-flow: column; grid-template-rows: repeat(7, var(--ub-hm)); grid-template-columns: repeat(var(--ub-cols), var(--ub-hm)); gap: 3px; }
.ub-hm-cell { display: block; width: var(--ub-hm); height: var(--ub-hm); padding: 0; border: 0; border-radius: 4px; background: color-mix(in srgb, var(--ub-ink) 7%, transparent); }
button.ub-hm-cell { position: relative; cursor: pointer; transition: transform .14s var(--ub-ease), box-shadow .14s var(--ub-ease), filter .14s; }
button.ub-hm-cell:hover:not(:disabled) { z-index: 1; transform: scale(1.15); filter: brightness(1.06); }
button.ub-hm-cell:disabled { cursor: default; }
.ub-hm-cell.is-pad { background: transparent; }
.ub-hm-cell.is-1 { background: color-mix(in srgb, var(--ub-accent) 22%, var(--ub-bg)); }
.ub-hm-cell.is-2 { background: color-mix(in srgb, var(--ub-accent) 42%, var(--ub-bg)); }
.ub-hm-cell.is-3 { background: color-mix(in srgb, var(--ub-accent) 68%, var(--ub-bg)); }
.ub-hm-cell.is-4 { background: var(--ub-accent); }
.ub-hm-cell.is-active { z-index: 2; box-shadow: 0 0 0 2px var(--ub-bg), 0 0 0 4px var(--ub-ink); }
.ub-heat-legend { --ub-hm: 11px; display: inline-flex; align-items: center; gap: 4px; color: var(--ub-ink-3); font-size: 10.5px; white-space: nowrap; }
.ub-heat-legend .ub-hm-cell { width: 11px; height: 11px; border-radius: 3px; }
.ub-heat-legend span:first-child { margin-right: 2px; }
.ub-heat-legend span:last-child { margin-left: 2px; }
.ub-cstats { display: flex; flex: 1 1 200px; flex-wrap: wrap; gap: 10px 14px; }
.ub-cstat { display: flex; flex: 1 1 0; flex-direction: column; gap: 2px; min-width: 0; padding-left: 12px; border-left: 1px solid var(--ub-line); }
.ub-cstat span { color: var(--ub-ink-2); font-size: 10.5px; white-space: nowrap; }
.ub-cstat strong { color: var(--ub-ink); font-size: 15px; font-weight: 650; line-height: 1.3; letter-spacing: -.02em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ub-cstat small { color: var(--ub-ink-3); font-size: 10px; font-variant-numeric: tabular-nums; }

/* ── Insights ───────────────────────────────────────────────────────────── */
.ub-panel-insights .ub-insights { flex: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: 1fr; gap: 12px; }
.ub-insight { display: flex; align-items: flex-start; gap: 11px; min-width: 0; height: 100%; padding: 13px 14px; border: 1px solid var(--ub-line); border-radius: 13px; background: var(--ub-surface); transition: border-color .18s var(--ub-ease), background .18s var(--ub-ease); }
.ub-insight:hover { border-color: var(--ub-line-2); background: color-mix(in srgb, var(--ub-ink) 5%, var(--ub-bg)); }
.ub-insight-ico { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 30px; height: 30px; border-radius: 10px; background: var(--ub-accent-soft); color: var(--ub-accent); }
.ub-tone-input { background: color-mix(in srgb, var(--ub-c-input) 13%, transparent); color: var(--ub-c-input); }
.ub-tone-cacheRead { background: color-mix(in srgb, var(--ub-c-cache-read) 15%, transparent); color: color-mix(in srgb, var(--ub-c-cache-read) 78%, var(--ub-ink)); }
.ub-tone-cacheWrite { background: color-mix(in srgb, var(--ub-c-cache-write) 16%, transparent); color: color-mix(in srgb, var(--ub-c-cache-write) 82%, var(--ub-ink)); }
.ub-tone-output { background: color-mix(in srgb, var(--ub-c-output) 14%, transparent); color: color-mix(in srgb, var(--ub-c-output) 70%, var(--ub-ink)); }
.ub-insight-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.ub-insight-label { color: var(--ub-ink-2); font-size: 11px; font-weight: 500; }
.ub-insight-value { color: var(--ub-ink); font-size: 19px; font-weight: 650; line-height: 1.3; letter-spacing: -.02em; font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.ub-insight-value.is-text { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-size: 13.5px; font-weight: 600; letter-spacing: -.005em; line-height: 1.4; white-space: normal; overflow-wrap: anywhere; }
.ub-insight-desc { margin: 2px 0 0; color: var(--ub-ink-3); font-size: 10.5px; line-height: 1.55; overflow-wrap: anywhere; }

.ub-toast { position: fixed; left: 50%; bottom: 28px; z-index: 60; transform: translateX(-50%); padding: 8px 16px; border-radius: 999px; background: var(--ub-ink); color: var(--ub-bg); font-size: 12px; font-weight: 550; box-shadow: 0 10px 30px -10px rgba(0, 0, 0, .45); animation: ub-toast-in .22s var(--ub-ease) both; }

.ub-footer { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 6px 10px; padding: 26px 0 0; text-align: center; color: var(--ub-ink-3); font-size: 10.5px; line-height: 1.7; letter-spacing: .02em; }
.ub-footer-sep { width: 3px; height: 3px; border-radius: 50%; background: var(--ub-line-2); }
.ub-footer-keys { color: var(--ub-ink-3); }

@keyframes ub-pulse { to { transform: rotate(360deg); } }
@keyframes ub-breathe { 50% { opacity: .35; } }
@keyframes ub-shimmer { to { transform: translateX(100%); } }
@keyframes ub-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes ub-toast-in { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }
.ub-overview, .ub-panel, .ub-toolbar { animation: ub-rise .36s var(--ub-ease) both; }
.ub-comparison > .ub-panel:nth-child(2), .ub-split > .ub-panel:nth-child(2) { animation-delay: .04s; }
.ub-split + .ub-panel, .ub-panel[aria-label] { animation-delay: .02s; }

/* ── Responsive ─────────────────────────────────────────────────────────── */
@media (max-width: 1000px) {
  .ub-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ub-duo { grid-template-columns: minmax(0, 1fr); }
  .ub-panel-insights .ub-insights { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 900px) {
  .ub-comparison, .ub-split { grid-template-columns: minmax(0, 1fr); }
  .ub-metrics { flex-basis: 100%; border-left: 0; border-top: 1px solid var(--ub-line); }
  .ub-panel { padding: 17px; }
  .ub-overview-lead { min-height: 120px; padding: 18px 22px; }
  .ub-metric { padding: 15px 16px; }
}
@media (max-width: 560px) {
  .ub-container { padding-top: 22px; padding-bottom: 30px; }
  .ub-head { margin-bottom: 18px; align-items: flex-start; }
  .ub-toolbar { padding: 11px 12px; gap: 10px; }
  .ub-metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ub-metric + .ub-metric { border-left: 0; }
  .ub-metric:nth-child(even) { border-left: 1px solid var(--ub-line); }
  .ub-metric:nth-child(n+3) { border-top: 1px solid var(--ub-line); }
  .ub-date-fields { gap: 6px; width: 100%; }
  .ub-date-field { flex: 1 1 auto; }
  .ub-date-field input { min-width: 0; flex: 1; }
  .ub-panel { padding: 15px; }
  .ub-panel-title { font-size: 13.5px; }
  .ub-hours-grid { height: 150px; }
  .ub-compose-rates { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ub-chart-hint { font-size: 10.5px; }
  .ub-kpis { gap: 10px; }
  .ub-kpi { padding: 13px 13px 0; }
  .ub-kpi-value { font-size: 19px; }
  .ub-spark { width: calc(100% + 26px); margin: 8px -13px 0; }
  .ub-panel-insights .ub-insights { grid-template-columns: minmax(0, 1fr); grid-auto-rows: auto; }
  .ub-cstats { gap: 10px 10px; }
  .ub-cstat { padding-left: 9px; }
  .ub-cstat strong { font-size: 14px; }
  .ub-footer { font-size: 10px; gap: 4px 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .ub-overview, .ub-panel, .ub-toolbar, .ub-kpi, .ub-skeleton::after, .ub-loading-row i, .ub-status-dot.is-busy, .ub-toast { animation: none; }
  .ub-progress i, .ub-hour-bar i, .ub-metric-track i, .ub-model-bar i, .ub-spark-area, .ub-hm-cell { transition: none; }
  .ub-btn, .ub-panel, .ub-overview, .ub-kpi, .ub-insight { transition: none; }
}
@media (forced-colors: active) {
  .ub-btn, .ub-panel, .ub-overview, .ub-toolbar, .ub-rate-card { border: 1px solid ButtonText; }
  .ub-overview-value { background: none; color: CanvasText; }
  .ub-fill-input, .ub-compose-input { fill: Highlight; background: Highlight; }
  .ub-day-bars { outline-offset: -2px; }
  .ub-hour-value { background: Canvas; color: CanvasText; border: 1px solid CanvasText; }
}
`;
const zh={"panel":"用量看板","heading":"用量看板","subtitle":"跨会话汇总，用量一目了然。","refresh":"刷新用量","export":"导出 CSV","exportDetail":"导出明细","syncing":"正在读取…","status":"同步状态","ready":"已同步","partial":"部分会话不可读","error":"读取失败","cacheError":"用量已显示，但无法写入本地缓存。","stale":"筛选已过期，请刷新后重试。","saveFailed":"导出失败，请重试。","dismiss":"关闭提示","total":"总 Token","input":"输入","cacheRead":"缓存读取","cacheWrite":"缓存写入","output":"输出","records":"已上报次数","count":"个会话","sessionsCount":"会话","modelsCount":"个模型","trend":"每日趋势","hour":"分时分布","hourNote":"以当地起始时间计 · 点击筛选","models":"模型用量","sessions":"会话用量","detail":"用量明细","detailNote":"最新记录优先 · 仅显示当前范围内的原生报告","time":"时间","session":"会话","model":"模型","tokens":"Token","quality":"数据质量","compose":"用量构成","fresh":"输入","hit":"缓存命中率","hitNote":"缓存读取 ÷（输入 + 缓存读取 + 缓存写入）","outputNote":"每行是一条已上报的助手消息。输出可能含思考 Token，不能由其他字段推算。","range":"统计区间","preset7":"近 7 天","preset30":"近 30 天","preset90":"近 90 天","all":"全部历史","from":"开始日期","to":"结束日期","apply":"应用","allModels":"全部模型","allSessions":"全部会话","clearHour":"清除小时筛选","selectedDay":"查看全部日期","exclusive":"清空筛选","more":"加载更多","end":"已显示全部明细","loading":"正在读取本地历史…","verifying":"正在同步用量…","empty":"这个区间没有可统计的用量","emptyHint":"试试更早的日期或选择「全部历史」。也可以清除筛选，查看所有已记录的用量。","nogroup":"这个范围内没有对应的用量。","noMore":"没有符合条件的记录。","snapshot":"更新于","filterCount":"当前筛选","unfiltered":"全量统计","reportCount":"次已上报","widthNote":"按本地时区统计 · 点击日期查看当天","chartHint":"点击日期或小时，与模型、会话和明细一起筛选。","refreshHint":"重新读取已提交的用量报告，不修改原始会话。","exportHint":"导出当前筛选范围内的明细，文件不会自动更新。","truncated":"区间较长，仅显示前 366 天。","day":"当天","scope":"当前范围","share":"占当前合计","missingNote":"缺少原生用量字段的报告不补算、不推算。","missing":"缺失报告","malformed":"格式异常","overflow":"数值溢出","conflict":"报告冲突","unreadable":"不可读会话","invalidTime":"无效时间","totalCheck":"总 Token = 输入 + 缓存读取 + 缓存写入 + 输出","qualityZero":"没有发现需排除的异常报告。","sourceNote":"只计归属该会话的事件，不重复累计继承前缀或日志修订。","newSession":"未命名会话","emptyDay":"当天没有用量","openPanel":"打开用量看板","copyFailed":"无法复制","copied":"已复制","timezoneLabel":"时间基准","hostStale":"宿主尚未加载本插件的最新代码，请完全退出并重启 DeepSeek Harness","contextExpired":"请求上下文已失效：请刷新面板；若仍出现，请完全退出并重启 DeepSeek Harness","sourceHelp":"统计来源","sourceBody":"读取 DSH 本地会话中已经上报的助手用量。历史数据不会上传，也不会调用模型。缺失、格式错误、数值溢出或冲突的报告不参与累计；提示词原文不会写入统计缓存。","syncHelp":"同步说明","syncBody":"点击任一日期或小时会联动筛选用量构成、模型、会话和明细。导出包含当前筛选结果，不会修改会话。切换日期范围会重新读取已提交的用量。","copy":"复制摘要","copyHint":"复制当前范围的 Markdown 摘要（C）","vsPrev":"较上期","kpiAvg":"日均 Token","kpiPerCall":"单次平均","kpiHit":"缓存命中率","kpiPeak":"峰值日","activeDays":"个活跃日","insights":"用量洞察","insightsNote":"根据当前范围在本地自动归纳，不调用模型","insightCache":"缓存复用","insightCacheBody":"每 100 个输入侧 Token，约 {p} 个来自缓存读取。","insightHour":"高峰时段","insightHourBody":"峰值 {v} tokens，占当前范围 {p}。","insightModel":"主力模型","insightModelBody":"{provider} · 占 {p} · {n} 次上报","insightSession":"最重会话","insightSessionBody":"占 {p} · {n} tokens · {r} 次上报","calendar":"活跃日历","calendarNote":"每格一天 · 颜色越深用量越高 · 点击筛选当天","hmLess":"少","hmMore":"多","cstatActive":"活跃日","cstatStreak":"最长连续","cstatWeekday":"最活跃星期","streakUnit":"天","ma":"7 日均线","privacy":"本地统计 · 数据不上传","shortcutsHint":"快捷键 R 刷新 · C 复制摘要 · E 导出 · 1–4 切换区间"},en={"panel":"Usage board","heading":"Usage board","subtitle":"See how your tokens add up across sessions.","refresh":"Refresh usage","export":"Export CSV","exportDetail":"Export details","syncing":"Reading…","status":"Sync status","ready":"Synced","partial":"Some sessions could not be read","error":"Could not read usage","cacheError":"Usage is visible, but the local cache could not be written.","stale":"This filter is out of date. Refresh and try again.","saveFailed":"Export failed. Please try again.","dismiss":"Dismiss message","total":"Total tokens","input":"Input","cacheRead":"Cache read","cacheWrite":"Cache write","output":"Output","records":"Reported calls","count":"sessions","sessionsCount":"Sessions","modelsCount":"models","trend":"Daily trend","hour":"Hourly distribution","hourNote":"By local start time · select to filter","models":"Usage by model","sessions":"Usage by session","detail":"Usage details","detailNote":"Newest first · native reports in the current scope only","time":"Time","session":"Session","model":"Model","tokens":"Tokens","quality":"Data quality","compose":"Token composition","fresh":"Input","hit":"Cache hit rate","hitNote":"Cache read ÷ (input + cache read + cache write)","outputNote":"Each row is a reported assistant message. Output may include reasoning tokens and must not be inferred from other fields.","range":"Date range","preset7":"Last 7 days","preset30":"Last 30 days","preset90":"Last 90 days","all":"All history","from":"From","to":"To","apply":"Apply","allModels":"All models","allSessions":"All sessions","clearHour":"Clear hour filter","selectedDay":"View all dates","exclusive":"Clear filters","more":"Load more","end":"All matching details shown","loading":"Reading local history…","verifying":"Syncing usage…","empty":"No usage in this range","emptyHint":"Try an earlier date range or select All history. You can also clear filters to see all recorded usage.","nogroup":"No usage matches these filters.","noMore":"No matching records.","snapshot":"Updated","filterCount":"Current filters","unfiltered":"All usage","reportCount":"reported calls","widthNote":"By local time zone · select a date to view one day","chartHint":"Select a date or hour to filter composition, models, sessions, and details together.","refreshHint":"Read committed usage reports again without changing session logs.","exportHint":"Export the details for the current filters. The file is a snapshot.","truncated":"For a long range, only the first 366 days are shown.","day":"Day","scope":"Current range","share":"Share of current total","missingNote":"Reports without native usage fields are not inferred or filled in.","missing":"Missing reports","malformed":"Malformed reports","overflow":"Unsafe totals","conflict":"Conflicting reports","unreadable":"Unreadable sessions","invalidTime":"Invalid timestamps","totalCheck":"Total tokens = input + cache read + cache write + output","qualityZero":"No excluded reports were found.","sourceNote":"Only session-owned events count. Inherited prefixes and log revisions are not double counted.","newSession":"Untitled session","emptyDay":"No usage on this date","openPanel":"Open the usage board","copyFailed":"Could not copy","copied":"Copied","timezoneLabel":"Time zone","hostStale":"Host has not loaded this plugin yet — fully quit and restart DeepSeek Harness","contextExpired":"Request context is stale: refresh the panel; if it persists, fully quit and restart DeepSeek Harness","sourceHelp":"Where the numbers come from","sourceBody":"Reads reported numeric usage from local DSH sessions. Nothing is uploaded and no model is called. Missing, malformed, unsafe or conflicting reports are not counted; raw prompts are never cached.","syncHelp":"About filters and export","syncBody":"Select a date or hour to update composition, models, sessions, and details together. Export includes the current selection. Changing the date range reads committed usage again.","copy":"Copy summary","copyHint":"Copy a Markdown summary of the current range (C)","vsPrev":"vs previous","kpiAvg":"Daily average","kpiPerCall":"Average per call","kpiHit":"Cache hit rate","kpiPeak":"Peak day","activeDays":"active days","insights":"Insights","insightsNote":"Derived locally from the current range — no model is called","insightCache":"Cache reuse","insightCacheBody":"About {p} of every 100 input-side tokens came from cache reads.","insightHour":"Peak hour","insightHourBody":"{v} tokens at peak, {p} of the current range.","insightModel":"Top model","insightModelBody":"{provider} · {p} of total · {n} reported calls","insightSession":"Heaviest session","insightSessionBody":"{p} of total · {n} tokens · {r} reported calls","calendar":"Activity calendar","calendarNote":"One cell per day · darker means more · select to filter","hmLess":"Less","hmMore":"More","cstatActive":"Active days","cstatStreak":"Longest streak","cstatWeekday":"Busiest weekday","streakUnit":"days","ma":"7-day average","privacy":"Local only · nothing leaves this machine","shortcutsHint":"Keys: R refresh · C copy · E export · 1–4 range"}; let lang='en'; const dict=()=>lang==='zh'?zh:en;
const setLang=v=>{lang=/^zh/i.test(v||'')?'zh':'en';};
const n=v=>new Intl.NumberFormat().format(Math.max(0,Number(v)||0));
const total=d=>['input','cacheRead','cacheWrite','output'].reduce((s,k)=>s+(d?.[k]||0),0);
const rate=(part,whole)=>whole>0?(part/whole*100).toFixed(1)+'%':'—';
const pct=(part,whole)=>whole>0?part/whole*100:0;
const pad=(n,w=2)=>String(n).padStart(w,'0');
const compact=v=>!Number.isFinite(v)?'—':v>=1e9?(v/1e9).toFixed(1)+'B':v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e3?(v/1e3).toFixed(1)+'K':n(v);
const date=(d,offset=0)=>new Date(Date.parse(d+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);
const tz=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';}catch{return 'UTC';}};
const today=()=>{try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz(),year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(Date.now()).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;}catch{return new Date().toISOString().slice(0,10);}};
function formatStamp(ms,tz,lang){if(typeof ms!=='number'||!Number.isFinite(ms)||ms<0||Number.isNaN(new Date(ms).getTime()))return String(ms);return new Intl.DateTimeFormat(lang==='zh'?'zh-CN':'en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(ms);}
function formatDate(day,lang){const s=String(day||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return s;if(!Number.isFinite(Date.parse(s+'T00:00:00Z')))return s;return lang==='zh'?s:new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'short'}).format(Date.parse(s+'T00:00:00Z'));}
const selectedDay=(d,v,t)=>d?`${t.day} · ${n(d.records||0)} ${t.reports} / ${t.total} ${n(d.total||0)}`:t.chartHint;
const sessionCount='sessions', reportCount='reports';
/* Browser transport. The native authenticated carrier, scoped attach and detail pages. */
function useUsageBoard({ rpc, language, t, factory, initial }) {
  const [view, setView] = useState(null), [notice, setNotice] = useState(''), [busy, setBusy] = useState(true);
  const [filter, setFilter] = useState(() => ({ ...initial, day: '', hour: null, model: '', session: '', more: false }));
  const [control, setControl] = useState(() => ({ from: initial.from, to: initial.to }));
  const [flash, setFlash] = useState('');
  const [syncing, setSyncing] = useState(false);
  const life = useRef(null), current = useRef(filter), epoch = useRef(0), serial = useRef(0), timezone = useRef(tz()), flashTimer = useRef(null);
  const doc = useMemo(() => {
    const c = crypto.randomUUID();
    return { version: 1, origin: '$local', store: '$profile', contextHash: '$local', installation: 1, epoch: c, timezone: timezone.current, today: today() };
  }, []);
  const q = (f, c, cursor = null) => {
    const [provider, model] = (f.model || '').split('\u001F');
    return { timezone: c.timezone, from: c.from, to: c.to, day: f.day || null, hour: f.hour, id: f.session || null,
      provider: provider || null, model: model || null, cursor, limit: 18, range: true, all: !!f.all };
  };
  /* A 404/405 on the channel means the host never mounted the RPC route:
     it is still running an older copy of index.js (Node caches plugin modules
     until the process exits). Say what to do instead of showing raw HTTP. */
  const explain = e => {
    const msg = e?.message || String(e);
    if (/transport failure.*HTTP (404|405)\b/.test(msg)) return t('hostStale') + ' (' + msg + ')';
    /* The host checks the attached context before answering view/scan; a stale
       host build or a stale tab lands here. Say what to do instead of a code. */
    if (/\busage\.contextExpired\b/.test(msg)) return t('contextExpired') + ' (' + msg + ')';
    return msg;
  };
  const attach = async (f, signal) => {
    const client = { ...doc, from: f.from, to: f.to };
    const r = await rpc.call('/usage-board', 'attach', { timezone: client.timezone, client }, signal);
    if (!r?.ok || !r.value?.accepted) throw Error(r?.error?.message || 'usage.stale');
    /* attach() clamps long ranges to 366 days; keep the clamped bounds so the
       follow-up view request matches the attached context. */
    return { ...client, from: r.value.from || client.from, to: r.value.to || client.to };
  };
  const scan = async (f, signal) => {
    const c = await attach(f, signal);
    const r = await rpc.call('/usage-board', 'scan', { timezone: c.timezone, client: c }, signal);
    if (!r?.ok) throw Error(r?.error?.message || 'usage.scanFailed');
    return c;
  };
  const load = async (f, opts = {}) => {
    if (life.current) life.current.abort('query');
    const run = new AbortController(); life.current = run; const id = ++serial.current;
    const signal = opts.caller ? AbortSignal.any([run.signal, opts.caller]) : run.signal;
    if (!opts.silent) setBusy(true);
    try {
      const c = await attach(f, signal);
      const r = await rpc.call('/usage-board', 'view', q(f, c, opts.cursor), signal);
      if (!r?.ok) throw Error(r?.error?.message || 'usage.viewFailed');
      if (serial.current !== id || signal.aborted) return;
      setView(v => opts.cursor && v?.recentNext && Array.isArray(r.value.recent) ? {
        ...r.value, days: v.days, hours: v.hours,
        recent: [...v.recent, ...r.value.recent.filter(x => !v.recent.some(y => y.sessionId === x.sessionId && y.seq === x.seq))],
      } : r.value);
      setNotice(r.value.error || '');
      return { c, value: r.value };
    } catch (e) {
      if (!signal.aborted && serial.current === id) setNotice(explain(e));
    } finally { if (!opts.silent && serial.current === id) setBusy(false); }
  };
  const refresh = async (f = current.current) => {
    const controller = new AbortController();
    setSyncing(true); setNotice('');
    try { await scan(f, controller.signal); await load(f, { silent: true, caller: controller.signal }); }
    catch (e) { if (!controller.signal.aborted) setNotice(explain(e)); }
    finally { if (!controller.signal.aborted) setSyncing(false); }
  };
  const query = async (patch = {}, more = false) => {
    const next = { ...current.current, ...patch, day: more ? current.current.day : '', more };
    if (Object.hasOwn(patch, 'day')) next.day = patch.day;
    if (Object.hasOwn(patch, 'hour')) next.hour = patch.hour;
    if (!more) next.session = patch.session || current.current.session || '';
    if (more) { if (!view?.recentNext) return; next.session = current.current.session; }
    if (next.from > next.to || !/^\d{4}-\d{2}-\d{2}$/.test(next.from) || !/^\d{4}-\d{2}-\d{2}$/.test(next.to)) { setNotice(t('stale')); return; }
    current.current = next; setFilter(next);
    /* Switching range or filters only asks for a view. Scanning is reserved for
       mount and explicit refresh, so preset clicks never re-read session logs;
       a clamped range is already reported by the view for display. */
    await load(next, { cursor: more ? view.recentNext : null, silent: Boolean(view) });
  };
  const onRange = () => {
    const f = { ...current.current, from: control.from, to: control.to, all: false };
    if (!f.from || !f.to || f.from > f.to || !/^\d{4}-\d{2}-\d{2}$/.test(f.from) || !/^\d{4}-\d{2}-\d{2}$/.test(f.to)) { setNotice(t('stale')); return; }
    void query({ from: f.from, to: f.to, all: false, hour: null });
  };
  const pickPreset = d => {
    const to = today(), from = d === 'all' ? '2000-01-01' : date(to, -(Number(d) - 1));
    setControl({ from, to }); void query({ from, to, all: d === 'all', day: '', hour: null });
  };
  useEffect(() => {
    const setup = new AbortController();
    void (async () => {
      try {
        /* Paint the cached snapshot first (one fast round trip), then verify
           the logs on disk in the background. Only a cold cache shows the
           skeleton while the first scan runs. */
        const first = await load(current.current, { silent: true, caller: setup.signal });
        if (setup.signal.aborted) return;
        if (!first?.value?.scannedAt) { setView(null); setBusy(true); }
        else setBusy(false);
        setSyncing(true);
        await scan(current.current, setup.signal);
        await load(current.current, { silent: true, caller: setup.signal });
      }
      catch (e) { if (!setup.signal.aborted) setNotice(explain(e)); }
      finally { if (!setup.signal.aborted) { setSyncing(false); setBusy(false); } }
    })();
    return () => { setup.abort('close'); if (life.current) life.current.abort('close'); if (flashTimer.current) clearTimeout(flashTimer.current); };
  }, []);
  const exportDetail = () => {
    try {
      const enc = x => { let s = String(x ?? ''); if (/^\s*[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
      const columns = [t('time') + ' (' + view.timezone + ')', t('session'), t('session') + ' ID', t('model'), t('input'), t('cacheRead'), t('cacheWrite'), t('output'), t('tokens')];
      const rows = view.recent.map(r => [formatStamp(r.ts, view.timezone, lang), r.title, r.sessionId, r.provider + ' / ' + r.model, r.input, r.cacheRead, r.cacheWrite, r.output, total(r)]);
      const csv = [columns, ...rows].map(row => row.map(enc).join(',')).join('\r\n');
      const a = document.createElement('a'), href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
      a.href = href; a.download = 'dsh-usage-' + initial.to + '.csv'; a.style.display = 'none'; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 1500);
    } catch { setNotice(t('saveFailed')); }
  };
  const say = msg => {
    setFlash(msg);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => { flashTimer.current = null; setFlash(''); }, 2200);
  };
  /* Markdown digest of the visible range — handy for pasting into chat, a PR
     or a weekly report. Built only from numbers already on screen. */
  const summaryText = () => {
    const v = view; if (!v || !v.ready) return '';
    const zh = /^zh/i.test(language || ''), lines = [];
    const range = v.range || { from: v.from, to: v.to };
    lines.push((zh ? '### DSH 用量看板 · ' : '### DSH usage board · ') + range.from + ' — ' + range.to);
    lines.push('');
    lines.push(`- **${t('total')}**: ${n(total(v))} (${n(v.records || 0)} ${t('reportCount')})`);
    lines.push(`- ${t('input')} / ${t('cacheRead')} / ${t('cacheWrite')} / ${t('output')}: ${n(v.input || 0)} / ${n(v.cacheRead || 0)} / ${n(v.cacheWrite || 0)} / ${n(v.output || 0)}`);
    const den = (v.input || 0) + (v.cacheRead || 0) + (v.cacheWrite || 0);
    if (den > 0) lines.push(`- ${t('hit')}: ${rate(v.cacheRead || 0, den)}`);
    const days = [...(v.days || [])].sort((a, b) => String(a.day).localeCompare(String(b.day))).filter(d => total(d) > 0);
    if (days.length) {
      const avg = total(v) / days.length, peak = days.reduce((a, b) => total(b) > total(a) ? b : a, days[0]);
      lines.push(zh ? `- 活跃日: ${n(days.length)} 天 · 日均: ${n(Math.round(avg))} tokens · 峰值: ${peak.day} (${n(total(peak))})` : `- Active days: ${n(days.length)} · Daily average: ${n(Math.round(avg))} tokens · Peak: ${peak.day} (${n(total(peak))})`);
    }
    const models = (v.models || []).slice(0, 3);
    if (models.length) lines.push(`- ${t('models')}: ` + models.map(m => `${m.model} ${rate(m.total, total(v))}`).join(' · '));
    const sessions = (v.sessions || []).slice(0, 3);
    if (sessions.length) lines.push(`- ${t('sessions')}: ` + sessions.map(s => `${s.title} (${n(s.total)})`).join(' · '));
    lines.push(`- ${t('timezoneLabel')}: ${v.timezone || timezone.current}`);
    return lines.join('\n');
  };
  const copySummary = async () => {
    try {
      const text = summaryText(); if (!text) return;
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      say(t('copied'));
    } catch { say(t('copyFailed')); }
  };
  /* Single-key shortcuts. Ignored while typing into the date fields. */
  useEffect(() => {
    const onKey = e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target, tag = el && el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (el && el.isContentEditable)) return;
      const key = String(e.key || '').toLowerCase();
      if (key === 'r') { e.preventDefault(); void refresh(current.current); }
      else if (key === 'c') { e.preventDefault(); void copySummary(); }
      else if (key === 'e') { e.preventDefault(); if (view && view.recent && view.recent.length) exportDetail(); }
      else if (key === '1' || key === '2' || key === '3' || key === '4') { e.preventDefault(); pickPreset(['7', '30', '90', 'all'][Number(key) - 1]); }
    };
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
  }, [view]);
  return factory({ t, lang, view, filter, control, setControl, sum: total(view), ready: !!view?.ready, issues: notice, busy, syncing,
    selectedModels: view?.models || [], selectedSessions: view?.sessions || [], noFilters: !filter.model && !filter.session && !filter.day && filter.hour === null,
    onRange, retargetPreset: pickPreset, handleView: refresh, exportDetail, copySummary, flash, setNotice, patch: query, fetchFilter: query, loadView: load,
    options: { dates: view?.dates || { min: null, max: null }, snap: view?.scannedAt ? formatStamp(view.scannedAt, view.timezone, lang) : '' } });
}

/* Presentation helpers. Read-only: every number is supplied by the host RPC payload. */
const ICONS = {
  refresh: ['M20 11a8 8 0 0 0-14.6-4.5L3 10', 'M3 4v6h6', 'M4 13a8 8 0 0 0 14.6 4.5L21 14', 'M21 20v-6h-6'],
  download: ['M12 3v12', 'm7 10 5 5 5-5', 'M5 16v4h14v-4'],
  close: ['m6 6 12 12', 'M18 6 6 18'],
  warn: ['M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z', 'M12 9v4', 'M12 17h.01'],
  chart: ['M4 20h16', 'M7 17v-5', 'M12 17V7', 'M17 17v-8'],
  copy: ['M11 9h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z', 'M5 15V6a2 2 0 0 1 2-2h9'],
  zap: ['M13 2 4 14h7l-1 8 9-12h-7l1-8Z'],
  pulse: ['M3 12h4l2-7 4 14 2-7h6'],
  layers: ['m12 3 9 5-9 5-9-5 9-5Z', 'M3 13l9 5 9-5'],
  clock: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7v5l3 2'],
  chat: ['M4 5h16v11H9l-5 4V5Z', 'M8 9h8', 'M8 12h5'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
};
const fill = (tpl, vars) => String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, (_, k) => (vars && k in vars ? vars[k] : ''));
const hitOf = d => { const den = (d?.input || 0) + (d?.cacheRead || 0) + (d?.cacheWrite || 0); return den > 0 ? (d.cacheRead || 0) / den : 0; };
const sumOf = a => (a || []).reduce((n, x) => n + (Number(x) || 0), 0);
function Svg({ name, size = 15 }) {
  return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }, (ICONS[name] || []).map(d => h('path', { key: d, d })));
}
/** Compact trend line used inside KPI cards. `max` pins the scale (hit rate: 1). */
function Sparkline({ values, tone = 'input', max = null }) {
  const vals = (values || []).map(v => Number.isFinite(v) ? Math.max(0, v) : 0);
  if (vals.length < 2) return h('span', { className: 'ub-spark is-flat ub-spark-' + tone, 'aria-hidden': true });
  const W = 120, H = 36, top = Math.max(...vals, max || 0, 1e-9), step = W / (vals.length - 1);
  const px = i => i * step, py = v => H - 3 - (v / top) * (H - 8);
  const line = vals.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)} ${py(v).toFixed(1)}`).join(' ');
  return h('svg', { className: 'ub-spark ub-spark-' + tone, viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': true },
    h('path', { className: 'ub-spark-area', d: `${line} L${W} ${H} L0 ${H} Z` }),
    h('path', { className: 'ub-spark-line', d: line, vectorEffect: 'non-scaling-stroke' }));
}
function Delta({ cur, prev, kind = 'pct' }) {
  if (!(prev > 0) || !Number.isFinite(cur)) return null;
  const diff = kind === 'pp' ? (cur - prev) * 100 : ((cur - prev) / prev) * 100;
  if (!Number.isFinite(diff)) return null;
  const flat = Math.abs(diff) < 0.05;
  const txt = Math.abs(diff) >= 100 && kind === 'pct' ? String(Math.round(Math.abs(diff))) : Math.abs(diff).toFixed(1);
  return h('span', { className: 'ub-delta ' + (flat ? 'is-flat' : diff > 0 ? 'is-up' : 'is-down') }, `${flat ? '→' : diff > 0 ? '↑' : '↓'} ${txt}${kind === 'pp' ? ' pp' : '%'}`);
}
function Kpis({ data, days, t, lang, sum, prev }) {
  const den = (data.input || 0) + (data.cacheRead || 0) + (data.cacheWrite || 0);
  /* KPI numbers follow the active scope; the sparkline keeps the full-range
     series as context even while a day or hour is selected. */
  const scopeDays = Array.isArray(data.scopeDays) && data.scopeDays.length ? [...data.scopeDays].sort((a, b) => String(a.day).localeCompare(String(b.day))) : days;
  const activeCount = Number.isFinite(data.activeDays) ? data.activeDays : scopeDays.filter(d => total(d) > 0).length;
  const avg = activeCount ? sum / activeCount : 0, per = data.records ? sum / data.records : 0, hit = den > 0 ? (data.cacheRead || 0) / den : 0;
  const peak = scopeDays.reduce((best, d) => total(d) > (best ? total(best) : -1) ? d : best, null);
  const pDen = prev ? (prev.input || 0) + (prev.cacheRead || 0) + (prev.cacheWrite || 0) : 0;
  const prevHit = pDen > 0 ? (prev.cacheRead || 0) / pDen : 0;
  const cards = [
    { key: 'avg', icon: 'zap', tone: 'input', label: t.kpiAvg, value: compact(Math.round(avg)), sub: `${n(Math.round(avg))} tokens · ${n(activeCount)} ${t.activeDays}`, spark: days.map(d => total(d)), delta: prev ? h(Delta, { cur: avg, prev: prev.activeDays ? prev.total / prev.activeDays : 0 }) : null },
    { key: 'per', icon: 'pulse', tone: 'cacheWrite', label: t.kpiPerCall, value: compact(Math.round(per)), sub: `${n(data.records || 0)} ${t.reportCount}`, spark: days.map(d => d.records ? total(d) / d.records : 0), delta: prev ? h(Delta, { cur: per, prev: prev.records ? prev.total / prev.records : 0 }) : null },
    { key: 'hit', icon: 'layers', tone: 'cacheRead', label: t.kpiHit, value: den > 0 ? rate(data.cacheRead || 0, den) : '—', sub: t.hitNote, spark: days.map(d => hitOf(d)), max: 1, delta: prev ? h(Delta, { cur: hit, prev: prevHit, kind: 'pp' }) : null },
    { key: 'peak', icon: 'calendar', tone: 'output', label: t.kpiPeak, value: peak ? formatDate(peak.day, lang) : '—', sub: peak ? `${compact(total(peak))} tokens · ${n(peak.records || 0)} ${t.reportCount}` : t.emptyDay, spark: days.map(d => total(d)), delta: null },
  ];
  return h('div', { className: 'ub-kpis' }, cards.map(c => h('div', { key: c.key, className: 'ub-kpi ub-kpi-' + c.key },
    h('div', { className: 'ub-kpi-head' },
      h('span', { className: 'ub-kpi-label' }, h('i', { className: 'ub-kpi-ico ub-kpi-ico-' + c.tone }, h(Svg, { name: c.icon, size: 13 })), c.label),
      c.delta && prev ? h('span', { 'data-tip': `${t.vsPrev} · ${prev.from} — ${prev.to}`, title: `${t.vsPrev} · ${prev.from} — ${prev.to}` }, c.delta) : null),
    h('strong', { className: 'ub-kpi-value' }, c.value),
    h('span', { className: 'ub-kpi-sub' }, c.sub),
    h(Sparkline, { values: c.spark, tone: c.tone, max: c.max || null }))));
}
function Trend({ days, t, onSelect, selected }) {
  const keys = ['input', 'cacheRead', 'cacheWrite', 'output'], width = 840, height = 248, left = 50, right = 16, top = 20, bottom = 34;
  const count = Math.max(1, days.length), plotW = width - left - right, peak = Math.max(1, ...days.map(d => total(d)));
  const magnitude = Math.pow(10, Math.floor(Math.log10(peak))), ceil = magnitude * Math.ceil(peak / magnitude);
  const y = v => top + (height - top - bottom) * (1 - v / ceil);
  /* A handful of days must not stretch one bar across the whole canvas: keep a
     comfortable fixed slot, centre the group and label the bar values. */
  const few = count <= 12;
  const slot = few ? Math.min(84, plotW / count) : plotW / count;
  const origin = few ? left + Math.max(0, (plotW - slot * count) / 2) : left;
  const bw = Math.min(slot * (few ? 0.5 : 0.62), few ? 44 : 64);
  const x = i => origin + slot * i;
  const every = few ? 1 : Math.max(1, Math.ceil(count / (count > 50 ? 7 : 12)));
  const ma = days.map((_, i) => { const s = Math.max(0, i - 6); let acc = 0; for (let j = s; j <= i; j++) acc += total(days[j]); return acc / (i - s + 1); });
  const maLine = ma.map((v, i) => `${i ? 'L' : 'M'}${(x(i) + slot / 2).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return h('div', { className: 'ub-chart-scroll' },
    h('svg', { className: 'ub-chart' + (few ? ' is-compact' : ''), viewBox: `0 0 ${width} ${height}`, style: { minWidth: count > 20 ? Math.max(560, count * 26) + 'px' : '0' }, role: 'group', 'aria-label': `${t.trend} · ${t.widthNote}` },
      h('g', { 'aria-hidden': true, className: 'ub-gridlines' }, [0, 1, 2, 3, 4].map(i => h('g', { key: i }, h('line', { x1: left, x2: width - right, y1: y(i * ceil / 4), y2: y(i * ceil / 4), className: i === 0 ? 'ub-baseline' : '' }), h('text', { x: left - 10, y: y(i * ceil / 4) + 3.5, textAnchor: 'end' }, compact(i * ceil / 4))))),
      days.map((d, i) => {
        let acc = 0; const active = selected === d.day, label = formatDate(d.day, lang), v = total(d);
        return h('g', { key: d.day, className: 'ub-day-bars' + (active ? ' is-active' : ''), tabIndex: 0, role: 'img', 'aria-label': `${label}: ${t.total} ${n(v)}, ${t.records} ${n(d.records)}`, 'aria-pressed': active,
          onClick: () => onSelect(active ? '' : d.day), onKeyDown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(active ? '' : d.day); } } },
          h('title', null, `${label} · ${t.total} ${n(v)} · ${t.records} ${n(d.records)}`),
          h('rect', { className: 'ub-day-hit', x: x(i) + slot * .08, y: top - 8, width: Math.max(4, slot * .84), height: height - top - bottom + 8, rx: 6 }),
          keys.map(k => { const a = acc; acc += d[k] || 0; return h('rect', { key: k, className: 'ub-fill-' + k, x: x(i) + (slot - bw) / 2, y: y(acc), width: bw, height: Math.max(0, y(a) - y(acc)), rx: Math.min(2.5, bw / 4) }); }),
          few && v > 0 ? h('text', { key: 'value', x: x(i) + slot / 2, y: Math.max(11, y(v) - 7), textAnchor: 'middle', className: 'ub-day-value' }, compact(v)) : null,
          i % every === 0 || active ? h('text', { key: 'label', x: x(i) + slot / 2, y: height - 10, textAnchor: 'middle', className: active ? 'ub-day-label-active' : '' }, label) : null);
      }),
      days.length >= 5 && h('g', { className: 'ub-ma', 'aria-hidden': true },
        h('path', { className: 'ub-ma-line', d: maLine, vectorEffect: 'non-scaling-stroke' }),
        h('circle', { className: 'ub-ma-dot', cx: x(days.length - 1) + slot / 2, cy: y(ma[ma.length - 1]), r: 3 }))));
}
function Hours({ data, selected, onSelect, t }) {
  const values = Array.isArray(data) && data.length === 24 ? data : Array(24).fill(0), peak = Math.max(1, ...values);
  if (!values.some(Boolean)) return h('p', { className: 'ub-muted' }, t.nogroup);
  return h('div', { className: 'ub-hours' },
    h('div', { className: 'ub-hours-grid' }, values.map((value, hour) => {
      const on = selected === hour;
      return h('button', { type: 'button', key: hour, className: 'ub-hour' + (value ? '' : ' is-empty') + (on ? ' is-active' : ''), disabled: value === 0, 'aria-pressed': on,
        title: `${pad(hour)}:00 · ${t.total} ${n(value)}`, 'aria-label': `${t.hour} ${pad(hour)}:00, ${t.total} ${n(value)}`, onClick: () => onSelect(on ? null : hour) },
        h('span', { className: 'ub-hour-value' }, compact(value)),
        h('span', { className: 'ub-hour-bar', 'aria-hidden': true }, h('i', { style: { height: value ? Math.max(4, value / peak * 100) + '%' : '0' } })),
        h('span', { className: 'ub-hour-tick' }, hour % 3 === 0 ? pad(hour) : ''));
    })));
}
function Copy({ label, value, note }) {
  const t = dict(), keys = ['input', 'cacheRead', 'cacheWrite', 'output'], sum = total(value);
  const hitDen = (value.input || 0) + (value.cacheRead || 0) + (value.cacheWrite || 0);
  return h('section', { className: 'ub-panel ub-panel-compose', 'aria-label': label },
    h('div', { className: 'ub-panel-head' }, h('div', null, h('h2', { className: 'ub-panel-title' }, label), note && h('p', { className: 'ub-panel-note' }, note))),
    h('div', { className: 'ub-compose', dir: 'ltr', role: 'img', 'aria-label': t.totalCheck }, keys.map(k => h('i', { key: k, className: 'ub-compose-' + k, style: { width: (value[k] || 0) > 0 ? Math.max(0.6, pct(value[k] || 0, sum)) + '%' : '0' }, title: `${t[k]} · ${n(value[k] || 0)}` }))),
    h('div', { className: 'ub-compose-kv' }, keys.map(k => h('div', { key: k }, h('span', null, h('i', { className: 'ub-dot ub-' + k }), t[k]), h('strong', null, n(value[k] || 0))))),
    h('div', { className: 'ub-compose-rates' },
      h('div', { key: 'hit', className: 'ub-rate-card' }, h('span', null, t.hit), h('strong', null, rate(value.cacheRead || 0, hitDen))),
      h('div', { key: 'share', className: 'ub-rate-card' }, h('span', null, t.share), h('strong', null, n(sum)))),
    h('p', { className: 'ub-chart-hint' }, t.hitNote));
}
function daySeq(from, to) {
  const a = Date.parse(String(from) + 'T00:00:00Z'), b = Date.parse(String(to) + 'T00:00:00Z');
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return [];
  const n = Math.round((b - a) / 86400000) + 1;
  if (n < 1 || n > 800) return [];
  return Array.from({ length: n }, (_, i) => new Date(a + i * 86400000).toISOString().slice(0, 10));
}
function monthLabel(day, lang) {
  if (lang === 'zh') return Number(day.slice(5, 7)) + '月';
  return new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(Date.parse(day + 'T00:00:00Z'));
}
function Heatmap({ days, from, to, selected, onSelect, t, lang }) {
  const seq = daySeq(from, to);
  if (!seq.length) return null;
  const map = new Map(days.map(d => [d.day, d])), peak = Math.max(1, ...days.map(d => total(d)));
  const offset = (new Date(seq[0] + 'T00:00:00Z').getUTCDay() + 6) % 7, cols = Math.ceil((offset + seq.length) / 7);
  const cell = cols <= 6 ? 26 : cols <= 12 ? 19 : cols <= 26 ? 14 : 10;
  const level = v => v <= 0 ? 0 : Math.min(4, 1 + Math.floor((v / peak) * 3.999));
  const cells = [], months = []; let lastMonth = '', lastLabel = -9;
  for (let c = 0; c < cols; c++) for (let r = 0; r < 7; r++) {
    const idx = c * 7 + r - offset;
    if (idx < 0 || idx >= seq.length) { cells.push(h('span', { key: c + ':' + r, className: 'ub-hm-cell is-pad', 'aria-hidden': true })); continue; }
    const d = seq[idx], rec = map.get(d), v = rec ? total(rec) : 0, on = selected === d, label = formatDate(d, lang);
    if (idx === 0 || d.slice(8) === '01') { const m = d.slice(0, 7); if (m !== lastMonth && c - lastLabel >= 3) { lastMonth = m; lastLabel = c; months.push(h('span', { key: m + ':' + c, className: 'ub-hm-month', style: { gridColumn: String(c + 1), gridRow: '1' } }, monthLabel(d, lang))); } }
    cells.push(h('button', { key: d, type: 'button', className: 'ub-hm-cell is-' + level(v) + (on ? ' is-active' : ''), disabled: v <= 0, 'aria-pressed': on, title: `${label} · ${t.total} ${n(v)} · ${t.records} ${n(rec && rec.records || 0)}`, 'aria-label': `${label}: ${t.total} ${n(v)}`, onClick: () => onSelect(on ? '' : d) }));
  }
  const wd = lang === 'zh' ? ['一', '', '三', '', '五', '', ''] : ['Mon', '', 'Wed', '', 'Fri', '', ''];
  return h('div', { className: 'ub-heat-scroll' },
    h('div', { className: 'ub-heat', style: { '--ub-cols': String(cols), '--ub-hm': cell + 'px' } },
      h('div', { className: 'ub-heat-months', 'aria-hidden': true }, months),
      h('div', { className: 'ub-heat-main' },
        h('div', { className: 'ub-heat-days', 'aria-hidden': true }, wd.map((x, i) => h('span', { key: i }, x))),
        h('div', { className: 'ub-heat-grid', role: 'group', 'aria-label': t.calendar }, cells))));
}
function CalendarPanel({ days, from, to, selected, onSelect, t, lang }) {
  const seq = daySeq(from, to), map = new Map(days.map(d => [d.day, d]));
  const totals = seq.map(d => { const r = map.get(d); return r ? total(r) : 0; });
  const active = totals.filter(v => v > 0).length;
  let streak = 0, run = 0; for (const v of totals) { run = v > 0 ? run + 1 : 0; if (run > streak) streak = run; }
  const weekday = new Array(7).fill(0);
  seq.forEach((d, i) => { weekday[(new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7] += totals[i]; });
  const busiest = weekday.reduce((b, v, i) => v > weekday[b] ? i : b, 0), weekSum = sumOf(weekday);
  const names = lang === 'zh' ? ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return h('section', { className: 'ub-panel ub-panel-calendar', 'aria-label': t.calendar },
    h('div', { className: 'ub-panel-head' },
      h('div', null, h('h2', { className: 'ub-panel-title' }, t.calendar), h('p', { className: 'ub-panel-note' }, t.calendarNote)),
      h('div', { className: 'ub-heat-legend', 'aria-hidden': true }, h('span', null, t.hmLess), [0, 1, 2, 3, 4].map(l => h('i', { key: l, className: 'ub-hm-cell is-' + l })), h('span', null, t.hmMore))),
    h('div', { className: 'ub-calendar-body' },
      h(Heatmap, { days, from, to, selected, onSelect, t, lang }),
      seq.length ? h('div', { className: 'ub-cstats' },
        h('div', { className: 'ub-cstat' }, h('span', null, t.cstatActive), h('strong', null, `${n(active)} / ${n(seq.length)}`), h('small', null, rate(active, seq.length))),
        h('div', { className: 'ub-cstat' }, h('span', null, t.cstatStreak), h('strong', null, `${n(streak)} ${t.streakUnit}`), h('small', null, rate(streak, seq.length))),
        h('div', { className: 'ub-cstat' }, h('span', null, t.cstatWeekday), h('strong', null, weekSum > 0 ? names[busiest] : '—'), h('small', null, weekSum > 0 ? rate(weekday[busiest], weekSum) : ''))) : null));
}
function Insights({ data, days, t, lang, sum }) {
  const hours = Array.isArray(data.hours) ? data.hours : [], hourSum = sumOf(hours);
  let peakHour = -1, peakVal = 0; hours.forEach((v, i) => { if ((v || 0) > peakVal) { peakVal = v || 0; peakHour = i; } });
  const den = (data.input || 0) + (data.cacheRead || 0) + (data.cacheWrite || 0), hit = den > 0 ? (data.cacheRead || 0) / den : 0;
  const models = data.models || [], sessions = data.sessions || [], topModel = models[0], topSession = sessions[0];
  const cards = [];
  if (den > 0) cards.push({ key: 'cache', icon: 'zap', tone: 'cacheRead', label: t.insightCache, value: rate(data.cacheRead || 0, den), desc: fill(t.insightCacheBody, { p: (Math.round(hit * 1000) / 10).toFixed(1) }) });
  if (peakHour >= 0 && peakVal > 0) cards.push({ key: 'hour', icon: 'clock', tone: 'input', label: t.insightHour, value: `${pad(peakHour)}:00–${pad((peakHour + 1) % 24)}:00`, desc: fill(t.insightHourBody, { v: compact(peakVal), p: rate(peakVal, hourSum) }) });
  if (topModel) cards.push({ key: 'model', icon: 'layers', tone: 'cacheWrite', label: t.insightModel, value: topModel.model, isText: true, desc: fill(t.insightModelBody, { provider: topModel.provider, p: rate(topModel.total, sum), n: n(topModel.records) }) });
  if (topSession) cards.push({ key: 'session', icon: 'chat', tone: 'output', label: t.insightSession, value: topSession.title, isText: true, desc: fill(t.insightSessionBody, { p: rate(topSession.total, sum), n: n(topSession.total), r: n(topSession.records) }) });
  if (!cards.length) return null;
  return h('section', { className: 'ub-panel ub-panel-insights', 'aria-label': t.insights },
    h('div', { className: 'ub-panel-head' }, h('div', null, h('h2', { className: 'ub-panel-title' }, t.insights), h('p', { className: 'ub-panel-note' }, t.insightsNote))),
    h('div', { className: 'ub-insights' }, cards.map(c => h('div', { key: c.key, className: 'ub-insight ub-insight-' + c.key },
      h('span', { className: 'ub-insight-ico ub-tone-' + c.tone }, h(Svg, { name: c.icon, size: 15 })),
      h('div', { className: 'ub-insight-body' },
        h('span', { className: 'ub-insight-label' }, c.label),
        h('strong', { className: 'ub-insight-value' + (c.isText ? ' is-text' : ''), title: String(c.value) }, c.value),
        h('p', { className: 'ub-insight-desc' }, c.desc))))));
}
function ViewRender({ view, filter, control, setControl, sum, ready, busy, syncing, issues, selectedModels, selectedSessions, noFilters, onRange:applyDates, retargetPreset: pickPreset, handleView: refresh, exportDetail: exportCsv, copySummary, flash, setNotice, patch, fetchFilter, options, lang }) {
  /* `t` arrives from the runtime as a translate function; the view builds its
     own dictionary binding for the `t.key` labels. */
  setLang(lang); const t=dict();
  const days=[...(view?.days||[])].sort((a,b)=>String(a.day).localeCompare(String(b.day)));
  const model=filter.model ? filter.model.split('\u001F') : [], value = view?.ready ? view : null;
  const data = value || {records:0,input:0,output:0,cacheRead:0,cacheWrite:0,verdicts:{}};
  const hasData=Boolean(value && (sum>0 || days.some(d=>total(d)>0))), quality=data.verdicts||{}, sessionInfo=selectedSessions.find(s=>s.id===filter.session);
  const qualityNames={missing:t.missing,malformed:t.malformed,overflow:t.overflow,conflict:t.conflict,unreadable:t.unreadable,invalidTime:t.invalidTime};
  const prev=data.previous&&data.previous.total>0?data.previous:null, comparable=Boolean(value&&prev&&!filter.day&&filter.hour===null);
  const rangeFrom=value?.range?.from||filter.from, rangeTo=value?.range?.to||filter.to;
  /* The trend keeps a continuous calendar axis for short ranges, so a quiet
     stretch reads as zero days rather than collapsing into one fat bar. */
  const spanDays=daySeq(rangeFrom,rangeTo);
  const trendDays=spanDays.length&&spanDays.length<=120&&spanDays.length>days.length
    ? (()=>{const m=new Map(days.map(d=>[d.day,d]));return spanDays.map(d=>m.get(d)||{day:d,total:0,records:0,input:0,output:0,cacheRead:0,cacheWrite:0});})()
    : days;
  return h('div',{className:'ub-page'}, h('div',{className:'ub-container'},
    h('header',{className:'ub-head'},
      h('div',{className:'ub-hero'},h('span',{className:'ub-eyebrow'},'DSH / USAGE'),h('h1',null,t.heading),h('p',{className:'ub-subtitle'},t.subtitle)),
      h('div',{className:'ub-actions'},
        h('button',{className:'ub-btn',type:'button',disabled:busy||syncing,title:`${t.refreshHint} (R)`,onClick:()=>refresh(filter)},h(Svg,{name:'refresh'}),t.refresh),
        h('button',{className:'ub-btn',type:'button',disabled:busy||!value,title:`${t.copyHint} (C)`,onClick:copySummary},h(Svg,{name:'copy'}),t.copy),
        h('button',{className:'ub-btn',type:'button',disabled:busy||!data.recent?.length,title:`${t.exportHint} (E)`,onClick:exportCsv},h(Svg,{name:'download'}),t.export))),
    h('div',{className:'ub-toolbar'},
      h('div',{className:'ub-date'},h('span',{className:'ub-fieldname'},t.range),['7','30','90','all'].map((d,i)=>{const label=d==='all'?t.all:t['preset'+d];return h('button',{key:d,type:'button',className:'ub-preset',title:`${label} (${i+1})`,disabled:busy,'aria-pressed':!filter.day&&(d==='all'?filter.all:filter.from===date(today(),-(Number(d)-1))&&filter.to===today()),onClick:()=>pickPreset(d)},label);})),
      h('div',{className:'ub-date-fields'},h('label',{className:'ub-date-field'},h('span',null,t.from),h('input',{type:'date',value:control.from,onChange:e=>setControl(v=>({...v,from:e.target.value}))})),h('span',{'aria-hidden':true},'—'),h('label',{className:'ub-date-field'},h('span',null,t.to),h('input',{type:'date',value:control.to,onChange:e=>setControl(v=>({...v,to:e.target.value}))})),h('button',{type:'button',className:'ub-btn primary',onClick:applyDates,disabled:busy||!control.from||!control.to||control.from>control.to},t.apply))),
    h('div',{className:'ub-status','role':'status','aria-live':'polite'},h('span',{className:'ub-status-live'},(busy||syncing||issues)&&h('i',{className:'ub-status-dot'+(issues&&!busy&&!syncing?' is-error':' is-busy')}),busy||syncing?t.verifying:issues?t.error:t.ready,value?.checked!=null&&` · ${n(value.checked||0)} ${t.count}`),h('span',{className:'ub-status-meta'},options?.snap||`${filter.from} — ${filter.to}`)),
    (busy||syncing)&&h('div',{className:'ub-progress','aria-label':t.verifying,role:'progressbar','aria-valuemin':0,'aria-valuemax':1,'aria-valuenow':1},h('i',{style:{width:'100%'}})),
    issues&&h('div',{className:'ub-notice',role:'alert'},h('span',null,h(Svg,{name:'warn',size:14}),h('span',null,issues)),h('button',{type:'button',className:'ub-btn quiet',onClick:()=>setNotice(''),'aria-label':t.dismiss},h(Svg,{name:'close',size:13}))),
    h('section',{className:'ub-overview','aria-label':noFilters?t.total:t.scope},
      h('div',{className:'ub-overview-lead'},
        h('div',{className:'ub-overview-top'},h('span',{className:'ub-overview-label'},noFilters?t.total:t.scope),comparable&&h('span',{className:'ub-overview-delta',title:`${t.vsPrev} · ${prev.from} — ${prev.to} · ${n(prev.total)} tokens`},h(Delta,{cur:sum,prev:prev.total}),h('small',null,t.vsPrev))),
        h('strong',{className:'ub-overview-value'+(value?'':' is-placeholder')},!value&&!issues?'—':compact(sum)),
        h('span',null,n(sum),' ',t.tokens),
        h('span',null,`${n(data.records||0)} ${t.reportCount} · ${n(selectedSessions.length)} ${t.count}`)),
      h('div',{className:'ub-metrics'},['input','cacheRead','cacheWrite','output'].map(k=>h('div',{key:k,className:'ub-metric ub-metric-'+k},h('span',{className:'ub-metric-label'},h('i',{className:'ub-dot ub-'+k}),t[k]),h('strong',null,n(data[k]||0)),h('span',{className:'ub-metric-track','aria-hidden':true},h('i',{className:'ub-track ub-'+k,style:{width:data[k]?Math.max(2,Math.min(100,pct(data[k]||0,sum)))+'%':'0'}})),h('small',null,rate(data[k],sum),' · ',compact(data[k]||0)))))),
    h('div',{className:'ub-scope'},h('span',null,noFilters?`${t.allModels} · ${t.allSessions}`:[model.length&&model.join(' / '),sessionInfo?.title,filter.day,filter.hour!==null&&pad(filter.hour)+':00'].filter(Boolean).join(' · ')),h('div',{className:'ub-scope-end'},h('span',null,`${filter.day||rangeFrom} — ${filter.day||rangeTo}`),!noFilters&&h('button',{type:'button',className:'ub-link',disabled:busy,onClick:()=>patch({model:'',session:'',day:'',hour:null})},t.exclusive))),
    busy&&!value?h('div',{className:'ub-loading','aria-label':t.loading},h('div',{className:'ub-skeleton ub-skeleton-overview'},h('i'),h('i'),h('i')),h('div',{className:'ub-skeleton ub-skeleton-panel'},h('i'),h('i'),h('i'),h('i')),h('div',{className:'ub-loading-row'},h('i'),h('span',null,t.loading))):value&&h(React.Fragment,null,
      hasData&&h(Kpis,{data,days:trendDays,t,lang,sum,prev:comparable?prev:null}),
      h('section',{className:'ub-panel ub-panel-trend','aria-label':t.trend},
        h('div',{className:'ub-panel-head'},h('div',null,h('h2',{className:'ub-panel-title'},t.trend),h('p',{className:'ub-panel-note'},t.widthNote)),h('div',{className:'ub-legend'},['input','cacheRead','cacheWrite','output'].map(k=>h('span',{key:k},h('i',{className:'ub-dot ub-'+k}),t[k])),days.length>=5&&h('span',{className:'ub-legend-ma'},h('i',{className:'ub-ma-key','aria-hidden':true}),t.ma))),
        !hasData?h('div',{className:'ub-empty'},h('span',{className:'ub-empty-icon'},h(Svg,{name:'chart',size:22})),h('strong',null,t.empty),h('p',null,t.emptyHint)):h(Trend,{days:trendDays,t,onSelect:d=>patch({day:d,hour:null}),selected:filter.day}),
        h('p',{className:'ub-chart-hint'},filter.day?`${filter.day} · ${t.selectedDay}`:t.chartHint)),
      h('div',{className:'ub-comparison'},
        h(Copy,{label:t.compose,value:data,note:t.outputNote}),
        h('section',{className:'ub-panel ub-panel-hours','aria-label':t.hour},
          h('div',{className:'ub-panel-head'},h('div',null,h('h2',{className:'ub-panel-title'},t.hour),h('p',{className:'ub-panel-note'},t.hourNote)),filter.hour!==null&&h('button',{type:'button',className:'ub-link',disabled:busy,onClick:()=>patch({hour:null})},t.clearHour)),
          h(Hours,{data:data.hours||Array(24).fill(0),selected:filter.hour,onSelect:hour=>patch({day:filter.day,hour:filter.hour===hour?null:hour}),t}))),
      hasData&&h('div',{className:'ub-duo'},
        h(CalendarPanel,{days,from:rangeFrom,to:rangeTo,selected:filter.day,onSelect:d=>patch({day:d,hour:null}),t,lang}),
        h(Insights,{data,days,t,lang,sum})),
      h('div',{className:'ub-split'},
        h('section',{className:'ub-panel ub-panel-models','aria-label':t.models},h('h2',{className:'ub-panel-title'},t.models),!selectedModels.length?h('p',{className:'ub-muted ub-pad'},t.nogroup):h('div',{className:'ub-model-list'},selectedModels.map(m=>{const key=m.provider+'\u001F'+m.model, chosen=filter.model===key;return h('button',{key,type:'button',className:'ub-model'+(chosen?' selected':''),'aria-pressed':chosen,disabled:busy,title:`${m.provider} / ${m.model}`,onClick:()=>patch({model:chosen?'':key})},h('span',{className:'ub-model-name'},m.model,h('small',null,m.provider)),h('span',{className:'ub-model-bar','aria-hidden':true},h('i',{style:{width:Math.max(1,pct(m.total,sum))+'%'}})),h('span',{className:'ub-model-value'},n(m.total),h('small',null,rate(m.total,sum))));}))),
        h('section',{className:'ub-panel ub-panel-sessions','aria-label':t.sessions},h('h2',{className:'ub-panel-title'},t.sessions),!selectedSessions.length?h('p',{className:'ub-muted ub-pad'},t.nogroup):h('div',{className:'ub-session-list'},selectedSessions.map(s=>h('button',{key:s.id,type:'button',className:'ub-session'+(filter.session===s.id?' selected':''),disabled:busy,'aria-pressed':filter.session===s.id,onClick:()=>patch({session:filter.session===s.id?'':s.id})},h('span',{className:'ub-session-name'},s.title,h('small',null,`${s.provider} / ${s.model} · ${n(s.records)} ${t.reportCount}`)),h('span',{className:'ub-session-value'},n(s.total),h('small',null,rate(s.total,sum)))))))),
      h('section',{className:'ub-panel ub-panel-detail','aria-label':t.detail},h('div',{className:'ub-panel-head'},h('div',null,h('h2',{className:'ub-panel-title'},t.detail),h('p',{className:'ub-panel-note'},t.detailNote)),h('button',{type:'button',className:'ub-btn',onClick:exportCsv,disabled:busy||!data.recent?.length},h(Svg,{name:'download',size:13}),t.exportDetail)),
        h('div',{className:'ub-table-scroll'},h('table',{className:'ub-table'},h('thead',null,h('tr',null,[t.time,t.session,t.model,t.input,t.cacheRead,t.cacheWrite,t.output,t.tokens].map((label,i)=>h('th',{key:String(i),scope:'col',className:i>=3?'num':''},label)))),h('tbody',null,data.recent?.map(r=>h('tr',{key:r.sessionId+'|'+r.seq},h('td',{className:'ub-time-cell'},formatStamp(r.ts,data.timezone,lang)),h('td',{className:'ub-row-session'},h('button',{type:'button',className:'ub-link',disabled:busy,onClick:()=>patch({session:r.sessionId}),title:t.filterCount},r.title)),h('td',null,r.model,h('small',{className:'ub-provider'},r.provider)),[r.input,r.cacheRead,r.cacheWrite,r.output].map((v,j)=>h('td',{key:j,className:'num'},n(v))),h('td',{key:'t',className:'num ub-strong'},n(total(r)))))))),
        !data.recent?.length&&h('p',{className:'ub-muted ub-pad'},busy?t.loading:t.noMore),
        h('div',{className:'ub-detail-foot'},h('span',null,`${n(data.recent?.length||0)} / ${n(data.detailTotal||0)} ${t.reportCount}`),data.recentNext?h('button',{type:'button',className:'ub-btn',onClick:()=>fetchFilter({},true),disabled:busy},t.more):data.recent?.length?h('span',null,t.end):null)),
      h('section',{className:'ub-panel ub-panel-quality ub-quality','aria-label':t.quality},h('div',{className:'ub-panel-head'},h('div',null,h('h2',{className:'ub-panel-title'},t.quality),h('p',{className:'ub-panel-note'},t.totalCheck)),h('span',{className:'ub-muted'},t.sourceNote)),h('div',{className:'ub-quality-cards'},Object.entries(quality).filter(([k,v])=>k in qualityNames&&v>0).map(([k,v])=>h('div',{key:k,className:'ub-q ub-q-'+k},h('span',null,h('i',{className:'ub-q-dot'}),qualityNames[k]),h('strong',null,n(v)))),Object.entries(quality).every(([k,v])=>!(k in qualityNames)||v===0)&&h('p',{className:'ub-muted'},t.qualityZero)))),
    h('footer',{className:'ub-footer'},
      h('span',null,`${t.timezoneLabel} · ${data.timezone || tz()}`),
      h('span',{className:'ub-footer-sep','aria-hidden':true}),
      h('span',null,t.privacy),
      h('span',{className:'ub-footer-sep','aria-hidden':true}),
      h('span',{className:'ub-footer-keys'},t.shortcutsHint))),
    flash&&h('div',{className:'ub-toast',role:'status','aria-live':'polite'},flash));
}


  function View(props) {
    try {
      const connection=props.connection, language=connection.locale.active;
      return useUsageBoard({rpc:connection.rpc,language,t:(key,params)=>globalThis.__usageTranslate(language,key,params),factory:board=>h(ViewRender,{...board,lang:/^zh/i.test(language)?'zh':'en'}),
        initial:{from:date(today(),-29),to:today(),all:false}});
    } catch(e) { return h('div',{role:'alert',className:'ub-page ub-container'},'Usage board: '+String(e)); }
  }
  const icon=({openPanel})=>h('svg',{role:'img','aria-label':'Usage board',onClick:openPanel,width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round'},h('path',{d:'M4 20h16M6 17v-5m5 5V5m6 12V9'}));
  return { name:NS, inject:['slots','connection','locale','layout'],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'usage-board: locales');
      const localize=ctx.locale.bind(NS);
      globalThis.__usageTranslate=(language,key,params)=>{
        lang=/^zh/i.test(language||'')?'zh':'en';
        const bundle=dict()[key];
        return typeof bundle==='string'?bundle:typeof params?.defaultValue==='string'?params.defaultValue:key;
      };
      ctx.effect(()=>ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:ID,order:3,label:()=>localize('panel'),locale:NS,inject:()=>({openPanel:()=>ctx.layout.selectPanel(ID)})},icon)),'usage-board: sidebar');
      ctx.effect(()=>ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:ID,locale:NS,inject:()=>({connection:{rpc:ctx.connection.rpc,locale:ctx.locale.getLocale()}})},View)),'usage-board: panel');
      ctx.effect(()=>{
        const url=URL.createObjectURL(new Blob([STYLE],{type:'text/css'})),link=document.createElement('link');
        link.rel='stylesheet';link.href=url;link.dataset.dshUsageBoard='entry';document.head.append(link);
        return ()=>{link.remove();URL.revokeObjectURL(url);};
      },'usage-board: styles');
    }
  };
 }
});
