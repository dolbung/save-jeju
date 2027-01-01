// The only upstream inputs are fixed publishers, known layers, day and region.
const HOUR=3600000;
const kst=(t=Date.now())=>new Date(t+9*HOUR).toISOString().slice(0,10);
const rssSearch='https://news.google.com/rss/search?hl=ko&gl=KR&ceid=KR:ko&q='+encodeURIComponent('("제주" OR "진도" OR "추자도") ("기름유출" OR "방제" OR "벙커C유" OR "유출유" OR "기름띠" OR "해양오염") when:7d');
const inputs=[
 {name:'제주지방해양경찰청',href:'https://www.kcg.go.kr/jejucgh/na/ntt/selectNttList.do?bbsId=281',type:'kcg'},
 {name:'해양수산부 연안포털',href:'https://coast.mof.go.kr/coastNews/board/newsBoardList.do',type:'mof'},
 {name:'연합뉴스',href:'https://www.yna.co.kr/rss/local.xml',type:'rss'},
 {name:'Google 뉴스',href:rssSearch,type:'rss'}
];
const decode=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&(#x[a-f\d]+|#\d+|apos|nbsp|amp|quot|lt|gt);/gi,(_,a)=>{
 if(a[0]!=='#')return ({apos:"'",amp:'&',quot:'"',lt:'<',gt:'>',nbsp:' '})[a.toLowerCase()];
 const n=a[1]==='x'?parseInt(a.slice(2),16):Number(a.slice(1));
 return n>0&&n<0x110000?String.fromCodePoint(n):' ';
}).trim();
const plain=s=>decode(s).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const tag=(s,key)=>decode(s.match(new RegExp('<'+key+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+key+'>','i'))?.[1]||'');
const relevant=s=>/디엘\s*[앰엠암]\s*버|동거차도|뉴챌린지호/.test(s)||(/제주|진도|추자도|구좌|성산|월정리|우도|행원리|김녕/.test(s)&&/기름\s*(띠|덩|유출|오염|제거|범벅|방제|확산|피해)|유출유|벙커\s*C|폐유|유류\s*(오염|유출|사고|피해)|타르\s*볼|유조선|해양\s*오염|기름.{0,12}(제주|해안|바다|방제)|(?:해안|해양|해상|갯바위|유류|오염).{0,12}방제|방제.{0,14}(봉사|해안|해상|해경)/i.test(s));
function trimTitle(t){
 t=t.replaceAll('&middot;','·').replace(/\s+-\s+.*/,'').trim();
 const compact=t.match(/^(?:\(동정\)\s*)?(.{5,14}?)[,\s].*/);
 if(compact){
  const next=t.indexOf(compact[1],t.indexOf(compact[1])+compact[1].length);
  if(next>17)t=t.slice(0,next).trim();
 }
 return t.slice(0,100);
}
function validItem(head,date,url,publisher,kind,base){
 const title=trimTitle(plain(head)),ts=Date.parse(date);
 if(!relevant(title)||!Number.isFinite(ts)||ts<Date.parse('2026-12-25T00:00+09:00')||ts>Date.now()+900000)return [];
 let link;
 try{link=new URL(url,base)}catch{return []}
 const host=link.hostname;
 if(!url||!/^https?:$/.test(link.protocol)||link.username||link.password||!['news.google.com','www.kcg.go.kr','kcg.go.kr','coast.mof.go.kr','www.yna.co.kr','yna.co.kr','m.yna.co.kr'].includes(host))return [];
 link.protocol='https:';link.hash='';
 if(host.endsWith('yna.co.kr')&&link.pathname.startsWith('/view/'))link.search='';
 return [{title,published:new Date(ts).toISOString(),publisher:plain(publisher).slice(0,48),href:link.href,kind}];
}
function rss(xml,feed){
 if(!/<(?:rss|channel)\b/i.test(xml))throw Error('format');
 return [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].flatMap(([,item])=>{
   const publisher=plain(tag(item,'source'))||feed.name;
   let title=tag(item,'title');
   if(title.endsWith(' - '+publisher))title=title.slice(0,-publisher.length-3);
   let url=tag(item,'link');
   return validItem(title,tag(item,'pubDate'),url,publisher,'news',feed.href);
 });
}
function board(html,feed){
 const rows=[...html.matchAll(/<(tr|li|article)\b[^>]*>([\s\S]*?)<\/\1>/gi)];
 let dated=0;
 const out=rows.flatMap(([,_,row])=>{
   const dt=plain(row).match(/(20\d\d)[.\-/]\s?(\d\d?)[.\-/]\s?(\d\d?)/);
   if(!dt)return [];
   const [,y,m,d]=dt;
   const asDate=y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0')+'T00:00:00+09:00';
   const anchors=[...row.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
   const title=anchors.map(a=>plain(a[2].replace(/<br\s*\/?\s*>[\s\S]*/i,''))).sort((a,b)=>b.length-a.length)[0]||'';
   if(!title)return [];
   let url=decode(anchors.map(a=>a[1].match(/\bhref\s*=\s*["']([^"']+)/i)?.[1]||'').find(h=>/selectNttInfo\.do|newsBoardView\.do/.test(h))||'');
   if(feed.type==='kcg'){
    const id=row.match(/(?:nttSn=|data-(?:sn|id|ntt-?sn)\s*=\s*['"]?|(?:NttInfo|view|detail)\s*\(\s*['"]?)(\d{4,8})/i)?.[1]||row.match(/['"](\d{5,7})['"]/)?.[1];
    if(id)url='/jejucgh/na/ntt/selectNttInfo.do?mi=2712&nttSn='+id;
   }else if(!url){
    const id=row.match(/(?:seq=|(?:view|detail)\w*\(\s*['"]?)(\d{4,8})/i)?.[1];
    if(id)url='/coastNews/board/newsBoardView.do?seq='+id;
   }
   if(!url)return [];
   dated++;
   return validItem(title,asDate,url,feed.name,'official',feed.href);
 });
 if(!dated)throw Error('format');
 return out;
}
async function collect(feed){
 try{
  const response=await fetch(feed.href,{redirect:'follow',signal:AbortSignal.timeout(12500),headers:{Accept:'application/rss+xml, application/xml, text/html'}});
  if(!response.ok)throw Error('http-'+response.status);
  const data=await response.text();
  if(data.length>2400000)throw Error('size');
  const items=feed.type==='rss'?rss(data,feed):board(data,feed);
  return {name:feed.name,ok:true,items};
 }catch(err){
  return {name:feed.name,ok:false,items:[],issue:/^(format|size|http-\d+)$/.test(err.message)?err.message:'connection'};
 }
}
function unique(rows){
 const urls=new Set(), titles=new Set(),out=[];
 for(const row of rows){
  const key=row.title.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  if(!key||titles.has(key)||urls.has(row.href))continue;
  urls.add(row.href);titles.add(key);out.push(row);
 }
 return out;
}
async function digest(db,now=Date.now()){
 const slot=Math.floor(now/HOUR);
 // One atomic claim per KST hour even if multiple tabs request a refresh.
 const first=await db.prepare('INSERT INTO news_runs (slot,started) VALUES (?,?) ON CONFLICT(slot) DO UPDATE SET started=excluded.started WHERE completed IS NULL AND started < ?').bind(slot,now,now-120000).run();
 if(first.meta.changes>0){
  const checks=await Promise.all(inputs.map(collect));
  const rows=unique(checks.flatMap(x=>x.items)).slice(0,75);
  const summary=checks.map(({items,...x})=>({...x,count:items.length}));
  await db.batch([
   ...rows.map(x=>db.prepare('INSERT OR IGNORE INTO headlines (href,title,publisher,kind,published) VALUES (?,?,?,?,?)').bind(x.href,x.title,x.publisher,x.kind,x.published)),
   db.prepare('DELETE FROM news_runs WHERE slot<?').bind(slot-96),
   db.prepare('DELETE FROM headlines WHERE href IN (SELECT href FROM headlines ORDER BY published DESC LIMIT -1 OFFSET 500)'),
   db.prepare('UPDATE news_runs SET completed=?,summary=? WHERE slot=?').bind(Date.now(),JSON.stringify(summary),slot)
  ]);
 }
 let row=await db.prepare('SELECT started,completed,summary FROM news_runs WHERE slot=?').bind(slot).first();
 // One retry of failed publishers only, on a subsequent visit after at least five minutes.
 if(row?.completed && now-row.completed>300000 && row.started<=row.completed){
  const previous=JSON.parse(row.summary);
  const pending=inputs.filter(f=>previous.some(x=>!x.ok&&!x.retried&&x.name===f.name));
  if(pending.length){
   const claim=await db.prepare('UPDATE news_runs SET started=? WHERE slot=? AND started=? AND completed=?').bind(now,slot,row.started,row.completed).run();
   if(claim.meta.changes){
    const retried=await Promise.all(pending.map(collect));
    const records=unique(retried.flatMap(r=>r.items)).slice(0,75);
    const summary=previous.map(x=>{
     const again=retried.find(c=>c.name===x.name);
     if(!again)return x;
     const {items,...state}=again;
     return {...state,retried:true,count:items.length};
    });
    const completed=Date.now();
    await db.batch([...records.map(x=>db.prepare('INSERT OR IGNORE INTO headlines (href,title,publisher,kind,published) VALUES (?,?,?,?,?)').bind(x.href,x.title,x.publisher,x.kind,x.published)),db.prepare('UPDATE news_runs SET completed=?,summary=? WHERE slot=?').bind(completed,JSON.stringify(summary),slot)]);
    row={completed,summary:JSON.stringify(summary)};
   }
  }
 }
 const {results}=await db.prepare('SELECT href,title,publisher,kind,published FROM headlines ORDER BY published DESC LIMIT 100').all();
 return {checked:row?.completed||null,next:(slot+1)*HOUR,checks:row?.summary?JSON.parse(row.summary):[],items:results.map(r=>({...r,title:trimTitle(r.title)})),pending:!row?.completed};
}
const areas={route:[125.32,33.04,127.50,34.37],east:[126.48,33.28,127.16,33.695],jeju:[125.90,33.00,127.24,33.818]};
const layers={viirs:'VIIRS_NOAA20_CorrectedReflectance_TrueColor',aqua:'MODIS_Aqua_CorrectedReflectance_TrueColor'};
function nasa(day,area,sensor){
 return 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS='+layers[sensor]+'&STYLES=&SRS=EPSG:4326&BBOX='+areas[area].join(',')+'&WIDTH=960&HEIGHT=704&FORMAT=image/png&TRANSPARENT=TRUE&TIME='+day;
}
async function frame(url,bucket){
 const {day,area,sensor}=Object.fromEntries(url.searchParams);
 if(!Object.hasOwn(layers,sensor)||!Object.hasOwn(areas,area)||!/^\d{4}-\d\d-\d\d$/.test(day)||day<'2026-12-24'||day>kst()||!Number.isFinite(Date.parse(day))||kst(Date.parse(day))!==day)return new Response(null,{status:400});
 const key='daily/v1/'+sensor+'/'+area+'/'+day+'.png';
 const headers={'Content-Type':'image/png','Cache-Control':'private, max-age=3600','X-Content-Type-Options':'nosniff'};
 const stored=await bucket?.get(key).catch(()=>null);
 if(stored&&(day<kst(Date.now()-48*HOUR)||Date.now()-stored.uploaded.getTime()<HOUR))return new Response(stored.body,{headers});
 try{
  const res=await fetch(nasa(day,area,sensor),{signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error('upstream '+res.status);
  const bytes=await res.arrayBuffer();
  const view=new DataView(bytes);
  if(bytes.byteLength<5000||bytes.byteLength>4000000||view.getUint32(0)!==0x89504e47||view.getUint32(16)!==960||view.getUint32(20)!==704)throw Error('empty');
  if(bucket)await bucket.put(key,bytes,{httpMetadata:{contentType:'image/png'}}).catch(()=>{});
  return new Response(bytes,{headers});
 }catch(e){
  if(stored)return new Response(stored.body,{headers});
  return Response.json({error:/^(upstream \d+|empty)$/.test(e.message)?e.message:'connection'},{status:503,headers:{'Cache-Control':'no-store'}});
 }
}
async function radar(bucket){
 // Only request public Sentinel-1 metadata for a fixed region from Jindo to Jeju.
 const key="radar/jeju-v2.json";
 const cached=await bucket?.get(key).catch(()=>null);
 if(cached&&Date.now()-cached.uploaded.getTime()<HOUR)return new Response(cached.body,{headers:{'Content-Type':'application/json'}});
 const q=new URLSearchParams({dataset:'SENTINEL-1',processingLevel:'GRD_HD',intersectsWith:'POLYGON((125.75 33.95,126.45 33.4,127.03 33.4,127.03 33.75,126.18 34.25,125.75 34.25,125.75 33.95))',start:'2026-12-17T00:00:00Z',end:new Date().toISOString().slice(0,19)+'Z',maxResults:'45',output:'geojson'});
 try{
  const resp=await fetch('https://api.daac.asf.alaska.edu/services/search/param?'+q,{signal:AbortSignal.timeout(14000)});
  if(!resp.ok)throw Error('upstream '+resp.status);
  const data=await resp.json();
  const scenes=data.features.map(item=>{
   const p=item.properties;
   const image=[p.browse].flat().find(s=>typeof s==='string'&&/^https:\/\/(?:[a-zA-Z0-9.-]+\.)?(?:asf\.alaska\.edu|earthdata\.nasa\.gov)\/.+\.(jpg|jpeg|png)$/i.test(s));
   return {day:p.startTime,track:p.pathNumber,direction:p.flightDirection,satellite:p.platform,scene:p.sceneName||p.fileID,image,};
  });
  const body=JSON.stringify({scenes});
  if(bucket&&scenes.length)await bucket.put(key,body,{httpMetadata:{contentType:'application/json'}}).catch(()=>{});
  return new Response(body,{headers:{'Content-Type':'application/json'}});
 }catch(e){
  if(cached)return new Response(cached.body,{headers:{'Content-Type':'application/json'}});
  return Response.json({error:/^upstream \d+$/.test(e.message)?e.message:'connection'},{status:503});
 }
}


function decodeBytes(b64){const s=atob(b64);const bytes=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);return bytes}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
  if(url.pathname==='/api/news'){
   try{return Response.json(await digest(env.DB),{headers:{'Cache-Control':'private, no-store'}})}
   catch(err){console.error('news storage',err.message);return Response.json({error:'database'},{status:503})}
  }
  if(url.pathname==='/api/radar')return radar(env.BUCKET);
  if(url.pathname==='/api/frame')return frame(url,env.BUCKET);
  const path=url.pathname==='/'?'/index.html':url.pathname;
  if(!Object.hasOwn(embedded,path))return new Response('Not found',{status:404});
  const [mime,b64]=embedded[path];
  return new Response(request.method==='HEAD'?null:decodeBytes(b64),{headers:{'Content-Type':mime,'Cache-Control':path.endsWith('.woff2')?'private,max-age=604800':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
 }
};
export {rss,board,unique,validItem,inputs,nasa,digest,frame};
