import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const files = fs.readdirSync('src', { recursive: true }).filter(f => f.endsWith('.ts')).map(f => path.join('src', f));
const functions = [];
const checks = [];
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  const lines = source.split(/\r?\n/);
  assert.match(path.basename(file), /^[a-z][a-z0-9-]*\.ts$/);
  assert.ok(!/\bany\b/.test(source), file + ': any');
  assert.ok(!/\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b/.test(source), file + ': inline HTML');
  assert.ok(lines.every(l => !l.includes('\t') && (/^\s*\*/.test(l) || l.match(/^ */)[0].length % 2 === 0)), file + ': indentation');
  for (const m of source.matchAll(/^\s*(?:export )?(?:class|interface|type)\s+(\w+)/gm)) assert.match(m[1], /^[A-Z][A-Za-z0-9]*$/);
  for (const m of source.matchAll(/\bconst\s+(\w+)\s*:/g)) assert.match(m[1], /^[A-Z][A-Z0-9_]*$/);
  for (let i=0;i<lines.length;i++) {
    const m=lines[i].match(/^((?:  )?)(?:(?:export )?function |private )?([a-zA-Z]\w*)(?:<[^>]+>)?\(/);
    if (!m || !(/^\s*(?:(?:export )?function |private |constructor\(|getState\(|canSelect\(|select\(|dispose\()/.test(lines[i]))) continue;
    const end=lines.findIndex((l,j)=>j>i&&l===m[1]+'}');
    assert.ok(end>i,file+' '+m[2]);
    assert.ok(end-i+1<=14,file+' '+m[2]+' '+(end-i+1)+' lines');
    assert.match(lines[i-1],/^\s*(?:\/\*\*.*\*\/|\*\/)$/);
    assert.match(m[2],/^[a-z][A-Za-z0-9]*$/);
    functions.push({file:file.replaceAll('\\','/'),name:m[2],lines:end-i+1});
  }
  checks.push(file.replaceAll('\\','/'));
}
const html=fs.readFileSync('index.html','utf8');
assert.ok(html.startsWith('<!DOCTYPE html>'));
for(const pattern of [/<html lang="en">/,/<meta charset="UTF-8"/,/<title>Memory<\/title>/,/<link rel="icon"/,/<main>/,/<figure /,/<figcaption /,/<fieldset>/,/<legend>/,/<dialog /]) assert.match(html,pattern);
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
for(const img of html.matchAll(/<img\b[^>]*>/g)) assert.match(img[0],/\balt="[^"]*"/);
for(const m of html.matchAll(/\b(?:aria-labelledby|aria-describedby)="([^"]+)"/g)) for(const id of m[1].split(' ')) assert.ok(ids.includes(id),id);
assert.ok(!/\bstyle=|\bonclick=|Lorem ipsum/i.test(html));
assert.ok(html.split(/\r?\n/).every(l=>!l.includes('\t')&&l.match(/^ */)[0].length%2===0));
const sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const manifest=JSON.parse(fs.readFileSync('docs/figma-source/asset-manifest.json','utf8'));
assert.equal(manifest.length,76);
for(const a of manifest)assert.equal(sha(a.path),a.sha256,a.path);
assert.equal(sha('docs/figma-source/Memory.zip'),'4115a5fd1dcfb1b24f03c0918d03827e6d4dd94d8d398e33e60fbc1481fc0c7f');
assert.equal(sha('docs/memory-checklist.md'),'be0b289800f52224220e142b7bdc7a815cf2a1d957faa29e112b45d51ef4a753');
const report={files:checks,functions,maxLines:Math.max(...functions.map(f=>f.lines)),htmlIds:ids.length,originalAssets:76,limitations:'Regex checks of named functions and source structure plus manual review; not a full parser, HTML validator or WCAG certification. Inline callbacks reviewed manually.'};
fs.writeFileSync('docs/m2-6-2-code-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({files:files.length,functions:functions.length,maxLines:report.maxLines,htmlIds:ids.length,originalAssets:76}));
