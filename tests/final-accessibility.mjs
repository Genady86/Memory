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
  const results=[];
  const measure=()=>evaluate(()=>{
    const screen=document.getElementById('result-screen');
    const rgb=s=>s.match(/[\d.]+/g).map(Number);
    const bg=e=>{const c=rgb(getComputedStyle(e).backgroundColor);if(c.length===3||c[3]===1)return c.slice(0,3);const p=e.parentElement?bg(e.parentElement):[255,255,255];return c.slice(0,3).map((v,i)=>v*(c[3]||0)+p[i]*(1-(c[3]||0)));};
    const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const elements=[...screen.querySelectorAll('h1,h2,p,button,.result-screen__blue,.result-screen__orange')].filter(e=>e.getBoundingClientRect().width>0);
    return {stage:screen.dataset.stage,viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],checks:elements.map(e=>{
      const r=e.getBoundingClientRect(),s=getComputedStyle(e),a=lum(rgb(s.color)),b=lum(bg(e));
      return {label:e.id||e.className,ratio:Number(((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)),size:parseFloat(s.fontSize),weight:Number(s.fontWeight),fits:r.x>=-1&&r.right<=innerWidth+1&&r.bottom<=document.documentElement.scrollHeight+1};
    })};
  });
  const sizes=[[320,568],[568,320],[390,844],[1366,768],[1440,1024],[1920,1080]];
  for(const theme of ['code-vibes','games','da-projects','food']){
    for(const outcome of ['blue','orange','draw']){
      const [width,height]=sizes[results.length%sizes.length];
      await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600});
      await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
      await call('Page.navigate',{url});
      for(let i=0;i<80;i++){await sleep(100);if(await evaluate(()=>document.readyState==='complete'&&!!document.getElementById('start-button')))break;}
      await evaluate(()=>document.getElementById('start-button').focus());
      const space=async()=>{
        await call('Input.dispatchKeyEvent',{type:'rawKeyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
        await call('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});
      };
      await space();
      assert.equal(await evaluate(()=>!document.getElementById('settings-screen').hidden&&document.activeElement.id==='settings-title'),true);
      for(const [name,value] of [['theme',theme],['player',outcome==='orange'?'orange':'blue'],['board','4x4']]){
        await evaluate((n,v)=>document.querySelector('[name="'+n+'"][value="'+v+'"]').focus(),name,value);
        await space();
        assert.equal(await evaluate((n,v)=>document.querySelector('[name="'+n+'"][value="'+v+'"]').checked,name,value),true);
      }
      await evaluate(()=>document.getElementById('start-game-button').focus());
      await space();
      assert.equal(await evaluate(()=>!document.getElementById('game-screen').hidden),true);
      await evaluate(async outcome=>{
        const board=document.getElementById('memory-board'),groups=new Map();
        const wait=ms=>new Promise(r=>setTimeout(r,ms));
        for(const c of board.querySelectorAll('.memory-card'))groups.set(c.dataset.motif,[...(groups.get(c.dataset.motif)||[]),c]);
        const pairs=[...groups.values()],split=outcome==='draw'?4:5;
        let count=0;
        async function phase(expected){for(let i=0;i<160;i++){if(board.dataset.phase===expected)return;await wait(20);}throw Error('Phase '+expected);}
        for(const pair of pairs){
          if(count===split){pair[0].click();pairs[count+1][0].click();await phase('ready');}
          pair[0].click();pair[1].click();count++;await phase(count===8?'complete':'ready');
        }
      },outcome);
      const initial=await measure();
      assert.equal(initial.stage,'game-over');
      await evaluate(()=>document.getElementById('show-result-button').focus());await space();
      const final=await measure();
      assert.equal(final.stage,'outcome');
      assert.equal(await evaluate(()=>document.activeElement.id),'result-home-button');
      await space();
      assert.equal(await evaluate(()=>!document.getElementById('home-screen').hidden&&document.activeElement.id==='start-button'),true);
      results.push({theme,outcome,initial,final,keyboard:true});
      console.log(theme+' '+outcome+' '+width+'x'+height+' measured');
    }
  }
  report.results=results;
  const checks=results.flatMap(r=>[...r.initial.checks,...r.final.checks]);
  report.findings=checks.filter(c=>!c.fits||c.ratio<(c.size>=24||(c.size>=18.67&&c.weight>=700)?3:4.5));
  report.measurements=checks.length;
  report.passed=report.findings.length===0&&report.errors.length===0;
  fs.writeFileSync('docs/m2-7-result-accessibility.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({passed:report.passed,measurements:report.measurements,minimum:Math.min(...checks.map(c=>c.ratio)),findings:report.findings,errors:report.errors}));
} finally {
  if(socket)socket.close();
  if(browser)browser.kill();
  if(server)await new Promise(resolve=>server.httpServer.close(resolve));
  await sleep(300);
  try{fs.rmSync(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});}catch{}
}
