/* DSH web module; generated from style.css, localized dictionaries, runtime, and view. */
window.__ModuleLoader__.load({
 id: '@dsh-community/usage-board',
 factory(require) {
  const React=require('react'), h=React.createElement, {useState,useEffect,useRef,useMemo,useCallback}=React;
  const NS='usage-board', ID='usage-board';
  __BUILD__;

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
