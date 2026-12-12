import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { preview } from 'vite';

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
const report = { viewports: [], errors: [], passed: false };
try {
  server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: true, open: false } });
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/';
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
  const stage=process.argv[2];
  assert.ok(['before','after'].includes(stage));
  const folder='docs/m2-6-3-board-screens';
  fs.mkdirSync(folder,{recursive:true});
  for(const [width,height,mobile] of [[1440,1024,false],[1920,1080,false],[1366,768,false],[390,844,true],[320,568,true],[568,320,true]]){
    await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
    await call('Emulation.setTouchEmulationEnabled',{enabled:mobile});
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await call('Page.navigate',{url});
    for(let i=0;i<80;i++){
      await sleep(100);
      if(await evaluate(()=>document.readyState==='complete'&&!!document.getElementById('start-button')))break;
    }
    await evaluate(async()=>{await document.fonts.ready;document.getElementById('start-button').click();});
    const cases=[];
    for(const theme of ['code-vibes','games','da-projects','food']){
      for(const size of ['4x4','4x6','6x6']){
        const m=await evaluate(async(theme,size)=>{
          const el=id=>document.getElementById(id);
          const choose=(n,v)=>el('settings-form').querySelector('[name="'+n+'"][value="'+v+'"]').click();
          choose('theme',theme);choose('player','orange');choose('board',size);el('start-game-button').click();
          await document.fonts.ready;
          const board=el('memory-board'),cards=[...board.querySelectorAll('.memory-card')],card=cards[0],exit=el('return-settings-button');
          const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
          const css=e=>getComputedStyle(e);
          const face=card.querySelector('.memory-card__front');
          const inner=card.querySelector('.memory-card__inner');
          const images=cards.flatMap(c=>[...c.querySelectorAll('img')]);
          await Promise.all(images.map(i=>i.decode()));
          const result={theme,size,count:cards.length,columns:css(board).gridTemplateColumns.split(' ').length,board:rect(board),card:rect(card),gap:css(board).columnGap,radius:css(face).borderRadius,front:css(face).backgroundColor,back:css(card.querySelector('.memory-card__back')).backgroundImage,exit:rect(exit),exitIcon:getComputedStyle(exit,'::before').backgroundImage,exitText:exit.textContent,player:el('current-player').textContent,scores:[el('blue-score').textContent,el('orange-score').textContent],scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,transition:css(inner).transitionDuration};
          card.click();
          result.flipped=card.classList.contains('is-flipped');
          result.transform=css(inner).transform;
          return result;
        },theme,size);
        assert.equal(m.count,Number(size[0])*Number(size[2]));
        assert.equal(m.columns,Number(size[2]));
        assert.ok(m.scrollWidth<=width);
        assert.ok(m.board.x>=-1&&m.board.x+m.board.width<=width+1);
        assert.ok(m.exit.x>=-1&&m.exit.x+m.exit.width<=width+1);
        assert.equal(m.player,'Orange Player');assert.deepEqual(m.scores,['0','0']);
        assert.equal(m.flipped,true);assert.equal(m.transition,'0s');
        if(stage==='after'){
          const ratios={'code-vibes':1,games:105/120,'da-projects':120/100,food:1};
          assert.ok(Math.abs(m.card.width/m.card.height-ratios[theme])<0.035);
          assert.match(m.exitIcon,new RegExp('exit-'+theme+'[.]svg'));
          if(width>=1440){assert.ok(Math.abs(m.card.width-({'code-vibes':120,games:105,'da-projects':120,food:122}[theme]))<0.1);}
        }
        if((width===1440||width===390)){
          await evaluate(()=>window.scrollTo(0,0));
          const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
          fs.writeFileSync(folder+'/'+stage+'-'+width+'-'+theme+'-'+size+'.png',Buffer.from(shot.data,'base64'));
        }
        await evaluate(()=>{document.getElementById('return-settings-button').click();document.getElementById('cancel-exit-button').click();});
        assert.equal(await evaluate(()=>document.querySelector('.memory-card').classList.contains('is-flipped')),true);
        await evaluate(()=>{document.getElementById('return-settings-button').click();document.getElementById('confirm-exit-button').click();});
        assert.equal(await evaluate(()=>!document.getElementById('settings-screen').hidden),true);
        cases.push(m);
      }
    }
    const animation=[];
    if(stage==='after'){
      await call('Emulation.setEmulatedMedia',{features:[]});
      for(const theme of ['code-vibes','games','da-projects','food']){
        const proof=await evaluate(async theme=>{
          const el=id=>document.getElementById(id);
          const choose=(n,v)=>el('settings-form').querySelector('[name="'+n+'"][value="'+v+'"]').click();
          choose('theme',theme);choose('player','blue');choose('board','4x4');el('start-game-button').click();
          const cards=[...document.querySelectorAll('.memory-card')];
          const first=cards[0],second=cards.find(c=>c!==first&&c.dataset.motif===first.dataset.motif);
          const inner=first.querySelector('.memory-card__inner');
          const duration=getComputedStyle(inner).transitionDuration;
          const backface=getComputedStyle(first.querySelector('.memory-card__front')).backfaceVisibility;
          first.click();
          await new Promise(r=>setTimeout(r,500));
          const transform=getComputedStyle(inner).transform;
          second.click();
          for(let i=0;i<100&&el('memory-board').dataset.phase==='checking';i++)await new Promise(r=>setTimeout(r,20));
          const matched=first.classList.contains('is-matched')&&second.classList.contains('is-matched');
          const score=el('blue-score').textContent;
          const face=getComputedStyle(first.querySelector('.memory-card__front'));
          const result={theme,duration,backface,transform,matched,score,shadow:face.boxShadow,front:face.backgroundColor};
          el('return-settings-button').click();el('confirm-exit-button').click();
          return result;
        },theme);
        assert.equal(proof.duration,'0.45s');
        assert.equal(proof.backface,'hidden');
        assert.match(proof.transform,/^matrix3d\(-1,/);
        assert.equal(proof.matched,true);assert.equal(proof.score,'1');
        if(theme==='games')assert.match(proof.shadow,/3px/);
        if(theme==='da-projects')assert.equal(proof.front,'rgb(240, 251, 255)');
        animation.push(proof);
      }
    }
    report.viewports.push({width,height,mobile,cases,animation});
    console.log(stage+' '+width+'x'+height+' 12 cases PASS');
  }
  assert.deepEqual(report.errors,[]);
  report.passed=true;
  fs.writeFileSync('docs/m2-6-3-board-'+stage+'.json',JSON.stringify(report,null,2)+'\n');
} finally {
  if(socket)socket.close();
  if(browser)browser.kill();
  if(server)await new Promise(resolve=>server.httpServer.close(resolve));
  await sleep(300);
  try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});}catch{}
}
