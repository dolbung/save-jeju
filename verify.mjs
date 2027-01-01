import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const file=name=>readFileSync(name,'utf8');
const d=JSON.parse(file('status.json'));
const h=file('index.html');
for (const [,src] of h.matchAll(/(?:src|href)="([^"#]+)"/g))assert(existsSync(src),src);
for (const name of ['main.js','map.js','coast.js','observe.js']) new vm.Script(file(name));
const check=k=>assert(d.sources[k]&&new URL(d.sources[k][3]).protocol==='https:',k);
for(const o of d.observations){check(o.source);assert(o.oil>0&&o.waste>0)}
for(const r of [...d.notices,...d.events])check(r.at(-1));
check(d.volunteer.source);
const geo=vm.runInNewContext(file('map.js').split('const colors')[0]+'stations');
for(const x of geo){check(x.at(-1));assert(x[2]>125&&x[2]<128&&x[3]>33&&x[3]<35)}
assert(Date.parse(d.revision)>Date.parse(d.accident));
assert(d.rate===null || (d.rate>=0&&d.rate<=100));
console.log('Passed:',geo.length,'map records,',d.observations.length,'observations,',d.events.length,'events,',d.notices.length,'notices.');

await import('./service-test.mjs');
