import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { readNativeLog } from './native-log.mjs';
import { parseLog, aggregate, filtered, dayList, totalOf, nonneg } from '../lib/usage.js';
import { UsageBoard } from '../lib/core.js';
const at=Date.parse('2026-06-25T10:30:00Z'), start=Date.parse('2026-06-25T00:00:00Z');
const usage=(input=8,output=2,cacheRead=12,cacheWrite=3,extra={})=>({inputTokens:input,outputTokens:output,cacheReadTokens:cacheRead,cacheWriteTokens:cacheWrite,totalTokens:input+output+cacheRead+cacheWrite,...extra});
const msg=(seq,u=usage(),time=at,provider='p',model='m',extra={})=>({seq,type:'assistant/message',time,data:{usage:u,message:{source:{provider,model},content:[{type:'text',text:'private body'}],...extra}}});
const header=(id='native',version=4,createdAt=start)=>({id,version,createdAt,cwd:'D:\\demo',isSeeded:false,delegationDepth:0});
const fromLog=(events,cut=0,tz='UTC',h=header('native',4,Math.min(start,...events.map(e=>Number.isFinite(e.time)&&e.time>0?e.time:start))))=>aggregate({[h.id]:parseLog({events},h,{inherited:cut})},tz);
const range='UTC'; const date='2026-06-25'; const filter={from:date,to:date,day:null,hour:null,id:null,provider:null,model:null};
test('native counters, optional cache writes, reasonings and total mismatch',()=>{
 const r=parseLog({events:[msg(1,usage(100,20,50,5,{reasoningTokens:14,totalTokens:192}))]},header());
 assert.equal(totalOf(r.rows[0]),175); assert.equal(r.rows[0].records,1); assert.equal(r.rows[0].reasoning,14); assert.equal(r.rows[0].totalMismatch,1);
 const agg=aggregate({a:r},range); assert.equal(agg.total,175); assert.equal(agg.records,1); assert.equal(agg.models[0].records,1); assert.equal(agg.sessions[0].records,1);
 assert.equal(totalOf(parseLog({events:[msg(1,{inputTokens:7,outputTokens:2,cacheReadTokens:4,totalTokens:13})]},header()).rows[0]),13);
});
test('explicit inherited prefix, titles and request metadata',()=>{
 const es=[msg(0,usage()),{seq:1,type:'request/context',time:at,data:{provider:'q',model:'n'}},{seq:2,type:'session/title',time:at,data:{title:'A title'}},msg(4,usage(2,3,0,0))];
 const p=parseLog({events:es},header(),{inherited:3}); assert.equal(p.rows.reduce((a,r)=>a+r.records,0),1);
 assert.equal(aggregate({a:{...parseLog({events:es},header(),{inherited:3}),title:'A title'}},range).sessions[0].title,'A title'); assert.equal(fromLog(es).records,2);
});
test('malformed reports do not count as zero or abort valid reports',()=>{
 const bad=[undefined,'string',{},usage(-1),usage(1.5),usage('1'),usage(NaN),usage(2,1,8,2,{totalTokens:Number.MAX_SAFE_INTEGER+1}),usage(Number.MAX_SAFE_INTEGER,1,0,0,{totalTokens:Number.MAX_SAFE_INTEGER+1})];
 const es=[msg(1),...bad.map((u,i)=>msg(i+2,u)),msg(90,usage(1,2,3,4))];
 // msg(i+2, undefined) 命中默认参数 usage()，故合法报告是 25 + 25 + 10 = 60，其余 8 条为畸形诊断。
 const p=parseLog({events:es},header()); assert.equal(p.rows.filter(r=>r.records).length,3); assert.equal(p.invalid.filter(r=>['malformed','overflow','missing'].includes(r.status)).length,8); assert.ok(p.invalid.filter(r=>r.status==='malformed').length>=3); assert.ok(p.invalid.filter(r=>r.status==='overflow').length>=1);
 const agg=aggregate({native:p},range); assert.equal(agg.records,3); assert.equal(agg.total,60); assert.ok(agg.verdicts.overflow>=1); assert.equal(agg.verdicts.malformed+agg.verdicts.overflow,8);
 const attempt=msg(2);attempt.type='assistant/attempt';assert.equal(fromLog([attempt]).records,0);
});
test('colliding seq reports are excluded including their prior value',()=>{
 const a=msg(4); assert.equal(fromLog([a,{...a}]).records,0);
 assert.equal(fromLog([a,msg(4,usage(9,2,12,3))]).records,0);
 const b=msg(4,usage(),at,'other'); assert.equal(fromLog([a,b]).records,0);
 assert.equal(fromLog([a,b,msg(5)]).records,1);
});
test('calendar validation, timezone and DST use event instants',()=>{
 assert.deepEqual(dayList('2024-02-28','2024-03-01'),['2024-02-28','2024-02-29','2024-03-01']);
 assert.deepEqual(dayList('2026-02-30','2026-02-30'),[]);assert.deepEqual(dayList('2026-03-01','2026-02-28'),[]);assert.equal(dayList('2000-01-01','2026-12-30').length,0);
 const events=[msg(1,usage(),Date.parse('2026-03-08T04:59:00Z')),msg(2,usage(),Date.parse('2026-03-08T06:30:00Z')),msg(3,usage(),Date.parse('2026-03-08T07:30:00Z'))];
 const ny=fromLog(events,0,'America/New_York'); assert.equal(ny.total,75);
 const one=(f)=>{const t=Date.parse(f);return parseLog({events:[msg(1,usage(),t)]},header('native',4,Math.min(start,t))).rows[0].ts;};
 const q=(f,h)=>({...filter,timezone:'America/New_York',from:'2026-03-08',to:'2026-03-08',hour:h,...f});
 assert.equal(fromLog(events,0,'America/New_York').verdicts.invalidTime,0);
 const dayFilter=(at,hour,f={day:null})=>{const e=msg(1,usage(),at),p=parseLog({events:[e]},header('native',4,Math.min(start,at))),s={a:p};return filtered(s,q(f,hour),aggregate(s,'America/New_York').rows,'America/New_York').total;};
 // 日历与小时都按事件瞬时在 America/New_York 的本地时间切分：04:59Z 属于 3/7 23:59，不在 3/8 日历内。
 assert.equal(dayFilter(Date.parse('2026-03-08T04:59:00Z'),0),0,'no local hour 0 on 3/8');
 assert.equal(dayFilter(Date.parse('2026-03-08T04:59:00Z'),23,{day:null,from:'2026-03-07',to:'2026-03-08'}),25,'previous local day, hour 23');
 assert.equal(dayFilter(Date.parse('2026-03-08T06:30:00Z'),1),25,'repeated hour 1');
 assert.equal(dayFilter(Date.parse('2026-03-08T07:30:00Z'),3),25);
 assert.equal(one('2026-03-08T04:59:00Z'),Date.parse('2026-03-08T04:59:00Z'));
});
test('filters share full totals and cannot be reset by detail pages',()=>{
 const events=Array.from({length:45},(_,i)=>msg(i,usage(),at+i*1000,i%2?'p':'q',i%3?'m':'t'));
 const s={[header().id]:parseLog({events},header())}, a=aggregate(s,range);
 // 10:30Z 在 UTC 日历里是 10 点；45 条报告中 provider=p 且 model=m 的有 15 条，共 15×25=375。
 const all=filtered(s,{from:'2026-06-25',to:'2026-06-26',day:null,hour:null,id:null,provider:null,model:null},a.rows,range); assert.equal(all.total,1125);assert.equal(all.records,45);assert.equal(all.sessions.length,1);assert.equal(all.models.length,4);assert.equal(all.hours[10],1125);
 const only=filtered(s,{...filter,from:'2026-06-25',to:'2026-06-25',day:date,hour:10,provider:'p',model:'m',id:'native'},a.rows,range); assert.equal(only.total,375); assert.equal(only.records,15);
 const empty=filtered(s,{...filter,from:'2026-06-25',to:'2026-06-26',day:'2026-06-26'},a.rows,range); assert.equal(empty.total,0);
});
test('host lifecycle, trusted cache, validation, atomic save, and on-demand refresh',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'usage-board-test-')); const path=join(dir,'cache.json'); let reads=0;
 const log={session:header('native',4,at-1000),events:[msg(1,usage(1,2,3,4),at,'p','m',{content:[]}),msg(2,usage(2,3,4,5),at+1)],inheritedEventCount:0};
 const ctx={get:name=>name==='sessionQuery'?api:null};
 const api={filterSessions:async()=>[{header:header('native',4,at-1000),live:false,persisted:true}],readSession:async()=>{reads++;return structuredClone(log);},readTitle:async()=>'Saved title'};
 const c={timezone:range,from:date,to:date,today:date}; const b=new UsageBoard(ctx,{cachePath:path});
 try{
 await b.request({action:'attach',client:c});
 const v=await b.request({action:'scan',client:{...c},timezone:range});
 assert.equal(v.total,24); assert.equal(v.records,2); assert.equal(reads,1); assert.equal(v.error,null); assert.equal(v.sessions[0].title,'Saved title');
 const data=readFileSync(path,'utf8');assert.ok(!data.includes('private body'));assert.ok(!data.includes(c.dates));
 await b.request({action:'attach',client:c}); const again=await b.request({action:'scan',client:c,timezone:range});assert.equal(again.total,24);assert.equal(reads,2);
 const q={action:'view',client:c,timezone:range,from:date,to:date,day:null,hour:null,id:null,provider:null,model:null,all:false,cursor:0,limit:1,range:true};
 const first=await b.request(q);assert.equal(first.recent.length,1);assert.equal(first.recentMore,true);assert.equal(first.total,24);
 const p2=await b.request({...q,cursor:first.recentNext});assert.equal(p2.recent.length,1);assert.notEqual(p2.recent[0].seq,first.recent[0].seq);assert.equal(p2.recentMore,false);
 await assert.rejects(b.request({...q,day:'invalid'}),/invalidFilter/);await assert.rejects(b.request({...q,provider:'p'}),/invalidFilter/);
 b.dispose(); const b2=new UsageBoard(ctx,{cachePath:path});const c2={...c,from:'2026-06-01',to:'2026-06-30'};assert.equal((await b2.request({action:'attach',client:c2})).accepted,true);const re=await b2.request({...q,client:c2,from:c2.from,to:c2.to,range:false,all:true});assert.equal(re.total,24);
 b2.dispose(); const b3=new UsageBoard(ctx,{cachePath:path}); b3.load(range);assert.equal(b3.stats(range).total,24);
 } finally {rmSync(dir,{recursive:true,force:true});}
});
test('view keeps chart context, reports the previous period and honours all-history',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'usage-board-view-')), path=join(dir,'cache.json');
 const stamp=(d,h=10)=>Date.parse(`${d}T${String(h).padStart(2,'0')}:30:00Z`);
 // 每条 20 tokens（10 输入 + 2 输出 + 8 缓存读）
 const ev=(seq,d,h=10)=>({seq,type:'assistant/message',time:stamp(d,h),data:{usage:usage(10,2,8,0),message:{source:{provider:'p',model:'m'}}}});
 const h=header('native',4,stamp('2025-01-01')), events=[ev(1,'2025-12-01'),ev(2,'2026-12-02'),ev(3,'2026-12-03'),ev(4,'2026-12-03',15)];
 const api={filterSessions:async()=>[{header:h,live:false,persisted:true}],readSession:async()=>({session:h,events,inheritedEventCount:0}),readTitle:async()=>'T'};
 const b=new UsageBoard({get:name=>name==='sessionQuery'?api:null},{cachePath:path});
 const client={timezone:'UTC',from:'2026-12-01',to:'2026-12-04'};
 const view=(extra={})=>b.request({action:'view',client:{timezone:'UTC',from:client.from,to:client.to},timezone:'UTC',...client,day:null,hour:null,id:null,provider:null,model:null,all:false,cursor:null,limit:18,range:true,...extra});
 try{
  const attached=await b.request({action:'attach',client});
  assert.deepEqual({from:attached.from,to:attached.to},{from:client.from,to:client.to});
  await b.request({action:'scan',client,timezone:'UTC'});
  const base=await view();
  assert.equal(base.total,60); assert.equal(base.records,3);
  assert.deepEqual(base.days.map(d=>d.day).sort(),['2026-12-02','2026-12-03']);
  assert.equal(base.activeDays,2); assert.equal(base.scopeDays,null);
  assert.equal(base.previous.total,0); assert.equal(base.previous.from,'2026-11-27'); assert.equal(base.previous.to,'2026-11-30'); assert.equal(base.previous.activeDays,0);
  // 模型 / 会话筛选必须走通（曾因校验条件写反被一律拒绝）。
  const byModel=await view({provider:'p',model:'m'}); assert.equal(byModel.total,60); assert.equal(byModel.records,3);
  const otherModel=await view({provider:'p',model:'zzz'}); assert.equal(otherModel.total,0);
  const bySession=await view({id:h.id}); assert.equal(bySession.total,60);
  await assert.rejects(view({provider:'p'}),/invalidFilter/);
  await assert.rejects(view({model:'m'}),/invalidFilter/);
  // 选中某天后：趋势图保留完整日序列；KPI/明细按选中范围收敛。
  const d3=await view({day:'2026-12-03'});
  assert.equal(d3.total,40); assert.equal(d3.days.length,2); assert.equal(d3.activeDays,1);
  assert.deepEqual(d3.scopeDays.map(x=>x.day),['2026-12-03']); assert.equal(d3.hours[10],20); assert.equal(d3.hours[15],20);
  // 选中小时后：分时图仍展示当天完整分布；筛选后的合计只含该小时。
  const h15=await view({day:'2026-12-03',hour:15});
  assert.equal(h15.total,20); assert.equal(h15.days.length,2); assert.equal(h15.activeDays,1); assert.equal(h15.hours[10],20); assert.equal(h15.hours[15],20);
  // 环比取紧邻的等长周期（同模型/会话范围）。
  const c1={timezone:'UTC',from:'2026-12-03',to:'2026-12-03'};
  await b.request({action:'attach',client:c1}); await b.request({action:'scan',client:c1,timezone:'UTC'});
  const one=await b.request({action:'view',client:{timezone:'UTC',...c1},timezone:'UTC',...c1,day:null,hour:null,id:null,provider:null,model:null,all:false,cursor:null,limit:18,range:true});
  assert.equal(one.total,40); assert.equal(one.previous.from,'2026-12-02'); assert.equal(one.previous.total,20); assert.equal(one.previous.activeDays,1);
  // 全部历史：忽略 2000-01-01 的占位范围，按实际数据跨度统计，并允许继续按天筛选。
  const allClient={timezone:'UTC',from:'2000-01-01',to:'2026-12-31'};
  await b.request({action:'attach',client:allClient});
  const scanned=await b.request({action:'scan',client:allClient,timezone:'UTC'}); assert.equal(scanned.total,80);
  const all=(extra={})=>b.request({action:'view',client:{timezone:'UTC',from:allClient.from,to:allClient.to},timezone:'UTC',...allClient,day:null,hour:null,id:null,provider:null,model:null,all:true,cursor:null,limit:18,range:true,...extra});
  const full=await all();
  assert.equal(full.total,80); assert.equal(full.range.from,'2025-12-01'); assert.equal(full.range.to,'2026-12-03');
  assert.equal(full.days.length,3); assert.equal(full.previous,null);
  const oldDay=await all({day:'2025-12-01'});
  assert.equal(oldDay.total,20); assert.equal(oldDay.days.length,3); assert.equal(oldDay.activeDays,1);
  await assert.rejects(all({day:'2026-12-09'}),/invalidFilter/);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('scan reuses unchanged persisted sessions and re-reads changed or live ones',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'usage-board-scan-')), path=join(dir,'cache.json');
 const sid='session-inc-1', sessionsDir=join(dir,'sessions'), file=join(sessionsDir,'cwd',sid,'session.v4.jsonl.zstd');
 mkdirSync(join(sessionsDir,'cwd',sid),{recursive:true}); writeFileSync(file,'v1');
 const prev=process.env.DSH_SESSIONS_DIR; process.env.DSH_SESSIONS_DIR=sessionsDir;
 const h=header(sid,4,at-1000), events=[msg(1,usage(1,2,3,4)),msg(2,usage(1,2,3,4))];
 let reads=0, live=false, log={session:h,events,inheritedEventCount:0};
 const api={filterSessions:async()=>[{header:h,live,persisted:true}],readSession:async()=>{reads++;return structuredClone(log);},readTitle:async()=>'Title'};
 const ctx={get:name=>name==='sessionQuery'?api:null}, c={timezone:'UTC',from:date,to:date,today:date};
 const b=new UsageBoard(ctx,{cachePath:path});
 try{
  await b.request({action:'attach',client:c});
  const first=await b.request({action:'scan',client:{...c},timezone:'UTC'});
  assert.equal(reads,1); assert.equal(first.total,20);
  // Same bytes → cached rows are reused, readSession is not called again.
  await b.request({action:'scan',client:{...c},timezone:'UTC'});
  assert.equal(reads,1,'unchanged persisted session must not be re-read');
  // A new board loading the cache from disk keeps the revision and still skips.
  b.dispose();
  const b2=new UsageBoard(ctx,{cachePath:path});
  await b2.request({action:'attach',client:c});
  const warm=await b2.request({action:'scan',client:{...c},timezone:'UTC'});
  assert.equal(reads,1,'revision must survive the cache round-trip'); assert.equal(warm.total,20);
  // File grows → re-read and pick up the extra report.
  log={session:h,events:[...events,msg(3,usage(1,2,3,4),at+5)],inheritedEventCount:0};
  writeFileSync(file,'v1-longer');
  const changed=await b2.request({action:'scan',client:{...c},timezone:'UTC'});
  assert.equal(reads,2); assert.equal(changed.total,30);
  // Live sessions are always re-read even when the file did not change.
  live=true;
  await b2.request({action:'scan',client:{...c},timezone:'UTC'});
  assert.equal(reads,3);
  b2.dispose();
 } finally {
  if(prev===undefined)delete process.env.DSH_SESSIONS_DIR; else process.env.DSH_SESSIONS_DIR=prev;
  rmSync(dir,{recursive:true,force:true});
 }
});
test('real native session replay matches committed usage',()=>{
 const file=process.env.DSH_USAGE_SESSION;if(!file)return;
 const lines=readNativeLog(file),h=lines[0],events=lines.filter(e=>typeof e.seq==='number');
 const good=events.filter(e=>e.type==='assistant/message'&&e.data?.usage&&typeof e.data.usage.inputTokens==='number');
 // 缓存字段在原生报告里是可选的，缺省按 0 计（不推算）；其余计数键必须是安全非负整数。
 const sum=e=>{const u=e.data.usage;return u.inputTokens+u.outputTokens+(u.cacheReadTokens||0)+(u.cacheWriteTokens||0);};
 const p=parseLog({events},h); assert.ok(p.rows.some(r=>r.records));assert.equal(p.rows.filter(r=>r.records).length,good.length);
 assert.equal(p.rows.filter(r=>r.records).reduce((n,r)=>n+totalOf(r),0),good.reduce((n,e)=>n+sum(e),0));
});
