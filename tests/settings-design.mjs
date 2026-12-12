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
  const folder='docs/m2-6-2-settings-screens';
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
    const measure=()=>evaluate(()=>{
      const el=id=>document.getElementById(id);
      const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
      const btn=el('start-game-button'),preview=el('theme-preview');
      const radio=el('settings-form').querySelector('input:checked')||el('settings-form').querySelector('input');
      const summary=el('summary-theme').parentElement;
      const front=preview.querySelector('.theme-preview__card--front');
      const back=preview.querySelector('.theme-preview__card--back');
      const style=getComputedStyle(btn);
      return {scrollWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth,preview:rect(preview),summary:rect(summary),button:rect(btn),disabled:btn.disabled,buttonColor:style.backgroundColor,icon:getComputedStyle(btn,'::before').backgroundImage,radio:rect(radio),radioImage:getComputedStyle(radio).backgroundImage,selectedWeight:getComputedStyle(radio.nextElementSibling).fontWeight,front:{width:front.offsetWidth,height:front.offsetHeight,radius:getComputedStyle(front).borderRadius,background:getComputedStyle(front).backgroundColor},back:{width:back.offsetWidth,height:back.offsetHeight,radius:getComputedStyle(back).borderRadius},theme:preview.dataset.theme,labels:['summary-theme','summary-player','summary-board'].map(id=>el(id).textContent),previewLabels:['preview-player','preview-board'].map(id=>el(id).textContent)};
    });
    const checkBounds=m=>{assert.ok(m.scrollWidth<=width);for(const box of [m.preview,m.summary,m.button,m.radio]){assert.ok(box.x>=-1&&box.x+box.width<=width+1,'Horizontal clipping '+width);}};
    const initial=await measure();checkBounds(initial);assert.equal(initial.disabled,true);
    if(stage==='after'){assert.match(initial.icon,/start-disabled\.svg/);assert.match(initial.radioImage,/radio-unchecked\.svg/);}
    const cases=[];
    for(const theme of ['code-vibes','games','da-projects','food']){
      await evaluate(theme=>{
        const form=document.getElementById('settings-form');
        const choose=(n,v)=>form.querySelector('input[name="'+n+'"][value="'+v+'"]').click();
        choose('theme',theme);choose('player','orange');choose('board','6x6');
      },theme);
      const selected=await measure();checkBounds(selected);
      assert.equal(selected.disabled,false);assert.equal(selected.theme,theme);
      assert.ok(selected.labels.every(Boolean));assert.deepEqual(selected.previewLabels,['Orange Player','6 x 6']);
      if(stage==='after'){
        assert.match(selected.icon,/start-normal\.svg/);
        assert.match(selected.radioImage,/radio-checked\.svg/);
        assert.equal(selected.selectedWeight,'700');
        const expected={ 'code-vibes':1, games:170/220, 'da-projects':180/150, food:1 }[theme];
        assert.ok(Math.abs(selected.front.width/selected.front.height-expected)<0.035);
      }
      await evaluate(async()=>{await Promise.all([...document.querySelectorAll('#theme-preview img:not([hidden])')].map(img=>img.decode()));});
      if(width===1440||width===390){
        const shot=await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});
        fs.writeFileSync(folder+'/'+stage+'-'+width+'-'+theme+'.png',Buffer.from(shot.data,'base64'));
      }
      cases.push(selected);
    }
    if(!mobile){
      await evaluate(()=>document.getElementById('start-game-button').scrollIntoView({block:'center'}));
      const b=(await measure()).button;
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:b.x+b.width/2,y:b.y+b.height/2});
      await sleep(250);
      const hover=await measure();
      if(stage==='after'){assert.equal(hover.buttonColor,'rgb(240, 234, 110)');assert.match(hover.icon,/start-hover\.svg/);}
      cases.at(-1).hover=hover;
    }
    await evaluate(()=>document.querySelector('input[name="board"][value="4x4"]').focus());
    await call('Input.dispatchKeyEvent',{type:'rawKeyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
    assert.equal(await evaluate(()=>document.querySelector('input[name="board"][value="4x4"]').checked),true);
    await evaluate(()=>document.getElementById('start-game-button').click());
    assert.equal(await evaluate(()=>document.querySelectorAll('.memory-card').length),16);
    report.viewports.push({width,height,mobile,initial,cases,keyboard:true,started:true});
    console.log(stage+' '+width+'x'+height+' PASS');
  }
  assert.deepEqual(report.errors,[]);
  report.passed=true;
  fs.writeFileSync('docs/m2-6-2-settings-'+stage+'.json',JSON.stringify(report,null,2)+'\n');
} finally {
  if(socket)socket.close();
  if(browser)browser.kill();
  if(server)await new Promise(resolve=>server.httpServer.close(resolve));
  await sleep(300);
  try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});}catch{}
}
