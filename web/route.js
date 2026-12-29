// Only user-selected route requests leave the browser. GPS matching runs locally.
let kind=0,minutes=Math.min(30,Math.max(1,+getLocalMinutes()||5)),path=null,draw=null;
function getLocalMinutes(){try{return localStorage.getItem('ticket.minutes')}catch{}}
let along=0,etaSec=0,fixTime=null,pace=1,issue='',misses=0,requestNo=0,lastCall=0,loading=false,manualSpeed=0;
let routeGroup,wakePin,trackLine,drawLayer;
const speedDefaults=[45,23,35,30,700,25,4.5];
const autoRoad=()=>[1,2,3,6].includes(ride);
const minuteText=m=>m+tr(' min',' mnt');
const chosen=()=>kind===3?stopText(beforeStops):kind>=2?minuteText(minutes):dist(radius);
function durationText(t){
 let n=Math.ceil(Math.round(t*10)/600);
 if(t<59.95&&t>0)return '<1'+tr(' min',' mnt');
 return n<60?minuteText(n):Math.floor(n/60)+tr(' h',' jam')+(n%60?' '+minuteText(n%60):'')
}
const reason=()=>[tr('Wake-up radius','Radius alarm'),tr('Route remaining','Sisa rute'),tr('Before arrival','Sebelum tiba'),tr('Before arrival','Sebelum tiba'),tr('Smart · time','Smart · waktu'),tr('Before scheduled arrival','Sebelum jadwal tiba')][kind];
const roadMode=()=>ride===6?tr('Walking','Jalan kaki'):tr('Car route','Rute mobil');
const pathName=()=>path?.service?(ride===1?'TJ '+path.service.line.code:path.service.line.agency):path?.sample?(path.origin||tr('Example','Contoh')):path?.manual?tr('Custom','Manual'):roadMode();
function buildPath(coords,sec,weights,flags={}){
 const points=coords.map(p=>L.latLng(p));
 if(!sec){
  const meters=points.slice(1).reduce((d,b,i)=>d+b.distanceTo(points[i]),0);
  sec=meters*3.6/(flags.speed||speedDefaults[ride])
 }
 return Object.assign(new TravelPath(points,sec,weights),flags)
}
function sample(){
 if(!position)return null;
 if(ride!==4&&ride!==5&&position.distanceTo(L.latLng(...homeStop(0).slice(2)))<=1){
  const info=jakartaPaths[['rail','bus','car','car','','','foot'][ride]];
  return buildPath(info.path,info.seconds,info.times,{sample:true,origin:ride===0?'Lebak Bulus':ride===6?'Dukuh Atas':'Blok M'})
 }
 if(position.distanceTo(L.latLng(...semarang[0].slice(2)))>1)return null;
 if(ride===0)return buildPath(samplePaths.rail,12*60,null,{sample:true});
 if(ride===4||ride===5)return null;
 const info=ride===6?samplePaths.foot:samplePaths.route;
 // A longer simulated road journey makes the five-minute threshold easy to see.
 return buildPath(info.path,ride===6?info.seconds:ride===1?900:720,info.times,{sample:true})
}
function resetPlan(){
 if(kind>=3)kind=1;
 requestNo++;loading=false;path=kind?sample():null;issue='';routeSettings()
}
function changeKind(next){
 if(state||draw)return;
 if(next===5&&!voyage)return voyagePlanner();
 if(next!==5&&next>=3&&!path?.service)return servicePlanner(next);
 kind=next;
 if(kind&&kind!==5&&!path)path=sample();
 if(kind)checkEarly();
 renderSlider();refresh();frame()
}
function routeSettings(){
 $('triggers').classList.toggle('hasTransit',ride<2);
 $('triggers').classList.toggle('hasVoyage',isLongRide());$('openLive').hidden=!isLongRide();
 $('smartRow').hidden=kind!==4;
 $('count').textContent=stopText(beforeStops);
 $('fewer').disabled=beforeStops<=0;$('more').disabled=beforeStops>=maxStops()||path?.stopPoints?.length===2;
 $('triggers').setAttribute('aria-label',tr('Alarm trigger','Pemicu alarm'));
 for(const b of $('triggers').children)b.setAttribute('aria-pressed',Number(b.dataset.kind)===kind);
 $('triggerLabel').textContent=reason();
 const ts=document.querySelectorAll('[data-r]'),[lo,hi]=sliderRange();
 $('slider').inert=kind===3&&path?.stopPoints?.length===2;
 ts[1].disabled=$('slider').inert;
 ts[0].textContent=kind===3?tr('At arrival','Saat tiba'):kind>=2?minuteText(lo):dist(lo);ts[1].textContent=ts[1].disabled?tr('Direct','Langsung'):kind===3?stopText(maxStops()):kind>=2?minuteText(hi):dist(hi);
 $('planRow').hidden=!kind;$('routeCredit').hidden=!kind||!!path?.service;
 const transitDemo=!!path?.origin&&ride<2;
 $('roadCredit').hidden=transitDemo;
 $('sampleCredit').hidden=!transitDemo;
 $('sampleCredit').textContent=ride===0?'ModaHub':'Transjakarta';
 $('plan').textContent=path&&!path.sample?tr('Edit route','Ubah rute'):tr('Set route','Atur rute');
 $('planInfo').textContent=path?pathName()+' · '+dist(path.length)+' · '+durationText(path.duration):tr('Choose a starting point','Pilih titik awal');
 if(path?.origin)$('planInfo').textContent=tr('Demo from ','Contoh dari ')+path.origin+' · '+dist(path.length);
 if(path?.service){
  if(kind>=3)$('plan').textContent=tr('Change trip','Ubah perjalanan');
  $('planInfo').textContent=pathName()+' · '+(path.service.interval?'≈ ':'')+Schedule.clock(path.service.depart)+' – '+Schedule.clock(path.service.arrival)+' WIB'
 }
 $('planInfo').title=$('planInfo').textContent;
 body.classList.toggle('routed',!!(kind&&path)||kind===5);
 syncVoyage();
 if(kind===5){routeGroup?.remove();ring.remove();return}
 if(!position)return;
 if(!kind){routeGroup?.remove();ring.addTo(map);return}
 ring.remove();
 if(!path){routeGroup?.remove();return}
 paintRoute()
}
function paintRoute(){
 if(!routeGroup||routeGroup.plan!==path){
  routeGroup?.remove();routeGroup=L.layerGroup();routeGroup.plan=path;
  const line=(color,weight)=>L.polyline(path.points,{color,weight,interactive:false,smoothFactor:.25}).addTo(routeGroup);
  line('#241338',10);line('#927ab4',6);trackLine=line('#be82ff',6);
  L.circleMarker(path.points[0],{interactive:false,color:'#fff',fillColor:'#412967',fillOpacity:1,radius:6,weight:3}).addTo(routeGroup);
  if(path.service)transitStops();
  wakePin=L.marker(path.points[0],{keyboard:false,interactive:false,zIndexOffset:1450,icon:L.divIcon({className:'wakePin',iconSize:[31,31],iconAnchor:[15,15],html:icon('bell')})}).addTo(routeGroup);
 }
 routeGroup.addTo(map);
 if(path.snap?.[1]>15&&!routeGroup.connector){routeGroup.connector=L.polyline([path.points.at(-1),position],{color:'#ceaaff',dashArray:'3 6',weight:3,interactive:false}).addTo(routeGroup)}
 const cut=alarmPoint();
 wakePin.setLatLng(path.at(cut));
 if(!state)trackLine.setLatLngs(path.points);
}
function routeFrame(){
 const s=map.getSize(),b=box(),bounds=L.latLngBounds(path.points);if(user&&state)bounds.extend(user);
 const y=Math.max(16,Math.min(65,b.h*.32)),x=Math.min(90,b.w*.17);
 const above=mobile()?Math.min(75,Math.max(55,b.h*.4)):y+10,below=mobile()?Math.max(17,Math.min(42,b.h*.16)):y;
 map.fitBounds(bounds,{paddingTopLeft:[x,above],paddingBottomRight:[s.x-b.w+x,s.y-b.h+below],maxZoom:17,animate:false});annotate()
}
function tripUI(){
 $('trip').hidden=!kind||!state;
 $('timing').textContent='';
 if(!kind||!state)return;
 const ready=fixTime!==null&&!issue;
 $('remaining').textContent=ready?dist(Math.max(0,path.length-along))+tr(' left',' lagi'):tr('Checking route…','Memeriksa rute…');
 if(ready){
  const eta=path.service&&sim?Schedule.clock(path.service.arrival):new Date(Date.now()+etaSec*1000).toLocaleTimeString(id?'id-ID':'en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',...(path.service?{timeZone:'Asia/Jakarta'}:{})});
  $('timing').textContent=durationText(etaSec)+' · ETA '+(path.service?.interval?'≈ ':'')+eta+(path.service?' WIB':'')
 }
 $('meta').textContent=[names()[ride],modes()[mode]].join(' · ');
 $('from').textContent=pathName()+' · '+dist(path.length);
 $('arrival').textContent=tr('Alarm · ','Alarm · ')+chosen()+(kind===4?' / '+stopText(beforeStops):'');
 $('progress').firstElementChild.style.width=(100*along/path.length)+'%';
 $('tripAlert').textContent=issue||(!sim?tr('Estimated time without live traffic.','Estimasi tanpa lalu lintas langsung.'):tr('Accelerated simulation','Simulasi dipercepat'));
}
function clearJourney(){
 requestNo++;loading=false;fixTime=null;along=0;etaSec=0;pace=1;issue='';misses=0;routeSettings()
}
function follow(p,accuracy,demoProgress){
 if(loading)return;
 const now=performance.now(),dt=fixTime===null?0:(now-fixTime)/1000;
 if(!sim&&accuracy>80){issue=tr('Paused · GPS accuracy is low','Dijeda · GPS kurang akurat');refresh();return}
 const hit=sim?{along:demoProgress,gap:0}:path.match(p,fixTime===null?null:along,60+dt*Math.max(55,speedDefaults[ride]/2));
 if(hit.gap>Math.max(50,accuracy*1.4,ride===4?1000:ride===5?180:0)){
  issue=tr('Off route · alarm paused','Di luar rute · alarm dijeda');
  if(!path.manual&&!path.service&&++misses>=2&&Date.now()-lastCall>15000)fetchRoad(p,true);
  else if(path.manual||path.service)issue+=tr('. Rejoin or edit your path.','. Kembali ke jalur atau ubah rute.');
  refresh();return
 }
 if(!sim&&fixTime!==null&&dt>0&&dt<25&&!issue){
  const nominal=path.remaining(along)-path.remaining(hit.along);
  if(nominal>0||Math.abs(along-hit.along)<3){
   const factor=Math.max(.65,Math.min(2.8,dt/Math.max(.25,nominal)));
   pace+=(factor-pace)*(1-Math.exp(-dt/35));
  }
 }
 const first=fixTime===null;
 issue='';misses=0;fixTime=now;along=hit.along;etaSec=path.remaining(along)*pace;
 const [i]=path.lookup(along);
 trackLine.setLatLngs([path.at(along),...path.points.slice(i)]);
 if(kind===2||kind===4)wakePin.setLatLng(path.at(alarmPoint()));
 const cut=alarmPoint();
 const ratio=kind>=3?1+(cut-along)/Math.max(450,Math.min(3000,path.length*.2)):kind===1?(path.length-along)/radius:etaSec/(minutes*60);
 if(ratio<=1.000001||(!sim&&kind>=3&&cut===path.length&&path.length-along<=20&&hit.gap<=40)){ringNow();return}
 state=ratio<1.4?'near':'active';refresh();if(first)fitUser()
}
function demoTrip(seq){
 const start=performance.now(),end=alarmPoint();
 const tick=()=>{
  if(token!==seq||state==='ring')return;
  const t=Math.min(1,(performance.now()-start)/10000),d=t*end;
  advance(L.latLng(path.at(d)),0,d)
 };
 timer=setInterval(tick,100);tick()
}
function planDialog(message=''){
 if(state||draw)return;
 loading=false;const road=autoRoad();
 const html='<h2>'+tr('Set route','Atur rute')+'</h2><div class="planner"><strong id="goal"></strong>'+
 (isLongRide()?'<button class="option" id="openLong">'+tr('Set a timed arrival','Atur waktu tiba')+'</button>':'')+
 (ride<2?'<button class="option" id="useSchedule">'+tr('Find scheduled services','Cari jadwal perjalanan')+'</button>':'')+
 (message?'<p class="problem" role="alert" id="problem"></p>':'')+
 (road?'<p>'+tr('Use '+roadMode().toLowerCase()+' directions. ','Gunakan petunjuk '+roadMode().toLowerCase()+'. ')+([1,3].includes(ride)?tr('This is a car estimate, without bus stops or motorbike restrictions. ','Ini perkiraan mobil, tanpa halte bus atau aturan motor. '):'')+
 tr('Starting point and destination are sent to OSRM (FOSSGIS), including when rerouting.','Titik awal dan tujuan dikirim ke OSRM (FOSSGIS), termasuk saat menghitung ulang.')+'</p>'+
 '<button class="primary" id="originGPS">'+icon('locate-fixed')+tr('Plan from my GPS','Rute dari GPS saya')+'</button><button class="option" id="originMap">'+tr('Pick start on map','Pilih titik awal di peta')+'</button>':'<p>'+tr('Outside timetable coverage, trace your path in travel order.','Di luar cakupan jadwal, tandai jalur sesuai urutan perjalanan.')+'</p>')+
 '<div class="manual"><b>'+tr('Draw your own route','Gambar rute sendiri')+'</b><p>'+tr('Tap a start and each turn. We connect them to your destination. Set your average speed to estimate arrival.','Ketuk titik awal dan tiap belokan. Jalur akan tersambung ke tujuan. Atur kecepatan rata-rata untuk memperkirakan waktu tiba.')+'</p><div class="row"><label for="speed">'+tr('Speed','Kecepatan')+'</label><input id="speed" type="number" min="1" max="1200" step="0.1" value="'+(manualSpeed||speedDefaults[ride])+'"> km/h</div><button class="option" id="drawRoute">'+tr('Draw on map','Gambar di peta')+'</button></div>'+
 '<div class="examples"><b>'+tr('Sample routes','Contoh rute')+([4,5].includes(ride)?tr(' (train)',' (kereta)'):'')+'</b><button type="button" class="option" id="jakartaBtn">Jakarta · '+homeStop(0)[0]+'</button><button type="button" class="option" id="exampleBtn">Semarang · Tawang</button></div></div>';
 modal(html);
 $('goal').textContent=names()[ride]+' · '+dest[0];
 if(isLongRide())$('openLong').onclick=()=>voyagePlanner();
 if(ride<2)$('useSchedule').onclick=()=>servicePlanner();
 if(message)$('problem').textContent=message;
 if(road){
  $('originGPS').onclick=()=>{
   if(!navigator.geolocation)return planDialog(tr('GPS unavailable','GPS tidak tersedia'));
   const number=++requestNo;
   waiting(tr('Finding GPS…','Mencari GPS…'));
   navigator.geolocation.getCurrentPosition(p=>{
    if(number!==requestNo)return;
    if(p.coords.accuracy>100){loading=false;return planDialog(tr('Weak GPS. Choose a point on the map.','GPS lemah. Pilih titik di peta.'))}
    user=L.latLng(p.coords.latitude,p.coords.longitude);updateDot();fetchRoad(user)
   },()=>{if(number===requestNo){loading=false;planDialog(tr('Allow GPS or choose a point on the map.','Izinkan GPS atau pilih titik di peta.'))}},{timeout:15000,enableHighAccuracy:true})
  };
  $('originMap').onclick=()=>startDrawing(false);
 }
 $('drawRoute').onclick=()=>{
  if(!$('speed').value||!$('speed').reportValidity())return;
  manualSpeed=+$('speed').value;startDrawing(true)
 };
 ['jakartaBtn','exampleBtn'].forEach((key,i)=>$(key).onclick=()=>{
  $('dialog').close();rememberCity(i);
  if([4,5].includes(ride))$('choices').children[0].click();
  target(homeStop(i));checkEarly()
 })
}
function waiting(label){
 loading=true;
 modal('<h2>'+label+'</h2><button id="abortRoute" class="link">'+tr('Cancel','Batal')+'</button>');
 $('abortRoute').onclick=()=>$('dialog').close()
}
function checkEarly(){
 if(kind!==5&&path&&alarmPoint()===0)tell(tr('The trip already meets this threshold. Lower it to see the journey.','Perjalanan sudah dalam batas alarm. Turunkan nilainya untuk melihat perjalanan.'),4800)
}
function savePlan(p){
 path=p;loading=false;issue='';routeSettings();refresh();frame();checkEarly()
}
async function fetchRoad(start,reroute=false){
 const seq=++requestNo;
 if(Date.now()-lastCall<1200){loading=false;return planDialog(tr('Please retry in a moment.','Coba sebentar lagi.'))}
 lastCall=Date.now();
 if(!reroute)waiting(tr('Finding route…','Mencari rute…'));
 else{issue=tr('Recalculating · alarm paused','Menghitung ulang · alarm dijeda');loading=true;refresh()}
 try{
  const profile=ride===6?'foot':'car';
  const coord=p=>p.lng.toFixed(6)+','+p.lat.toFixed(6);
  const url='https://routing.openstreetmap.de/routed-'+profile+'/route/v1/driving/'+coord(start)+';'+coord(position)+'?overview=full&geometries=geojson&annotations=duration,distance';
  const response=await fetch(url,{signal:AbortSignal.timeout(12000),credentials:'omit'});
  if(!response.ok)throw Error();
  const result=await response.json();
  if(seq!==requestNo)return;
  if(result.code!=='Ok'||!result.routes.length)throw Error();
  const r=result.routes[0],snap=result.waypoints.map(w=>w.distance);
  if(snap[0]>50||snap[1]>180)throw Error('far');
  const p=buildPath(r.geometry.coordinates.map(([x,y])=>[y,x]),r.duration,r.legs[0].annotation.duration,{snap});
  loading=false;
  if(reroute){
   path=p;clearJourney();state='wait';refresh();fitUser();return
  }
  $('dialog').close();savePlan(p);
  if(Math.max(...snap)>25)tell(tr('Path uses nearby roads. Start and end offsets: ','Rute mengikuti jalan terdekat. Selisih awal dan akhir ')+snap.map(dist).join(' / '),5500)
 }catch(e){
  if(seq!==requestNo)return;
  loading=false;
  if(reroute){issue=tr('No route · alarm paused. Rejoin or edit.','Rute gagal · alarm dijeda. Kembali ke jalur atau edit.');refresh();return}
  planDialog(e.message==='far'?tr('Too far from a mapped path. Adjust your pin or draw a route.','Terlalu jauh dari jalan. Geser pin atau gambar rute.'):tr('Route unavailable. Pick another starting point or draw your path.','Rute tidak tersedia. Pilih titik awal lain atau gambar jalur.'))
 }
}
function startDrawing(manual){
 token++;
 $('dialog').close();closeSearch();draw={manual,points:[]};
 body.classList.add('drawing');$('drawing').hidden=false;$('ticket').inert=true;
 $('doneDraw').hidden=$('undoDraw').hidden=!manual;
 drawLayer=L.layerGroup().addTo(map);routeGroup?.remove();
 showAt(position,14);drawPaint()
}
function drawPaint(){
 drawLayer.clearLayers();
 const a=draw.points;
 $('drawHint').textContent=!a.length?tr('Tap the starting point','Ketuk titik awal'):tr('Add turns, then finish','Tambahkan belokan, lalu selesai')+' · '+a.length;
 $('undoDraw').disabled=!a.length;$('doneDraw').disabled=a.length<2;
 if(!a.length)return;
 L.polyline([...a,position],{interactive:false,color:'#bc80ff',weight:5}).addTo(drawLayer);
 a.forEach((p,i)=>L.circleMarker(p,{interactive:false,radius:6,color:'white',fillColor:i?'#7135bb':'#2179ff',fillOpacity:1,weight:2}).addTo(drawLayer))
}
function endDrawing(){
 drawLayer.remove();draw=null;$('drawing').hidden=true;body.classList.remove('drawing');$('ticket').inert=false;routeSettings();frame()
}
function drawTap(q){
 if(draw.manual){if(!draw.points.length||q.distanceTo(draw.points.at(-1))>3)draw.points.push(q);drawPaint();return}
 endDrawing();fetchRoad(q)
}
function initRoutes(){
 for(const b of $('triggers').children)b.onclick=()=>changeKind(+b.dataset.kind);
 $('plan').onclick=()=>kind===5?voyagePlanner():path?.service&&kind>=3?servicePlanner():planDialog();
 $('transitOpen').onclick=()=>isLongRide()?voyagePlanner():servicePlanner();
 $('fewer').onclick=()=>{beforeStops=Math.max(0,beforeStops-1);renderSlider();checkEarly()};
 $('more').onclick=()=>{beforeStops=Math.min(maxStops(),beforeStops+1);renderSlider();checkEarly()};
 $('cancelDraw').onclick=endDrawing;
 $('undoDraw').onclick=()=>{draw.points.pop();drawPaint()};
 $('doneDraw').onclick=()=>{
  const coords=[...draw.points,position];
  if(coords[0].distanceTo(position)<5&&coords.length<3)return;
  const p=buildPath(coords,null,null,{manual:true,speed:manualSpeed});endDrawing();savePlan(p)
 };
 $('dialog').addEventListener('close',()=>{if(!state&&loading&&!$('dialog').open){loading=false;requestNo++}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&draw)endDrawing()})
}
