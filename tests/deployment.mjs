import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';

const candidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
].filter(Boolean);
const executable = candidates.find(file => fs.existsSync(file));
assert.ok(executable, 'Install Chromium or set CHROME_PATH.');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'memory-m13-'));
let server, browser, socket;
const report = { mounts: [], errors: [], passed: false };
try {
  const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.ttf':'font/ttf', '.txt':'text/plain; charset=utf-8' };
  const root = path.resolve('dist');
  const files = fs.readdirSync(root,{recursive:true}).map(f=>String(f).replaceAll('\\','/')).filter(f=>fs.statSync(path.join(root,f)).isFile());
  const sha = b=>crypto.createHash('sha256').update(b).digest('hex');
  const requests = [];
  let mount = '/';
  const httpServer = http.createServer((req,res)=>{
    const pathname = new URL(req.url,'http://127.0.0.1').pathname;
    if(!pathname.startsWith(mount)) {res.writeHead(404).end();return;}
    const relative = decodeURIComponent(pathname.slice(mount.length)) || 'index.html';
    const target = path.resolve(root,relative);
    if(!target.startsWith(root+path.sep) || !files.includes(relative)) {res.writeHead(404).end();return;}
    requests.push(pathname);
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]??'application/octet-stream','Cache-Control':'no-store'});
    res.end(fs.readFileSync(target));
  });
  server={httpServer};
  await new Promise(resolve=>httpServer.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+httpServer.address().port;
  browser = spawn(executable, ['--headless=new', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await sleep(100);
  assert.ok(fs.existsSync(portFile), 'Browser did not start');
  const port = fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0];
  const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const waiting = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    const task = waiting.get(message.id);
    if (task) {
      waiting.delete(message.id);
      clearTimeout(task.timer);
      message.error ? task.reject(Error(JSON.stringify(message.error))) : task.resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') report.errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') report.errors.push(message.params.entry.text);
  });
  const call = (method, params = {}) => new Promise((resolve, reject) => {
    const next = ++id;
    const timer = setTimeout(() => { waiting.delete(next); reject(Error('CDP timeout: ' + method)); }, 30000);
    waiting.set(next, { resolve, reject, timer });
    socket.send(JSON.stringify({ id: next, method, params }));
  });
  const evaluate = async (fn, ...args) => {
    const expression = '(' + fn.toString() + ')(' + args.map(x => JSON.stringify(x)).join(',') + ')';
    const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  await call('Runtime.enable');
  await call('Log.enable');
  await call('Page.enable');
  await call('Network.enable');
  await call('Network.setCacheDisabled', { cacheDisabled: true });
  for(const base of ['/','/portfolio/memory/']){
    mount=base;requests.length=0;
    for(const file of files){
      const response=await fetch(origin+base+file);
      assert.equal(response.status,200,file);
      assert.equal(sha(Buffer.from(await response.arrayBuffer())),sha(fs.readFileSync(path.join(root,file))),file);
    }
    assert.equal((await fetch(origin+base+'not-a-real-asset.png')).status,404);
    await call('Page.navigate',{url:origin+base});
    let ready=false;
    for(let i=0;i<80;i++){
      await sleep(100);
      ready=await evaluate(()=>document.readyState==='complete'&&!!document.getElementById('start-button'));
      if(ready)break;
    }
    assert.ok(ready);
    await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1024,deviceScaleFactor:1,mobile:false});
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});
    const position=await evaluate(async()=>{
      await document.fonts.ready;
      const button=document.getElementById('start-button');
      const rect=button.getBoundingClientRect();
      const controller=document.querySelector('.home-screen__controller');
      return {x:rect.x+rect.width/2,y:rect.y+rect.height/2,animation:getComputedStyle(controller).animationName};
    });
    assert.equal(position.animation,'controller-float');
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:position.x,y:position.y});
    await sleep(250);
    const hoverAssets=await evaluate(async()=>{
      const button=document.getElementById('start-button');
      if(!button.matches(':hover')) throw Error('Hover not active');
      const assets=[];
      for(const img of button.querySelectorAll('img')){
        const content=getComputedStyle(img).content;
        const match=/^url\("(.*)"\)$/.exec(content);
        if(!match) throw Error('No hover artwork');
        const image=new Image();
        image.src=match[1];
        await image.decode();
        assets.push(new URL(image.src).pathname);
      }
      return assets;
    });
    assert.deepEqual(hoverAssets,[base+'assets/icons/controller-hover.svg',base+'assets/icons/play-arrow-hover.svg']);
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});
    const evidence=await evaluate(async()=>{
      const el=id=>document.getElementById(id);
      const check=(v,m)=>{if(!v)throw Error(m);};
      const choose=(n,v)=>el('settings-form').querySelector('[name="'+n+'"][value="'+v+'"]').click();
      const sleep=ms=>new Promise(r=>setTimeout(r,ms));
      await document.fonts.ready;
      check(document.fonts.check('700 40px "Red Rose"'),'Home font');
      el('start-button').click();
      const settingsAssets=[];
      async function decodeBackground(element,pseudo,filename){
        const background=getComputedStyle(element,pseudo).backgroundImage;
        const match=/^url\("(.*)"\)$/.exec(background);
        check(match,'Settings artwork missing');
        const image=new Image();
        image.src=match[1];
        await image.decode();
        const pathname=new URL(image.src).pathname;
        check(pathname.endsWith('/assets/icons/'+filename),'Wrong settings artwork');
        settingsAssets.push(pathname);
      }
      const radio=el('settings-form').querySelector('input[name="theme"][value="code-vibes"]');
      await decodeBackground(radio,null,'radio-unchecked.svg');
      await decodeBackground(el('start-game-button'),'::before','start-disabled.svg');
      choose('theme','code-vibes');
      await decodeBackground(radio,null,'radio-checked.svg');
      choose('player','blue');choose('board','4x4');
      await decodeBackground(el('start-game-button'),'::before','start-normal.svg');
      const themes=[];
      for(const theme of ['code-vibes','games','da-projects','food']){
        choose('theme',theme);choose('player','blue');choose('board','6x6');
        el('start-game-button').click();
        const cards=[...document.querySelectorAll('.memory-card')];
        check(cards.length===36,'36 cards');
        const exitBackground=getComputedStyle(el('return-settings-button'),'::before').backgroundImage;
        const exitMatch=/^url\("(.*)"\)$/.exec(exitBackground);
        check(exitMatch,'Exit icon missing');
        const exitImage=new Image();
        exitImage.src=exitMatch[1];
        await exitImage.decode();
        const exitAsset=new URL(exitImage.src).pathname;
        check(exitAsset.endsWith('/assets/icons/exit-'+theme+'.svg'),'Wrong exit artwork');
        const images=cards.flatMap(c=>[...c.querySelectorAll('img')]);
        await Promise.all(images.map(i=>i.decode()));
        check(images.every(i=>i.naturalWidth>0),'Card artwork');
        await document.fonts.ready;
        const font=getComputedStyle(el('game-screen')).fontFamily.split(',')[0].replaceAll('"','').replaceAll("'",'');
        check(document.fonts.check('400 24px "'+font+'"'),'Theme font');
        themes.push({theme,cardCount:cards.length,decodedImages:images.length,font,exitAsset});
        el('return-settings-button').click();el('confirm-exit-button').click();
      }
      choose('theme','code-vibes');choose('board','4x4');el('start-game-button').click();
      const groups=new Map();
      for(const card of document.querySelectorAll('.memory-card'))groups.set(card.dataset.motif,[...(groups.get(card.dataset.motif)??[]),card]);
      for(const pair of groups.values()){
        el('memory-board').click();
        check(el('memory-board').dataset.phase==='ready','Board background ignored');
        pair[0].querySelector('.memory-card__mark').click();
        check(el('memory-board').dataset.phase==='one-open','Nested image click reaches card');
        pair[1].querySelector('.memory-card__inner').click();
        check(el('memory-board').dataset.phase==='checking','Nested inner click reaches card');
        for(let i=0;i<100&&el('memory-board').dataset.phase==='checking';i++)await sleep(20);
        check(['ready','complete'].includes(el('memory-board').dataset.phase),'Pair phase');
      }
      check(el('result-blue-score').textContent==='8','Final score');
      el('show-result-button').click();
      check(el('result-screen').dataset.outcome==='blue'&&!el('result-confetti').hidden,'Winner result');
      const confetti=getComputedStyle(document.querySelector('.result-confetti__strip')).backgroundImage;
      const image=new Image();image.src=confetti.slice(5,-2);await image.decode();
      el('result-home-button').click();
      check(!el('home-screen').hidden&&el('result-screen').hidden,'Home navigation');
      return {settingsAssets,themes,result:'blue',finalScore:8,confettiLoaded:true,backToHome:true,delegatedChildClicks:true,backgroundClickIgnored:true};
    });
    report.mounts.push({base,files:files.length,byteCount:files.reduce((n,f)=>n+fs.statSync(path.join(root,f)).size,0),missingFile404:true,hoverAssets,controllerAnimation:position.animation,...evidence});
    console.log('Deployment '+base+' PASS: '+files.length+' files, 4 themes, complete round');
  }
  assert.deepEqual(report.errors,[]);
  report.passed=true;
  fs.writeFileSync('docs/m2-6-3-deployment-report.json',JSON.stringify(report,null,2)+'\n');
} finally {
  if (socket) socket.close();
  if (browser) browser.kill();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
  await sleep(300);
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }); } catch {}
}
