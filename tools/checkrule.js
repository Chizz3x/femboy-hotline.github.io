const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');
const get = (url) => new Promise((res, rej) => http.get(url, (r) => { let d=''; r.on('data',c=>d+=c); r.on('end',()=>res(JSON.parse(d))); }).on('error', rej));
(async () => {
  const userDir = path.join(process.env.TEMP || '/tmp', 'cdp-x-' + Date.now());
  const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
    '--headless=new','--remote-debugging-port=9223',`--user-data-dir=${userDir}`,'--no-first-run','--disable-gpu','about:blank']);
  let targets;
  for (let i=0;i<40;i++){ try{ targets=await get('http://127.0.0.1:9223/json/list'); if(targets?.length)break;}catch{} await new Promise(r=>setTimeout(r,500)); }
  const page = targets.find(t=>t.type==='page');
  const WebSocket = require(path.join(__dirname,'..','node_modules','ws'));
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let id=0; const pend=new Map();
  const send=(m,p={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method:m,params:p}));});
  ws.on('message',r=>{const m=JSON.parse(r); if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id);} });
  await new Promise(r=>ws.on('open',r));
  await send('Runtime.enable');
  await send('Page.navigate',{url:'http://localhost:3111/'});
  await new Promise(r=>setTimeout(r,6000));
  const res = await send('Runtime.evaluate',{expression:`(()=>{
    const rules=[];
    for (const sheet of document.styleSheets){
      let rs; try{ rs=sheet.cssRules; }catch(e){ continue; }
      for (const r of rs){
        if (r.type===CSSRule.MEDIA_RULE && r.conditionText.includes('768')){
          for (const inner of r.cssRules){
            if (inner.selectorText && inner.selectorText.includes('filters-left'))
              rules.push(r.conditionText+' >>> '+inner.selectorText+' { '+inner.style.cssText+' }');
          }
        }
      }
    }
    return rules.slice(0,10).join(' | ') || 'NO 768px rules targeting filters-left found';
  })()`, returnByValue:true});
  console.log(JSON.stringify(res).slice(0,1500));
  ws.close(); chrome.kill(); process.exit(0);
})();
