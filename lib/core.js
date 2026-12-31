/** Local accounting over native session reports. No writes to logs, no external requests. */
import {readFileSync,statSync,readdirSync} from 'node:fs';
import {writeFile,copyFile,mkdir,rename,unlink} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {homedir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {aggregate,filtered,dayList,calendar,parseLog,parseTitle,payloadOf,nonneg,zero,COUNTS,CACHE_VERSION,hourOf} from './usage.js';
export {CACHE_VERSION} from './usage.js';
export const CACHE_FILE='usage-board-cache.json';
/** On-disk revision ("size:mtimeMs") of every persisted session log. Only used
    to skip re-reading sessions whose stored bytes have not changed; an unknown
    layout simply yields no entry and falls back to a full read. */
function sessionRevisions(){
  const root=process.env.DSH_SESSIONS_DIR||join(homedir(),'.dsh','sessions'), map=new Map();
  let dirs;try{dirs=readdirSync(root,{withFileTypes:true});}catch{return map;}
  for(const d of dirs){
    if(!d.isDirectory())continue;
    let subs;try{subs=readdirSync(join(root,d.name),{withFileTypes:true});}catch{continue;}
    for(const s of subs){
      if(!s.isDirectory()||map.has(s.name))continue;
      for(const name of ['session.v4.jsonl.zstd','session.v4.jsonl']){
        try{const st=statSync(join(root,d.name,s.name,name));if(st.isFile()){map.set(s.name,st.size+':'+Math.trunc(st.mtimeMs));break;}}catch{}
      }
    }
  }
  return map;
}
const abort=()=>Object.assign(new Error('usage.cancelled'),{name:'AbortError'});
const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&dayList(s,s,Infinity).length===1;
const isTime=n=>Number.isSafeInteger(n)&&n>0&&n<=8640000000000000;
const str=(s,n)=>typeof s==='string'&&s.length<=n;
const validCache=cache=>{
  if(!cache||cache.version!==CACHE_VERSION||!isTime(cache.savedAt)||!str(cache.context,100)||!cache.sessions||typeof cache.sessions!=='object'||Array.isArray(cache.sessions))return false;
  try{new Intl.DateTimeFormat('en-US',{timeZone:cache.context||'UTC'}).format(0);}catch{return false;}
  return Object.values(cache.sessions).every(s=>{
    if(!s||s.status!=='ready'||s.unreadable||!Array.isArray(s.rows)||!Array.isArray(s.invalid)||!str(s.title,150)||!str(s.provider,320)||!str(s.model,320)||s.provider.length>300||s.model.length>300||!isTime(s.createdAt)||!nonneg(s.cut)||!nonneg(s.eventCount))return false;
    const seen=new Set();
    for(const r of s.rows){
      if(!r||seen.has(r.seq)||!nonneg(r.seq))return false;seen.add(r.seq);
      if(r.status==='title'){if(!str(r.v,150))return false;continue;}
      if(!COUNTS.every(k=>nonneg(r[k]))||!Number.isSafeInteger(r.input+r.output+r.cacheRead+r.cacheWrite))return false;
      if(r.status==='conflict'){if(r.payload!==null||COUNTS.some(k=>r[k]!==0))return false;continue;}
      if(!['ready','invalidTime'].includes(r.status)||r.payload!==payloadOf(r)||!str(r.provider,320)||!str(r.model,320))return false;
      if(r.status==='ready'&&(!isTime(r.ts)||r.records!==1))return false;
      if(r.status==='invalidTime'&&(r.ts||r.records||r.totalMismatch||r.cacheOverflow||r.validTime!==Number(r.input+r.output+r.cacheRead+r.cacheWrite>0)))return false;
    }
    return s.invalid.every(r=>!r.conflict&&['conflict','missing','malformed','overflow','attempt'].includes(r.status)&&nonneg(r.seq)&&isTime(r.ts)&&str(r.provider,320)&&str(r.model,320)&&COUNTS.every(k=>r[k]===0));
  });
};
/** A filter is evaluated in full before the detail list is capped. */
export class UsageBoard{
  constructor(ctx,{cachePath,now=()=>Date.now()}){
    this.ctx=ctx;this.cachePath=cachePath;this.now=now;this.state={version:CACHE_VERSION,sessions:{}};this.version=0;this.savedAt=0;
    this.error=null;this.scanning=null;this.promise=null;this.writes=Promise.resolve();this.loaded=false;this.disposed=false;this.attached=null;this.memo=new Map();
  }
  dispose(){this.disposed=true;}
  directory(){return this.ctx.get?.('profileContext')?.dir||process.env.DSH_PROFILE_DIR||'local';}
  load(tz){
    if(this.loaded)return;this.loaded=true;
    try{const v=JSON.parse(readFileSync(this.cachePath,'utf8'));if(!validCache(v)||v.context&&v.context!==tz){this.error='usage.cacheInvalid';return;}this.state={version:CACHE_VERSION,sessions:v.sessions};this.savedAt=v.savedAt;this.version++;}catch(e){if(e.code!=='ENOENT')this.error=e instanceof SyntaxError?'usage.cacheInvalid':'usage.cacheCorrupt';}
  }
  async save(){
    if(this.disposed)return;
    const data=JSON.stringify({version:CACHE_VERSION,context:this.attached?.timezone||'',savedAt:this.savedAt,sessions:this.state.sessions});
    const pending=this.writes.then(async()=>{
      if(this.disposed)return;
      try{if(['usage.cacheInvalid','usage.cacheCorrupt'].includes(this.error))await copyFile(this.cachePath,this.cachePath+'.invalid');}catch(e){if(e.code!=='ENOENT')throw e;}
      await mkdir(dirname(this.cachePath),{recursive:true});const f=`${this.cachePath}.${process.pid}.${randomUUID()}.tmp`;
      try{await writeFile(f,data,{encoding:'utf8',flag:'wx'});await rename(f,this.cachePath);}catch(e){try{await unlink(f);}catch{}throw e;}
    });this.writes=pending.catch(()=>{});
    try{await pending;}catch{this.error='usage.cacheWriteFailed';}
  }
  validate(client,tz=client?.timezone){
    if(!client||typeof client!=='object'||!isDate(client.from)||!isDate(client.to)||client.from>client.to||!str(tz,100)||!tz)throw Error('usage.badRequest');
    const r=calendar(client.from,client.to,366);if(!r)throw Error('usage.badRequest');let today;
    try{new Intl.DateTimeFormat('en-US',{timeZone:tz}).format(0);const f=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'});const p=Object.fromEntries(f.formatToParts(this.now()).map(v=>[v.type,v.value]));today=`${p.year}-${p.month}-${p.day}`;}catch{throw Error('usage.badRequest');}
    return {...r,timezone:tz,today,origin:this.directory()};
  }
  info(c){return {version:CACHE_VERSION,from:c.from,to:c.to,timezone:c.timezone,today:c.today,status:this.scanning?'loading':this.error?'partial':'ready',error:this.error,scannedAt:this.savedAt||null,scanning:!!this.scanning,cacheOnly:false,matched:this.scanning?.list.length||this.scanned,checked:this.scanning?.index||this.scanned};}
  get scanned(){return Object.values(this.state.sessions).filter(s=>!s.unreadable).length;}
  stats(tz){const k=tz+'|'+this.version;if(!this.memo.has(k))this.memo.set(k,aggregate(this.state.sessions,tz));return this.memo.get(k);}
  public(c,stat){return {...this.info(c),...stat,ready:true};}
  summary(c){this.load(c.timezone);return this.public(c,this.stats(c.timezone));}
  scope(c,stat,filter){
    const allRows=stat.rows;
    const tmp=allRows.filter(r=>!filter.id||r.id===filter.id).filter(r=>filter.provider===null||r.provider===filter.provider&&r.model===filter.model);
    const results=filtered(this.state.sessions,{...filter,timezone:c.timezone},tmp,c.timezone);
    /* aggregate() already stamped every row with its local day for this time
       zone; only the hour is derived here. */
    const dates=new Set(dayList(filter.from,filter.to,Infinity));
    const rows=tmp.filter(r=>dates.has(r.day)&&(filter.day===null||r.day===filter.day)&&(filter.hour===null||Number(hourOf(r.ts,c.timezone))===filter.hour)).sort((a,b)=>b.ts-a.ts||a.id.localeCompare(b.id)||b.seq-a.seq);
    return {results,rows,session:filter.id,tmp};
  }
  async attach(client){
    const c=this.validate(client);this.load(c.timezone);
    if(this.scanning&&(this.scanning.origin!==c.origin||this.attached?.timezone!==c.timezone))return {accepted:false,busy:true};
    this.attached=c;return {accepted:true,from:c.from,to:c.to};
  }
  async request(req){
    if(!req||typeof req!=='object'||!['attach','scan','view'].includes(req.action))throw Error('usage.badRequest');
    if(req.client?.signal?.aborted)throw abort();
    if(req.action==='attach')return this.attach(req.client);
    const c=this.attached;if(!c||req.timezone!==c.timezone||req.client?.timezone!==c.timezone)throw Error('usage.contextExpired');
    if(req.action==='scan')return this.scan(c);
    const q=req;
    let {from=null,to=null,day=null,hour=null,id=null,provider=null,model=null,all=false}=q;
    if(q.day==='')q.day=null;
    if(q.provider==='')q.provider=null;
    if(q.model==='')q.model=null;
    if(q.id==='')q.id=null;
    if((provider===null)!==(model===null)||provider!==null&&(!str(provider,300)||!str(model,300)||!provider||!model)||hour!==null&&(!nonneg(hour)||hour>23))throw Error('usage.invalidFilter');
    if(id!==null&&(!str(id,200)||!Object.hasOwn(this.state.sessions,id))||((from===null)!==(to===null))||from!==null&&(!isDate(from)||!isDate(to)||from>to))throw Error('usage.invalidFilter');
    const stat=this.stats(c.timezone);
    /* "All history" ignores the padded 2000-01-01 request range — attach()
       clamps ranges to 366 days — and spans the recorded data instead. Day and
       hour filters still apply within that span. */
    const allRange=all&&id===null&&provider===null&&model===null;
    let a,b;
    if(allRange){a=stat.dates.min||c.from;b=stat.dates.max||c.to;}
    else{const r=calendar(from??c.from,to??c.to,366);if(!r)throw Error('usage.invalidFilter');a=r.from;b=r.to;}
    if(a>b||day!==null&&(!isDate(day)||day<a||day>b))throw Error('usage.invalidFilter');
    const range={from:a,to:b,day,hour,id,provider,model};
    const offset=Number.isSafeInteger(q.cursor)&&q.cursor>=0?q.cursor:0;
    const limit=Number.isSafeInteger(q.limit)&&q.limit>=1?Math.min(q.limit,100):18;
    const {results,rows,session,tmp}=this.scope(c,stat,{...range,timezone:c.timezone});
    const win={from:a,to:b,day:null,hour:null,id,provider,model,timezone:c.timezone};
    /* The charts keep their full context while a day or hour is selected, so
       clicking a bar highlights it instead of collapsing the series. */
    const wide=day!==null||hour!==null?filtered(this.state.sessions,win,tmp,c.timezone):results;
    const hourly=hour===null?results.hours:day===null?wide.hours:filtered(this.state.sessions,{...win,day},tmp,c.timezone).hours;
    /* Equal-length window immediately before the current one, same model/session scope. */
    let previous=null;
    try{
      const lo=Date.parse(a+'T00:00:00Z'),hi=Date.parse(b+'T00:00:00Z');
      if(Number.isFinite(lo)&&Number.isFinite(hi)&&hi>=lo){
        const span=Math.round((hi-lo)/86400000)+1;
        if(span>=1&&span<=366){
          const pTo=new Date(lo-86400000).toISOString().slice(0,10),pFrom=new Date(lo-span*86400000).toISOString().slice(0,10);
          const p=filtered(this.state.sessions,{...win,from:pFrom,to:pTo,day:null},tmp,c.timezone);
          previous={from:pFrom,to:pTo,activeDays:p.days.length,...p.sums};
        }
      }
    }catch{previous=null;}
    const summary=allRange&&q.range===false;
    return {...this.public(c,stat),...results.sums,records:results.sums.records,input:results.sums.input,output:results.sums.output,cacheRead:results.sums.cacheRead,cacheWrite:results.sums.cacheWrite,days:wide.days,hours:hourly,models:summary?(session?results.models:stat.models):results.models,sessions:summary?(id?results.sessions:stat.sessions):results.sessions,selectedDay:day,latestDay:stat.dates.max||null,range:summary?{...range,from:a,to:b}:range,previous,activeDays:results.days.length,scopeDays:day!==null||hour!==null?results.days:null,
      detailed:q.range===true,recent:rows.slice(offset,offset+limit).map(r=>({...r,total:r.total??r.input+r.output+r.cacheRead+r.cacheWrite})),detailTotal:rows.length,recentMore:offset+limit<rows.length,recentNext:offset+limit<rows.length?offset+limit:null};
  }
  async scan(c){
    if(!this.promise)this.promise=(async()=>{
      /* Cordis only exposes ctx.<service> to fibers that declare it in `inject`.
         `get` reads the same service store without that requirement, so the scan
         works no matter which services the plugin entry declared. */
      const api=this.ctx.get?.('sessionQuery');if(!api){this.error='usage.noSource';return;}
      let raw;try{raw=await api.filterSessions([{kind:'availability',values:['persisted','live']}]);}catch{this.error='usage.listFailed';return;}
      const ids=new Set(),list=[],live=new Set();for(const r of raw||[]){const h=r?.header;if(!h||!isTime(h.createdAt)||h.isSeeded||h.origin==='subagent'||!str(h.id,200)||!h.id||typeof h.version!=='number'||!nonneg(h.version)||ids.has(h.id)||!str(h.cwd,40000))continue;ids.add(h.id);list.push(h);if(r.live)live.add(h.id);}
      const current=this.scanning={origin:c.origin,timezone:c.timezone,list,index:0};
      let next={version:CACHE_VERSION,sessions:{}};
      const revisions=sessionRevisions();
      for(const h of list){
        const prior=this.state.sessions[h.id],rev=revisions.get(h.id);
        /* An unchanged persisted session keeps its parsed rows: no decompress,
           no JSON parse and no re-hash. Live sessions are always re-read. */
        if(prior&&prior.status==='ready'&&prior.unreadable!==true&&rev&&prior.revision===rev&&!live.has(h.id)&&prior.createdAt===h.createdAt){
          next.sessions[h.id]=prior;
        }else{
          let log;try{log=await api.readSession(h.id);}catch{log=null;}
          try{if(log?.session?.id!==h.id||log.session.version!==h.version||log.session.createdAt!==h.createdAt||!Array.isArray(log.events))throw Error('Invalid log');const p=parseLog(log,h,{inherited:log.inheritedEventCount});const t=typeof api.readTitle==='function'?await api.readTitle(h.id):undefined;next.sessions[h.id]={...p,status:'ready',title:parseTitle(t?[{seq:0,type:'session/title',data:{title:typeof t==='string'?t:t.title??t.text??t.value}}]:log.events)?.v||h.id,eventCount:log.events.length,revision:rev||null};}catch{next.sessions[h.id]={status:'unreadable',unreadable:true,rows:[],invalid:[],eventCount:0,title:h.id,provider:'',model:'',cut:0,createdAt:h.createdAt,revision:null};}
        }
        current.index++;if(current.index%3===0||current.index===list.length){this.state=next;this.version++;next={version:CACHE_VERSION,sessions:{...this.state.sessions}};}
      }
      this.state=next;this.version++;
      this.savedAt=this.now();this.scanning=null;await this.save();
    })().finally(()=>{this.promise=null;});await this.promise;return this.summary(c);
  }
}
