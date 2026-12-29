let snoozeUntil=0,snoozeTimer=0,repeatTimer=0,ringStart=0,ringRound=0,earlyRange=0,fix9=0,kph9=null,previous9=null;
const save9=(key,v)=>{try{localStorage.setItem('ticket.'+key,String(v))}catch{}};
const opt9=(key,d)=>{try{return localStorage.getItem('ticket.'+key)??d}catch{return d}};
let ramp9=opt9('fade','1')==='1',repeat9=opt9('repeat','0')==='1';
function position9(p,speed,accuracy){
 const now=Date.now();
 if(!sim&&accuracy<=100){
  if(Number.isFinite(speed)&&speed>=0)kph9=Math.round(speed*3.6);
  else if(previous9&&now-previous9.t>1500){
   const d=p.distanceTo(previous9.p);kph9=d<accuracy?0:Math.round(3600*d/(now-previous9.t))
  }
  previous9={p,t:now,accuracy};fix9=now
 }
}
function clearBeep(){
 clearInterval(endTimer);clearTimeout(repeatTimer);clearInterval(snoozeTimer);snoozeUntil=0;stopSound()
}
function reset9(){
 clearBeep();stopLive();ringRound=earlyRange=fix9=0;kph9=previous9=null;
 $('snoozes').hidden=$('readings').hidden=true
}
function beep9(){
 ringStart=Date.now();signal();endTimer=setInterval(signal,1700);
 if(repeat9&&ringRound===0){
  repeatTimer=setTimeout(()=>{if(state==='ring'&&!snoozeUntil)snooze9(sim?3500:60000,true)},sim?5500:30000)
 }
}
function snooze9(ms,automatic=false){
 if(state!=='ring'||snoozeUntil)return;
 clearBeep();ringRound++;snoozeUntil=Date.now()+ms;
 const wake=()=>{
  if(state!=='ring')return;
  if(Date.now()>=snoozeUntil){clearInterval(snoozeTimer);snoozeUntil=0;beep9();fold(false)}
  refresh()
 };
 snoozeTimer=setInterval(wake,500);wake()
}
function dashboard9(){
 liveBox();
 const bar=$('readings'),controls=$('snoozes');
 controls.hidden=state!=='ring';bar.hidden=!state;
 if(!state)return;
 if(state==='ring'){
  if(snoozeUntil){
   $('title').textContent=tr('Snoozed','Ditunda');
   $('remaining').textContent=tr('Rings in ','Berbunyi dalam ')+Math.max(1,Math.ceil((snoozeUntil-Date.now())/1000))+' s';
   $('gpsTxt').textContent=tr('Timer','Timer');
   view9(controls,'<button data-resume>'+tr('Ring now','Bunyikan sekarang')+'</button>')
  }else{
   const choices=sim?[5,10]:[1,3,5];
   view9(controls,'<b>'+tr('Snooze','Tunda')+'</b>'+choices.map(n=>'<button data-wait="'+(n*(sim?1000:60000))+'">'+n+(sim?' s':tr(' min',' mnt'))+'</button>').join('')+(repeat9&&!ringRound?'<small>'+tr('Second reminder on','Pengingat kedua aktif')+'</small>':''))
  }
 }
 const time=sim?demoNow:Date.now(),clock=kind===5;
 const r=clock&&!sim?voyage.live:null,valid=r?.position&&!Reports.stale(r),gps=!clock&&user;
 let fraction=0,kmh=valid?r.speed:null,remaining=null;
 if(clock){
  const start=voyage.points[0].at,end=legEnd(voyage).at+voyage.delay*60000;
  fraction=(time-start)/Math.max(1,end-start);
  if(sim){
   let metres=0;
   for(let i=1;i<voyage.points.length-voyage.before;i++){
    const loc=h=>L.latLng(h[4],h[5]);
    metres+=loc(voyage.points[i-1].hub).distanceTo(loc(voyage.points[i].hub))
   }
   kmh=Math.round(metres*3600/Math.max(1,end-start))
  }
  if(valid||sim&&user)remaining=position.distanceTo(sim?user:L.latLng(...r.position));
 }else if(kind&&path){
  fraction=along/path.length;remaining=path.length-along;
  if(sim)kmh=Math.round(path.length*3.6/path.duration)
 }else if(gps){
  remaining=position.distanceTo(user);earlyRange=Math.max(earlyRange,remaining,1);fraction=1-remaining/earlyRange
 }
 if(!clock&&!sim&&Date.now()-fix9<30000)kmh=kph9;
 const percent=Math.max(0,Math.min(100,Math.round(fraction*100)));
 let status=sim?tr('Simulation','Simulasi'):!navigator.onLine?'Offline':clock?valid?'Live':tr('Time','Waktu'):backupLost||issue?tr('GPS paused','GPS dijeda'):!fix9?tr('Waiting','Menunggu'):Date.now()-fix9>30000?tr('Old GPS fix','GPS lama'):'GPS';
 if(state==='ring'&&['changed','cancelled'].includes(last9))$('remaining').textContent=tr('Trip changed. Check your ticket.','Perjalanan berubah. Cek tiket.');
 const localTimes=clock?voyage.points[0].hub[0]+' '+localStamp(voyage.points[0].at,voyage.points[0].hub[6],true)+' → '+legEnd(voyage).hub[0]+' '+localStamp(legEnd(voyage).at+voyage.delay*60000,legEnd(voyage).hub[6],true):'';
 const distance=remaining===null?'—':dist(Math.max(0,remaining));
 const type=clock?tr('Time elapsed','Waktu berlalu'):kind?tr('Route','Rute'):tr('Closer','Mendekat');
 const data=[[type,percent+'%'],[clock||!kind?tr('Direct','Jarak lurus'):tr('Remaining','Sisa rute'),distance],[sim?tr('Avg. speed','Rata-rata'):tr('Speed','Kecepatan'),Number.isFinite(kmh)?kmh+' km/h':'—']];
 const model=ride+'-'+(+id);
 if(bar.dataset.model!==model){
  bar.dataset.model=model;
  bar.innerHTML='<div class="liner"><div><span>'+rideSvg(ride)+'</span></div></div><div class="counts">'+data.map(()=>'<div><small></small><b></b></div>').join('')+'</div><div class="elapsed"></div><div class="trackStatus"></div>';
 }
 bar.querySelector('.liner div').style.width=percent+'%';
 [...bar.querySelector('.counts').children].forEach((n,j)=>{n.firstChild.textContent=data[j][0];n.lastChild.textContent=data[j][1]});
 bar.querySelector('.elapsed').textContent=localTimes;
 bar.querySelector('.trackStatus').textContent=status+(sim?'':clock&&r?' · '+age9(r.at):!clock&&fix9?' · ±'+Math.round(previous9?.accuracy||0)+' m':'')+(state==='ring'&&ramp9&&!snoozeUntil&&mode!==1?tr(' · Gradual volume',' · Volume bertahap'):'');
}
function install9(){
 $('openLive').onclick=()=>runBoard(ride);
 $('snoozes').onclick=e=>{
  if(e.target.dataset.wait)snooze9(+e.target.dataset.wait);
  if(e.target.hasAttribute('data-resume')){clearInterval(snoozeTimer);snoozeUntil=0;beep9();refresh()}
 };
 const update=()=>{if(state)refresh()};
 window.addEventListener('online',update);window.addEventListener('offline',update);
 setInterval(()=>{if(state&&state!=='ring'&&!sim&&kind!==5)refresh()},5000)
}
function alarmOptions9(){
 const area=document.createElement('div');area.className='alarmOptions';
 for(const [k,label,value] of [['fade',tr('Gradual alarm','Alarm bertahap'),ramp9],['repeat',tr('Second reminder','Pengingat kedua'),repeat9]]){
  const row=document.createElement('div');row.className='row';row.textContent=label;const b=document.createElement('button');
  const display=()=>{const on=k==='fade'?ramp9:repeat9;b.textContent=on?tr('On','Aktif'):tr('Off','Mati');b.setAttribute('aria-pressed',on)};
  b.onclick=()=>{if(k==='fade')ramp9=!ramp9;else repeat9=!repeat9;save9(k,+(k==='fade'?ramp9:repeat9));display()};
  display();row.append(b);area.append(row)
 }
 const hint=document.createElement('small');hint.textContent=tr('Second reminder pauses an unanswered alarm after 30 seconds and rings again one minute later.','Pengingat kedua menjeda alarm yang belum dijawab setelah 30 detik, lalu berbunyi lagi semenit kemudian.');area.append(hint);
 const road=document.createElement('button');road.className='link';road.textContent=tr('See roadmap','Lihat rencana versi');
 road.onclick=roadmap9;area.append(road);
 $('content').querySelector('p').before(area)
}
function celebrate9(demo){
 tell(demo?tr('Wide awake! Simulation complete.','Sudah bangun! Simulasi selesai.'):tr('You’re awake! Check your stop.','Sudah bangun! Cek tujuanmu.'),3000);
 if(!vectorOwl)return;
 const badge=document.createElement('span');badge.className='victory';
 badge.innerHTML=owl('cheer');$('message').prepend(badge)
}
function roadmap9(){
 const entries=[
 ['0.10',tr('Accounts, saved places and history','Akun, tempat tersimpan dan riwayat')],
 ['0.11',tr('Profiles, privacy and user search','Profil, privasi dan pencarian pengguna')],
 ['0.12',tr('Local music, TWS sound checks and alarm customization','Musik lokal, tes suara TWS dan personalisasi alarm')],
 ['0.13',tr('Levels 1–99, achievements and rewards','Level 1–99, pencapaian dan hadiah')]
 ];
 modal('<h2>'+tr('Roadmap','Rencana versi')+'</h2><p>'+tr('Experimental plans. The current Lab runs v0.9.','Rencana eksperimen. Lab saat ini memakai v0.9.')+'</p>'+entries.map(([v,label])=>'<div class="row"><b>v'+v+'</b><span>'+label+'</span></div>').join('')+'<button class="link" id="toPrefs">'+tr('Back to settings','Kembali ke pengaturan')+'</button>');
 $('toPrefs').onclick=settings
}
