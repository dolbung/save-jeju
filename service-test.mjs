import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {inputs, rss, board, unique, validItem, frame, digest} from './worker.mjs';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync('schema.sql','utf8'));
const DB={prepare(q){const stmt=db.prepare(q);let args=[];return {bind(...a){args=a;return this},run(){return {meta:stmt.run(...args)}},first(){return stmt.get(...args)},all(){return {results:stmt.all(...args)}}}},batch:items=>items.map(i=>i.run())};
const raw='<rss><channel><item><title><![CDATA[제주 해안 기름 방제]]></title><pubDate>Tue, 29 Dec 2026 13:30:00 +0900</pubDate><link>https://www.yna.co.kr/view/AKR20261229?d=2</link></item><item><title>제주 과수 농가 방제</title><pubDate>Tue, 29 Dec 2026 13:30:00 +0900</pubDate><link>https://www.yna.co.kr/view/other</link></item></channel></rss>';
const kcg='<table><tr><td>930</td><td><a data-id="74610">유조선 디엘 엠버호 기름 유출</a></td><td>2026.12.29</td></tr></table>';
const mof='<li><a href="/coastNews/board/newsBoardView.do?dt2=610&amp;seq=12620">제주 해안 유류 유출사고 대응<br>브리핑</a>2026-12-31</li>';
assert.equal(board(kcg,inputs[0])[0].href,'https://www.kcg.go.kr/jejucgh/na/ntt/selectNttInfo.do?mi=2712&nttSn=74610');
assert.equal(board(mof,inputs[1])[0].title,'제주 해안 유류 유출사고 대응');
const list=rss(raw,inputs[2]);assert.equal(list.length,1);
assert.equal(unique([...list,...list]).length,1);
assert.deepEqual(validItem('제주 기름 유출','2026-12-28','javascript:alert(1)','a','news',inputs[2].href),[]);
assert.deepEqual(validItem('제주 기름 유출','2023-12-28','https://www.yna.co.kr/','a','news',inputs[2].href),[]);
const start=Math.floor(Date.now()/3600000)*3600000;
const originalFetch=global.fetch;
const received=inputs.map(()=>0);
global.fetch=async url=>{
 const idx=inputs.findIndex(x=>x.href===url);
 assert(idx>=0);
 received[idx]+=1;
 if(!idx&&received[idx]===1)throw Error('test timeout');
 return new Response([kcg,mof,raw,raw][idx]);
};
try{
 const runs=await Promise.all([digest(DB,start+10),digest(DB,start+11),digest(DB,start+12)]);
 assert.deepEqual(received,[1,1,1,1]);
 const sameHour=await digest(DB,start+13);
 assert.equal(sameHour.items.length,2);assert(sameHour.checks.some(x=>!x.ok));
 db.exec('UPDATE news_runs SET completed=started+1000');
 const retry=await digest(DB,start+600000);
 assert.deepEqual(received,[2,1,1,1]);assert.equal(retry.items.length,3);
 await digest(DB,start+700000);assert.deepEqual(received,[2,1,1,1]);
 const reopened=await digest(DB,start+7200000);
 assert.deepEqual(received,[3,2,2,2]);assert.equal(reopened.items.length,3);
 const api='https://example.org/api/frame?sensor=viirs&area=route&day=';
 for(const d of ['2026-12-01','2026-12-33','9999-12-31','bad']){
  assert.equal((await frame(new URL(api+d))).status,400);
 }
 global.fetch=async()=>new Response(new Uint8Array(10000));
 assert.equal((await frame(new URL(api+'2026-12-25'))).status,503);
}finally{global.fetch=originalFetch}
console.log('Passed hourly deduplication, selective retry, reopen, feed parsing, date and image checks.');

