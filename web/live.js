// Normalise fresh reports without treating a position fix as an arrival estimate.
const Reports=(()=>{
 const stale=(row,now=Date.now())=>!row.at||row.at>now+90000||now-row.at>(row.status==='ais'?15:row.source==='adsb'?4:20)*60000;
 function interval(s,left){
  const floor={adsb:1,avinor:3,fin:2,aviation:10,vessel:10}[s]||10;
  return Math.max(floor,left>180*60000?30:left>60*60000?10:left>20*60000?5:1)*60000
 }
 const same=(a,b)=>a.id===b.id&&(!a.from||a.from===b.from)&&(!a.scheduled||a.label===b.label)&&(!a.airframe||a.airframe===b.airframe)&&(!a.scheduled||a.scheduled===b.scheduled)&&(!a.imo||a.imo===b.imo);
 function etaOK(row,hub,now=Date.now()){
  if(!Number.isFinite(row.eta)||!row.eta||!hub||stale(row,now)||row.eta<now-15*60000||row.to!==hub[0])return false;
  return row.status!=='ais'||(row.etaAt&&now-row.etaAt<3600000&&row.etaAt<=now)
 }
 function decision(old,row,hub,arrival,now=Date.now()){
  if(!row||!same(old,row)||stale(row,now)||row.at<old.at)return 'stale';
  if(['cancelled','diverted','incident'].includes(row.status))return 'cancelled';
  if(row.to&&old.to!==row.to)return 'changed';
  if(['landed','arrived'].includes(row.status))return 'arrived';
  if(!etaOK(row,hub,now)||!old.follow)return 'position';
  if(Math.abs(row.eta-arrival)>3*3600000)return 'changed';
  return 'update'
 }
 return {stale,interval,same,etaOK,decision}
})();
const sources9={adsb:'ADSB.lol',avinor:'Avinor',fin:'Fintraffic',aviation:'Aviationstack',vessel:'VesselAPI'};
function credit9(s){
 const a=(link,t)=>'<a href="'+link+'" target="_blank" rel="noopener">'+t+'</a>';
 return ({adsb:a('https://www.adsb.lol','ADSB.lol')+' · '+a('https://opendatacommons.org/licenses/odbl/1-0/','ODbL 1.0'),avinor:a('https://www.avinor.no','Flight data from Avinor'),fin:a('https://www.digitraffic.fi/en/marine-traffic/','Fintraffic / Digitraffic')+' · '+a('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+tr(' · adapted',' · diolah'),aviation:'Aviationstack',vessel:'VesselAPI'})[s]||''
}
const quote9=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const age9=at=>!at?'—':Math.max(0,Math.floor((Date.now()-at)/60000))+tr(' min ago',' mnt lalu');
const usage9=m=>m?m.used+'/'+m.limit+tr(' checks',' cek')+(m.period==='day'?tr(' today',' hari ini'):tr(' this month',' bulan ini')):'';
const view9=(el,str)=>{if(el.innerHTML!==str)el.innerHTML=str};
const status9=k=>({cancelled:tr('Cancelled','Dibatalkan'),diverted:tr('Diverted','Dialihkan'),landed:tr('Landed','Mendarat'),arrived:tr('Arrived','Tiba'),ground:tr('On ground','Di darat'),air:tr('In flight','Terbang'),estimate:'ETA',schedule:tr('Scheduled','Jadwal'),ais:'AIS',lookup:tr('Details','Detail')})[k]||k;
async function liveQuery(source,key='',hub=''){
 const r=await fetch('/api/live?'+new URLSearchParams({source,key,hub}),{signal:AbortSignal.timeout(15500),cache:'no-store'});
 if(!r.ok)throw Error(String(r.status));
 return r.json()
}
function runBoard(mode){
 if(state||draw)return;
 const plane=mode===4;
 let available=plane?['adsb','avinor']:['fin'],source=available[0],turn=0;
 modal('<div class="radar"><h2>'+tr(plane?'Live flights':'Live ships',plane?'Penerbangan live':'Kapal live')+'</h2><div id="providers" class="tabstrip"></div><p id="scope"></p><div class="lookup"><input id="lookupId" type="search" autocomplete="off"><button id="lookupGo">'+tr('Find','Cari')+'</button></div><div id="zoneBar"></div><div id="resultNote" role="status"></div><div id="reportList"></div><div id="providerFoot"></div><button class="link" id="manualLive">'+tr('Enter my ticket manually','Isi tiket secara manual')+'</button></div>');
 $('manualLive').onclick=()=>{if(ride!==mode)$('choices').children[mode].click();voyagePlanner(true)};
 if(location.hostname.endsWith('.github.io')){
  $('scope').textContent=tr('Live reports need a server. On GitHub Pages, use the arrival time on your ticket to set your alarm.','Laporan live memerlukan server. Di GitHub Pages, gunakan jam tiba di tiket untuk mengatur alarm.');
  $('lookupId').parentElement.remove();
  return
 }
 const host=$('providers'),list=$('reportList'),note=$('resultNote'),input=$('lookupId'),zone=$('zoneBar');
 const valid=n=>n===turn&&host.isConnected&&$('dialog').open;
 const tabs=()=>ticketTabs(host,available.map(s=>sources9[s]),available.indexOf(source),n=>pick(available[n]));
 liveQuery('config').then(cfg=>{if(host.isConnected&&cfg[plane?'aviation':'vessel']){available.push(plane?'aviation':'vessel');tabs()}}).catch(()=>{});
 function pick(s){
  source=s;turn++;tabs();input.value='';list.replaceChildren();note.textContent='';
  $('providerFoot').innerHTML=credit9(s);
  const opts=({adsb:['CGK','DPS','SIN','HND','LHR','JFK'],avinor:['OSL','BGO','TRD','SVG','TOS','BOO']})[s];
  $('scope').textContent=({adsb:tr('Search worldwide by radio callsign or browse flights near an airport. Add arrival time from your ticket.','Cari lewat kode panggil radio atau lihat pesawat di sekitar bandara. Isi jam tiba dari tiket.'),avinor:tr('Arrivals in Norway in the next 7 hours. Times at the destination.','Kedatangan di Norwegia hingga 7 jam ke depan. Jam setempat di tujuan.'),fin:tr('Passenger ships around Finland. Check the port and crew-reported ETA.','Kapal penumpang di sekitar Finlandia. Cocokkan pelabuhan dan ETA dari awak kapal.'),aviation:tr('Current flights by number. Confirm date and route.','Penerbangan terkini. Cocokkan tanggal dan rute.'),vessel:tr('Terrestrial AIS coverage. Check the reported port.','Cakupan AIS darat. Cek pelabuhan yang dilaporkan.')})[s];
  input.placeholder=({adsb:tr('Callsign, e.g. GIA550','Kode panggil, mis. GIA550'),avinor:tr('Flight number','Nomor penerbangan'),aviation:'GA550',fin:tr('Ship name, IMO or MMSI','Nama kapal, IMO atau MMSI'),vessel:tr('Ship name, IMO or MMSI','Nama kapal, IMO atau MMSI')})[s];
  input.setAttribute('aria-label',input.placeholder);zone.replaceChildren();
  for(const code of opts||[]){let b=document.createElement('button');b.textContent=code;b.onclick=()=>{input.value='';load('',code)};zone.append(b)}
  if(['fin','adsb','avinor'].includes(s))load('',opts?.[0]||'')
 }
 async function load(key,hub){
  const n=++turn,s=source;
  if(s==='adsb'&&key){
   key=key.replace(/\s/g,'').toUpperCase();
   key=key.replace(/^(GA|JT|ID|QG|SQ|EK|QZ|AK|BA|NH|JL|TK|KL|AF|AA|DL|UA)(?=\d)/,x=>({GA:'GIA',JT:'LNI',ID:'BTK',QG:'CTV',SQ:'SIA',EK:'UAE',QZ:'AWQ',AK:'AXM',BA:'BAW',NH:'ANA',JL:'JAL',TK:'THY',KL:'KLM',AF:'AFR',AA:'AAL',DL:'DAL',UA:'UAL'})[x])
  }
  zone.dataset.hub=hub;for(let b of zone.children)b.setAttribute('aria-pressed',b.textContent===hub);
  list.replaceChildren();note.textContent=tr('Checking reports…','Memeriksa laporan…');
  try{
   const [{results,meter},db]=await Promise.all([liveQuery(s,key,hub),loadHubs(mode)]);
   if(!valid(n))return;
   note.textContent=results.length?usage9(meter)+(s==='adsb'&&key?' · '+key:''):tr('No match. Try another code or enter times manually.','Tidak ada hasil. Coba kode lain atau isi jam manual.');
   for(const v of results){
    const item={...v,source:s,hub,meter},stale=Reports.stale(item),b=document.createElement('button');
    const end=db.map.get(v.to),eta=v.eta?localStamp(v.eta,end?.[6]||'UTC',true):null;
    const at=v.position?.map(p=>p.toFixed(2)+'°').join(', ');
    const label=[v.label,v.from&&v.from+' → '+v.to,!plane&&v.id].filter(Boolean).join(' · ');
    b.innerHTML='<span><b>'+quote9(label)+'</b><small>'+quote9([!plane&&v.to,eta?'ETA '+eta:at,Number.isFinite(v.speed)&&v.speed+' km/h'].filter(Boolean).join(' · '))+'</small></span><span>'+quote9(status9(v.status))+'<small>'+quote9(age9(v.at))+'</small></span>';
    if(stale&&v.status!=='lookup')b.className='oldReport';
    b.disabled=['cancelled','arrived','landed','diverted','incident'].includes(v.status);
    b.onclick=()=>{if(v.status==='lookup')return load(v.id,'');voyagePlanner(false,item)};
    list.append(b)
   }
   list.scrollTop=0
  }catch(e){if(valid(n))note.textContent=e.message==='429'?tr('Limit reached. Use your manual ticket.','Batas cek tercapai. Gunakan tiket manual.'):tr('No report available. Retry or use your ticket.','Laporan belum tersedia. Coba lagi atau isi manual.')}
 }
 $('lookupGo').onclick=()=>load(input.value.trim(),zone.dataset.hub||'');
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('lookupGo').click()}};
 pick(source)
}
function liveDraft(row,db,i){
 const now=Math.floor(Date.now()/60000)*60000,origin=db.map.get(row.from),end=db.map.get(row.to);
 const ok=Reports.etaOK(row,end);
 const points=[{hub:origin,at:row.depart||now},{hub:end,at:ok?row.eta:now}];
 return {label:row.label,points,live:row,delay:0,before:0,lead:ok?Math.max(5,Math.min(30,Math.floor((row.eta-now)/120000))):30,example:false,mode:i,emptyEnd:!ok,monitor:!row.depart}
}
let ping9=0,busy9=false,marker9=null,last9='',limit9=0;
function stopLive(){
 ping9=0;busy9=false;last9='';limit9=0;
 marker9?.remove();marker9=null
}
function markReport(){
 if(!voyage?.live||sim||kind!==5||state==='ring'){marker9?.remove();return}
 const r=voyage.live;
 if(!r.position||Reports.stale(r)){marker9?.remove();return}
 if(!marker9)marker9=L.marker(r.position,{interactive:false,keyboard:false,icon:L.divIcon({className:'reportedMobile',html:rideSvg(ride),iconSize:[52,32],iconAnchor:[26,16]})});
 marker9.setLatLng(r.position).addTo(map)
}
async function refreshReport(force=false){
 const v=voyage,r=v?.live,seq=token;
 if(!r||sim||busy9||state==='ring'||(kind!==5&&!backupOn())||!navigator.onLine||!force&&Date.now()<ping9)return;
 busy9=true;ping9=Date.now()+Reports.interval(r.source,alarmAt()-Date.now());
 try{
  const {results,meter}=await liveQuery(r.source,r.id,r.hub||'');
  if(v!==voyage||seq!==token||state==='ring'||sim)return;
  const row=results.find(x=>Reports.same(r,x)),end=legEnd(v),oldETA=end.at+v.delay*60000;
  const next=row&&{...row,source:r.source,hub:r.hub,follow:r.follow,shift:r.shift,meter},how=Reports.decision(r,next,end.hub,oldETA);
  last9=how;limit9=meter;
  if(how==='cancelled'||how==='changed'){
   r.follow=false;
   if(state){ringNow();return}
   tell(tr('Trip changed. Check your ticket.','Perjalanan berubah. Cek tiketmu.'));return
  }
  if(how==='arrived'&&state){v.live=next;ringNow();return}
  if(how==='stale'||how==='arrived')return;
  v.live=next;v.updated=Date.now();
  if(how==='update'){
   const delta=Math.round((next.eta-oldETA)/60000);
   if(delta!==0){
    end.at=Math.round(next.eta/60000)*60000;v.delay=0;
    next.shift=delta;
    tell(tr('Arrival adjusted ','Waktu tiba berubah ')+(delta>0?'+':'')+minuteText(delta));
    if(alarmAt()<=Date.now()&&state){ringNow();return}
   }
  }
  if(state)saveTrip();else renderSlider();
  markReport()
 }catch(e){if(seq===token&&v===voyage){last9=e.message==='429'?'quota':'stale';if(last9==='quota')ping9=Date.now()+1800000}}
 finally{if(v===voyage&&seq===token)busy9=false}
}
function liveBox(){
 const box=$('reportCard'),r=voyage?.live;
 box.hidden=!r||sim||kind!==5&&!backupOn();
 if(box.hidden){marker9?.remove();return}
 const stale=Reports.stale(r)||last9==='stale',s=r.source;
 let text=!navigator.onLine?'Offline':last9==='cancelled'||last9==='changed'?tr('Check your trip','Cek perubahan perjalanan'):last9==='quota'?tr('Limit reached','Batas cek tercapai'):stale?tr('Old report','Laporan lama'):status9(r.status);
 const info=(!navigator.onLine||stale||last9==='quota')?tr('Using last alarm time','Pakai waktu alarm terakhir'):r.follow?tr('Auto ETA','ETA otomatis'):tr('Ticket time','Jam tiket');
 const msg=[text,age9(r.at),info,r.shift?(r.shift>0?'+':'')+minuteText(r.shift):''].filter(Boolean).join(' · ');
 view9(box,'<b>'+quote9(msg)+'</b><div>'+credit9(s)+' · '+quote9(usage9(limit9||r.meter))+'</div>');
 markReport();
 if(state&&state!=='ring'&&!snoozeUntil)refreshReport()
}
