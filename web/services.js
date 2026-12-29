// GTFS service days use local WIB, including trips that continue after midnight.
const Schedule=(()=>{
 const day=86400;
 function dateWIB(now=Date.now()){return new Date(now+7*3600000).toISOString().slice(0,16)}
 function clock(s){return [Math.floor(s/3600)%24,Math.floor(s/60)%60].map(n=>String(n).padStart(2,'0')).join(':')+(s>=day?' +1':'')}
 function find(lines,from,to,date,time,filter=''){
  if(!date||!time||!from||!to||from===to)return [];
  const start=Date.parse(date+'T00:00Z'),lower=Date.parse(date+'T'+time+'Z')/1000-start/1000;
  if(!Number.isFinite(lower))return [];
  const trips=[];
  for(const l of lines){
   if(filter&&l.agency+' · '+l.code!==filter)continue;
   const a=l.stops.findIndex(s=>s[0]===from&&!(s[2]&1));
   if(a<0)continue;
   const b=l.stops.findIndex((s,i)=>i>a&&s[0]===to&&!(s[2]&2));
   if(b<0)continue;
   for(const [cal,dep,arr,freq] of l.runs){
    for(let shift=-1;shift<=0;shift++){
     const dt=new Date(start+day*1000*shift);
     const key=dt.toISOString().slice(0,10).replaceAll('-','');
     if(cal[0][(dt.getUTCDay()+6)%7]!=='1'||key<cal[1]||key>cal[2])continue;
     const offer=(offset,interval=0)=>{
      const depart=dep[a]+offset,arrival=arr[b]+offset;
      if(depart<lower||depart>=day||arrival<=depart)return;
      trips.push({line:l,a,b,depart,arrival,interval,date,at: (start/1000-7*3600+depart)*1000,
        times:arr.slice(a,b+1).map((s,i)=>i?s+offset:depart)})
     };
     if(!freq.length)offer(shift*day);
     for(const [lo,hi,step] of freq){
      if(step<=0)continue;
      const offset=shift*day+dep[a]-dep[0],first=lo+Math.max(0,Math.ceil((lower-offset-lo)/step))*step;
      for(let t=first;t<hi&&t+offset<day;t+=step)offer(shift*day+t-dep[0],step)
     }
    }
   }
  }
  return trips.sort((a,b)=>a.depart-b.depart||a.arrival-b.arrival)
 }
 function threshold(trip,kind,count,seconds){
  const stop=trip.stopPoints[Math.max(0,trip.stopPoints.length-1-count)].distance;
  if(kind===3)return stop;
  const time=trip.trigger(2,0,seconds);
  return Math.min(stop,time)
 }
 return {dateWIB,clock,find,threshold}
})();
if(typeof module!=='undefined')module.exports=Schedule;
