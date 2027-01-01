// Only include the public dashboard. Never expose the worker source, DB or local configuration as assets.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
const mime = {
  js:'text/javascript; charset=utf-8', css:'text/css; charset=utf-8', html:'text/html; charset=utf-8',
  json:'application/json; charset=utf-8', txt:'text/plain; charset=utf-8', svg:'image/svg+xml', woff2:'font/woff2',
};
const publicFiles = [
  'index.html','logo.svg','beacon.svg','style.css','observe.css','main.js','coast.js','map.js',
  'observe.js','status.json','reports.json','PretendardVariable.woff2','OFL.txt',
];
const embedded = {};
for (const name of publicFiles) {
  embedded['/'+name] = [mime[name.split('.').at(-1)], (await readFile(name)).toString('base64')];
}
const entry = 'dist/server/index.js';
await mkdir('dist/server',{recursive:true});
await writeFile(entry, 'const embedded='+JSON.stringify(embedded)+';\n'+await readFile('worker.mjs','utf8'));
const {default:worker}=await import('./'+entry);
assert.equal(typeof worker.fetch,'function');
const home=await worker.fetch(new Request('http://localhost/'),{});
assert.equal(home.status,200);
assert.equal(await home.text(),await readFile('index.html','utf8'));
for (const path of ['/worker.mjs','/schema.sql','/.env']) {
  assert.equal((await worker.fetch(new Request('http://localhost'+path),{})).status,404);
}
console.log('Built '+entry+' with '+publicFiles.length+' public files.');
