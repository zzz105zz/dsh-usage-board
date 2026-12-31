import { join } from 'node:path';
import { homedir } from 'node:os';
import { UsageBoard, CACHE_VERSION, CACHE_FILE } from './lib/core.js';
export const name='dsh-usage-board';
export const inject=['connection'];

/** Authenticated DSH RPC. Original logs are read via the native query service, never modified. */
export function apply(ctx){
  /* The desktop host passes the profile dir on argv, not through DSH_PROFILE_DIR.
     Keep the RPC channel alive even when profileContext is unavailable: a missing
     cache path is recoverable, an unregistered channel leaves the UI spinning. */
  const dir=ctx.get('profileContext')?.dir||process.env.DSH_PROFILE_DIR||join(homedir(),'.dsh','profiles','desktop');
  const cachePath=join(dir,CACHE_FILE);
  let board;
  try{board=new UsageBoard(ctx,{cachePath});}catch(e){ctx.logger?.warn?.('Usage board inactive: %s',e?.message||e);return;}
  ctx.effect(()=>()=>board.dispose(),'usage-board: lifecycle');

  const handler=async(endpoint,payload,signal)=>{
    try{
      if(!['attach','scan','view'].includes(endpoint)||!payload||typeof payload!=='object'||Array.isArray(payload))throw Error('usage.badRequest');
      const keys=endpoint==='view'?['timezone','from','to','day','hour','id','provider','model','all','cursor','limit','range']:['timezone','client'];
      if(Object.keys(payload).some(k=>!keys.includes(k)))throw Error('usage.badRequest');
      const client=endpoint==='view'
        ? {timezone:payload.timezone,from:payload.from,to:payload.to,signal}
        : {...(payload.client&&typeof payload.client==='object'?payload.client:{}),signal};
      if(endpoint!=='view'&&(!client.timezone||!client.from||!client.to))throw Error('usage.badRequest');
      if(endpoint==='view'&&(!Object.hasOwn(payload,'timezone')||!Object.hasOwn(payload,'from')||!Object.hasOwn(payload,'to')))throw Error('usage.badRequest');
      const action=endpoint;
      const value=await board.request({action,client,timezone:payload.timezone??board.attached?.timezone,from:payload.from??board.attached?.from,to:payload.to??board.attached?.to,day:payload.day??null,hour:payload.hour??null,id:payload.id??null,provider:payload.provider??null,model:payload.model??null,all:payload.all===true,cursor:payload.cursor??null,limit:payload.limit??18,range:payload.range??true});
      return {ok:true,value};
    }catch(e){ctx.logger?.warn?.('Usage board request failed: %s', e?.stack||e); return {ok:false,error:{code:e?.name==='AbortError'?'usage-board/cancelled':'usage-board/failed',message:e?.message||String(e),details:{version:CACHE_VERSION}}};}
  };

  /* Connection.rpc.handle mounts the HTTP route with the CALLER's context as
     owner: the Connection service binds this.ctx to the accessing scope (its
     Service tracker has property 'ctx'), and that scope must have injected
     webServer or register() throws "connection: RPC channels require a
     WebServer". That left /usage-board unmounted and every POST answered 405
     by the static handler. The host's own timeline plugin mounts its channel
     through the same connection+webServer scope injection. */
  ctx.inject(['connection','webServer'],scope=>{
    scope.connection.rpc.handle('/usage-board',handler);
    ctx.logger?.info?.('Usage board RPC channel /usage-board registered (cache %s)',cachePath);
  });
}
