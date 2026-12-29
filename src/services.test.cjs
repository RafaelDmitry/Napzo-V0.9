const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const S=require('../web/services.js'),P=require('../web/path.js');
const rail=require('../web/transit/rail.json'),bus=require('../web/transit/bus.json');
const ctx={Schedule:S,L:{latLng(p){return {lat:p[0],lng:p[1],distanceTo(b){return Math.hypot(this.lat-b.lat,this.lng-b.lng)*111000}}}},buildPath:(cs,seconds,weights,flags)=>Object.assign(new P(cs.map(ctx.L.latLng),seconds,weights),flags)};
vm.runInNewContext(fs.readFileSync(require.resolve('../web/transit.js'),'utf8'),ctx);
const first=rail[0].stops[0][0],last=rail[0].stops.at(-1)[0],day='2026-12-29';
const trips=S.find(rail,first,last,day,'14:00'),t=trips[0];
assert.equal(t.depart,50400);
assert.equal(t.arrival,52100);
assert.equal(S.dateWIB(t.at),day+'T14:00');
assert.equal(S.clock(t.arrival),'14:28');
assert.equal(S.clock(87000),'00:10 +1');
assert.equal(S.find(rail,first,last,'2033-01-01','12:00').length,0);
assert.equal(S.find(rail,first,first,day,'14:00').length,0);
assert.equal(S.find(rail,first,last,day,'14:00','LRT Jakarta · LRT').length,0);
const tj=S.find(bus,'Blok M','Kali Besar',day,'14:00');
assert(tj.length>=20);
assert.equal(tj[0].interval,360);
assert(tj.every((t,i)=>t.depart>=50400&&t.depart<86400&&(!i||tj[i-1].depart<=t.depart)));
const p=ctx.routePath(t);
assert.equal(S.threshold(p,3,2,300),p.stopPoints.at(-3).distance);
assert.equal(S.threshold(p,3,0,300),p.length);
assert.equal(S.threshold(p,4,1,300),p.trigger(2,0,300));
assert.equal(S.threshold(p,4,4,30),p.stopPoints.at(-5).distance);
assert.equal(S.threshold(p,4,1,1800),0);
const night={stops:[['A',0,0],['B',1,0]],runs:[[['1000000','20261228','20261228'],[87000,87600],[87000,87600],[]]]};
assert.equal(S.find([night],'A','B',day,'00:00')[0].depart,600);
assert.equal(S.find([night],'A','B',day,'00:11').length,0);
let checks=0;
for(const line of [...rail,...bus]){
 const stops=line.stops;
 assert(stops.every((s,i)=>s[1]>=0&&s[1]<line.shape.length&&(!i||s[1]>stops[i-1][1])));
 for(const [,dep,arr] of line.runs){
  assert.equal(stops.length,arr.length);
  assert(arr.every((x,i)=>i===0||x>dep[i-1]));
  const path=ctx.routePath({line,a:0,b:stops.length-1,times:[dep[0],...arr.slice(1)]});
  assert(path.stopPoints.every((s,i)=>!i||s.distance>path.stopPoints[i-1].distance));
  checks++;
 }
}
console.log('PASS schedules, service days, stops, smart thresholds, geometry for',checks,'patterns/runs');
const examples=vm.runInNewContext(fs.readFileSync(require.resolve('../web/jakarta.js'),'utf8')+';jakartaPaths');
for(const [mode,data] of Object.entries(examples)){
 const jp=ctx.buildPath(data.path,data.seconds,data.times,{sample:true});
 assert(jp.length>1000&&jp.duration>300);
 assert.deepEqual([...data.path.at(-1)].map(x=>x.toFixed(4)),mode==='bus'?['-6.1761','106.8227']:['-6.1919','106.8231']);
 if(data.times)assert.equal(data.times.length,data.path.length-1)
}
for(const date of [day,'2027-01-02','2027-01-03']){
 assert(S.find(bus,'Blok M','Monumen Nasional',date,'08:00').length>0);
 assert(S.find(rail,first,last,date,'08:00').length>0)
}
console.log('PASS Jakarta samples and weekday/weekend timetable shortcuts');
