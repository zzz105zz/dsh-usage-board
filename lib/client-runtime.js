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
