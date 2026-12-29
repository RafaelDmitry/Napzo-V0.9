// A timed ticket is independent of GPS, geocoding and map tiles once armed.
let voyage=null,voyageLayer=null,alarmTick=null,backupLost=false,backupFired=false,demoNow=0;
const hubs=[],isLongRide=()=>ride===4||ride===5;
const alarmAt=()=>TravelClock.wake(voyage,minutes);
const backupOn=()=>kind===0&&!!voyage?.backup&&!voyage.example;
const legEnd=p=>p.points.at(-1-p.before);
const hubName=h=>h[0].length===3?h[2]||h[1]:h[1];
const localStamp=(ms,z,full=false)=>new Intl.DateTimeFormat(id?'id-ID':'en-GB',{timeZone:z,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23',...(full?{timeZoneName:'short'}:{})}).format(ms);
const fmtAlarm=()=>localStamp(alarmAt(),legEnd(voyage).hub[6],true);
function clearVoyage(){
 stopLive();
 voyageLayer?.remove();voyageLayer=null;voyage=null;backupLost=backupFired=false
}
async function loadHubs(i){
 if(hubs[i])return hubs[i];
 const r=await fetch('transit/'+(i===4?'airports':'ports')+'.json');
 if(!r.ok)throw Error('directory');
 const rows=await r.json();
 return hubs[i]={find:TravelClock.directory(rows),map:new Map(rows.map(h=>[h[0],h]))}
}
function storedTrip(i){
 try{
  const plan=JSON.parse(get('voyage.'+i,''));
  if(plan.mode!==i||plan.points.length<2||!plan.points.every(p=>Array.isArray(p.hub)&&Number.isFinite(p.at)))return null;
  return plan
 }catch{return null}
}
function saveTrip(){
 if(!voyage?.remember)return;
 const json=JSON.stringify({...voyage,lead:minutes});
 set('voyage.'+ride,json);
 if(get('voyage.'+ride,'')!==json){voyage.remember=false;tell(tr('Plan is open, but device storage is unavailable.','Jadwal terbuka, tetapi penyimpanan perangkat tidak tersedia.'))}
}
function sampleTrip(i,db,alt=false){
 const flight=i===4,base=Math.ceil(Date.now()/3600000)*3600000+3600000;
 const pairs=flight?(alt?[['JFK',0],['LHR',430]]:[['CGK',0],['HND',435]]):(alt?[['GBDVR',0],['FRCQF',90]]:[['IDTPP',0],['IDSRG',1080],['IDSUB',1800]]);
 return {mode:i,label:'',delay:0,before:0,lead:30,example:true,points:pairs.map(([key,m])=>({hub:db.map.get(key),at:base+m*60000}))}
}
function voyagePlanner(blank=false,record=null){
 if(state||draw)return;
 let linked=null;let i=record?(record.source==="vessel"||record.source==="fin"?5:4):ride,seq=0,db,rows=[],sample=false,active=null;
 modal('<div class="voyage"><h2>'+tr('Plan a trip','Atur perjalanan')+'</h2><div id="voyageTabs" class="tabstrip"></div><div id="voyageBody"></div></div>');
 const panel=$('voyageTabs'),host=$('voyageBody');
 async function load(n){
  i=n+4;const turn=++seq;
  ticketTabs(panel,[tr('Flight','Pesawat'),tr('Ship','Kapal')],n,load);
  host.textContent=tr('Loading directory…','Memuat direktori…');
  try{const feed=await loadHubs(i);if(seq!==turn||!host.isConnected)return;db=feed}
  catch{if(seq!==turn||!host.isConnected)return;host.textContent=tr('Directory unavailable. Tap the tab to retry.','Direktori gagal dimuat. Ketuk tab untuk mencoba lagi.');
   const draft=storedTrip(i);
   if(draft){const b=document.createElement('button');b.className='link';b.textContent=tr('Open saved ticket','Buka tiket tersimpan');b.onclick=()=>applyTrip(draft,draft.lead);host.append(b)}return}
  if(record){const item=record;record=null;populate(liveDraft(item,db,i));return}
  const plan=voyage?.mode===i?{...voyage,lead:minutes}:storedTrip(i);
  populate(plan||sampleTrip(i,db));if(blank){blank=false;$('blankPlan').click()}
 }
 function populate(plan){
  const flight=i===4;
  linked=plan.live||null;rows=[];active=null;sample=!!plan.example;
  host.innerHTML='<div class="presets"><button id="blankPlan">'+tr('Manual','Isi sendiri')+'</button><button id="exA">'+(flight?'CGK → HND':'Jakarta → Surabaya')+'</button><button id="exB">'+(flight?'JFK → LHR':'Dover → Calais')+'</button></div>'+
   '<label for="refNo">'+(flight?tr('Flight number','Nomor penerbangan'):tr('Ship name','Nama kapal'))+' · '+tr('optional','opsional')+'</label><input autocomplete="off" id="refNo" maxlength="48" placeholder="'+(flight?tr('From your ticket','Sesuai tiket'):tr('Vessel name','Nama kapal'))+'">'+
   '<div id="ports"></div><div id="marineOpts" '+(flight?'hidden':'')+'><button id="addCall">+ '+tr('Add port of call','Tambah pelabuhan singgah')+'</button><select id="wakePort" aria-label="'+tr('Wake at','Bangun di')+'"></select></div>'+
   '<div class="clockPair"><label>'+tr('Delay (min)','Terlambat (mnt)')+'<input id="delay" type="number" min="0" max="10080" step="1"></label><label>'+tr('Wake before (min)','Bangunkan (mnt sebelum)')+'<input id="lead" type="number" step="1"></label></div>'+
   '<div id="clockReview" aria-live="polite"></div><label class="remember"><input type="checkbox" id="remember">'+tr('Remember this plan on this device','Simpan jadwal di perangkat ini')+'</label>'+
   '<button class="primary" id="applyTrip"></button><small>'+tr('Edit the local dates and times to use your ticket. ','Ubah tanggal dan jam lokal sesuai tiketmu. ')+(flight?'':tr('Port positions are approximate. ','Posisi pelabuhan berupa perkiraan. '))+'<a target="_blank" rel="noopener" href="vendor/hubs.txt">'+tr('Directory credits','Sumber data')+'</a></small>';
  const info=document.createElement('div');info.className='reportHint';
  if(linked){
   info.innerHTML=(vectorOwl?'<span class="ticketOwl">'+owl('check')+'</span>':'')+'<b>'+quote9(linked.label)+' · '+quote9(age9(linked.at))+'</b> · '+credit9(linked.source)+'<br>'+quote9([linked.to,linked.eta?localStamp(linked.eta,db.map.get(linked.to)?.[6]||'UTC',true):'',linked.position?.map(v=>v.toFixed(2)+'°').join(', ')].filter(Boolean).join(' · '));
   const desc=document.createElement('div');desc.textContent=(plan.monitor?tr('Start time defaults to now. ','Jam awal mengikuti waktu sekarang. '):'')+tr('Check ports or airports and ticket times.','Cocokkan lokasi dan jam dengan tiket.');info.append(desc)
  }else{
   const b=document.createElement('button');b.className='link';b.textContent=tr('Find a live report','Cari laporan live');b.onclick=()=>runBoard(i);info.append(b)
  }
  host.prepend(info);
  $('blankPlan').onclick=()=>{
   populate({mode:i,label:'',delay:0,before:0,lead:30,example:false,points:[0,1].map(()=>({hub:null,at:Date.now()}))});
   for(const r of rows)r.date.value='';
   review();rows[0].input.focus()
  };
  $('exA').onclick=()=>populate(sampleTrip(i,db));$('exB').onclick=()=>populate(sampleTrip(i,db,true));
  $('refNo').value=plan.label;$('delay').value=plan.delay;
  const limits=TravelClock.range(i,5,0,classic);$('lead').min=limits[0];$('lead').max=limits[1];$('lead').value=TravelClock.clamp(plan.lead,limits);
  $('remember').checked=!!plan.remember;
  for(let p of plan.points)add(p,rows.length);
  labelRows(plan.before);if(plan.emptyEnd)rows.at(-1).date.value='';
  $('addCall').onclick=()=>{
   const a=rows.at(-2),b=rows.at(-1);
   add({hub:null,at:Math.round(((a.at||Date.now())+(b.at||Date.now()))/120000)*60000},rows.length-1);
   labelRows(0);review();rows.at(-2).input.focus()
  };
  $('refNo').oninput=$('delay').oninput=$('wakePort').onchange=()=>review();
  $('lead').oninput=()=>review();
  if(linked){
   const follow=document.createElement('label');follow.className='remember';follow.innerHTML='<input id="autoETA" type="checkbox">'+tr('Adjust alarm to verified ETA updates','Sesuaikan alarm dengan pembaruan ETA yang cocok');
   $('applyTrip').before(follow);$('autoETA').checked=linked.follow??true;
  }
  $('applyTrip').onclick=()=>{let p=review();if(!p)return;applyTrip(p,+$('lead').value)};
  review()
 }
 function labelRows(before){
  rows.forEach((r,j)=>{
   const name=j===0?tr('From','Dari'):j===rows.length-1?tr('To','Tujuan'):tr('Call ','Singgah ')+j;
   r.el.querySelector('b').textContent=name;r.input.setAttribute('aria-label',name);
   r.date.setAttribute('aria-label',name+tr(' · local time',' · jam setempat'));
   r.remove.hidden=j===0||j===rows.length-1
  });
  $('addCall').disabled=rows.length>=10;
  $('wakePort').hidden=rows.length<3;
  $('wakePort').replaceChildren(...rows.slice(1).reverse().map((p,k)=>new Option(k?k+tr(k===1?' port earlier':' ports earlier',' pelabuhan sebelumnya'):tr('At destination','Di tujuan'),k)));
  $('wakePort').value=String(before||0)
 }
 function hide(){
  if(!active)return;
  active.pop.hidden=true;active.input.setAttribute('aria-expanded','false');active=null
 }
 host.onpointerdown=e=>{if(active&&!active.el.contains(e.target))hide()};
 function add(p,index){
  const el=document.createElement('section');el.className='hubRow';
  el.innerHTML='<div class="hubMeta"><b></b><span></span><button aria-label="'+tr('Remove call','Hapus singgah')+'">×</button></div><div class="clockPair">'+
   '<input type="search" role="combobox" aria-expanded="false" autocomplete="off" placeholder="'+(i===4?tr('City or IATA code','Kota atau kode IATA'):tr('Port or code','Pelabuhan atau kode'))+'"><input type="datetime-local" step="60"></div><div class="hubOptions" hidden></div><div class="hubZone"></div>';
  const [input,date]=el.querySelectorAll('input'),pop=el.querySelector('.hubOptions'),zone=el.querySelector('.hubZone'),remove=el.querySelector('button');
  const r={el,input,date,remove,pop,at:p.at,hub:p.hub,late:false};rows.splice(index,0,r);$('ports').insertBefore(el,$('ports').children[index]||null);
  remove.onclick=()=>{hide();rows.splice(rows.indexOf(r),1);el.remove();labelRows(0);review()};
  const summary=h=>h[0]+' · '+hubName(h);
  function choose(h,init=false){
   r.hub=h;input.value=summary(h);input.title=h[1];el.querySelector('span').textContent=h[6].replaceAll('_',' ');
   zone.textContent=h[1]+' · '+h[3];hide();
   if(init){date.value=TravelClock.local(p.at,h[6]);r.late=TravelClock.instants(date.value,h[6]).indexOf(p.at)>0}
   else{r.late=false;review()}
  }
  if(p.hub)choose(p.hub,true);
  else date.value=TravelClock.local(p.at,rows[0]?.hub?.[6]||'UTC');
  function suggest(q){
   hide();active=r;pop.hidden=false;pop.replaceChildren();input.setAttribute('aria-expanded','true');
   const list=q?db.find(q):(i===4?['CGK','DPS','HND','SIN','LHR','JFK','SYD']:['IDTPP','IDSRG','IDSUB','IDBTM','SGSIN','GBDVR','FRCQF']).map(k=>db.map.get(k)).filter(Boolean);
   for(const h of list){
    const b=document.createElement('button');b.textContent=h[0]+' · '+h[1]+(h[2]&&h[2]!==h[1]?' · '+h[2]:'')+' · '+h[3];
    b.onclick=()=>choose(h);pop.append(b)
   }
   if(!list.length)pop.textContent=tr('No match. Try a nearby city or use a map pin in Radius.','Tidak ditemukan. Coba kota lain atau gunakan pin di mode Radius.');
   pop.scrollTop=0
  }
  input.onfocus=()=>{input.select();suggest(r.hub?'':input.value)};
  input.oninput=()=>{r.hub=null;input.title='';zone.textContent=el.querySelector('span').textContent='';suggest(input.value);review()};
  input.onkeydown=e=>{if(e.key==='Escape'&&!pop.hidden){e.preventDefault();hide()}else if(e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();let b=pop.querySelector('button');if(e.key==='Enter')b?.click();else b?.focus()}};
  pop.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();(e.key==='ArrowDown'?e.target.nextElementSibling:e.target.previousElementSibling)?.focus()}};
  input.onblur=()=>{const h=db.map.get(input.value.trim().toUpperCase());if(!r.hub&&h)choose(h)};
  date.onfocus=hide;date.oninput=()=>{sample=false;r.late=false;review()};
  r.parse=()=>{
   if(!r.hub||!date.value)return NaN;
   const choices=TravelClock.instants(date.value,r.hub[6]);
   zone.querySelector('button')?.remove();
   if(choices.length>1){
    const b=document.createElement('button');b.className='link';b.textContent=(r.late?tr('Second','Kedua'):tr('First','Pertama'))+' · '+localStamp(choices[+r.late],r.hub[6],true)+' ⇄';b.onclick=()=>{r.late=!r.late;review()};zone.append(b)
   }
   return r.at=choices[+r.late]??choices[0]??NaN
  }
 }
 function review(){
  const view=$('clockReview'),apply=$('applyTrip');
  apply.textContent=sample?tr('Use example','Pakai contoh'):tr('Use this schedule','Gunakan jadwal');
  function invalid(message){view.className='invalid';view.textContent=message;apply.disabled=true;return null}
  const points=rows.map(r=>({hub:r.hub,at:r.parse()}));
  if(points.some(p=>!p.hub))return invalid(tr('Choose each location from the list.','Pilih setiap lokasi dari daftar.'));
  if(points.some(p=>!Number.isFinite(p.at)))return invalid(tr('Check dates and local clock changes.','Cek tanggal dan jam setempat yang berlaku.'));
  if(points.some((p,j)=>j&&(p.at<=points[j-1].at||p.hub[0]===points[j-1].hub[0])))return invalid(tr('Check stop order and dates in local time.','Cek urutan lokasi dan tanggal sesuai waktu lokal.'));
  if(!$('delay').value||!$('delay').validity.valid||!$('lead').value||!$('lead').validity.valid)return invalid(tr('Check delay and lead time. Allowed lead time is ','Cek keterlambatan dan waktu alarm. Rentang alarm ')+$('lead').min+'–'+$('lead').max+tr(' min',' mnt'));
  const plan={mode:i,label:$('refNo').value.trim(),points,delay:+$('delay').value,before:+$('wakePort').value,remember:$('remember').checked,example:sample,backup:false,updated:Date.now()};
  if(linked)$('autoETA').parentNode.hidden=true;
  if(linked&&plan.label===linked.label&&(!linked.from||linked.from===points[0].hub[0])&&(!linked.scheduled||linked.to===legEnd(plan).hub[0])){
   const dest=legEnd(plan).hub,usable=Reports.etaOK(linked,dest)&&plan.points.length===2&&Math.abs(legEnd(plan).at-linked.eta)<60000&&plan.delay===0;
   $('autoETA').disabled=!usable;
   $('autoETA').parentNode.hidden=!usable;
   plan.live={...linked,follow:!!(usable&&$('autoETA').checked)}
  }
  const alarm=TravelClock.wake(plan,+$('lead').value),end=legEnd(plan);
  if(alarm<points[0].at)return invalid(tr('Alarm precedes departure. Reduce the lead time.','Alarm mendahului keberangkatan. Kurangi menitnya.'));
  view.className='';view.replaceChildren();
  const a=document.createElement('strong'),b=document.createElement('span');
  a.textContent=tr('Wake up · ','Bangun · ')+localStamp(alarm,end.hub[6],true);
  b.textContent=plan.live?.follow?'ETA · '+end.hub[0]+' · '+localStamp(end.at,end.hub[6],true):(sample?tr('Example · ','Contoh · '):tr('Manual · ','Manual · '))+end.hub[0]+' · '+tr('Arrival ','Tiba ')+localStamp(end.at+plan.delay*60000,end.hub[6],true)+(alarm<=Date.now()?tr(' · Past',' · Lewat'):'');
  view.append(a,b);apply.disabled=false;return plan
 }
 load(i-4)
}
function applyTrip(p,lead){
 $('dialog').close();closeSearch();
 if(ride!==p.mode)$('choices').children[p.mode].click();
 const h=legEnd(p).hub;
 target([hubName(h),[p.label,h[0],h[3]].filter(Boolean).join(' · '),h[4],h[5]]);
 voyage=p;kind=5;minutes=TravelClock.clamp(lead,sliderRange());path=null;
 if(!p.remember&&!p.example)set('voyage.'+ride,'');
 saveTrip();saveRange();renderSlider();refresh();fold(false)
}
function illustrate(){
 if(voyageLayer)return;
 voyageLayer=L.layerGroup();let coords=[],end=voyage.points.at(-1).hub[5];
 for(let k=voyage.points.length-1;k>0;k--){
  const a=voyage.points[k-1].hub,b=voyage.points[k].hub;
  const arc=TravelClock.arc(a,b);
  // Keep the two Indonesian example connections over water at map scale.
  const bends={'IDTPP-IDSRG':[[-5.7,107.1],[-5.75,109.2],[-6.3,110.48]],'IDSRG-IDSUB':[[-6.25,110.45],[-6.18,112.52],[-6.92,112.69]]}[a[0]+'-'+b[0]];
  if(bends){
   const points=[a.slice(4,6),...bends,b.slice(4,6)];
   for(let j=0;j<64;j++){
    const idx=Math.floor(j/16),q=j%16/16;
    arc[j]=points[idx].map((v,n)=>v+q*(points[idx+1][n]-v))
   }
  }
  const shift=end-arc.at(-1)[1];
  for(const p of arc)p[1]+=shift;
  end=arc[0][1];coords=arc.concat(coords.slice(1))
 }
 voyageLayer.coords=coords;
 L.polyline(coords,{color:'#33244e',weight:5,interactive:false}).addTo(voyageLayer);
 L.polyline(coords,{color:'#dcafff',weight:3,dashArray:'7 7',interactive:false}).addTo(voyageLayer);
 voyage.points.forEach(({hub},k)=>{
  if(k===voyage.points.length-1-voyage.before)return;
  const label=document.createElement('span');label.textContent=hub[0]+' · '+hubName(hub);
  L.circleMarker(coords[k*64],{radius:6,color:'#422755',weight:2,fillColor:'#ffdc96',fillOpacity:1,bubblingMouseEvents:false}).bindTooltip(label).addTo(voyageLayer)
 })
}
function voyageFrame(){
 if(!voyageLayer)return;
 const s=map.getSize(),b=box(),y=Math.min(54,b.h*.22);
 map.fitBounds(L.latLngBounds(voyageLayer.coords),{paddingTopLeft:[42,y+20],paddingBottomRight:[s.x-b.w+42,s.y-b.h+y],maxZoom:13,animate:false})
}
function syncVoyage(){
 $('start').querySelector('span').textContent=tr('Start alarm','Aktifkan alarm');
 const box=$('voyageRow');box.hidden=true;box.replaceChildren();
 if(kind!==5)voyageLayer?.remove();liveBox();
 if(!voyage)return;
 if(kind===5){
  illustrate();voyageLayer.addTo(map);
  $('routeCredit').hidden=true;
  $('plan').textContent=tr('Edit trip','Ubah jadwal');
  $('planInfo').textContent=voyage.points[0].hub[0]+' → '+legEnd(voyage).hub[0]+' · '+fmtAlarm();
  $('planInfo').title=$('planInfo').textContent;
  box.hidden=false;box.textContent=(voyage.before?tr('Via ','Singgah ')+hubName(legEnd(voyage).hub)+' → '+hubName(voyage.points.at(-1).hub)+' · ':'')+(voyage.example?tr('Example · ','Contoh · '):tr('Manual · ','Manual · '))+tr('Illustrative path. Keep this tab awake.','Ilustrasi jalur. Biarkan tab dan layar aktif.');
  if(voyage.remember)saveTrip();
  $('start').querySelector('span').textContent=voyage.example?tr('Enter your schedule','Isi jadwal sendiri'):tr('Start alarm','Aktifkan alarm')
 }else if(!kind&&!voyage.example){
  box.hidden=false;
  const label=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.checked=voyage.backup;
  label.append(b,tr('Time backup · ','Waktu cadangan · ')+fmtAlarm());box.append(label);
  b.onchange=()=>{voyage.backup=b.checked;saveTrip()}
 }
}
function stopClock(){clearInterval(alarmTick);alarmTick=null}
function backupStatus(){
 $('trip').hidden=false;$('progress').hidden=true;
 $('from').textContent=tr('Time backup','Waktu cadangan');$('arrival').textContent=fmtAlarm();
 $('tripAlert').textContent=backupLost?tr('GPS lost. Time backup active.','GPS terputus. Waktu cadangan aktif.'):tr('First trigger wins. Keep this screen on.','Alarm mengikuti pemicu pertama. Biarkan layar menyala.');
 if(backupLost){$('title').textContent=tr('Time backup','Waktu cadangan');$('remaining').textContent=durationText((alarmAt()-Date.now())/1000);$('gpsTxt').textContent=tr('No GPS','Tanpa GPS')}
}
function armBackup(){
 stopClock();backupLost=backupFired=false;
 alarmTick=setInterval(()=>{if(!state||state==='ring'||!backupOn())return stopClock();
  if(Date.now()>=alarmAt()){backupFired=true;ringNow()}else if(backupLost)refresh()
 },500)
}
function clockStatus(){
 $('trip').hidden=!state;$('timing').textContent='';
 if(!state)return;
 const now=sim?demoNow:Date.now(),end=legEnd(voyage),t=alarmAt(),start=voyage.points[0].at;
 const stamp=localStamp(end.at+voyage.delay*60000,end.hub[6],true);
 $('gpsTxt').textContent=sim?tr('Simulation','Simulasi'):'Timer';
 $('remaining').textContent=state==='ring'?tr('Wake up!','Waktunya bangun!'):tr('Alarm in ','Alarm dalam ')+durationText(Math.max(0,(t-now)/1000));
 $('timing').textContent=tr('Arrival · ','Tiba · ')+stamp;
 $('meta').textContent=[voyage.label,legEnd(voyage).hub[0],modes()[mode]].filter(Boolean).join(' · ');
 $('from').textContent=tr('Alarm','Alarm');$('arrival').textContent=fmtAlarm();
 $('progress').hidden=false;
 $('progress').firstElementChild.style.width=Math.min(100,Math.max(0,(now-start)/Math.max(1,t-start)*100))+'%';
 $('tripAlert').textContent=sim?tr('Accelerated example · illustrative path','Simulasi dipercepat · ilustrasi jalur'):
  (navigator.onLine?'':'Offline · ')+(voyage.live?tr('Report · ','Laporan · '):tr('Manual · updated ','Manual · diperbarui '))+localStamp(voyage.updated,end.hub[6])+tr('. Keep this tab open and the screen on.','. Biarkan tab terbuka dan layar menyala.')
}
function startClock(demo,fallback=false){
 if(!voyage)return voyagePlanner();
 if(state||draw)return;
 const start=voyage.points[0].at,t=alarmAt();
 if(!demo&&voyage.example)return voyagePlanner(true);
 if(!demo&&(t<=Date.now()||t<start))return tell(tr('Check the schedule or reduce the lead time.','Cek jadwal atau kurangi menit alarm.'),5000);
 if(vibWarning()&&mode===1)return tell(tr('Choose Sound or Both.','Pilih Suara atau Keduanya.'));
 if(fallback){kind=5;renderSlider();frame()}
 closeSearch();stopSound();audioReady();$('message').hidden=true;
 const seq=++token;activeTime=user;sim=demo;backupFired=backupLost=false;state='active';
 const started=performance.now();$('ticket').scrollTop=0;
 if(!sim)keepScreen(seq);
 function tick(){
  if(seq!==token||!state||state==='ring')return;
  const fraction=Math.min(1,(performance.now()-started)/10000);
  const time=sim?start+Math.max(0,t-start)*fraction:Date.now();
  demoNow=time;
  if(sim){
   const k=Math.min(voyage.points.length-1-voyage.before,Math.max(1,voyage.points.findIndex(p=>p.at>=time-voyage.delay*60000)));
   const a=voyage.points[k-1].at,b=voyage.points[k].at;
   const idx=(k-1)*64+Math.min(1,Math.max(0,(time-voyage.delay*60000-a)/(b-a)))*64;
   const p=voyageLayer.coords[Math.floor(idx)],q=voyageLayer.coords[Math.ceil(idx)];
   user=L.latLng(p.map((x,j)=>x+(q[j]-x)*(idx%1)));updateDot()
  }
  if(time>=(sim?t:alarmAt()))return ringNow();
  state=(sim?fraction>.78:alarmAt()-time<120000)?'near':'active';
  refresh()
 }
 stopClock();alarmTick=setInterval(tick,sim?100:500);tick();if(state!=='ring')voyageFrame()
}
