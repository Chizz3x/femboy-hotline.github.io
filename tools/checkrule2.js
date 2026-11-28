const http=require('node:http'),{spawn}=require('node:child_process'),path=require('node:path');
const get=u=>new Promise((res,rej)=>http.get(u,r=>{let d='';r.on('data',c=>d+=c);r.on('end',()=>res(JSON.parse(d)))}).on('error',rej));
(async()=>{
  const ud=path.join(process.env.TEMP||'/tmp','cdp-y-'+Date.now());
  const ch=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=9224',`--user-data-dir=${ud}`,'--no-first-run','--disable-gpu','about:blank']);
  let t; for(let i=0;i<40;i++){try{t=await get('http://127.0.0.1:9224/json/list');if(t?.length)break}catch{}await new Promise(r=>setTimeout(r,500))}
  const pg=t.find(x=>x.type==='page'); const WS=require(path.join(__dirname,'..','node_modules','ws'));
  const ws=new WS(pg.webSocketDebuggerUrl); let id=0; const p=new Map();
  const send=(m,pr={})=>new Promise(r=>{const i=++id;p.set(i,r);ws.send(JSON.stringify({id:i,method:m,params:pr}))});
  ws.on('message',r=>{const m=JSON.parse(r);if(m.id&&p.has(m.id)){p.get(m.id)(m.result);p.delete(m.id)}});
  await new Promise(r=>ws.on('open',r));
  await send('Runtime.enable');
  await send('Page.navigate',{url:'http://localhost:3111/'});
  await new Promise(r=>setTimeout(r,6000));
  const res=await send('Runtime.evaluate',{expression:`(()=>{
    const all=[]; let mediaCount=0;
    for(const s of document.styleSheets){ let rs; try{rs=s.cssRules}catch(e){continue}
      const walk=(list,inMedia)=>{ for(const r of list){ if(r.type===4){mediaCount++; walk(r.cssRules,r.conditionText)} else if(r.selectorText&&r.selectorText.includes('filters-left')){ all.push((inMedia?'@'+inMedia+' ':'')+r.selectorText) } else if(r.cssRules){ try{walk(r.cssRules,inMedia)}catch(e){} } } };
      walk(rs,null); }
    return JSON.stringify({mediaCount, matches: all.slice(0,20)});
  })()`,returnByValue:true});
  console.log(res.result?.value);
  ws.close();ch.kill();process.exit(0);
})();
