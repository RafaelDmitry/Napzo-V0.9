// Local calendar computations. All dates in the alarm engine are UTC instants.
const TravelClock=(()=>{
 const profiles=[
  [100,25000,50,1,60,500,5],
  [100,10000,50,1,60,500,5],
  [100,10000,50,1,60,500,5],
  [100,5000,50,1,30,500,5],
  [5000,300000,1000,5,120,50000,30],
  [500,50000,100,5,180,5000,30],
  [10,1000,10,1,15,100,5]
 ];
 function range(i,kind,limit,classic=false){
  const [a,b,step,m,n]=profiles[i];
  return kind===3?[0,limit,1]:kind>=2?(classic?[1,30,1]:[m,n,1]):classic?[100,5000,50]:[a,b,step]
 }
 function clamp(value,[min,max,step]){
  return Math.max(min,Math.min(max,min+Math.round((value-min)/step)*step))
 }
 const formats=new Map();
 function local(t,z){
  if(!formats.has(z))formats.set(z,new Intl.DateTimeFormat('sv-SE',{timeZone:z,month:'2-digit',day:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
  const parts=Object.fromEntries(formats.get(z).formatToParts(t).map(v=>[v.type,v.value]));
  return parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute
 }
 // Reject skipped local times. Let the user choose on a repeated DST hour.
 function instants(str,z){
  const t=Date.parse(str+'Z');
  if(!Number.isFinite(t))return [];
  const offsets=new Set([-1,0,1].map(d=>{const ref=t+d*86400000;return Date.parse(local(ref,z)+'Z')-ref}));
  return [...offsets].map(o=>t-o).filter(v=>local(v,z)===str).sort((a,b)=>a-b)
 }
 const norm=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function directory(rows){
  const entries=rows.map(r=>({r,v:norm(r.join(' ')),key:r[0].toLowerCase(),name:norm(r[1]),city:norm(r[2])}));
  return term=>{
   const q=norm(term),parts=q.split(' ');
   return entries.filter(e=>parts.every(p=>e.v.includes(p))).map(e=>[e.r,!q?1:e.key===q?0:e.name===q||e.city===q?1:e.name.startsWith(q)||e.city.startsWith(q)?2:e.key.startsWith(q)?3:4]).sort((a,b)=>a[1]-b[1]).slice(0,30).map(p=>p[0])
  }
 }
 // Spherical interpolation for the illustrated connection only, never for navigation.
 function arc(a,b){
  const R=Math.PI/180,vec=p=>[Math.cos(p[4]*R)*Math.cos(p[5]*R),Math.cos(p[4]*R)*Math.sin(p[5]*R),Math.sin(p[4]*R)];
  const u=vec(a),v=vec(b),d=Math.acos(Math.max(-1,Math.min(1,u.reduce((s,x,i)=>s+x*v[i],0))));
  const result=[];let prev=b[5];
  for(let i=64;i>=0;i--){
   let t=i/64,s=Math.sin(d);
   let [x,y,z]=u.map((n,j)=>Math.abs(s)<1e-7?n*(1-t)+v[j]*t:(n*Math.sin((1-t)*d)+v[j]*Math.sin(t*d))/s);
   let lon=Math.atan2(y,x)/R;
   lon+=360*Math.round((prev-lon)/360);prev=lon;
   result.unshift([Math.atan2(z,Math.hypot(x,y))/R,lon])
  }
  return result
 }
 function wake(v,minutes){return v.points[v.points.length-1-v.before].at+(v.delay-minutes)*60000}
 return {profiles,range,clamp,instants,local,directory,arc,wake}
})();
if(typeof module!=='undefined')module.exports=TravelClock;
