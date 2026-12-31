import {readNativeLog} from './native-log.mjs';
import {parseLog,parseTitle} from '../lib/usage.js';
for(const p of process.argv.slice(2)) {
  const lines=readNativeLog(p),h=lines[0],events=lines.filter(e=>typeof e.seq==='number');
  const r=parseLog({events},h,{inherited:Number(lines.find(x=>x.type==='session/end-seed')?.inheritedEventCount||0)});
  console.log(JSON.stringify({id:h.id,header:Object.keys(h),createdAt:h.createdAt,version:h.version,cwd:h.cwd,title:parseTitle(events),titles:events.filter(x=>x.type==='session/title').slice(-1).map(x=>({seq:x.seq,data:x.data})),types:[...new Set(events.flatMap(x=>Object.keys(x.data||{})))],counts:r.rows.reduce((d,x)=>(d[x.status]=(d[x.status]||0)+1,d),{}),total:r.rows.filter(x=>x.status==='ready').reduce((d,x)=>d+x.input+x.output+x.cacheRead+x.cacheWrite,0)}));
}
