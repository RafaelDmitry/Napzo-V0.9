const feeds=[];
let beforeStops=1;
const stopText=n=>n+tr(n===1?' stop':' stops',ride===1?' halte':' stasiun');
const maxStops=()=>Math.max(1,Math.min(10,(path?.stopPoints?.length||3)-2));
const alarmPoint=()=>kind>=3&&path?.service?Schedule.threshold(path,kind,beforeStops,minutes*60/pace):path.trigger(kind,radius,minutes*60/pace);
const transitTitle=l=>l.agency+' · '+l.code;
const cleanHTML=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const asOptions=names=>names.map(x=>'<option>'+cleanHTML(x)+'</option>').join('');
const byName=(a,b)=>a.localeCompare(b,'id',{numeric:true});
function routePath(service){
 const {line,a,b,times}=service,stops=line.stops.slice(a,b+1),start=stops[0][1];
 const points=line.shape.slice(start,stops.at(-1)[1]+1);
 const weights=[];
 for(let j=1;j<stops.length;j++){
  const first=stops[j-1][1]-start,end=stops[j][1]-start;
  let sum=0;
  for(let k=first;k<end;k++)sum+=weights[k]=L.latLng(points[k]).distanceTo(L.latLng(points[k+1]));
  if(!sum)throw Error('Invalid segment');
  for(let k=first;k<end;k++)weights[k]*=(times[j]-times[j-1])/sum
 }
 const p=buildPath(points,times.at(-1)-times[0],weights,{service});
 p.stopPoints=stops.map(([name,k],i)=>({name,index:k-start,distance:p.m[k-start],time:times[i]}));
 return p
}
function selectService(service,next){
 let p;
 try{p=routePath(service)}catch{return tell(tr('Select another departure.','Pilih keberangkatan lain.'))}
 $('dialog').close();closeSearch();const i=service.line.agency==='Transjakarta'?1:0;
 if(ride!==i)$('choices').children[i].click();
 const end=p.points.at(-1);
 target([p.stopPoints.at(-1).name,transitTitle(service.line),end.lat,end.lng]);
 path=p;kind=next;beforeStops=Math.min(beforeStops,p.stopPoints.length-2,maxStops());
 renderSlider();refresh();fold(false);checkEarly()
}
function servicePlanner(next=kind>=1?kind:4,shortcut=null){
 if(state||draw)return;
 let index=shortcut??(ride===1?1:0),seq=0,results=[],shown=0;
 const defaults=Schedule.dateWIB().split('T');
 const lab=(key,text)=>'<label for="'+key+'">'+text+'</label>';
 modal('<div class="servicePicker"><h2>'+tr('Find a service','Cari perjalanan')+'</h2>'+
 '<div class="tabstrip" id="feedTabs"></div><div id="pickerFields" hidden>'+
 '<div class="stations"><div><label for="boarding">'+tr('From','Dari')+'</label><input type="search" autocomplete="off" id="boarding" role="combobox" aria-expanded="false" aria-controls="suggestStops"></div>'+
 '<button id="reverse" aria-label="'+tr('Swap stops','Tukar titik')+'">⇄</button>'+
 '<div><label for="alighting">'+tr('To','Tujuan')+'</label><input type="search" autocomplete="off" id="alighting" role="combobox" aria-expanded="false" aria-controls="suggestStops"></div><div id="suggestStops" hidden></div></div>'+
 '<div class="pickDate"><div>'+lab('onDay',tr('Date','Tanggal'))+'<input id="onDay" type="date" value="'+defaults[0]+'"></div><div>'+lab('onTime',tr('From · WIB','Jam · WIB'))+'<input id="onTime" type="time" value="'+defaults[1]+'"></div></div>'+
 '<div class="lineRow">'+lab('selectLine',tr('Line','Jalur'))+'<select id="selectLine"></select></div></div>'+
 '<p id="serviceNote" role="status"></p><div id="services"></div><div id="attribution"></div></div>');
 const panel=$('feedTabs'),a=$('boarding'),b=$('alighting'),filter=$('selectLine'),list=$('services'),note=$('serviceNote'),pop=$('suggestStops');
 const all=()=>feeds[index]||[];
 const includes=(l,value)=>l.stops.some(s=>s[0]===value);
 function hide(){pop.hidden=true;for(let el of [a,b])el.setAttribute('aria-expanded',false)}
 function suggestStop(el,fresh=false){
  hide();const q=fresh?'':el.value.trim().toLowerCase(),isFrom=el===a;
  const names=new Set();
  for(const line of all()){
   let started=isFrom||!a.value;
   for(let [name,_,mask] of line.stops){
    if(started&&!(mask&(isFrom?1:2))&&name.toLowerCase().includes(q))names.add(name);
    if(!isFrom&&name===a.value&&!(mask&1))started=true
   }
  }
  pop.replaceChildren();pop.scrollTop=0;pop.hidden=false;el.setAttribute('aria-expanded',true);
  for(let name of [...names].sort(byName).slice(0,60)){
   const bt=document.createElement('button');bt.textContent=name;
   bt.onclick=()=>{el.value=name;if(el===a&&!all().some(l=>includes(l,name)&&includes(l,b.value)))b.value='';hide();filter.value='';search()};pop.append(bt)
  }
  if(!names.size)pop.textContent=tr('No matching stops','Tidak ada titik yang sesuai')
 }
 for(let el of [a,b]){
  el.onfocus=()=>{el.select();suggestStop(el,true)};
  el.oninput=()=>{suggestStop(el);filter.value='';search()};
  el.onkeydown=e=>{
   if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();if(e.key==='Enter')pop.querySelector('button')?.click();else pop.querySelector('button')?.focus()}
   if(e.key==='Escape'&&!pop.hidden){e.preventDefault();hide()}
  }
 }
 pop.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();(e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling)?.focus()}};
 $('content').onpointerdown=e=>{if(!e.target.closest('.stations'))hide()};
 $('reverse').onclick=()=>{[a.value,b.value]=[b.value,a.value];hide();filter.value='';search()};
 function search(){
  list.replaceChildren();shown=0;
  results=Schedule.find(all(),a.value,b.value,$('onDay').value,$('onTime').value,filter.value);
  if(!results.length){
   note.textContent=tr('No direct trip found. Check stops, line or departure time.','Tidak ada perjalanan langsung. Cek titik, jalur, atau jam berangkat.');
   const reset=document.createElement('button');reset.className='link';reset.textContent=tr('Try a sample pair at 08:00','Coba pasangan titik pukul 08.00');
   reset.onclick=()=>{$('onDay').value=defaults[0];$('onTime').value='08:00';preset()};list.append(reset);return
  }
  note.textContent=index?tr('Estimated times from service intervals · WIB','Estimasi dari interval bus · WIB'):tr('Scheduled departures · WIB','Jadwal keberangkatan · WIB');
  more()
 }
 function more(){
  list.querySelector('.more')?.remove();
  for(const trip of results.slice(shown,shown+8)){
   const item=document.createElement('div');item.className='serviceItem';
   const title=transitTitle(trip.line),stops=trip.b-trip.a;
   const times=(index?'≈ ':'')+Schedule.clock(trip.depart)+' – '+Schedule.clock(trip.arrival);
   const details=trip.interval?tr('Every ','Tiap ')+minuteText(Math.round(trip.interval/60))+' · ':'';
   item.innerHTML='<button class="serviceChoice"><span><b>'+cleanHTML(title)+'</b><small>'+details+durationText(trip.arrival-trip.depart)+' · '+stops+tr(' stops',index?' halte':' stasiun')+'</small></span><strong>'+times+'</strong></button>'+
    '<div class="stages" hidden></div>';
   const button=item.firstElementChild,stages=item.lastElementChild;
   button.setAttribute('aria-expanded',false);
   button.onclick=()=>{
    const opening=stages.hidden;
    list.querySelectorAll('.stages').forEach(node=>{node.hidden=true;node.previousElementSibling.setAttribute('aria-expanded',false)});
    if(!opening)return;
    stages.hidden=false;button.setAttribute('aria-expanded',true);
    stages.innerHTML='<button class="primary">'+tr('Use this trip','Pilih perjalanan ini')+'</button><ol>'+trip.line.stops.slice(trip.a,trip.b+1).map(([name],i)=>'<li><span>'+cleanHTML(name)+'</span><time>'+Schedule.clock(trip.times[i])+'</time></li>').join('')+'</ol>';
    stages.firstChild.onclick=()=>selectService(trip,next);
    button.scrollIntoView({block:'nearest'});stages.firstChild.scrollIntoView({block:'nearest'})
   };
   list.append(item)
  }
  shown+=8;
  if(shown<results.length){const bt=document.createElement('button');bt.className='more link';bt.textContent=tr('Later departures','Keberangkatan berikutnya');bt.onclick=more;list.append(bt)}
 }
 function preset(){
  filter.value='';a.value=index?'Blok M':all()[0].stops[0][0];b.value=index?(shortcut===1?'Monumen Nasional':'Kali Besar'):all()[0].stops.at(-1)[0];hide();search()
 }
 filter.onchange=()=>{
  const l=all().filter(l=>transitTitle(l)===filter.value).sort((x,y)=>y.stops.length-x.stops.length)[0];
  if(l&&(!includes(l,a.value)||!includes(l,b.value))){a.value=l.stops.find(s=>!(s[2]&1))[0];b.value=l.stops.findLast(s=>!(s[2]&2)&&s[0]!==a.value)?.[0]||''}
  search()
 };
 $('onDay').onchange=$('onTime').onchange=search;
 async function loadFeed(n){
  index=n;const turn=++seq;
  ticketTabs(panel,[tr('Rail','Kereta'),'Transjakarta'],index,loadFeed);
  $('pickerFields').hidden=true;hide();list.replaceChildren();note.textContent=tr('Loading timetable…','Memuat jadwal…');
  $('attribution').innerHTML=feedCredit(n);
  try{
   if(!feeds[n]){
    let r=await fetch('transit/'+(n?'bus':'rail')+'.json');
    if(!r.ok)throw Error();
    feeds[n]=await r.json()
   }
   if(turn!==seq||!panel.isConnected||!$('dialog').open)return;
   $('pickerFields').hidden=false;
   filter.innerHTML='<option value="">'+tr('All lines','Semua jalur')+'</option>'+asOptions([...new Set(all().map(transitTitle))].sort(byName));
   if(shortcut===null&&path?.service&&ride===n){
    const t=path.service;a.value=t.line.stops[t.a][0];b.value=t.line.stops[t.b][0];$('onDay').value=t.date;$('onTime').value=Schedule.clock(t.depart);search()
   }else preset()
  }catch{if(turn===seq&&panel.isConnected)note.textContent=tr('Unable to load the timetable. Tap the tab to retry.','Gagal memuat jadwal. Ketuk tab untuk mencoba lagi.')}
 }
 loadFeed(index)
}
function feedCredit(n){
 const link=(href,text)=>'<a href="'+href+'" target="_blank" rel="noopener">'+text+'</a>';
 return (n?'GTFS Static Transjakarta © 2026 '+link('https://ppid.transjakarta.co.id/informasi/berkala','PT Transportasi Jakarta')+' · '+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'):
 'MRT Jakarta · LRT Jakarta, Jabodebek & Palembang. '+link('https://modahub.petakpeta.com/','ModaHub by PetakPeta')+' & © '+link('https://www.openstreetmap.org/copyright','OpenStreetMap')+' · '+link('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0'))+
 ' · '+link('transit/'+(n?'bus':'rail')+'.json',tr('Adapted data','Data olahan'))+'<br>'+tr('Static data. Check holiday schedules with the operator.','Data statis. Cek jadwal hari libur ke operator.')
}
function transitStops(){
 for(const stop of path.stopPoints.slice(1,-1)){
  const el=document.createElement('span');el.textContent=stop.name+' · '+Schedule.clock(stop.time);
  L.circleMarker(path.points[stop.index],{color:'#382245',fillColor:'#fff9ec',fillOpacity:1,radius:4.5,weight:2,bubblingMouseEvents:false}).bindTooltip(el).addTo(routeGroup)
 }
}
function transitStatus(){
 const node=$('upcoming');node.hidden=!(state&&kind&&path?.service);
 if(node.hidden||issue||fixTime===null){node.textContent='';return}
 const stops=path.stopPoints,idx=stops.findIndex(s=>s.distance>along+.5);
 const line=idx<0?tr('At destination','Tiba di tujuan'):tr('Next · ','Berikutnya · ')+stops[idx].name;
 const t=path.service;
 const delay=Math.round(((Date.now()-t.at)/1000-(path.duration-path.remaining(along)))/60);
 const delayText=sim?'':Math.abs(delay)>120?tr('Check selected departure','Cek jam perjalanan'):delay>=2?tr('GPS estimate +','Perkiraan GPS +')+minuteText(delay):tr('GPS estimate','Estimasi GPS');
 node.textContent=line+' · '+stopText(idx<0?0:stops.length-idx)+(delayText?' · '+delayText:'')
}
