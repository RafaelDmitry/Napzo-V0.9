// The atlas uses three columns. Sleeping uses the original pajama sprite.
let vectorOwl=getStyle();
function getStyle(){try{return localStorage.getItem("ticket.owl")!=="classic"}catch{return true}}
const travelArt = {
  train: [0,0], bus:[1,0], car:[2,0], motorbike:[0,1],
  plane:[1,1], boat:[2,1], walk:[0,2], waking:[1,2], ringing:[2,2]
};
const outfits = ['train','bus','car','motorbike','plane','boat','walk'];
const poseFor = (kind,phase) => {
  if (phase==='near') return vectorOwl?'sleeping':'waking';
  if (phase==='ring') return snoozeUntil?'sleeping':'ringing';
  if (phase==='active'||phase==='wait') return 'sleeping';
  return outfits[kind];
};
function setPose(element,pose,description,vector=vectorOwl) {
  element.setAttribute('aria-label',description);
  if (element.dataset.pose === pose&&element.dataset.style===String(vector)) return;
  element.dataset.style=String(vector);
  element.dataset.pose=pose;
  if(vector){
    element.innerHTML=owl(pose);
    return
  }
  const sprite=document.createElement('span');
  sprite.setAttribute('aria-hidden','true');
  sprite.className='sprite '+pose;
  if(travelArt[pose]){
    const [x,y]=travelArt[pose];
    sprite.style.backgroundPosition=(x*50)+'% '+(y*50)+'%';
  }
  element.replaceChildren(sprite);
}
function zozoChoice(){
  const title=tr('Preview Zozo','Lihat Zozo')+' · '+names()[ride];
  $('zo').title=title;
  setPose($('zo'),poseFor(ride,''),title);
  $('outfitName').textContent=tr('Meet Zozo','Lihat Zozo');
}
function zozoTravel(){
  if(!state)return;
  const desc=state==='ring'&&!snoozeUntil?tr('Zozo sits up in bed, startled by the alarm','Zozo tersentak duduk di kasur saat alarm berbunyi'):
    state==='near'&&!vectorOwl?tr('Zozo is waking up','Zozo mulai bangun'):
    tr('Zozo is sleeping in pajamas','Zozo tidur memakai piyama');
  const signal=state==='ring'&&!snoozeUntil?'':issue||backupLost?'lost':(voyage?.delay||voyage?.live?.shift>0)&&kind===5?'delayed':state==='near'?'nearby':'';
  $('nap').dataset.mood=signal;
  setPose($('nap'),poseFor(ride,state),desc);
}
function showOutfits(startPose){
  const demo=['alarm','sleep','travel','wake'].includes(startPose);
  if(state)return;
  let picked=ride;
  modal('<section class="collection"><h2>'+tr('Travel with Zozo','Jalan bareng Zozo')+'</h2>'+
    '<div class="look"><button class="zozo" id="portrait"></button><button type="button" class="replayTrip" hidden aria-label="'+tr('Replay animation','Putar ulang animasi')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5v6h6M3.2 11a9 9 0 1 1 2.4 7"/></svg></button></div>'+
    '<div class="mode-name" id="wardrobeTitle" aria-live="polite"></div>'+
    '<div class="outfit-picker" role="group" aria-label="'+tr('Transport','Transportasi')+'"></div>'+
    '<div id="poseTabs" class="tabstrip"></div>'+
    '<button class="link" id="shockPreview">'+tr('Preview alarm with sound','Coba alarm dengan suara')+'</button><div class="pajamas"><div class="zozo" role="img" id="sleepSample"></div><p>'+
    tr('Once you start an alarm, Zozo changes into pajamas for every trip.','Begitu alarm aktif, Zozo selalu berganti ke piyama, apa pun kendaraannya.')+
    '</p></div><button id="wear" class="primary"></button></section>');
  const rack=document.querySelector('.outfit-picker');
  setPose($('sleepSample'),'sleeping',tr('Sleeping Zozo','Zozo tertidur'),demo||vectorOwl);
  let preview=0,wait=0;
  function previewAlarm(sound){
    if(sound){stopSound();audioReady(true)}
    phase(1);
    wait=setTimeout(()=>{
      if(!$('dialog').open||!rack.isConnected)return;
      phase(3);
      if(sound){signal(true);testTimer=setTimeout(stopSound,1300)}
    },1150)
  }
  $('shockPreview').onclick=()=>previewAlarm(true);
  $('dialog').addEventListener('close',()=>{clearTimeout(wait);if(!state)stopSound()},{once:true});
  const again=rack.parentNode.querySelector('.replayTrip');
  again.onclick=$('portrait').onclick=()=>replay($('portrait'));
  function phase(n){
    clearTimeout(wait);preview=n;
    const words=tr(['Travel','Sleep','Wake','Alarm'],['Moda','Tidur','Bangun','Alarm']);
    ticketTabs($('poseTabs'),words,n,phase);
    $('wardrobeTitle').textContent=preview?words[preview]:names()[picked];
    again.hidden=!(demo||vectorOwl);
    setPose($('portrait'),[poseFor(picked,''),'sleeping','waking','ringing'][n],'Zozo · '+$('wardrobeTitle').textContent,demo||vectorOwl);
  }
  function show(i){
    const repeat=picked===i&&!preview&&$('portrait').dataset.pose===outfits[i];
    picked=i;
    const name=names()[i];
    $('wardrobeTitle').textContent=name;
    phase(0);
    if(repeat)replay($('portrait'));
    $('wear').textContent=tr('Use this mode','Pilih moda ini');
    Array.from(rack.children).forEach((b,index)=>b.setAttribute('aria-pressed',index===i));
  }
  vehicles.forEach((n,i)=>{
    const b=document.createElement('button');
    b.title=names()[i];b.setAttribute('aria-label',b.title);
    b.innerHTML='<i>'+icon(n)+'</i>';
    b.onclick=()=>show(i);
    rack.append(b);
  });
  rack.onkeydown=e=>{
    const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;
    e.preventDefault();show((picked+d+7)%7);rack.children[picked].focus();
  };
  $('wear').onclick=()=>{
    $('dialog').close();
    $('choices').children[picked].click();
  };
  show(ride);
  if(startPose==='sleep')phase(1);
  if(startPose==='wake')phase(2);
  if(startPose==='alarm')previewAlarm(false);
}
