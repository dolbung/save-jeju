'use strict';
(()=>{
const H=3600000,D=24*H;
const today=()=>new Date(Date.now()+9*H).toISOString().slice(0,10);
const dayText=d=>d.slice(5).replace('-','.');
const korean=t=>new Date(new Date(t).getTime()+9*H).toISOString().slice(0,16).replace('T',' ').replaceAll('-','.');
const bounds={route:[125.32,33.04,127.50,34.37],east:[126.48,33.28,127.16,33.695],jeju:[125.90,33.00,127.24,33.818]};
const sensors={viirs:'NOAA-20',aqua:'Aqua'};
const day0='2026-12-24',offset=d=>Math.round((Date.parse(d)-Date.parse(day0))/D);
const dateAt=i=>new Date(Date.parse(day0)+D*i).toISOString().slice(0,10);
const slot=id=>$('#date'+id),layer=id=>$('#layer'+id),cap=id=>$('#cap'+id);
let area='route',mode='daily',curtain=$('#wipe'),cur=0,running=false,solo=false,advance,playId=0,launch=0,radarFetch=null;
const files={},images=new Map();
const originalHint=$('#satInfoText').textContent;
function setRange(){
 slot('A').max=slot('B').max=today();
 $('#scrub').max=offset(today());
}
function setCut(){
 const p=curtain.value;
 $('#split').style.setProperty('--cut',p+'%');
 curtain.setAttribute('aria-valuetext','왼쪽 '+p+'%, 오른쪽 '+(100-p)+'%');
}
curtain.oninput=setCut;
function overlay(day,zone){
 const [w,s,e,n]=bounds[zone],kx=960/((e-w)*1000),ky=704/((n-s)*1200);
 const transform='matrix('+kx+' 0 0 '+ky+' '+((126-w)*kx*1000)+' '+((n-33.6)*ky*1200)+')';
 const order=stations.map((a,i)=>({a,i})).filter(({a})=>(a[5].startsWith('12')?'2026-':'2027-')+a[5].replace('.','-')<=day);
 const xy=(x,y)=>[(x-w)*960/(e-w),(n-y)*704/(n-s)];
 const coast='<g transform="'+transform+'"><path d="'+islands+(zone==='route'?northCoast:'')+'" vector-effect="non-scaling-stroke" fill="none" stroke-opacity=".84" stroke="#62f4d7" stroke-width="1.15"/></g>';
 let points='',places='';
 const names=zone==='route'?[[126.08,34.265,'진도군'],[126.18,33.951,'추자도'],[126.51,33.37,'제주도']]:zone==='jeju'?[[126.48,33.43,'제주도'],[126.55,33.21,'서귀포시'],[127.04,33.51,'우도']]:[[126.8,33.51,'구좌읍'],[126.95,33.475,'성산'],[127.01,33.522,'우도']];
 for(const [x,y,name] of names){
  const [px,py]=xy(x,y);
  places+='<text x="'+px+'" y="'+py+'" font-size="25" text-anchor="middle" font-weight="700" fill="#fff" stroke="#163944" stroke-width="6" stroke-linejoin="round" paint-order="stroke">'+name+'</text>';
 }
 for(const {a,i} of order){
  const [x,y]=xy(a[2],a[3]);if(x<0||x>960||y<0||y>704)continue;
  const r=zone==='route'?8:10;
  points+='<circle cx="'+x+'" cy="'+y+'" r="'+(r+3)+'" fill="#132638" opacity=".6"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+colors[a[4]]+'" stroke="white" stroke-width="3"/>';
 }
 return '<svg class="evidence" viewBox="0 0 960 704" aria-hidden="true">'+coast+places+points+'</svg>';
}
function renderNotice(day){
 $('#frameDay').textContent=dayText(day);$('#scrub').value=offset(day);
 $('#scrub').setAttribute('aria-valuetext',day);
 $('#satLegend').hidden=!$('#overlay').checked;
 const idx=data?data.observations.findLastIndex(a=>a.date===day):-1;
 const totals=$('#matchedTotals');totals.hidden=idx<0;
 if(idx>=0){
  const a=data.observations[idx];
  totals.dataset.do='obs:'+idx;totals.textContent=dayText(day)+' 누적 수거량　'+number(a.oil)+' L · '+number(a.waste)+'톤';
 }
 const record=data?.events.find(r=>r[0]===dayText(day)&&day.slice(0,4)===(r[0].startsWith('12')?'2026':'2027'));
 const content=record?record.slice(1):day===day0?['사고 전날','사고 이전 해역의 모습을 비교해 보세요.']:['확인된 현장 기록 없음','이 날짜에는 검토된 기록이 없습니다.'];
 const link=content[2]?data.sources[content[2]]:null;
 $('#satEvent').innerHTML='<b><time>'+dayText(day)+'</time>'+safe(content[0])+'</b><span>'+safe(content[1])+'</span>'+(link?'<a target="_blank" rel="noopener noreferrer" href="'+safe(link[3])+'">'+safe(link[0])+' 원문</a>':'');
}
function getFrame(day,region,sensor){
 const url='/api/frame?'+new URLSearchParams({sensor,area:region,day});
 if(images.has(url))return images.get(url);
 const promise=new Promise((ok,fail)=>{
   const img=new Image();
   const timer=setTimeout(()=>{img.src='';fail(Error('timeout'))},17000);
   img.onload=()=>{clearTimeout(timer);if(img.naturalWidth!==960||img.naturalHeight!==704)fail(Error('size'));else ok({img,sensor,region})};
   img.onerror=()=>{clearTimeout(timer);fail(Error('no scene'))};
   img.src=url;
 }).catch(e=>{images.delete(url);throw e});
 images.set(url,promise);
 if(images.size>18)images.delete(images.keys().next().value);
 return promise;
}
async function load(day,region,pick){
 const options=pick==='auto'?(day==='2027-01-01'?['aqua','viirs']:['viirs','aqua']):[pick];
 for(const sensor of options){
  try{return await getFrame(day,region,sensor)}catch{}
  if(region!=='route')try{return await getFrame(day,'route',sensor)}catch{}
 }
 return null;
}
function message(id,t){layer(id).innerHTML='<div class="missing">'+safe(t)+'</div>'}
function renderLayer(id,d,loaded){
 if(!loaded){
  message(id,'이 날짜의 영상 없음\n다른 날이나 위성을\n선택하세요.');
  cap(id).innerHTML=dayText(d)+'<small>수신 불가</small>';
  $('#reloadPhotos').hidden=false;
  return;
 }
 const photo=loaded.img.cloneNode();
 const crop=loaded.region!==area;
 if(crop){
  const [w,s,e,n]=bounds[area],[W,S,E,N]=bounds[loaded.region];
  Object.assign(photo.style,{objectFit:'fill',right:'auto',bottom:'auto',width:100*(E-W)/(e-w)+'%',height:100*(N-S)/(n-s)+'%',left:100*(W-w)/(e-w)+'%',top:100*(n-N)/(n-s)+'%'});
 }
 photo.alt=d+' '+sensors[loaded.sensor]+' 자연색 위성사진';
 layer(id).replaceChildren(photo);
 if($('#overlay').checked)layer(id).insertAdjacentHTML('beforeend',overlay(d,area));
 cap(id).innerHTML=d.replaceAll('-','.')+'<small>'+sensors[loaded.sensor]+(crop?' · 확대':'')+'</small>';
}
function clearSolo(){
 solo=false;$('#split').classList.remove('previewOnly');$('#returnSplit').hidden=true;
}
function removeTimer(){
 running=false;clearTimeout(advance);playId++;
 $('#play').innerHTML=icon('play')+'하루씩 재생';
}
function validate(){
 const a=slot('A').value,b=slot('B').value;
 const err=!a||!b||a<day0||b<day0||a>today()||b>today()?'사고 전날부터 오늘 사이의 날짜를 선택하세요.':b<a?'비교일을 기준일과 같거나 늦게 설정하세요.':a===b?'두 날짜가 같아요. 다른 날짜를 선택해 보세요.':'';
 $('#dateWarning').textContent=err;
 return !err;
}
async function draw(){
 if(mode!=='daily'){showLocal();return}
 const version=++launch;
 if(!solo&&!validate()){
  for(const key of ['A','B']){message(key,'날짜 확인 필요');cap(key).textContent='날짜 재선택'}
  $('#matchedTotals').hidden=true;$('#satEvent').textContent='유효한 두 날짜를 선택하면 관측 기록이 표시됩니다.';return;
 }
 const region=area,pick=$('#satSensor').value;
 const days={A:slot('A').value,B:solo?dateAt(cur):slot('B').value};
 const keys=solo?['B']:['A','B'];
 $('#split').classList.toggle('previewOnly',solo);
 $('#reloadPhotos').hidden=true;
 $('#photoCredit').textContent='NASA GIBS · '+(solo?'일별 자연색 영상':'가운데 선을 움직여 비교하세요.');
 renderNotice(days.B);
 const work=keys.map(async id=>{
  const day=days[id];
  cap(id).textContent=day.replaceAll('-','.');
  message(id,'위성사진 확인 중');
  const loaded=await load(day,region,pick);
  if(version===launch)renderLayer(id,day,loaded);
  return !!loaded;
 });
 const statuses=await Promise.all(work);
 if(version===launch&&statuses.every(Boolean)&&!solo){
  const same=cap('A').querySelector('small').textContent.split(' ')[0]===cap('B').querySelector('small').textContent.split(' ')[0];
  if(!same)$('#photoCredit').textContent='NASA GIBS · 두 위성의 촬영 시각과 색감은 다를 수 있습니다.';
 }
}
function compare(){
 removeTimer();clearSolo();draw();
}
function single(){
 solo=true;$('#returnSplit').hidden=false;return draw();
}
async function autoplay(seq){
 if(!running||seq!==playId)return;
 await single();
 if(!running||seq!==playId)return;
 if(cur>=Number($('#scrub').max)){removeTimer();return}
 if(area==='route')load(dateAt(cur+1),area,$('#satSensor').value);
 advance=setTimeout(()=>{cur++;autoplay(seq)},2100);
}
$('#play').onclick=()=>{
 if(running){removeTimer();return}
 if(!solo||cur>=Number($('#scrub').max))cur=(slot('A').value===day0?0:1);
 running=true;$('#play').innerHTML=icon('pause')+'일시 정지';autoplay(++playId);
};
$('#scrub').oninput=e=>{
 removeTimer();cur=Number(e.target.value);$('#frameDay').textContent=dayText(dateAt(cur));advance=setTimeout(single,95);
};
for(const opt of $$('.areas button'))opt.onclick=()=>{
 area=opt.dataset.area;
 $$('.areas button').forEach(b=>b.setAttribute('aria-pressed',b===opt));removeTimer();draw();
};
for(const el of [slot('A'),slot('B')])el.onchange=compare;
for(const sel of ['#satSensor','#overlay'])$(sel).onchange=()=>{removeTimer();draw()};
$('#reloadPhotos').onclick=()=>{removeTimer();draw()};
function enlarge(){
 const big=$('#satellite').classList.toggle('deskPhoto'),btn=$('#bigPhoto');
 btn.innerHTML=icon(big?'shrink':'expand');btn.title=big?'위성사진 크게 보기 종료':'위성사진 크게 보기';btn.setAttribute('aria-label',btn.title);
 $$('header,.intro,.metrics,.columns>*:not(#satellite),.notes,footer').forEach(el=>el.inert=big);
 if(!big)$('#satellite').scrollIntoView({block:'nearest',behavior:'instant'});
 btn.focus({preventScroll:true});
}
$('#bigPhoto').onclick=enlarge;
$('#matchedTotals').onclick=removeTimer;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#satellite').classList.contains('deskPhoto'))enlarge()});
$('#localSlots').innerHTML=['A','B'].map((id,i)=>'<div class="uploadLine"><label>'+(i?'오른쪽 사진':'왼쪽 사진')+'<input type="file" accept="image/png,image/jpeg,image/webp" id="file'+id+'"></label><label>촬영 시각 (선택)<input type="datetime-local" id="time'+id+'"></label></div>').join('');
function showLocal(){
 launch++;$('#photoCredit').textContent='내 기기에서만 비교 · JPG, PNG, WebP';$('#reloadPhotos').hidden=true;
 for(const id of ['A','B']){
  const stamp=$('#time'+id).value;
  cap(id).textContent=stamp?stamp.replace('T',' '):id==='A'?'왼쪽 사진':'오른쪽 사진';
  if(!files[id]){message(id,'사진을 선택하세요');continue}
  const el=new Image();el.src=files[id];el.alt=cap(id).textContent;el.onerror=()=>message(id,'읽을 수 없는 사진');
  layer(id).replaceChildren(el);
 }
}
for(const id of ['A','B']){
 $('#file'+id).onchange=e=>{
  const f=e.target.files[0];
  if(!f)return;
  if(files[id])URL.revokeObjectURL(files[id]);delete files[id];
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>25*1024*1024){e.target.value='';toast('25MB 이하의 JPG, PNG, WebP를 선택하세요.')}
  else files[id]=URL.createObjectURL(f);
  showLocal();
 };
 $('#time'+id).onchange=showLocal;
}
$('#clearLocal').onclick=()=>{
 for(const id of ['A','B']){
  if(files[id])URL.revokeObjectURL(files[id]);delete files[id];$('#file'+id).value='';$('#time'+id).value='';
 }
 showLocal();
};
$$('[data-view]').forEach(el=>el.onclick=()=>{
 mode=el.dataset.view;
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',el===b));
 $('#dailyBox').hidden=mode!=='daily';$('#localBox').hidden=mode!=='local';
 $('#satInfoText').textContent=mode==='daily'?originalHint:'사진은 저장되지 않습니다. 탭을 닫거나 새로고침하면 선택한 사진은 사라집니다.';
 curtain.value=50;setCut();compare();
});
function activeReports(){
 return '<p>Sentinel-1은 레이더로 해수면을 관측합니다. 구름이 끼어도 촬영할 수 있지만 약한 바람이나 파도 변화도 기름과 비슷하게 보일 수 있습니다.</p><h3>진도~제주 주변 관측 기록</h3><div id="radarScenes">관측 목록 확인 중</div>'+meta('조회 해역과 일부라도 겹치는 관측 자료입니다. 촬영 범위는 장면마다 다릅니다. 한국 시각 기준이며 매일 촬영되지 않습니다. 원본 미리보기는 북쪽이 위가 아닐 수 있습니다.')+external('https://browser.dataspace.copernicus.eu/?zoom=9&lat=33.62&lng=126.8','Copernicus에서 Sentinel-1 찾기')+external('https://search.asf.alaska.edu/','ASF 원본 검색');
}
$('#radar').onclick=async()=>{
 removeTimer();
 modal('레이더 영상',activeReports());
 try{
  if(!radarFetch)radarFetch=fetch('/api/radar').then(r=>r.json());
  const {scenes}=await radarFetch;
  if(!$('#radarScenes'))return;
  if(!scenes)throw Error();
  $('#radarScenes').innerHTML=scenes.map(r=>{
   const label='<span><small>'+safe(r.satellite)+' · 궤도 '+safe(r.track)+'</small>'+korean(r.day)+' 촬영'+(new Date(r.day)<new Date('2026-12-25T04:20:00+09:00')?' · 사고 전':'')+'</span>';
   return r.image&&r.image.startsWith('https://')?external(r.image,label,'source radarLink'):label;
  }).join('')||'<p>조회된 장면이 없습니다.</p>';
 }catch{radarFetch=null;if($('#radarScenes'))$('#radarScenes').textContent='관측 목록을 불러오지 못했습니다. 아래 원본 검색을 이용하세요.'}
};
setRange();

$('#returnSplit').onclick=compare;
draw();

let filter='all',limit=6,fixed=[],feed=null,busy=false,failed=false,lastAttempt=0,tried=0;
const merged=()=>{
 const known=new Set(),headings=new Set();
 const official=fixed.map(([date,publisher,title,href])=>({title,publisher,href,kind:'official',published:date+'T00:00:00+09:00'}));
 const seed=Object.entries(data?.sources||{}).filter(([k])=>!['land','contact'].includes(k)).map(([k,[publisher,date,title,href]])=>({
  publisher,title,href,kind:k==='ocean'?'official':'news',published:(date.startsWith('12')?'2026-':'2027-')+date.replace('.','-')+'T00:00:00+09:00'
 }));
 return [...(feed?.items||[]),...official,...seed].filter(item=>{
  if(!item?.href?.startsWith('https://')||!Number.isFinite(Date.parse(item.published)))return false;
  let u=new URL(item.href);
  let key=u.host.replace(/^www\./,'')+u.pathname+(u.hostname.endsWith('yna.co.kr')?'':u.searchParams.get('nttSn')||u.searchParams.get('seq')||u.search);
  const h=item.title.replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
  if(known.has(key)||headings.has(h))return false;
  known.add(key);headings.add(h);return item.kind===filter||filter==='all';
 }).sort((a,b)=>Date.parse(b.published)-Date.parse(a.published));
};
function drawFeed(){
 const articles=merged();
 $('#feed').innerHTML=articles.slice(0,limit).map(item=>{
  const label=item.kind==='official'?'기관 발표':'기사';
  const stamp=korean(item.published).slice(5);
  return external(item.href,'<div><div class="reportMeta"><span class="tag" data-kind="'+(item.kind==='official'?'기관':'방제')+'">'+label+'</span><span class="publication">'+safe(item.publisher)+'</span><time>'+stamp.replace(' 00:00','')+'</time></div><b>'+safe(item.title)+'</b></div>','report');
 }).join('');
 $('#moreFeed').hidden=articles.length<=limit;
 const count=feed?.checks?.filter(x=>x.ok).length||0;
 const msg=busy?'새 소식 확인 중':failed?'연결 지연 · 저장된 소식 표시':feed?.pending?'다른 창에서 수집 중':!feed?.checked?'저장된 소식':count===0?'출처 응답 지연 · 저장된 소식 표시':korean(feed.checked).slice(5)+' 확인 · '+(count===feed.checks.length?'매시간 갱신':'일부 출처 지연');
 $('#feedStamp').textContent=msg;
}
async function refreshFeed(force=false){
 const now=Date.now();
 if(busy||(!force&&Math.floor(now/H)===Math.floor(lastAttempt/H)&&now-lastAttempt<30000)||(!force&&!failed&&feed?.next>now&&!feed?.pending))return;
 lastAttempt=now;busy=true;drawFeed();
 try{
  const r=await fetch('/api/news',{cache:'no-store',signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw Error();
  const incoming=await r.json();
  if(!Array.isArray(incoming.items))throw Error();
  feed=incoming;failed=false;
  if(feed.pending&&tried++<3)setTimeout(()=>refreshFeed(true),6000);
  else if(!feed.pending)tried=0;
 }catch{failed=true}
 finally{busy=false;drawFeed()}
}
$$('[data-news]').forEach(el=>el.onclick=()=>{
 filter=el.dataset.news;limit=6;
 $$('[data-news]').forEach(b=>b.setAttribute('aria-pressed',el===b));drawFeed();
});
$('#moreFeed').onclick=()=>{limit+=8;drawFeed()};
$('#feedInfo').onclick=()=>{
 const info=feed?.checks?.map(c=>'<div class="feedState"><span>'+safe(c.name)+'</span><strong class="'+(c.ok?'':'issue')+'">'+(c.ok?c.count+'건 일치':'확인 지연')+'</strong></div>').join('');
 const checkAt=feed?.checked?korean(feed.checked)+' (한국 시각)':'아직 확인된 시각이 없습니다.';
 modal('소식 수집 상태',summary('최근 수집 시도',checkAt)+(info||'<p>현재 수집 결과를 확인할 수 없습니다.</p>')+
 '<h3>매시간 첫 접속 때 확인</h3><p>화면을 열어 두면 매시간 첫 요청에서 공식 게시판과 뉴스 피드를 조회합니다. 응답하지 않은 곳은 한 번 더 확인할 수 있습니다. 화면을 닫으면 수집을 쉬고, 다시 열 때 최신 목록에서 놓친 소식을 찾습니다. 목록에서 이미 내려간 글은 누락될 수 있습니다.</p><h3>표시 기준</h3><p>관련 제목에 포함된 단어와 발행일로 거른 뒤 중복을 제외합니다. 기관이 낸 글과 언론 기사를 구분하며, 미리 확인해 둔 글도 함께 표시합니다. 일치 건수는 중복 제거 전 기준입니다.</p>'+
 meta('수거량·방제율과 주요 공지는 별도로 검토해 반영합니다. 기사 조회와 위성 비교에는 AI 호출이 없습니다.')+
 external('https://www.kcg.go.kr/jejucgh/na/ntt/selectNttList.do?bbsId=281&mi=2712','제주지방해양경찰청 보도자료')+external('https://coast.mof.go.kr/coastNews/board/newsBoardList.do','해양수산부 연안포털')+external('https://www.yna.co.kr/rss/index','연합뉴스 RSS'));
};
document.addEventListener('dashboard:ready',()=>{
 drawFeed();if(mode==='daily')renderNotice(solo?dateAt(cur):slot('B').value);
});
fetch('./reports.json').then(r=>r.json()).then(rows=>{fixed=rows;drawFeed()}).catch(()=>{});
$('#refresh').addEventListener('click',()=>refreshFeed(true));
function onHour(){
 clearTimeout(onHour.timer);
 onHour.timer=setTimeout(()=>{
  setRange();if(!document.hidden)refreshFeed(true);onHour();
 },H-Date.now()%H+1600);
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){removeTimer();return}
 setRange();refreshFeed();
});
window.addEventListener('pageshow',()=>refreshFeed());
onHour();refreshFeed();
})();
