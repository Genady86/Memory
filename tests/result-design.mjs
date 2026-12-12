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
  const size=process.argv[2];
  assert.ok(['4x4','4x6','6x6'].includes(size));
  const folder='docs/m2-6-4-result-screens';
  fs.mkdirSync(folder,{recursive:true});
  const viewports=[[1440,1024,false],[1920,1080,false],[1366,768,false],[390,844,true],[320,568,true],[568,320,true]];
  const cases=[];
  for(const theme of ['code-vibes','games','da-projects','food']){
    for(const outcome of ['blue','orange','draw']){
      await call('Emulation.setDeviceMetricsOverride',{width:1440,height:1024,deviceScaleFactor:1,mobile:false});
      await call('Emulation.setTouchEmulationEnabled',{enabled:false});
      await call('Emulation.setEmulatedMedia',{features:[]});
      await call('Page.navigate',{url});
      for(let i=0;i<80;i++){
        await sleep(100);
        if(await evaluate(()=>document.readyState==='complete'&&!!document.getElementById('start-button')))break;
      }
      const initial=await evaluate(async(theme,outcome,size)=>{
        const el=id=>document.getElementById(id);
        const choose=(n,v)=>el('settings-form').querySelector('[name="'+n+'"][value="'+v+'"]').click();
        const check=(v,m)=>{if(!v)throw Error(m);};
        const wait=ms=>new Promise(r=>setTimeout(r,ms));
        const board=el('memory-board');
        async function phase(wanted){for(let i=0;i<180;i++){if(board.dataset.phase===wanted)return;await wait(20);}throw Error('Phase '+wanted);}
        el('start-button').click();choose('theme',theme);choose('player',outcome==='orange'?'orange':'blue');choose('board',size);el('start-game-button').click();
        const groups=new Map();
        for(const c of board.querySelectorAll('.memory-card'))groups.set(c.dataset.motif,[...(groups.get(c.dataset.motif)||[]),c]);
        const pairs=[...groups.values()],split=outcome==='draw'?pairs.length/2:pairs.length/2+1;
        let count=0;
        for(const pair of pairs){
          if(count===split){pair[0].click();pairs[count+1][0].click();await phase('ready');}
          pair[0].click();pair[1].click();count++;
          await phase(count===pairs.length?'complete':'ready');
        }
        const screen=el('result-screen'),blue=Number(el('result-blue-score').textContent),orange=Number(el('result-orange-score').textContent);
        check(!screen.hidden&&el('game-screen').hidden,'Result navigation');
        check(screen.dataset.stage==='game-over'&&screen.dataset.outcome===outcome&&screen.dataset.theme===theme,'Initial stage');
        check(el('result-details').hidden&&el('result-confetti').hidden,'Premature result');
        check(blue+orange===pairs.length,'Final score sum');
        check(outcome==='draw'?blue===orange:outcome==='blue'?blue>orange:orange>blue,'Correct outcome');
        check(document.activeElement===el('result-title'),'Initial focus');
        return {theme,outcome,size,blue,orange,pairs:pairs.length,stage:screen.dataset.stage};
      },theme,outcome,size);
      const save=async(suffix)=>{
        const shot=await call('Page.captureScreenshot',{format:'png'});
        fs.writeFileSync(folder+'/'+size+'-'+theme+'-'+outcome+'-'+suffix+'.png',Buffer.from(shot.data,'base64'));
      };
      if(size==='4x4')await save('game-over');
      const automatic=outcome==='blue';
      if(automatic)await sleep(1750);else await evaluate(()=>document.getElementById('show-result-button').click());
      assert.equal(await evaluate(()=>document.getElementById('result-screen').dataset.stage),'outcome');
      assert.equal(await evaluate(()=>document.activeElement.id),'result-home-button');
      const layouts=[];
      for(const [width,height,mobile] of viewports){
        await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});
        await call('Emulation.setTouchEmulationEnabled',{enabled:mobile});
        const m=await evaluate(async()=>{
          await document.fonts.ready;
          const el=id=>document.getElementById(id),screen=el('result-screen'),strip=screen.querySelector('.result-confetti__strip');
          const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
          const visible=e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0;
          const art=screen.querySelector(screen.dataset.outcome==='draw'?'.result-screen__scale':'.result-screen__pawn');
          const other=screen.querySelector(screen.dataset.outcome==='draw'?'.result-screen__pawn':'.result-screen__scale');
          const confetti=getComputedStyle(strip);
          const btn=el('result-home-button');
          const content=screen.querySelector('.result-screen__content');
          return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,score:rect(screen.querySelector('.result-screen__points')),title:rect(el('result-title')),outcome:rect(el('result-outcome')),button:rect(btn),symbol:rect(art),artVisible:visible(art),otherVisible:visible(other),label:el('result-outcome').textContent,scoreValues:[Number(el('result-blue-score').textContent),Number(el('result-orange-score').textContent)],confettiHidden:el('result-confetti').hidden,confettiWidth:rect(strip).width,confettiImage:confetti.backgroundImage,animation:confetti.animationName,content:rect(content)};
        });
        assert.ok(m.scrollWidth<=width);
        for(const rect of [m.score,m.title,m.outcome,m.button,m.symbol])assert.ok(rect.x>=-1&&rect.x+rect.width<=width+1,'Horizontal clipping '+theme+' '+width);
        assert.ok(m.button.y+m.button.height<=m.scrollHeight+1,'Button not reachable');
        assert.equal(m.artVisible,true);assert.equal(m.otherVisible,false);
        assert.deepEqual(m.scoreValues,[initial.blue,initial.orange]);
        assert.equal(m.label.toLowerCase(),outcome==='draw'?'draw':outcome+' player');
        assert.equal(m.confettiHidden,outcome==='draw');
        if(outcome!=='draw'){
          assert.equal(m.animation,'confetti-in');
          assert.match(m.confettiImage,width>=1440?/confetti-wide[.]svg/:/confetti[.]svg/);
          assert.ok(Math.abs(m.confettiWidth-Math.min(width,width>=1440?1440:990))<1);
        }
        if(size==='4x4'&&(width===1440||width===390)){
          await sleep(950);
          await evaluate(()=>window.scrollTo(0,0));
          await save('outcome-'+width);
        }
        layouts.push(m);
      }
      await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.result-confetti__strip')).animationName),'none');
      await evaluate(()=>document.getElementById('result-home-button').click());
      assert.equal(await evaluate(()=>!document.getElementById('home-screen').hidden&&document.getElementById('result-screen').hidden&&document.activeElement.id==='start-button'),true);
      await evaluate(()=>document.getElementById('start-button').click());
      assert.equal(await evaluate(()=>document.getElementById('start-game-button').disabled&&!document.querySelector('#settings-form input:checked')&&document.querySelectorAll('.memory-card').length===0),true);
      cases.push({...initial,automatic,layouts,reducedMotion:true,restart:true});
      console.log(size+' '+theme+' '+outcome+' PASS');
    }
  }
  assert.equal(cases.length,12);
  assert.deepEqual(report.errors,[]);
  report.cases=cases;report.size=size;report.passed=true;
  fs.writeFileSync('docs/m2-6-4-result-'+size+'.json',JSON.stringify(report,null,2)+'\n');
} finally {
  if(socket)socket.close();
  if(browser)browser.kill();
  if(server)await new Promise(resolve=>server.httpServer.close(resolve));
  await sleep(300);
  try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});}catch{}
}
