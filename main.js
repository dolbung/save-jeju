const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const paths={
 sat:'<path d="M8 7l5-5 9 9-5 5zM11 10l-3 3m-5 0 8 8m-9-3q0 4 4 4M5 5l3-3 3 3-3 3zm11 11 3-3 3 3-3 3z"/>',
 waves:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><path d="M12 12l7-8"/>',
 play:'<path fill="currentColor" d="M6 4l13 8-13 8z"/>',pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',
 press:'<path d="M5 5h16v14a2 2 0 0 1-2 2H5a3 3 0 0 1-3-3V9h3zM5 5v13a3 3 0 0 1-3 0M9 9h4v4H9zM16 9h2m-2 4h2m-9 4h9"/>',
 clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.7 2.3"/>',
 book:'<path d="M12 6Q8 3 2 4.5v15Q8 18 12 21q4-3 10-1.5v-15Q16 3 12 6v15"/>',
 bell:'<path d="M4 17h16c1 0 1.4-1 .7-1.8C19 13.5 19 12 19 9a7 7 0 0 0-14 0c0 3 0 4.5-1.7 6.2C2.6 16 3 17 4 17Zm6 3.2q2 3 4 0"/>',
 refresh:'<path d="M20 4v6h-6m-10 10v-6h6M4 9a8.5 8.5 0 0 1 15-3l1 3M4 15l1 3a8.5 8.5 0 0 0 15-3"/>',
 map:'<path d="m2 6 6.7-3 6.6 3L22 3v15l-6.7 3-6.6-3L2 21zm6.7-3v15m6.6-12v15"/>',
 info:'<circle cx="12" cy="12" r="9.3"/><path d="M12 11.3v5m0-9v.3" stroke-width="2.2"/>',
 heart:'<path d="M11 12 5 6a3.2 3.2 0 0 1 4.6-4.1L11 3.2l1.4-1.3A3.2 3.2 0 0 1 17 6z" transform="translate(1 .9) scale(.89)"/><path d="M2 14h3v7H2zm3 1 4-2h4a2 2 0 0 1 0 4h-3 5l4-3c2-1.5 4 1 2 3l-5.5 4H9l-4-1"/>',
 megaphone:'<path d="M4 9a3 3 0 0 0 0 6h4l10 4.5v-15L8 9H4zm4 0v6m-3 0 1.7 6h4l-1.5-5.3M21 10a3 3 0 0 1 0 4"/>',
 chart:'<path d="M3 3v16a2 2 0 0 0 2 2h16M7 15l4-5 4 2 6-7"/>',
 timeline:'<path d="M3 12a9 9 0 1 0 2.4-6L3 8m0-5v5h5m4-1v5l3.5 2"/>',
 list:'<path d="M9 5h12M9 12h12M9 19h12M3 5h.5m-.5 7h.5m-.5 7h.5" stroke-width="2.2"/>',
 table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M10 10v10"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',shrink:'<path d="M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',x:'<path d="M5 5l14 14M5 19 19 5"/>',
 target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2"/>',
 drop:'<path d="M12 2C10 6 4.7 10.4 4.7 15A7.3 7.3 0 0 0 19.3 15C19.3 10.4 14 6 12 2Z"/><path d="M8.2 15a4 4 0 0 0 3.6 3.5"/>',
 barrel:'<ellipse cx="12" cy="5" rx="8" ry="2.8"/><path d="M4 5v14c0 3.8 16 3.8 16 0V5M3 10c0 3.8 18 3.8 18 0M3 15c0 3.8 18 3.8 18 0"/>',
 trash:'<path d="m9.5 7-2-4 3 1L13 2l2 2 2-1-2 4m-6 0h6M9 7c-1.5 2-6 6.2-6 10 0 4.6 4 5 9 5s9-.4 9-5c0-3.8-4.5-8-6-10M8 17c0-1.8.6-3.2 1.9-4.4"/>',
 gauge:'<path d="M4 19a10 10 0 1 1 16 0H4ZM12 5v2M5 9l2 1.5m9-1.5-3.7 5"/><circle cx="12" cy="15" r="1.45"/>',
 link:'<path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0L21 9.4A4.5 4.5 0 0 0 14.6 3l-2 2M13.5 10.5a4.5 4.5 0 0 0-6.4 0L3 14.6A4.5 4.5 0 0 0 9.4 21l2-2"/>',
 phone:'<path d="M6 3h3l2 5-3 3 5 5 3-3 5 2v4q0 2-2 2C9 21 3 13 3 5q0-2 3-2Z"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[k]+'</svg>';
const icon=k=>'<i>'+svg(k)+'</i>';
$$('[data-icon]').forEach(e=>e.innerHTML=svg(e.dataset.icon));
let data,series='oil',checking=false,toastTimer,clockTimer;
const number=n=>n.toLocaleString('ko-KR'), last=()=>data.observations.at(-1);
const stamp=o=>o.date.replaceAll('-','.')+' '+(o.time||'마감');
const day=o=>o.date.slice(5).replace('-','.');
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const external=(href,body,cls='source')=>'<a href="'+safe(href)+'" class="'+cls+'" target="_blank" rel="noopener noreferrer">'+body+icon('link')+'</a>';
function source(k){
 const [name,date,title,url]=data.sources[k];
 return external(url,'<span><small>'+safe(name+' · '+date)+'</small>'+safe(title)+'</span>');
}
const revision=()=>data.revision.slice(0,16).replaceAll('-','.').replace('T',' ');
function toast(t){clearTimeout(toastTimer);$('#toast').textContent=t;$('#toast').classList.add('show');toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3200)}
function days(){return Math.max(0,Math.floor((Date.now()+32400000)/86400000)-Math.floor((Date.parse(data.accident)+32400000)/86400000))}
const expired=()=>Date.now()>=Date.parse(data.volunteer.until);
function tick(){
 if(!data)return;
 $('#since').textContent='D+'+days();
 $('#plan').textContent=expired()?'참여 전 모집 일정과\n기상 상황을 확인하세요.':data.volunteer.plan;
}
function metrics(){
 const o=last();
 return [
 ['추정 유출량',number(data.estimateL),'L','drop','#f1624c','#ffede9','accident'],
 ['누적 폐유 수거량',number(o.oil),'L','barrel','#008e80','#def7ef','oil'],
 ['누적 폐기물 수거량',number(o.waste),'톤','trash','#397ee7','#e8f2ff','waste'],
 ['공식 방제율',data.rate===null?'미발표':number(data.rate),data.rate===null?'':'%','gauge','#8464d9','#f1edff','rate']
 ].map(([name,v,unit,g,hue,bg,act])=>`<button class="metric" data-do="${act}" style="--hue:${hue};--pale:${bg}"><span class="label">${name}${icon('info')}</span><strong class="${unit?'':'unavailable'}">${v}<span class="unit">${unit}</span></strong><span class="tile">${icon(g)}</span></button>`).join('');
}
function headlines(n){return data.notices.slice(0,n).map(([d,tag,title],i)=>`<button class="story" data-do="notice:${i}"><span class="tag" data-kind="${safe(tag)}">${safe(tag)}</span><span class="headline">${safe(title)}</span><time>${safe(d)}</time></button>`).join('')}
function events(n){return data.events.slice(0,n).map(([d,title],i)=>`<button class="event" data-do="event:${i}"><time>${safe(d)}</time>${safe(title)}</button>`).join('')}
function display(){
 tick();document.dispatchEvent(new Event("dashboard:ready"));$('#metrics').innerHTML=metrics();$('#updated').textContent=stamp(last())+' 집계';
 $('#bulletin').innerHTML=headlines(3);$('#eventList').innerHTML=events(5);
 try{$('.bell').classList.toggle('new',localStorage.getItem('readNotices')!==data.revision)}catch{}
 chart();
}
async function check(manual=false){
 if(checking)return;
 checking=true;$('#refresh').classList.add('loading');
 try{
  let r=await fetch('./status.json',{cache:'no-store'});
  if(!r.ok)throw Error(r.status);
  const fresh=await r.json();
  if(!fresh.observations?.length||!fresh.sources||!fresh.volunteer||!fresh.revision)throw Error('자료 형식');
  if(!data||data.revision!==fresh.revision){
   const refresh=!!data;data=fresh;display();if(refresh||manual)toast('새 집계를 반영했습니다.');
  }else if(manual)toast('새로 등록된 집계가 없습니다. 최근 자료 '+revision());
 }catch(error){
  console.error(error);
  if(!data){$('#updated').textContent='집계 불러오기 실패';$('#metrics').innerHTML='<button class="secondary" data-do="refresh">다시 불러오기</button>'}
  if(manual||!data)toast('집계를 확인하지 못했습니다. 잠시 후 다시 시도하세요.');
 }finally{checking=false;setTimeout(()=>$('#refresh').classList.remove('loading'),500)}
}
function chart(){
 if(!data)return;
 const box=$('#chart'), w=box.clientWidth-2*parseFloat(getComputedStyle(box).paddingLeft), small=w<495,h=small?191:216;
 const oil=series==='oil',unit=oil?'L':'톤',arr=data.observations,values=arr.map(o=>o[series]);
 const max=Math.max(...values),cap=Math.ceil(max/(oil?100000:200))*(oil?100000:200),axis=oil?3:4;
 const start=small?56:82,end=w-(small?28:41),top=22,bottom=h-47,color=oil?'#009688':'#397ee7';
 $('#chart').setAttribute('data-unit',unit);
 const x=i=>fmt(start+(end-start)*i/(values.length-1||1)),y=v=>fmt(bottom-(bottom-top)*v/cap);
 const dots=values.map((v,i)=>x(i)+','+y(v)).join(' L');
 let html='<svg viewBox="0 0 '+w+' '+h+'" role="group" aria-label="누적 '+(oil?'폐유 (리터)':'폐기물 (톤)')+' 수거량" style="--graph:'+color+'"><defs><linearGradient x1="0" x2="0" y1="0" y2="1" id="fill"><stop stop-color="'+color+'" stop-opacity=".20"/><stop offset="1" stop-color="'+color+'" stop-opacity=".025"/></linearGradient></defs>';
 if(small)html+='<text x="0" y="8">'+unit+'</text>';
 for(let j=0;j<=axis;j++){
  const v=j*cap/axis,t=y(v);
  html+='<path d="M'+(start-12)+' '+t+'H'+(w-5)+'" stroke="#dce5eb" stroke-dasharray="'+(j?'4 4':'0')+'"/><text x="'+(start-(small?32:48))+'" y="'+(t+4)+'" text-anchor="end">'+(v&&oil?number(v/10000)+'만':number(v))+'</text>';
 }
 html+='<path d="M'+dots+'V'+bottom+'H'+start+'Z" fill="url(#fill)"/><path d="M'+dots+'" fill="none" stroke="'+color+'" stroke-width="3" stroke-linejoin="round"/>';
 arr.forEach((o,i)=>{
  const cx=x(i),cy=y(values[i]),v=number(values[i]),note=o.time||'마감',descr=stamp(o)+' '+v+unit;
  html+=`<g class="datapoint" role="button" tabindex="0" aria-label="${descr}" data-do="obs:${i}"><title>${descr}</title><rect x="${cx-22}" y="${cy-22}" width="44" height="44" fill="transparent"/><circle class="dot" cx="${cx}" cy="${cy}" r="5.6" fill="${color}" stroke="#fff" stroke-width="2.5"/><text x="${cx}" y="${cy-13}" class="value" text-anchor="middle">${v}${small?'':' '+unit}</text><text x="${cx}" y="${bottom+21}" text-anchor="middle">${day(o)}</text><text x="${cx}" y="${bottom+37}" text-anchor="middle">${note}</text></g>`;
 });
 box.innerHTML=html+'</svg>';
}
$$('[data-series]').forEach(b=>b.onclick=()=>{series=b.dataset.series;$$('[data-series]').forEach(a=>a.setAttribute('aria-pressed',a===b));chart()});
new ResizeObserver(chart).observe($('#chart'));
function modal(title,body){
 clearInterval(clockTimer);
 $('#modalTitle').textContent=title;$('#modalBody').innerHTML=body;
 const dlg=$('#popup');if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('.modalHead button').focus({preventScroll:true});
}
const summary=(title,body)=>'<div class="summary"><b>'+safe(title)+'</b>'+safe(body)+'</div>';
const navBtn=(act,t)=>'<button class="secondary" data-do="'+act+'">'+t+'</button>';
const meta=t=>'<p class="meta">'+safe(t)+'</p>';
const warn='폐유에는 바닷물이 섞여 있고, 제주에 도달한 순수 기름의 양도 확인되지 않았습니다. 수거한 폐유를 전체 추정 유출량으로 나눈 값은 방제율로 볼 수 없습니다.';
function detail(action){
 const [doWhat,n]=action.split(':');
 const dlg=$('#popup');
 switch(doWhat){
  case 'refresh':return check(true);
  case 'close':return dlg.close();
  case 'expand':{
   const big=document.body.classList.toggle('enlarged'),btn=$('.expand');
   btn.innerHTML=icon(big?'shrink':'expand');btn.title=big?'지도 크게 보기 종료':'지도 크게 보기';btn.setAttribute('aria-label',btn.title);
   $('header').inert=big; $('.intro').inert=big;$('.metrics').inert=big;
   $$('.columns>*:not(.mapPanel),.notes,footer').forEach(e=>e.inert=big);
   if(!big)$('#region').scrollIntoView({block:'nearest',behavior:'instant'});
   btn.focus({preventScroll:true});return;
  }
  case 'in':return changeZoom(1.5);
  case 'out':return changeZoom(1/1.5);
  case 'reset':return mapHome();
  case 'coast':return mapHome('jeju');
 }
 if(!data){toast('자료를 불러오는 중입니다.');return}
 const o=last();
 switch(doWhat){
  case 'accident':{
   modal('사고 개요',summary('추정 유출량 약 '+number(data.estimateL)+' L','2026년 12월 25일 오전 4시 20분경')+'<p>'+safe(data.events.at(-1)[2])+'</p><p>이 수치는 사고 해역 전체의 추정량입니다. 제주에 유입된 양은 따로 확인되지 않았습니다.</p><h3>사고 발생 후 경과 시간</h3><p id="elapsed"></p>'+source('spill')+navBtn('events','사고 타임라인 보기'));
   const elapsed=()=>{let t=Math.max(0,Math.floor((Date.now()-Date.parse(data.accident))/1000));$('#elapsed').textContent=Math.floor(t/86400)+'일 '+Math.floor(t%86400/3600)+'시간 '+Math.floor(t%3600/60)+'분 '+t%60+'초'};
   elapsed();clockTimer=setInterval(elapsed,1000);break;
  }
  case 'oil':
  case 'waste':{
   const isOil=doWhat==='oil';
   modal(isOil?'누적 폐유 수거량':'누적 폐기물 수거량',summary(number(o[doWhat])+(isOil?' L':'톤'),stamp(o)+' 기준')+'<p>'+(isOil?warn:'해상과 육상에서 수거한 오염 흡착재와 해양 쓰레기 등을 포함한 무게입니다. 리터로 집계하는 폐유와는 별도로 표시합니다.')+'</p>'+source(o.source)+source('sea')+navBtn('table','집계 시점별 수거량 보기'));break;
  }
  case 'rate':modal('공식 방제율',summary(data.rate===null?'공식 수치 미확인':data.rate+'%',revision()+' 자료 기준')+'<p>'+warn+'</p><p>공식적인 방제율 발표가 확인되면 산정 기준과 함께 표시합니다.</p>'+source('sea')+source(o.source)+navBtn('table','집계 시점별 수거량 보기'));break;
  case 'station':{
   const [,name,,,cat,d,body,key]=stations[n];
   modal(name,summary(types[cat]+' · '+d.replace('.','월 ')+'일 기록',body)+meta('보도에 나온 장소의 대표 지점입니다. 현재 기름 위치나 통제 경계가 아닙니다.')+source(key)+navBtn('list','지역별 기록 보기'));break;
  }
  case 'list':modal('지역별 기록','<p>진도 사고 해역부터 제주 동부까지 보도로 확인한 지점입니다.</p>'+[0,1,8,2,4,5,6,3,7].map(i=>{const [,name,,,cat,d]=stations[i];return `<button class="story" data-do="station:${i}"><span class="tag" data-kind="${['안전','방제','봉사'][cat]}">${types[cat]}</span><span class="headline">${name}</span><time>${d}</time></button>`}).join('')+external('https://browser.dataspace.copernicus.eu/?zoom=9&lat=33.65&lng=126.65','위성영상 탐색 · Copernicus','secondary')+meta('별도의 위성영상 서비스입니다. 영상만으로 기름 유출 범위를 확정하기는 어렵습니다.'));break;
  case 'table':modal('누적 수거량 기록','<table><thead><tr><th>집계 시점</th><th>폐유 (L)</th><th>폐기물 (톤)</th></tr></thead><tbody>'+data.observations.map(a=>'<tr><td><a target="_blank" rel="noopener noreferrer" href="'+safe(data.sources[a.source][3])+'">'+day(a)+' '+(a.time||'마감')+'</a></td><td>'+number(a.oil)+'</td><td>'+number(a.waste)+'</td></tr>').join('')+'</tbody></table>'+meta('날짜를 선택하면 해당 집계의 원문이 열립니다. 수량은 발표 단위에 따라 반올림된 값입니다. ‘마감’은 해당 날짜까지의 누적 집계입니다.')+'<h3>표를 읽는 방법</h3><p>2026년 12월과 2027년 1월의 누적값입니다. 각 행을 더하지 마세요. 발표가 확인되지 않은 날은 제외했습니다.</p>');break;
  case 'obs':{
   const obs=data.observations[n];modal(stamp(obs)+' 집계',summary('폐유 '+number(obs.oil)+' L','오염 폐기물 '+number(obs.waste)+'톤')+'<p>해당 시점까지 기름 방제 과정에서 수거한 누적량입니다.</p>'+source(obs.source)+navBtn('table','모든 집계 보기'));break;
  }
  case 'volunteer':modal('자원봉사 참여 안내',summary(expired()?'모집 여부 확인 필요':'기상에 따라 일정 변동 가능',data.volunteer.body)+meta(revision()+' 보도 기준 · 신청 확정은 모집 기관에서 확인하세요.')+
   '<h3>모집 공고 확인</h3><p>1365 자원봉사포털에서 지역을 제주특별자치도로 설정하고 ‘방제’ 또는 ‘기름 유출’을 검색하세요. 공고가 없으면 제주시자원봉사센터에 문의하세요.</p>'+
   external('https://www.1365.go.kr/','1365 봉사 모집 공고 찾기','primary')+'<a class="secondary" href="tel:0647287530">'+icon('phone')+'제주시자원봉사센터 064-728-7530</a>'+
   '<h3>신청 후 출발 전</h3><p>모집 기관에서 승인 여부와 당일 집결 시각·장소를 확인하세요. 장화, 작업복, 보호장갑, 보안경 등 개인 준비물과 현장에서 지급하는 보호구를 구분해 확인하세요.</p><h3>현장 안전</h3><p>개별적으로 오염 해안에 진입하지 마세요. 기상에 따라 통제되는 구간이 있으니 담당자의 안전교육과 작업 지침을 따라 주세요.</p>'+source(data.volunteer.source)+source('contact')+source('safety'));break;
  case 'notices':
   try{localStorage.setItem('readNotices',data.revision)}catch{}
   $('.bell').classList.remove('new');modal('공지사항',headlines(data.notices.length)+meta('제주도와 해경 발표를 인용한 보도를 정리했습니다.'));break;
  case 'notice':{
   const [d,tag,title,body,k]=data.notices[n];modal('주요 공지',summary(tag+' · '+d,title)+'<p>'+safe(body)+'</p>'+source(k)+(tag==='봉사'?navBtn('volunteer','참여 방법 확인하기'):'')+navBtn('notices','공지 목록'));break;
  }
  case 'events':modal('사고 타임라인',events(data.events.length));break;
  case 'event':{
   const [d,title,body,k]=data.events[n];modal('사고 타임라인',summary((d.startsWith('12')?'2026.':'2027.')+d,title)+'<p>'+safe(body)+'</p>'+source(k)+navBtn('events','전체 타임라인 보기'));break;
  }
  case 'sources':modal('자료 출처 및 갱신 기준',summary('최근 반영 자료 · '+revision(),'수거량 집계 · '+stamp(o)+' (한국 시간)')+'<p>수거량과 주요 공지는 검토 후 반영하며, 5분마다 새로 등록된 집계를 확인합니다. 관련 기사와 기관 발표는 접속 중 매시간 별도로 수집합니다. 자동 수집된 제목은 집계에 반영하지 않습니다.</p><h3>지도 기준</h3><p>표시는 보도에 언급된 마을과 해역의 대략적인 위치입니다. 지형과 도로는 이해를 돕기 위해 단순화했습니다. 표시가 없는 지역의 안전을 보장하지 않습니다.</p>'+
   external('https://github.com/southkorea/southkorea-maps','통계청 2013 행정구역 경계 · South Korea Maps')+
   '<h3>위성 자료</h3><p>NASA GIBS의 NOAA-20 VIIRS 및 Aqua MODIS 자연색 자료를 사용합니다. 자동 선택 시 촬영 가능한 다른 위성의 같은 날짜 영상으로 대체하고, ‘확대’ 표시는 동일 날짜의 넓은 해역 영상에서 잘라낸 화면입니다. 촬영·처리 지연으로 당일 사진이 늦게 올라올 수 있습니다.</p>'+
   external('https://nasa-gibs.github.io/gibs-api-docs/access-basics/','NASA GIBS 영상 제공 방식')+external('https://docs.asf.alaska.edu/api/basics/','Sentinel-1 관측 기록 · ASF')+external('https://eo4society.esa.int/wp-content/uploads/2022/07/2022-Riga_SAR-Marine_DVelotto_theory.pdf#page=34','ESA 레이더 유막 판독의 한계')+
   '<h3>발표 및 보도 자료</h3>'+Object.keys(data.sources).filter(k=>k!=='land').map(source).join('')+meta('서체 · Pretendard Variable, SIL Open Font License 1.1'));break;
 }
}
document.addEventListener('click',e=>{const btn=e.target.closest('[data-do]');if(btn)detail(btn.dataset.do)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('#popup').open&&document.body.classList.contains('enlarged'))detail('expand');
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('.datapoint')){e.preventDefault();detail(e.target.dataset.do)}
});
$('#popup').addEventListener('close',()=>clearInterval(clockTimer));
$('#popup').onclick=e=>{if(e.target===$('#popup')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}};
function nav(){
 let id='overview';const gap=$('header').offsetHeight+60;
 if($('#region').getBoundingClientRect().top<gap)id='region';
 for(const item of ['satellite','news'])if($('#'+item).getBoundingClientRect().top<gap)id=item;
 if($('#history').getBoundingClientRect().top<gap || (scrollY>150&&innerHeight+scrollY>=document.documentElement.scrollHeight-3))id='history';
 $$('nav a').forEach(a=>{a.classList.toggle('current',a.hash==='#'+id);if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',nav,{passive:true});
initMap();check();nav();
setInterval(()=>{if(!document.hidden)check()},300000);
setInterval(tick,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();check()}});
