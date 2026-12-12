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
  const stage = process.argv[2];
  assert.ok(['before', 'after'].includes(stage));
  const folder = 'docs/m2-6-1-home-screens';
  fs.mkdirSync(folder, { recursive: true });
  for (const [width, height, mobile] of [[1440,1024,false],[1920,1080,false],[1366,768,false],[390,844,true],[320,568,true],[568,320,true]]) {
    await call('Emulation.setDeviceMetricsOverride', { width,height,deviceScaleFactor:1,mobile });
    await call('Emulation.setTouchEmulationEnabled', { enabled: mobile });
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await call('Page.navigate',{url});
    for(let i=0;i<80;i++){
      await sleep(100);
      if(await evaluate(()=>document.readyState==='complete'&&!!document.getElementById('start-button'))) break;
    }
    await evaluate(async()=>{ await document.fonts.ready; await Promise.all([...document.querySelectorAll('#home-screen img')].map(img=>img.decode())); });
    const measure=()=>evaluate(()=>{
      const btn=document.getElementById('start-button');
      const home=document.getElementById('home-screen');
      const title=document.getElementById('home-title');
      const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};};
      const images=[...btn.querySelectorAll('img')].map(img=>({rect:rect(img),content:getComputedStyle(img).content,transform:getComputedStyle(img).transform}));
      const hstyle=getComputedStyle(title);
      return {viewport:{width:innerWidth,height:innerHeight},button:rect(btn),background:getComputedStyle(btn).backgroundColor,transform:getComputedStyle(btn).transform,title:rect(title),titleSize:hstyle.fontSize,bodyBackground:getComputedStyle(home).backgroundColor,images,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,animation:getComputedStyle(home.querySelector('.home-screen__controller')).animationName,hover:btn.matches(':hover'),fine:matchMedia('(hover: hover) and (pointer: fine)').matches};
    });
    await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});
    await sleep(200);
    const normal=await measure();
    assert.equal(normal.scrollWidth,width);
    assert.ok(normal.button.x>=0&&normal.button.x+normal.button.width<=width+1);
    assert.ok(normal.button.y>=0&&normal.button.y+normal.button.height<=height+1,'Button clipped: '+width+'x'+height);
    assert.equal(normal.animation,'none');
    assert.equal(normal.background,'rgb(240, 234, 110)');
    const save=async suffix=>fs.writeFileSync(folder+'/'+stage+'-'+width+'x'+height+'-'+suffix+'.png',Buffer.from((await call('Page.captureScreenshot',{format:'png'})).data,'base64'));
    await save('normal');
    let hover=null;
    if(!mobile){
      await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:normal.button.x+normal.button.width/2,y:normal.button.y+normal.button.height/2});
      await sleep(250);
      hover=await measure();
      assert.equal(hover.hover,true);
      if(stage==='after'){
        assert.equal(hover.background,normal.background);
        assert.equal(hover.transform,'none');
        assert.ok(Math.abs(hover.button.width-269.229)<0.1);
        assert.ok(Math.abs(hover.button.height-101.942)<0.1);
        assert.match(hover.images[0].content,/controller-hover\.svg/);
        assert.match(hover.images[1].content,/play-arrow-hover\.svg/);
      }
      await save('hover');
    }
    await evaluate(()=>document.getElementById('start-button').focus());
    await call('Input.dispatchKeyEvent',{type:'rawKeyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
    await call('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
    assert.equal(await evaluate(()=>!document.getElementById('settings-screen').hidden),true);
    report.viewports.push({width,height,mobile,normal,hover,keyboard:true});
    console.log(stage+' '+width+'x'+height+' PASS');
  }
  assert.deepEqual(report.errors,[]);
  report.passed=true;
  fs.writeFileSync('docs/m2-6-1-home-'+stage+'.json',JSON.stringify(report,null,2)+'\n');
} finally {
  if(socket) socket.close();
  if(browser) browser.kill();
  if(server) await new Promise(resolve=>server.httpServer.close(resolve));
  await sleep(300);
  try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});}catch{}
}
