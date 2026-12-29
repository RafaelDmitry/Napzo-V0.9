const $=id=>document.getElementById(id),root=document.documentElement,body=document.body;
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
const set=(k,v)=>{try{localStorage.setItem('ticket.'+k,v)}catch{}},get=(k,d)=>{try{return localStorage.getItem('ticket.'+k)??d}catch{return d}};
let id=get('id','0')==='1',ride=+get('ride',0),radius=+get('radius',500),mode=+get('mode',2),motion=get('motion','1')==='1',state='',sim=false,user=null,dest,position,watch=null,timer,endTimer,token=0,ctx,sources=[],testTimer,activeTime,keep,toast,dragTimer,oldRadius=radius;
let classic=get('rangeStyle','dynamic')==='classic';
const sliderRange=()=>TravelClock.range(ride,kind,maxStops(),classic);
function saveRange(){set('range.'+ride+(classic?'.old':''),JSON.stringify([radius,minutes]))}
function readRange(initial=false){
 const p=TravelClock.profiles[ride];
 let pair=null;try{pair=JSON.parse(get('range.'+ride+(classic?'.old':''),'null'))}catch{}
 const legacy=initial&&get('radius',null)!==null&&ride!==4&&ride!==5;
 radius=TravelClock.clamp(Number(pair?.[0])||(legacy?radius:p[5]),TravelClock.range(ride,0,0,classic));
 minutes=TravelClock.clamp(Number(pair?.[1])||(legacy?minutes:p[6]),TravelClock.range(ride,2,0,classic));
}
readRange(true);
const tr=(en,indo)=>id?indo:en, mobile=()=>matchMedia('(max-width:760px)').matches;
const vehicles=['train-front','bus-front','car','motor','plane','ship','footprints'],names=()=>tr(['Train','Bus','Car','Motorbike','Plane','Boat','Walk'],['Kereta','Bus','Mobil','Motor','Pesawat','Kapal','Jalan kaki']);
const modes=()=>tr(['Sound','Vibrate','Both'],['Suara','Getar','Keduanya']);
const jakarta=[
 ['Bundaran HI','MRT Jakarta',-6.191859,106.823062],
 ['Monas','Monumen Nasional · Transjakarta',-6.176134,106.82272],
 ['Blok M','MRT Jakarta',-6.244423,106.798239],
 ['Dukuh Atas','MRT Jakarta',-6.200802,106.822828],
 ['Gambir','Jakarta',-6.1767,106.8306],
 ['Senayan','MRT Jakarta',-6.226779,106.80253],
 ['Lebak Bulus','MRT Jakarta',-6.289296,106.774946],
 ['Istora Mandiri','MRT Jakarta',-6.222457,106.808641],
 ['Blok M','Transjakarta',-6.243368,106.801747],
 ['Bundaran HI Astra','Transjakarta',-6.193601,106.82286]
];
const semarang=[['Semarang Tawang','Semarang, Central Java',-6.964128,110.427725],['Kota Lama','Semarang, Central Java',-6.9682,110.42755],['Semarang Poncol','Semarang, Central Java',-6.97214,110.41491],['Simpang Lima','Semarang, Central Java',-6.9904,110.42295],['Lawang Sewu','Semarang, Central Java',-6.9841,110.4107]];
const elsewhere=[['Yogyakarta Tugu','Yogyakarta',-7.789,110.3633],['Tokyo Station','Tokyo, Japan',35.6812,139.7671]];
const groups=[jakarta,semarang,elsewhere],local=groups.flat();
let city=get('exampleCity','jakarta')==='semarang'?1:0;
function homeStop(n=city){return n===1?semarang[0]:jakarta[ride===1?1:0]}
function rememberCity(n){if(n<2){city=n;set('exampleCity',n?'semarang':'jakarta')}}
root.classList.toggle('day',get('theme','night')==='day');
const map=L.map('map',{zoomControl:false,attributionControl:false,minZoom:3,maxZoom:18,zoomSnap:.1,zoomDelta:.5,zoomAnimation:false,worldCopyJump:true,doubleClickZoom:false,preferCanvas:true});
const layer=streetLayer().addTo(map);
const pin=L.marker([0,0],{interactive:false,keyboard:false,zIndexOffset:1000,icon:L.divIcon({className:'marker',iconSize:[46,54],iconAnchor:[23,53],html:'<svg viewBox="0 0 48 56"><path fill="#8b3cdc" stroke="#f3dbff" stroke-width="3" d="M24 54Q2 30 3 21A21 20 0 0 1 45 21Q45 31 24 54Z"/><circle fill="#fff7eb" cx="24" cy="21" r="9"/></svg><span></span>'})}).addTo(map);
const ring=L.circle([0,0],{radius,weight:2.8,opacity:1,fillColor:'#b66aff',fillOpacity:.24,interactive:false,color:'#dc95ff'}).addTo(map);
const dot=L.marker([0,0],{interactive:false,keyboard:false,zIndexOffset:500,icon:L.divIcon({className:'userDot',iconSize:[20,20]})});
const labels=[[-6.96928,110.4288,'Kota Lama'],[-6.973,110.424,'Pasar Johar'],[-6.97214,110.41491,'Poncol'],[-6.9803,110.4276,'Pecinan'],[-6.9904,110.42295,'Simpang Lima'],[-6.9529,110.4245,'Tanjung Emas'],[-6.9666,110.4155,'Dadapsari'],[-6.9626,110.4387,'Kemijen']].map(([y,x,t])=>L.marker([y,x],{interactive:false,keyboard:false,icon:L.divIcon({html:t,className:'label',iconSize:[130,22]})}));
function annotate(){for(const l of labels)if(map.getZoom()>=14&&map.getBounds().contains(l.getLatLng())&&map.latLngToContainerPoint(l.getLatLng()).distanceTo(map.latLngToContainerPoint(position))>101)l.addTo(map);else l.remove()}
map.on('moveend zoomend',annotate);
function tell(t,ms=3800){clearTimeout(toast);$('message').hidden=false;$('message').textContent=t;toast=setTimeout(()=>$('message').hidden=true,ms)}
function box(){
 const f=body.classList.contains('folded'),w=map.getSize().x,h=map.getSize().y,edge=mobile()||draw||f?0:w-$('ticket').getBoundingClientRect().left;
 if(draw)return {w,h:h-110};
 return {w:w-edge,h:h-(mobile()?(f?77:$('ticket').offsetHeight+10):0)}
}
function showAt(pos=position,z=map.getZoom()){
 if(!pos)return;
 let b=box(),s=map.getSize();
 const target=map.project(pos,z).add([(s.x-b.w)/2,(s.y-b.h)/2]);
 map.setView(map.unproject(target,z),z,{animate:false});annotate()
}
function frame(){
 if(draw)return showAt(position,map.getZoom()); if(kind===5&&voyage)return voyageFrame();if(kind&&path)return routeFrame();
 const b=box(),size=Math.max(82,Math.min(b.w*.61,b.h*(mobile()?.67:.56),460));
 let z=Math.log2(size*156543.034*Math.cos(position.lat*Math.PI/180)/(2*radius));
 showAt(position,Math.max(3,Math.min(18,Math.round(z*10)/10)));
}
function target(p){
 const oldTrigger=kind;if(kind===5)kind=0;clearVoyage();
 dest=p;position=L.latLng(p[2],p[3]);ring.setLatLng(position);pin.setLatLng(position);$('destination').textContent=p[0];$('destination').title=p[0];$('area').textContent=p[1];
 resetPlan();if(oldTrigger!==kind)renderSlider();frame();pin.getElement().querySelector('span').textContent=p[0];
}
function fold(v){body.classList.toggle('folded',v);$('ticket').inert=v;$('reopen').querySelector('span').textContent=state?$('title').textContent+' · '+$('remaining').textContent:dest[0]+' · '+chosen();if(user&&state)fitUser();else frame()}
$('fold').onclick=$('grab').onclick=()=>fold(true);$('reopen').onclick=()=>fold(false);
let lastTouch;
for(let el of [$('grab'),$('reopen'),document.querySelector('.top')]){
 el.addEventListener('pointerdown',e=>{if(e.target.closest('#gps,#fold'))return;lastTouch=e.clientY;el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointerup',e=>{if(lastTouch!=null&&Math.abs(e.clientY-lastTouch)>26){fold(e.clientY>lastTouch);const cancel=e=>e.stopImmediatePropagation();el.addEventListener('click',cancel,{once:true,capture:true});setTimeout(()=>el.removeEventListener('click',cancel,true),350)}lastTouch=null})
}
map.on('click',e=>{if(state)return;if(!$('results').hidden){closeSearch();return}const q=e.latlng.wrap();if(Math.abs(q.lat)>85)return;if(draw)return drawTap(q);body.classList.remove('folded');$('ticket').inert=false;target([tr('Dropped pin','Pin pilihan'),q.lat.toFixed(5)+', '+q.lng.toFixed(5),q.lat,q.lng])});
$('plus').onclick=()=>map.zoomIn();$('minus').onclick=()=>map.zoomOut();
const dist=m=>m>=1000?(m/1000).toLocaleString(id?'id-ID':'en-US',{maximumFractionDigits:2})+' km':Math.round(m)+' m';
function renderSlider(){
 $('value').textContent=chosen();routeSettings();$('track').dataset.kind=ride;ring.setRadius(radius);
 sliderView(kind===3?beforeStops:kind>=2?minutes:radius,id,ride,n=>{
 if(kind===3)beforeStops=n;else if(kind>=2)minutes=n;else radius=n;renderSlider();$('track').classList.add('moving');clearTimeout(dragTimer);dragTimer=setTimeout(()=>$('track').classList.remove('moving'),350);
 },()=>{saveRange();frame();if(kind)checkEarly()},kind,sliderRange())
}
document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const n=sliderRange()[b.dataset.r==='100'?0:1];if(kind===3)beforeStops=n;else if(kind>=2)minutes=n;else radius=n;saveRange();renderSlider();frame();if(kind)checkEarly()});
function segment(node,opts,titles,idx,fn){
 node.replaceChildren();opts.forEach((n,i)=>{const b=document.createElement('button');b.title=titles[i];b.setAttribute('aria-label',titles[i]);b.innerHTML='<i>'+icon(n)+'</i>'+(node===$('sounds')?'<span>'+titles[i]+'</span>':'');b.onclick=()=>{fn(i);update(i)};node.append(b)});
 function update(i){node.style.setProperty('--idx',i);[...node.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
 update(idx)
}
function rideUI(i){const changed=ride!==i;if(changed){if(kind===5)kind=0;saveRange();clearVoyage();ride=i;readRange();manualSpeed=0;resetPlan();frame()}set('ride',i);$('travelName').textContent=names()[ride];$('currentI').innerHTML=icon(vehicles[ride]);zozoChoice();renderSlider()}
function strings(){
 $('travelName').title=tr('Preview Zozo','Lihat Zozo');$('choices').setAttribute('aria-label',tr('Transport','Transportasi'));$('sounds').setAttribute('aria-label',tr('Alarm mode','Mode alarm'));
 $('guide').setAttribute('aria-label',tr('Guide','Panduan'));root.lang=id?'id':'en';$('locale').textContent=id?'ID':'EN';
 document.querySelectorAll('[data-en]').forEach(el=>el.textContent=tr(el.dataset.en,el.dataset.id));
 $('search').placeholder=tr('Search places','Cari tempat');$('search').setAttribute('aria-label',$('search').placeholder);
 segment($('choices'),vehicles,names(),ride,rideUI);
 segment($('sounds'),['volume-2','vibrate','bell-ring'],modes(),mode,i=>{mode=i;set('mode',mode);stopSound()});
 rideUI(ride);refresh();themeIcon();root.classList.toggle('still',!motion)
}
function themeIcon(){$('theme').innerHTML='<i>'+icon(root.classList.contains('day')?'moon':'sun')+'</i>'}
function refresh(){
 body.classList.toggle('postponed',!!snoozeUntil);
 if(!state)delete body.dataset.state;else if(body.dataset.state!==state)body.dataset.state=state;
 zozoTravel();
 $('title').textContent=state==='ring'?(kind?tr('Wake up!','Bangun!'):tr('In range!','Masuk radius!')):state==='near'?tr('Almost there','Hampir tiba'):state==='wait'?tr('Finding GPS','Mencari GPS'):state?tr('Alarm active','Alarm aktif'):tr('Location alarm','Alarm lokasi');
 $('meta').textContent=state?[names()[ride],dist(radius),modes()[mode]].join(' · '):'';
 $('gpsTxt').textContent=sim?tr('Simulation','Simulasi'):user?tr('GPS ready','GPS siap'):state==='wait'?tr('Locating…','Mencari…'):tr('Use GPS','Pakai GPS');
 $('gps').classList.toggle('ok',!!user||sim);
 if(!kind&&state&&user){const distanceText=dist(position.distanceTo(user))+tr(' away',' lagi');if($('remaining').textContent!==distanceText)$('remaining').textContent=distanceText}
 else if(!kind||!state)$('remaining').textContent=state?tr('Waiting for location…','Menunggu lokasi…'):'';
 $('progress').hidden=false;if(kind===5)clockStatus();else tripUI();if(state==='ring'&&backupFired){$('title').textContent=tr('Wake up!','Bangun!');$('remaining').textContent=tr('Time backup','Waktu cadangan')}transitStatus();if(kind&&issue&&state)$('title').textContent=tr('Paused','Dijeda');
 if(state&&backupOn()&&!sim&&state!=='ring')backupStatus();
 if(state)$('area').hidden=true;else $('area').hidden=false;
 dashboard9();
 $('reopen').querySelector('span').textContent=state?$('title').textContent+' · '+$('remaining').textContent:dest?.[0]+' · '+chosen()
}
$('language').onclick=()=>{id=!id;set('id',+id);strings();closeSearch()};
$('theme').onclick=()=>{
 const swap=()=>{root.classList.toggle('day');set('theme',root.classList.contains('day')?'day':'night');themeIcon();ring.setStyle({color:root.classList.contains('day')?'#853acf':'#dc95ff'});layer.redraw()};
 if(document.startViewTransition&&motion&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.startViewTransition(swap);else swap()
}
let searchId=0;
function closeSearch(){$('results').hidden=true;body.classList.remove('searching');$('search').blur();searchId++}
function searchOpen(){if(state){tell(tr('Edit the alarm first.','Ubah alarm dulu.'));return}body.classList.add('searching');$('search').focus();$('search').select();suggest()}
$('openSearch').onclick=$('edit').onclick=searchOpen;
$('closeSearch').onclick=closeSearch;
function choices(arr,txt){
 const list=$('placeRows'),tabs=$('cityTabs');
 $('results').hidden=false;list.replaceChildren();$('results').scrollTop=0;tabs.hidden=!!$('search').value.trim();
 if(!tabs.hidden)ticketTabs(tabs,['Jakarta','Semarang',tr('More','Lainnya')],city,i=>{city=i;suggest();$('results').scrollTop=0});
 if(!tabs.hidden&&city===0&&!draw){
  for(const [index,title] of ['Lebak Bulus → Bundaran HI','Blok M → Monas'].entries()){
   const b=document.createElement('button');b.type='button';b.className='quickService';
   b.innerHTML='<i>'+icon(vehicles[index])+'</i><div><span>'+title+'</span><small>'+(index?'Transjakarta · 1':'MRT Jakarta · M1')+' · '+tr('Timetable','Jadwal')+'</small></div>';
   b.onclick=()=>{if(state||draw)return;rememberCity(0);closeSearch();servicePlanner(4,index)};
   list.append(b)
  }
 }
 if(txt){let p=document.createElement('p');p.textContent=txt;list.append(p)}
 for(const p of arr.slice(0,16)){
 let b=document.createElement('button');b.type='button';b.innerHTML='<i>'+icon('map-pin')+'</i><div><span></span><small></small></div>';
 b.querySelector('span').textContent=p[0];b.querySelector('small').textContent=p[1];
 b.onclick=()=>{if(!state){if(jakarta.includes(p))rememberCity(0);else if(semarang.includes(p))rememberCity(1);closeSearch();$('search').value='';body.classList.remove('folded');$('ticket').inert=false;target(p)}};
 list.append(b)}
}
function suggest(){
 searchId++;if(state){closeSearch();tell(tr('Edit the alarm first.','Ubah alarm dulu.'));return}
 let q=$('search').value.trim().toLowerCase();choices(q?local.filter(p=>(p[0]+' '+p[1]).toLowerCase().includes(q)):groups[city],q?tr('Press Enter to search worldwide','Tekan Enter untuk mencari di seluruh dunia'):city===2?tr('Type a place and press Enter to search worldwide','Ketik lokasi dan tekan Enter untuk pencarian global'):tr('Suggested stops','Saran tujuan'))
}
$('search').oninput=$('search').onfocus=suggest;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#searchForm,#openSearch,#edit'))closeSearch()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSearch()});
$('searchForm').onsubmit=async e=>{
 e.preventDefault();let q=$('search').value.trim(),seq=++searchId;if(!q||state)return;
 const xy=q.split(',').map(n=>Number(n.trim()));
 if(xy.length===2&&Math.abs(xy[0])<=85&&Math.abs(xy[1])<=180){closeSearch();$('search').value='';fold(false);target([tr('Coordinates','Koordinat'),q,...xy]);return}
 const nearby=local.filter(p=>(p[0]+' '+p[1]).toLowerCase().includes(q.toLowerCase()));
 choices(nearby,tr('Searching…','Mencari…'));
 try{
 let r=await fetch('https://photon.komoot.io/api/?limit=6&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(8000)});
 let places=(await r.json()).features.map(f=>{let p=f.properties;return [p.name||p.street||q,[p.city,p.state,p.country].filter(Boolean).join(', '),f.geometry.coordinates[1],f.geometry.coordinates[0]]});
 if(seq===searchId)choices([...nearby.slice(0,6),...places,...nearby.slice(6)],places.length||nearby.length?'':tr('No results. Tap the map to place a pin.','Tidak ada hasil. Ketuk peta untuk memilih.'))
 }catch{if(seq===searchId)choices(nearby,tr('Search offline. Tap the map or enter coordinates.','Pencarian offline. Ketuk peta atau masukkan koordinat.'))}
};
function audioReady(preview=false){
 if(mode===1&&!preview)return;
 try{ctx??=new AudioContext();ctx.resume().catch(()=>tell(tr('Allow sound in this browser.','Izinkan suara di browser ini.')))}catch{tell(tr('Audio unavailable','Audio tidak tersedia'))}
}
function stopSound(){clearInterval(endTimer);clearTimeout(testTimer);for(const s of sources)try{s.stop()}catch{}sources=[];navigator.vibrate?.(0)}
function signal(preview=false){
 if(mode!==0&&!preview)navigator.vibrate?.([300,180,300]);
 if(ctx&&(mode!==1||preview)){sources=sources.filter(s=>s.end>ctx.currentTime);for(let delay of [0,.4]){
 const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=840;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.19*(state==='ring'&&ramp9?Math.min(1,.24+(Date.now()-ringStart)/10000):1),t+.026);g.gain.exponentialRampToValueAtTime(.001,t+.32);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.35);o.end=t+.35;sources.push(o)}}
}
function vibWarning(){return mode!==0&&!navigator.vibrate}
$('test').onclick=()=>{stopSound();audioReady();signal();tell(vibWarning()?tr('Vibration unavailable on this device.','Getaran tidak didukung perangkat ini.'):tr('Testing alarm','Menguji alarm'),1900)};
function updateDot(){if(!user){dot.remove();return}dot.setLatLng(user).addTo(map)}
function fitUser(){
 if(kind===5)return voyageFrame();
 if(kind&&path)return routeFrame();
 if(!user)return frame();
 const b=box(),s=map.getSize(),p=position.toBounds(radius*2).extend(user);
 map.fitBounds(p,{paddingTopLeft:[40,40],paddingBottomRight:[s.x-b.w+40,s.y-b.h+44],maxZoom:18,animate:false})
}
function gpsError(t){reset();tell(t||tr('Location unavailable. Allow GPS or try simulation.','Lokasi tidak tersedia. Izinkan GPS atau coba simulasi.'),5400)}
function locate(){
 if(draw)return;
 if(state){if(user)fitUser();return}
 if(!navigator.geolocation)return gpsError();
 const seq=++token;tell(tr('Finding your position…','Mencari posisi…'));
 navigator.geolocation.getCurrentPosition(p=>{if(seq!==token)return;user=L.latLng(p.coords.latitude,p.coords.longitude);updateDot();refresh();showAt(user,15);tell(tr('Tap the map to set a destination.','Ketuk peta untuk memilih tujuan.'))},()=>{if(seq===token)gpsError()},{timeout:12000,enableHighAccuracy:true})
}
$('gps').onclick=$('locate').onclick=locate;
function reset(){
 reset9();token++;stopClock();clearInterval(timer);stopSound();if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;keep?.release().catch(()=>{});keep=null;
 if(sim)user=activeTime;state='';sim=false;clearJourney();updateDot();refresh();fold(false);$('ticket').scrollTop=0
}
$('stop').onclick=$('revise').onclick=()=>{const wasSim=sim,awake=state==='ring'&&!snoozeUntil;reset();if(awake)return celebrate9(wasSim);tell(wasSim?tr('Simulation ended','Simulasi selesai'):tr('Alarm off','Alarm mati'),1800)};
function advance(p,accuracy=0,demoProgress,speed){
 position9(p,speed,accuracy);
 const first=state==='wait';backupLost=false;user=p;updateDot();
 if(kind)return follow(p,accuracy,demoProgress);
 const d=position.distanceTo(user);
 if(accuracy>Math.min(1000,Math.max(80,radius))){tell(tr('Waiting for a more accurate location…','Menunggu lokasi lebih akurat…'));refresh();return}
 if(d<=radius)return ringNow();
 state=d<=radius*(state==='near'?1.45:1.4)?'near':'active';refresh();if(first)fitUser()
}
function ringNow(){
 if(state==='ring')return;stopClock();state='ring';$('dialog').close();closeSearch();clearInterval(timer);if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;
 beep9();refresh();fold(false);$('ticket').scrollTop=0;return
 }

async function keepScreen(seq){try{if(!navigator.wakeLock)return;let w=await navigator.wakeLock.request('screen');if(seq!==token||!state)w.release();else keep=w}catch{}}
function begin(isDemo){
 if(kind===5)return startClock(isDemo);
 if(kind>=3&&!path?.service)return servicePlanner(kind);
 if(state||draw)return;
 if(isDemo&&kind&&isLongRide()&&!path)return voyagePlanner();
 if(kind&&(!path||(!isDemo&&path.sample)))return planDialog(isDemo?tr('Choose a path to simulate.','Pilih jalur untuk simulasi.'):tr('Set your own route to use GPS. Examples only run in simulation.','Atur rute sendiri untuk GPS. Contoh hanya untuk simulasi.'));
 if(!isDemo&&backupOn()&&(alarmAt()<=Date.now()||alarmAt()<voyage.points[0].at))return tell(tr('Backup time has passed. Edit the trip.','Waktu cadangan sudah lewat. Ubah perjalanan.'));
 closeSearch();stopSound();audioReady();$('message').hidden=true;
 if(!isDemo&&!navigator.geolocation){if(backupOn())return startClock(false,true);return gpsError()}
 if(vibWarning()&&mode===1)return tell(tr('Select Sound or Both. Vibration is unavailable.','Pilih Suara atau Keduanya. Getaran tidak didukung.'));
 const seq=++token;activeTime=user;sim=isDemo;user=null;state='wait';refresh();updateDot();$('ticket').scrollTop=0;
 if(isDemo){
 if(kind)return demoTrip(seq);
 const startTime=performance.now();
 const tick=()=>{if(seq!==token)return;const t=Math.min(1,(performance.now()-startTime)/10000);const m=radius*(2.4-1.41*t);advance(L.latLng(position.lat+(position.lat>0?-1:1)*m/111195,position.lng))};
 timer=setInterval(tick,100);tick()
 }else{
 keepScreen(seq);
 if(backupOn())armBackup();
 watch=navigator.geolocation.watchPosition(p=>{if(seq!==token||state==='ring')return;advance(L.latLng(p.coords.latitude,p.coords.longitude),p.coords.accuracy,undefined,p.coords.speed)},e=>{if(seq!==token||state==='ring')return;
 if(backupOn()){backupLost=true;refresh();return}
 if(kind&&e.code!==1){
  issue=tr('GPS interrupted · alarm paused until the signal returns.','GPS terputus · alarm dijeda sampai sinyal kembali.');refresh()
 }else gpsError()},{enableHighAccuracy:true,timeout:20000,maximumAge:0})
 }
}
$('start').onclick=()=>begin(false);$('demo').onclick=()=>begin(true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state&&!sim&&(!keep||keep.released))keepScreen(token)});
function modal(html){clearTicketTabs();$('content').onpointerdown=null;$('content').innerHTML=html;$('dialog').setAttribute('aria-label',$('content').querySelector('h2')?.textContent||'Napzo');if(!$('dialog').open)$('dialog').showModal()}
$('dismiss').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{const b=e.currentTarget.getBoundingClientRect();if(e.target===e.currentTarget&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))e.currentTarget.close()};
$('zo').onclick=$('outfitName').onclick=$('travelName').onclick=showOutfits;
$('guide').onclick=()=>modal('<h2>'+tr('Arrival alarms','Alarm perjalanan')+'</h2><ol>'+tr(
 '<li>Tap Live for reported flights or ship positions. Confirm your arrival time. Missing data keeps the last alarm. Use Settings for gradual volume or a second reminder.</li><li>Plane or boat? Open Timetable and enter local times. Time runs without GPS while the page is awake. Radius can also use a backup time. Check the time zones on your ticket.</li><li>Choose a destination and transport, or open Timetable to select a direct rail or bus service. Tap the departure for the full stop list.</li><li>Stops uses GPS to wake you at an earlier stop. Smart uses the first of the time or stop thresholds. GPS delay estimates compare progress with the selected trip, not live operator updates.</li><li>Radius uses straight-line distance. Route measures the remaining path. ETA wakes you a set number of minutes before estimated arrival.</li><li>For Route or ETA, set your start using GPS or the map, or draw a route in travel order with at least one turn. The gold bell marks your alarm point.</li><li>Test sound, then start GPS tracking. Try simulation runs the selected path at high speed without GPS. If your threshold exceeds the trip, the alarm rings immediately.</li>',
 '<li>Ketuk Live untuk melihat laporan pesawat atau kapal. Cek jam tiba di tiket. Jika data terputus, jam alarm terakhir tetap dipakai. Atur volume bertahap dan pengingat kedua di Pengaturan.</li><li>Pesawat atau kapal? Buka Jadwal dan isi jam lokal. Mode Waktu berjalan tanpa GPS selama halaman aktif. Radius juga bisa memakai waktu cadangan. Cocokkan zona waktu dengan tiketmu.</li><li>Pilih tujuan dan moda, atau buka Jadwal untuk kereta atau bus langsung. Ketuk jam untuk melihat daftar titik pemberhentian.</li><li>Stop memakai GPS untuk membangunkanmu di pemberhentian sebelumnya. Smart memakai batas waktu atau jumlah pemberhentian yang tercapai dulu. Estimasi telat membandingkan progres GPS dengan jadwal pilihan, tanpa data langsung dari operator.</li><li>Radius memakai jarak lurus. Rute menghitung sisa jalur. ETA membangunkanmu beberapa menit sebelum perkiraan tiba.</li><li>Untuk Rute atau ETA, pilih titik awal lewat GPS atau peta, atau gambar jalur berurutan dengan minimal satu belokan. Lonceng emas menandai titik alarm.</li><li>Tes suara, lalu aktifkan GPS. Simulasi mempercepat perjalanan tanpa GPS. Jika batas alarm melebihi sisa perjalanan, alarm langsung berbunyi.</li>')+'</ol><p>'+tr('For passengers. Keep the tab visible and the screen on. GPS loss or leaving the route can pause the alarm. ETA is approximate, without live traffic or timetables.','Untuk penumpang. Biarkan tab terlihat dan layar menyala. GPS lemah atau keluar jalur bisa menjeda alarm. ETA berupa perkiraan tanpa lalu lintas langsung atau jadwal resmi.')+'</p>');
function settings(){
 modal('<h2>'+tr('Settings','Pengaturan')+'</h2>'+[tr('Language','Bahasa'),tr('Theme','Tema'),tr('Animations','Animasi'),'Zozo'].map((s,i)=>'<div class="row">'+s+'<button id="s'+i+'">'+[id?'Indonesia':'English',root.classList.contains('day')?tr('Light','Terang'):tr('Dark','Gelap'),motion?tr('On','Aktif'):tr('Off','Mati'),vectorOwl?tr('Vector','Vektor'):tr('Classic','Klasik')][i]+'</button></div>').join('')+'<p>'+tr('Radius and drawn paths use local GPS calculations. Road routing sends start and destination to OSRM (FOSSGIS) on setup and rerouting. Map tiles and searches use external services.','Radius dan jalur manual menghitung posisi GPS di perangkat. Rute jalan otomatis mengirim titik awal dan tujuan ke OSRM (FOSSGIS) saat diatur dan dihitung ulang. Peta dan pencarian menggunakan layanan eksternal.')+'</p><div class="row">'+tr('Slider limits','Batas slider')+'<button id="rangeStyle">'+(classic?tr('Classic','Klasik'):tr('Dynamic','Dinamis'))+'</button></div><button class="link" id="forgetTrip">'+tr('Clear saved flight and ship plans','Hapus jadwal pesawat dan kapal tersimpan')+'</button><small>Napzo · Travel Ticket Lab · v0.9<br><a href="https://21st.dev/@builduilabs/components/animated-tabs" target="_blank" rel="noopener">Animated Tabs · 21st.dev / Build UI</a><br><a href="https://21st.dev/@pacekit/components/motion-slider" target="_blank" rel="noopener">Motion Slider · 21st.dev / @pacekit</a></small>');
 alarmOptions9();
 $('rangeStyle').disabled=!!state;
 $('rangeStyle').onclick=()=>{saveRange();classic=!classic;set('rangeStyle',classic?'classic':'dynamic');readRange();renderSlider();frame();settings()};
 $('forgetTrip').onclick=()=>{if(voyage)voyage.remember=false;for(let i of [4,5])set('voyage.'+i,'');$('forgetTrip').textContent=tr('Saved plans cleared','Jadwal tersimpan dihapus')};
 $('s3').onclick=()=>{vectorOwl=!vectorOwl;set('owl',vectorOwl?'vector':'classic');zozoChoice();zozoTravel();settings()};
 $('s0').onclick=()=>{$('language').click();settings()};$('s1').onclick=()=>{$('theme').click();$('dialog').close()};$('s2').onclick=()=>{motion=!motion;set('motion',+motion);root.classList.toggle('still',!motion);settings()}
}
$('prefs').onclick=settings;
window.onresize=()=>{map.invalidateSize({pan:false});state?fitUser():frame()};
layer.on('tileerror',()=>tell(tr('Some map details are unavailable. Check your connection.','Sebagian peta tidak tersedia. Periksa koneksi.')));
install9();initRoutes();strings();target(homeStop());document.fonts.ready.then(()=>{if(!state)frame()});
if(location.hash==='#zozo-alarm')showOutfits('alarm');
else if(location.hash==='#zozo-travel')showOutfits('travel');
else if(location.hash==='#zozo-sleep')showOutfits('sleep');
else if(location.hash==='#zozo-wake')showOutfits('wake');
