/* Rebuild the browser artifact from readable sources. Node 22+ only; no dependencies. */
import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const load=name=>{const source=read('locale/board-'+name+'.js').replace(/^export default\s*/,'').replace(/;\s*$/,'').trim();return vm.runInNewContext('('+source+')');};
const en=load('en'),zh=load('zh');
if(en.panel!=='Usage board'||zh.panel!=='用量看板')throw Error('Wrong locale file');
const helpers=[
  "const zh="+JSON.stringify(zh)+",en="+JSON.stringify(en)+"; let lang='en'; const dict=()=>lang==='zh'?zh:en;",
  "const setLang=v=>{lang=/^zh/i.test(v||'')?'zh':'en';};",
  "const n=v=>new Intl.NumberFormat().format(Math.max(0,Number(v)||0));",
  "const total=d=>['input','cacheRead','cacheWrite','output'].reduce((s,k)=>s+(d?.[k]||0),0);",
  "const rate=(part,whole)=>whole>0?(part/whole*100).toFixed(1)+'%':'—';",
  "const pct=(part,whole)=>whole>0?part/whole*100:0;",
  "const pad=(n,w=2)=>String(n).padStart(w,'0');",
  "const compact=v=>!Number.isFinite(v)?'—':v>=1e9?(v/1e9).toFixed(1)+'B':v>=1e6?(v/1e6).toFixed(1)+'M':v>=1e3?(v/1e3).toFixed(1)+'K':n(v);",
  "const date=(d,offset=0)=>new Date(Date.parse(d+'T12:00:00Z')+offset*86400000).toISOString().slice(0,10);",
  "const tz=()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';}catch{return 'UTC';}};",
  "const today=()=>{try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:tz(),year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(Date.now()).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;}catch{return new Date().toISOString().slice(0,10);}};",
  "function formatStamp(ms,tz,lang){if(typeof ms!=='number'||!Number.isFinite(ms)||ms<0||Number.isNaN(new Date(ms).getTime()))return String(ms);return new Intl.DateTimeFormat(lang==='zh'?'zh-CN':'en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(ms);}",
  "function formatDate(day,lang){const s=String(day||'');if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(s))return s;if(!Number.isFinite(Date.parse(s+'T00:00:00Z')))return s;return lang==='zh'?s:new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'short'}).format(Date.parse(s+'T00:00:00Z'));}",
  "const selectedDay=(d,v,t)=>d?`${t.day} · ${n(d.records||0)} ${t.reports} / ${t.total} ${n(d.total||0)}`:t.chartHint;"
,"const sessionCount='sessions', reportCount='reports';"].join('\n');
const style=read('style.css').replaceAll('</style','<\\/style').replaceAll('`','\\`').replaceAll('${','\\${');
const render=read('lib/client-view.js').replace('function View(','function ViewRender(').replaceAll('h(React.Fragment,','h(React.Fragment,');
if(!render.includes('function ViewRender(')||/<\/style/.test(style))throw Error('View or stylesheet invalid');
const build=[`const STYLE=\`${style}\`;`,helpers,read('lib/client-runtime.js'),render].join('\n');
/* Always rebuild from the checked-in entry template; client.js is a pure artifact. */
const entry=read('lib/client-entry.js');
if(!entry.includes('__BUILD__;'))throw Error('Client entry template is missing its build placeholder');
const body=entry.replace('__BUILD__;',build);
writeFileSync(new URL('client.js',import.meta.url),body);
new vm.Script(body);
console.log(`Built client.js (${Buffer.byteLength(body)} bytes, ${Object.keys(en).length} locale keys)`);
