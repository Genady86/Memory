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
  for (const [width, height] of [[1440, 1024], [1920, 1080], [390, 844]]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url });
    let ready = false;
    for (let i = 0; i < 80; i++) {
      await sleep(100);
      ready = await evaluate(() => document.readyState === 'complete' && !!document.getElementById('round-status'));
      if (ready) break;
    }
    assert.ok(ready);
    const cases = await evaluate(async () => {
      const byId = id => document.getElementById(id);
      const check = (condition, message) => { if (!condition) throw Error(message); };
      const board = byId('memory-board'), form = byId('settings-form');
      const cards = () => [...board.querySelectorAll('.memory-card')];
      const open = () => cards().filter(card => card.classList.contains('is-flipped') && !card.classList.contains('is-matched'));
      const phase = () => board.dataset.phase;
      const start = () => byId('start-game-button').click();
      const exit = () => { byId('return-settings-button').click(); byId('confirm-exit-button').click(); };
      const choose = (name, value) => form.querySelector('input[name="' + name + '"][value="' + value + '"]').click();
      byId('start-button').click();
      check(byId('start-game-button').disabled, 'Initial settings validation');
      const results = [];
      for (const theme of ['code-vibes', 'games', 'da-projects', 'food']) {
        for (const player of ['blue', 'orange']) for (const size of ['4x4', '4x6', '6x6']) {
          choose('theme', theme); choose('player', player); choose('board', size); start();
          const deck = cards(), [rows, cols] = size.split('x').map(Number);
          check(deck.length === rows * cols && phase() === 'ready', 'Deck initialization');
          check(byId('game-screen').dataset.theme === theme && byId('game-screen').dataset.player === player, 'Settings handoff');
          check(byId('blue-score').textContent === '0' && byId('orange-score').textContent === '0', 'Initial score');
          check(byId('current-player').textContent.toLowerCase().includes(player), 'Starting player label');
          check(new Set(deck.map(c => c.dataset.cardId)).size === deck.length, 'Unique IDs');
          check(deck.every((c,i)=>Number(c.dataset.cardId)===i && c.getAttribute('aria-label')==='Card '+(i+1)+', covered'), 'Covered card labels follow board position');
          const counts = {};
          for (const c of deck) counts[c.dataset.motif] = (counts[c.dataset.motif] ?? 0) + 1;
          check(Object.values(counts).every(count => count === 2), 'Pair integrity');
          await Promise.all(deck.map(c => c.querySelector('.memory-card__motif').decode()));
          check(deck.every(c => c.querySelector('.memory-card__motif').src.includes('/themes/' + theme + '/')), 'Original theme assets');
          check(document.documentElement.scrollWidth <= innerWidth, 'Horizontal overflow');
          const a = deck[0], b = deck.find(c => c.dataset.motif !== a.dataset.motif);
          a.click(); a.click();
          check(open().length === 1 && phase() === 'one-open', 'Duplicate click');
          byId('return-settings-button').click();
          check(byId('exit-dialog').open && document.activeElement === byId('cancel-exit-button'), 'Exit modal and focus');
          b.click();
          check(open().length === 1 && phase() === 'one-open', 'Modal blocks card input');
          byId('cancel-exit-button').click();
          check(!byId('exit-dialog').open && open().length === 1 && phase() === 'one-open', 'Cancel keeps round');
          b.click();
          for (const c of deck) c.click();
          check(open().length === 2 && phase() === 'checking', 'Input lock');
          check(byId('game-screen').dataset.player === player, 'Player retained during evaluation');
          check(byId('blue-score').textContent === '0' && byId('orange-score').textContent === '0', 'Mismatch does not score');
          check(deck.every(c => c.getAttribute('aria-disabled') === 'true'), 'ARIA input lock');
          exit();
          check(cards().length === 0 && !byId('settings-screen').hidden, 'Exit cleanup');
          start();
          const fresh = cards()[0];
          a.click(); b.click();
          check(open().length === 0, 'Detached old buttons');
          fresh.click();
          check(open().length === 1, 'Fresh round');
          exit();
          results.push({ theme, player, size, exitCancel: true, exitConfirm: true });
        }
      }
      return results;
    });
    assert.equal(cases.length, 24);
    const timedResults = [];
    for (const theme of ['code-vibes', 'games', 'da-projects', 'food']) {
    const outcomeIndex = ([1440, 1920, 390].indexOf(width) + ['code-vibes', 'games', 'da-projects', 'food'].indexOf(theme)) % 3;
    const outcome = ['blue', 'orange', 'draw'][outcomeIndex];
    const timed = await evaluate(async (starter, target, theme) => {
      const byId = id => document.getElementById(id), board = byId('memory-board');
      const check = (condition, message) => { if (!condition) throw Error(message); };
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const cards = () => [...board.querySelectorAll('.memory-card')];
      const phase = () => board.dataset.phase;
      const open = () => cards().filter(c => c.classList.contains('is-flipped') && !c.classList.contains('is-matched'));
      const matched = () => cards().filter(c => c.classList.contains('is-matched'));
      const start = () => byId('start-game-button').click();
      const exit = () => { byId('return-settings-button').click(); byId('confirm-exit-button').click(); };
      async function waitPhase(expected) {
        for (let i = 0; i < 160; i++) {
          if (phase() === expected) return;
          await wait(20);
        }
        throw Error('Expected phase ' + expected + ', got ' + phase());
      }
      const player = () => byId('game-screen').dataset.player;
      const points = color => Number(byId(color + '-score').textContent);
      const other = starter === 'blue' ? 'orange' : 'blue';
      byId('settings-form').querySelector('[name="theme"][value="' + theme + '"]').click();
      byId('settings-form').querySelector('[name="player"][value="' + starter + '"]').click();
      byId('settings-form').querySelector('[name="board"][value="4x4"]').click();
      start();
      let deck = cards(), a = deck[0], b = deck.find(c => c.dataset.motif !== a.dataset.motif);
      if (theme === 'code-vibes') {
      a.click(); b.click();
      check(open().length === 2 && player() === starter, 'Mismatch reveal');
      await waitPhase('closing');
      check(open().length === 0 && player() === starter, 'Mismatch hide');
      deck.forEach(c => c.click());
      check(open().length === 0 && phase() === 'closing', 'Closing lock');
      await waitPhase('ready');
      check(matched().length === 0 && points('blue') + points('orange') === 0 && player() === other, 'Mismatch score and turn');
      a.click(); b.click(); exit(); start();
      deck = cards(); deck[0].click();
      await wait(1600);
      check(phase() === 'one-open' && open().length === 1 && matched().length === 0 && player() === starter && points('blue') + points('orange') === 0, 'Stale timer affected new round');
      exit(); start();
      }
      deck = cards();
      const groups = new Map();
      for (const c of deck) groups.set(c.dataset.motif, [...(groups.get(c.dataset.motif) ?? []), c]);
      let count = 0;
      const pairs = [...groups.values()];
      const split = target === 'draw' ? pairs.length / 2 : pairs.length / 2 + 1;
      for (const pair of pairs) {
        if (count === split) {
          pair[0].click(); pairs[count + 1][0].click();
          await waitPhase('closing'); await waitPhase('ready');
          check(player() === other, 'Turn switches after intentional mismatch');
        }
        const turn = player(), before = points(turn);
        pair[0].click(); pair[1].click(); count++;
        check(points(turn) === before + 1 && player() === turn, 'Match awards point and retains turn');
        check(points('blue') + points('orange') === count, 'Score conservation');
        check(matched().length === count * 2, 'Match state');
        if (count === groups.size) byId('return-settings-button').click();
        await waitPhase(count === groups.size ? 'complete' : 'ready');
        if (count === groups.size) check(!byId('exit-dialog').open, 'Completion closes open dialog');
        check(pair.every(c=>c.tabIndex===-1), 'Matched cards removed from tab sequence');
        pair[0].click(); pair[1].click();
        check(matched().length === count * 2 && open().length === 0 && points('blue') + points('orange') === count, 'Matched cards must remain and not score twice');
      }
      check(byId('round-status').textContent.includes('All pairs found!'), 'Completion status');
      check(cards().every(c => c.getAttribute('aria-disabled') === 'true'), 'Completed round lock');
      const result = byId('round-status').textContent;
      check(result.toLowerCase().includes(target === 'draw' ? 'draw' : target + ' player wins'), 'Winner status');
      const scores = { blue: points('blue'), orange: points('orange') };
      check(scores[starter] === split && scores[other] === pairs.length - split, 'Final scores');
      const screen = byId('result-screen');
      check(!screen.hidden && byId('game-screen').hidden, 'Result screen replaces game');
      check(screen.dataset.stage === 'game-over' && screen.dataset.theme === theme, 'Game over stage/theme');
      check(byId('result-details').hidden && byId('result-confetti').hidden, 'Game over before reveal');
      check(Number(byId('result-blue-score').textContent) === scores.blue && Number(byId('result-orange-score').textContent) === scores.orange, 'Final score visible');
      check(Math.abs(screen.querySelector('.result-screen__points').getBoundingClientRect().width - 323) < 1, 'Score panel width');
      if (theme === 'code-vibes') await wait(1800); else byId('show-result-button').click();
      check(screen.dataset.stage === 'outcome' && screen.dataset.outcome === target, 'Result stage and outcome');
      check(!byId('result-details').hidden && byId('show-result-button').hidden, 'Outcome visible');
      check(byId('result-outcome').textContent.toLowerCase() === (target === 'draw' ? 'draw' : target + ' player'), 'Outcome label');
      check(byId('result-confetti').hidden === (target === 'draw'), 'Confetti winner only');
      const strip = screen.querySelector('.result-confetti__strip');
      const confettiWidth = strip.getBoundingClientRect().width;
      if (target !== 'draw') {
        check(Math.abs(confettiWidth - Math.min(innerWidth, innerWidth >= 1440 ? 1440 : 990)) < 1, 'Responsive confetti strip');
        check(getComputedStyle(strip).backgroundImage.includes(innerWidth >= 1440 ? 'confetti-wide.svg' : 'confetti.svg'), 'Correct confetti variant');
      }
      check(document.documentElement.scrollWidth <= innerWidth, 'Result overflow');
      check(document.activeElement === byId('result-home-button'), 'Result focus');
      return { mismatches: theme === 'code-vibes' ? 2 : 1, staleTimer: theme === 'code-vibes', completedPairs: count, complete: true, starter, outcome: target, scores, theme, confettiWidth, scoreWidth: screen.querySelector('.result-screen__points').getBoundingClientRect().width };
    }, outcome === 'orange' ? 'orange' : 'blue', outcome, theme);
    await sleep(950);
    const screenshot = await call('Page.captureScreenshot', { format: 'png' });
    fs.mkdirSync('docs/m2-6-3-screens/results', { recursive: true });
    fs.writeFileSync('docs/m2-6-3-screens/results/' + theme + '-' + timed.outcome + '.png', Buffer.from(screenshot.data, 'base64'));
    await evaluate(() => {
      const byId = id => document.getElementById(id);
      byId('result-home-button').click();
      if (byId('home-screen').hidden || !byId('result-screen').hidden || document.activeElement !== byId('start-button')) throw Error('Back to start');
      byId('start-button').click();
      if (!byId('start-game-button').disabled || byId('settings-form').querySelector('input:checked')) throw Error('Settings reset');
    });
    timedResults.push(timed);
    console.log(theme + ' ' + timed.outcome + ' result PASS');
    }
    await call('Page.bringToFront');
    await call('Emulation.setFocusEmulationEnabled', { enabled: true });
    await evaluate(() => {
      const form = document.getElementById('settings-form');
      form.querySelector('[name="theme"][value="code-vibes"]').click();
      form.querySelector('[name="player"][value="blue"]').click();
      form.querySelector('[name="board"][value="4x4"]').click();
      document.getElementById('start-game-button').click();
      document.querySelector('.memory-card').focus();
    });
    await call('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32 });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, nativeVirtualKeyCode: 32 });
    const keyboard = await evaluate(() => document.querySelector('.memory-card').classList.contains('is-flipped'));
    assert.equal(keyboard, true);
    await evaluate(() => document.getElementById('return-settings-button').click());
    await call('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(100);
    assert.equal(await evaluate(() => !document.getElementById('exit-dialog').open && document.querySelectorAll('.memory-card.is-flipped').length === 1), true);
    assert.equal(await evaluate(() => Number(document.getElementById('blue-score').textContent) + Number(document.getElementById('orange-score').textContent)), 0);
    report.viewports.push({ width, height, cases, timedResults, keyboard });
    console.log(width + 'x' + height + ': 24 configurations, mismatch, restart, full round and keyboard PASS');
  }
  report.layoutChecks = [];
  for (const [width, height] of [[320,568],[768,1024],[1366,768],[1440,1024],[1920,1080],[2560,1440]]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await call('Page.navigate', { url });
    await sleep(350);
    const home = await evaluate(async () => {
      await document.fonts.ready;
      const title = document.getElementById('home-title'), play = document.getElementById('start-button');
      const r = play.getBoundingClientRect(), heading = title.getBoundingClientRect();
      if (r.left < 0 || r.right > innerWidth || heading.left < 0 || heading.right > innerWidth) throw Error('Home clipping');
      return { buttonWidth:r.width, buttonHeight:r.height, titleSize:getComputedStyle(title).fontSize, animation:getComputedStyle(document.querySelector('.home-screen__controller')).animationName };
    });
    assert.equal(home.animation,'controller-float');
    if (width >= 1440) { assert.equal(home.buttonWidth,250); assert.equal(home.buttonHeight,98); assert.equal(home.titleSize,'140px'); }
    const save = async name => {
      const screenshot=await call('Page.captureScreenshot',{format:'png'});
      fs.mkdirSync('docs/m2-6-3-screens/layout',{recursive:true});
      fs.writeFileSync('docs/m2-6-3-screens/layout/'+width+'-'+name+'.png',Buffer.from(screenshot.data,'base64'));
    };
    if ([320,1440,1920].includes(width)) await save('home');
    const layouts=await evaluate(async () => {
      const byId=id=>document.getElementById(id);
      const choose=(n,v)=>byId('settings-form').querySelector('[name="'+n+'"][value="'+v+'"]').click();
      const bounds=el=>{const r=el.getBoundingClientRect();return {width:r.width,height:r.height,left:r.left,right:r.right};};
      const check=(v,m)=>{if(!v)throw Error(m);};
      const fits=el=>{const r=bounds(el);return r.left>=-1&&r.right<=innerWidth+1;};
      byId('start-button').click();
      const result=[];
      for (const theme of ['code-vibes','games','da-projects','food']) {
        choose('theme',theme);choose('player','blue');choose('board','6x6');
        check(fits(byId('theme-preview'))&&fits(document.querySelector('.settings-summary')),'Settings clipping');
        check(document.documentElement.scrollWidth<=innerWidth,'Settings overflow');
        const preview=bounds(byId('theme-preview'));
        if(innerWidth>=1440)check(Math.abs(preview.width-460)<1&&Math.abs(preview.height-412)<1,'Preview dimensions');
        if(innerWidth>=1200&&innerHeight>=850){
          const form=bounds(byId('settings-form')), top=byId('settings-form').getBoundingClientRect().top;
          check(Math.abs(form.height-539)<2,'Settings reference height');
          check(Math.abs(top-(innerHeight-539)/2)<2,'Settings centered reference top');
          check(Math.abs(bounds(document.querySelector('.settings-summary')).width-546.08)<1,'Settings summary width');
        }
        byId('start-game-button').click();
        const board=bounds(byId('memory-board')), exit=bounds(byId('return-settings-button'));
        check(fits(byId('memory-board'))&&fits(byId('return-settings-button')),'Board clipping');
        check(document.documentElement.scrollWidth<=innerWidth,'Board overflow');
        if(innerWidth>=1440){check(Math.abs(board.width-({'code-vibes':750,games:660,'da-projects':750,food:762}[theme]))<1,'Board width');if(theme==='code-vibes')check(exit.width===207&&exit.height===62,'Code exit size');if(theme==='games')check(exit.width===195&&exit.height===54,'Games exit size');}
        byId('return-settings-button').click();
        check(byId('exit-dialog').open&&fits(byId('exit-dialog')),'Dialog clipping');
        byId('cancel-exit-button').click();
        byId('return-settings-button').click();byId('confirm-exit-button').click();
        result.push({theme,preview,board,exit});
      }
      return result;
    });
    if ([320,1440,1920].includes(width)) {
      await save('settings');
      await evaluate(()=>{document.getElementById('start-game-button').click();document.getElementById('return-settings-button').click();});
      await save('exit-food');
      await evaluate(()=>{document.getElementById('cancel-exit-button').click();});
      await save('board-food');
    }
    await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.home-screen__controller')).animationName),'none');
    await call('Emulation.setEmulatedMedia',{features:[]});
    report.layoutChecks.push({width,height,home,layouts,reducedMotion:true});
    console.log('Layout '+width+'x'+height+' PASS');
  }
  report.edgeCases = [];
  for (const [size, theme] of [['4x6','games'],['6x6','food']]) {
    await call('Page.navigate',{url});
    await sleep(350);
    const edge=await evaluate(async (size,theme)=>{
      const byId=id=>document.getElementById(id);
      const check=(v,m)=>{if(!v)throw Error(m);};
      const wait=ms=>new Promise(r=>setTimeout(r,ms));
      const choose=(n,v)=>byId('settings-form').querySelector('[name="'+n+'"][value="'+v+'"]').click();
      const start=()=>{byId('start-button').click();choose('theme',theme);choose('player','blue');choose('board',size);byId('start-game-button').click();};
      const board=byId('memory-board');
      start();
      const groups=new Map();
      for(const c of board.querySelectorAll('.memory-card'))groups.set(c.dataset.motif,[...(groups.get(c.dataset.motif)??[]),c]);
      for(const pair of groups.values()){
        pair[0].click();pair[1].click();
        for(let i=0;i<100&&board.dataset.phase==='checking';i++)await wait(20);
        check(['ready','complete'].includes(board.dataset.phase),'Larger board phase');
      }
      check(Number(byId('result-blue-score').textContent)===groups.size,'Larger board score');
      check(byId('result-screen').dataset.stage==='game-over','Early result stage');
      byId('result-home-button').click();
      start();
      board.querySelector('.memory-card').click();
      await wait(1800);
      check(byId('result-screen').hidden && !byId('game-screen').hidden && board.dataset.phase==='one-open','Old result timer must not reopen screen');
      return {size,theme,pairs:groups.size,earlyResultExit:true};
    },size,theme);
    report.edgeCases.push(edge);
    console.log('Edge case '+size+' PASS');
  }
  report.contrast=[];
  await call('Page.navigate',{url});
  await sleep(350);
  const contrast=await evaluate(()=>{
    const byId=id=>document.getElementById(id);
    const choose=(n,v)=>byId('settings-form').querySelector('[name="'+n+'"][value="'+v+'"]').click();
    const rgb=s=>s.match(/[\d.]+/g).map(Number);
    const blend=(a,b)=>a.slice(0,3).map((v,i)=>v*(a[3]??1)+b[i]*(1-(a[3]??1)));
    const bg=el=>{const c=rgb(getComputedStyle(el).backgroundColor);return c[3]===1||c.length===3?c.slice(0,3):blend(c,el.parentElement?bg(el.parentElement):[255,255,255]);};
    const lum=c=>c.slice(0,3).map(v=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
    const ratio=el=>{const f=lum(rgb(getComputedStyle(el).color)),b=lum(bg(el));return (Math.max(f,b)+.05)/(Math.min(f,b)+.05);};
    const rows=[];
    byId('start-button').click();
    for(const theme of ['code-vibes','games','da-projects','food']){
      choose('theme',theme);choose('player','blue');choose('board','4x4');byId('start-game-button').click();
      const game=byId('game-screen');
      const elements=[game.querySelector('.game-screen__blue'),game.querySelector('.game-screen__orange'),byId('current-player'),byId('return-settings-button'),byId('round-status')];
      byId('return-settings-button').click();
      elements.push(byId('cancel-exit-button'),byId('confirm-exit-button'));
      const result=elements.map(e=>({label:e.id||e.className,ratio:Number(ratio(e).toFixed(2))}));
      rows.push({theme,controls:result});
      byId('confirm-exit-button').click();
    }
    return rows;
  });
  report.contrast=contrast;
  console.log('Contrast:',JSON.stringify(contrast));
  assert.ok(contrast.every(t=>t.controls.every(c=>c.ratio>=4.5)),'Contrast below 4.5:1');
  assert.deepEqual(report.errors, []);
  report.passed = true;
  fs.writeFileSync('docs/m2-6-3-browser-report.json', JSON.stringify(report, null, 2) + '\n');
  console.log('Browser PASS: 72 configurations, 12 complete rounds, 0 browser errors');
} finally {
  if (socket) socket.close();
  if (browser) browser.kill();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
  await sleep(300);
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }); } catch {}
}
