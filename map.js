// Equirectangular overview projected near 33.5 N. Pin locations represent named areas.
const stations=[
 ['사고 해역','동거차도 남쪽 해상',125.92,34.196,2,'12.25','동거차도 남쪽 약 3.7km 해상에서 선박 두 척이 충돌해 벙커C유가 유출됐습니다.','spill'],
 ['추자도','추자도 연안',126.315,33.957,0,'12.26','진도에서 유출된 것으로 추정되는 기름이 추자도에 도달했습니다.','sum1'],
 ['제주항 앞바다','제주항 북동쪽 해상',126.637,33.61,1,'12.28','제주항에서 북동쪽으로 약 13km 떨어진 해상에서 기름 덩어리가 발견됐습니다.','ocean'],
 ['김녕','구좌읍 김녕리',126.747,33.557,0,'01.01','기름이 김녕 해안의 갯바위 틈으로 스며들어 주민들이 방제에 나섰습니다.','kim'],
 ['월정·행원','구좌읍 월정리·행원리',126.805,33.555,0,'12.29','제주 본섬으로 밀려온 기름이 월정리와 행원리 해안에서 확인됐습니다. 두 마을을 한 지점으로 묶어 표시했습니다.','land'],
 ['세화 앞바다','세화항 인근 해상',126.86,33.554,1,'12.29','세화항에서 약 3km 떨어진 해상에서 벙커C유로 추정되는 덩어리가 발견됐습니다.','sehw'],
 ['우도','우도 일대',126.957,33.508,0,'12.31','구좌읍에서 우도 일대까지 오염이 확산했고 우도 인근 해안에서도 방제 작업을 진행했습니다.','east'],
 ['성산','서귀포시 성산읍',126.927,33.465,0,'01.01','기름이 성산읍 일대까지 퍼지면서 제주도가 성산리까지 방제 구역을 넓혔습니다.','plan'],
 ['제주항 북서쪽','제주항 북서쪽 해상',126.304,33.727,1,'12.27','해경이 제주항에서 북서쪽으로 약 32km 떨어진 화도 서쪽 해상에서 여러 무리의 기름을 발견했습니다.','timeline']
];
const colors=['#fa574c','#fa9716','#5a4fbd'],types=['해안 유입','해상 발견','사고 지점'];
const stage=document.querySelector('#map'), towns=document.querySelector('#towns'), points=document.querySelector('#points');
const mapView={scope:'jeju',x:545,y:240,zoom:1,scale:1};
const fmt=n=>Math.round(n*10)/10;
function buildMap(){
 // Stylized land cover, schematic main routes. Only the coastline is geodata.
 let seed=78;
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 let relief='',fields='';
 for(let l=0;l<13;l++){
  let r=1-l*.073,d='';
  for(let j=0;j<220;j++){
   let a=Math.PI*2*j/220, c=Math.cos(a),s=Math.sin(a);
   let t=r*(1+.045*Math.sin(a*11+l*.21)+.053*Math.sin(a*7)+.027*Math.cos(a*19)+.04*Math.cos(a*36+l*.35)+rand()*.055);
   d+=(j?'L':'M')+fmt(532+341*t*c)+' '+fmt(282+162*t*s-78*t*c);
  }
  relief+='<path d="'+d+'Z" fill="'+(l<5?'#a5dbab':'#71bc8f')+'" opacity="'+(l<5?.18:.11)+'"/>';
 }
 for(let j=0;j<500;j++){
  let x=176+rand()*767,y=39+rand()*446,r=rand()*19+3;
  fields+='<path opacity="'+(.06+rand()*.16).toFixed(2)+'" fill="'+(j%4?'#94cc94':'#fffce6')+'" d="M'+fmt(x)+' '+fmt(y)+'l'+fmt(r*.8)+' '+fmt(-r*.3)+' '+fmt(r*.65)+' '+fmt(r*.37)+' '+fmt(-r*.38)+' '+fmt(r*.8)+' '+fmt(-r*.65)+' '+fmt(.3*r)+'Z"/>';
 }
 const roads='M177 302L193 289 207 283 226 266 265 230 278 220 313 205 321 183 360 180 401 157 462 137 487 124 513 125 538 107 573 115 614 100 659 91 687 78 721 79 756 61 782 73 799 77 822 85 849 103 875 100 891 122 900 155 916 181 893 225 881 256 856 289 832 328 817 343 778 351 740 375 696 391 664 395 610 413 589 418 558 411 536 424 492 429 453 416 430 425 370 421 344 425 314 438 269 439 245 433 235 417 194 395 187 369 179 338Z M319 430 320 387 342 358 353 335 401 276 409 248 428 228 444 199 454 164 490 140 501 129M515 125L536 156 564 175 613 208 619 240 604 265 615 295 610 320 581 367 574 391 567 415M532 115L578 155 627 158 663 173 710 171 739 186 795 203 837 192 872 168 905 161 M666 173L706 223 730 259 778 282 800 309 825 340 M455 175L408 196 374 209 338 223 299 264 274 310 273 364 310 409 344 419 410 405 446 392 477 401 533 404 568 398 611 392 657 371 680 370 703 359 752 344 781 332 816 293 831 266 847 237 866 181 858 123 825 109 800 112 773 105 742 107 697 131 643 129 594 146 539 153 504 166 455 175 M269 233L307 256 356 274 388 281 399 279 M499 146L476 198 496 212 481 243 470 269 457 304 432 327 433 376 414 418 M611 218L676 242 683 275 723 312 737 371 M618 244L674 228 729 224 795 203 M254 435L274 395 284 385 340 361';
 const extras='M255 235L227 268 223 314 249 345 270 363 307 367 337 399 367 406 360 434M345 190L335 218 353 240 353 275 339 300 300 316 281 351M226 414L241 371 219 342 182 355M583 108L578 155 602 173 606 205M630 126L641 165 654 199 690 210 723 255 736 325M687 83L693 134 667 174 666 203M739 172L770 140 778 110 789 72M798 199L803 139 837 113M626 306L665 320 701 360 705 393M595 377L641 372 680 351 766 330 790 342M536 430L549 369 541 332M356 339L394 346 412 380 414 410M452 130L447 164 402 171 399 199M274 310L243 289 220 270M530 169L501 132 468 171 410 197 382 255M171 318L194 326 231 324 289 304 332 286 M900 225L851 240 826 278 797 292 774 335M878 98L855 165 805 167 743 189 710 242 687 293 681 371M298 257L267 271 266 313 240 363 212 408M648 395L619 345 619 309M408 408L365 379 347 361M455 416L466 382 491 353M225 391L274 380 356 387M603 100L651 128 667 165M723 82L745 109 743 170M810 306L799 264 804 196';
 document.querySelector('#cartography').innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs><path id="jj" d="${islands}"/><path id="jn" d="${northCoast}"/><clipPath id="land"><use href="#jj"/></clipPath></defs>
  <g id="geo" stroke-linejoin="round"><use href="#jn" fill="#d5e8c7" stroke="#f5faf1" stroke-width="2"/>
   <use href="#jj" stroke="#cff2f5" opacity=".5" stroke-width="26"/>
   <use href="#jj" stroke="#d3f4f1" stroke-width="12"/>
   <use href="#jj" fill="#eef3dc" stroke="#fffef5" stroke-width="3"/>
   <g clip-path="url(#land)">${fields}${relief}
    <g fill="#f8f7eb" opacity=".78"><path d="M454 119L548 78 579 130 540 157 476 152Z"/><path d="M534 397l40-3 45 30-67 16z"/></g>
    <g fill="none" stroke="white" stroke-linecap="round">
    <path d="${extras}" stroke-width="2" opacity=".73"/>
    <path d="${roads}" stroke-width="3.6" opacity=".94"/>
    <path d="${roads}" stroke="#e8d8a8" stroke-width="1.35" opacity=".77"/></g>
   </g>
   <use href="#jj" fill="none" stroke="#67bcaf" stroke-opacity=".54" stroke-width="1.25"/>
  </g></svg>`;
}
function mapHome(scope=mapView.scope){
 Object.assign(mapView,scope==='all'?{scope,x:456,y:-198,zoom:1}:{scope,x:544,y:243,zoom:1});
 document.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scope===scope));
 paintMap();
}
const places=[[531,138,'제주시','city'],[562,393,'서귀포시','city'],[530,284,'한라산','peak'],[360,194,'애월읍'],[265,275,'한림읍'],[287,408,'대정읍'],[695,360,'남원읍'],[794,299,'표선면'],[643,154,'조천읍'],[810,147,'구좌읍'],[391,382,'안덕면'],[216,341,'한경면'],[434,396,'중문'],[674,259,'교래리'],[494,159,'노형동']];
function paintMap(){
 const w=stage.clientWidth,h=stage.clientHeight,all=mapView.scope==='all',small=w<570;
 const s=mapView.scale=mapView.zoom*(all?Math.min((h-75)/1250,(w-90)/1270):Math.min(w/1080,h/585));
 let tx=w/2-mapView.x*s,ty=h/2-mapView.y*s;
 if(!all&&small)tx-=9;
 document.querySelector('#geo').setAttribute('transform','translate('+tx+','+ty+') scale('+s+')');
 document.querySelector('#originKey').hidden=!all;
 document.querySelector('[data-do="in"]').disabled=mapView.zoom>=5.99;
 document.querySelector('[data-do="out"]').disabled=mapView.zoom<=1;
 const spot=(x,y)=>'left:'+fmt(x*s+tx)+'px;top:'+fmt(y*s+ty)+'px;';
 const shown=(x,y)=>x*s+tx>-30&&x*s+tx<w+30&&y*s+ty>-18&&y*s+ty<h+16;
 const mount='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1 20 10 4q1-2 2 0l4 7 2-3 5 12Z"/><path d="m8 12 3-5 3 5-3-1Z" fill="white"/></svg>';
 let labels=s<.30&&all?[[508,252,'제주도','city'],[497,-833,'완도'],[245,-880,'진도']]:places.slice(0,s<.36?6:s<.52?8:s<.93?12:places.length);
 towns.innerHTML=labels.filter(a=>shown(...a)).map(([x,y,l,c])=>'<span class="town '+(c||'')+'" style="'+spot(x,y)+'">'+(c==='peak'?mount:'')+l+'</span>').join('');
 const group=all&&s<.52;
 let offsets=group?[[small?-26:-57,30],[53,-9],[-68,-6],[65,3]]:small?[[0,0],[0,0],[-58,-11],[-42,1],[-11,-53],[43,-29],[31,1],[15,36]]:[[0,0],[0,0],[-73,3],[-59,-3],[-3,-43],[67,-29],[47,0],[53,22]];
 if(s>.94)offsets=[[0,0],[0,0],[-62,-7],[-22,-35],[2,35],[34,-33],[42,3],[45,5]];
 let html='';
 stations.forEach(([title,name,lon,lat,type],i)=>{
  if(((i<2||i===8)&&!all)||(group&&i>3&&i!==8))return;
  let x=(lon-126)*1000,y=(33.6-lat)*1200;
  if(group&&i===3){x=834;y=84;title='동부 해안';name='동부 해안 기록 확대'}
  if(!shown(x,y))return;
  let [dx,dy]=i===0?[small?-26:-57,30]:i===1?[53,-9]:i===8?[-65,-12]:offsets[i];
  const px=x*s+tx,py=y*s+ty;
  if(small&&i===2)title='제주항 북동쪽';
  if(!group&&small&&i===5){title='세화 해상';dx=Math.min(dx,w-px-32)}
  if(group&&i===3&&px+95>w-32){dx=-93;dy=3}
  if(group&&i===2){dy=-24;dx=small?26:64;title='제주항 북동쪽'}
  if(group&&i===0&&py<28){dy=32}
  if(!group&&px+dx>w-21&&i===6){dx=Math.min(26,w-px-19);dy=3}
  if(py+dy<15&&py>0){dy=15-py}
  if(i===8&&py<20){dy=15}
  if(i===0&&px<90){dx=48;dy=14}
  if(i===8&&px<105){dx=63;dy=-16}
  html+=`<button class="mark" title="${name}" aria-label="${name}" data-do="${group&&i===3?'coast':'station:'+i}" style="${spot(x,y)}--tone:${colors[type]};--x:${dx}px;--y:${dy}px;"><span class="leader" style="width:${Math.hypot(dx,dy)}px;transform:rotate(${Math.atan2(dy,dx)}rad)"></span><label>${title}</label></button>`;
 });
 points.innerHTML=html;
}
function smallFocus(){return stage.clientWidth<570?777:735}
function changeZoom(factor){
 mapView.zoom=Math.max(1,Math.min(6,mapView.zoom*factor));if(mapView.zoom===1)return mapHome();
 if(mapView.zoom<=1.51&&mapView.scope==='jeju'){mapView.x=smallFocus();mapView.y=145;}
 paintMap();
}
function shift(dx,dy){
 const all=mapView.scope==='all';
 mapView.x=Math.min(968,Math.max(all?-150:160,mapView.x-dx/mapView.scale));
 mapView.y=Math.min(526,Math.max(all?-830:-30,mapView.y-dy/mapView.scale));
 paintMap();
}
function initMap(){
 buildMap();mapHome();
 new ResizeObserver(paintMap).observe(stage);
 document.querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>mapHome(b.dataset.scope));
 let drag;
 stage.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId};stage.setPointerCapture(e.pointerId);stage.classList.add('dragging');
 };
 stage.onpointermove=e=>{if(drag?.id!==e.pointerId)return;shift(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY};
 stage.onlostpointercapture=()=>{drag=null;stage.classList.remove('dragging')};
 stage.ondblclick=e=>{if(!e.target.closest('button'))changeZoom(1.5)};
 stage.onkeydown=e=>{
  const dirs={ArrowUp:[0,44],ArrowDown:[0,-44],ArrowLeft:[44,0],ArrowRight:[-44,0]};
  if(dirs[e.key]){e.preventDefault();shift(...dirs[e.key])}
  if(e.key==='+'||e.key==='=')changeZoom(1.5);
  if(e.key==='-')changeZoom(1/1.5);
 };
}
