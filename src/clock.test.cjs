const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const C=require('../web/clock.js');
const air=require('../web/transit/airports.json'),sea=require('../web/transit/ports.json');
for(let [index,profile] of C.profiles.entries()){
 const [a,b,s,m,n]=profile;
 for(let k of [0,1,2,3,4,5]){
  const r=C.range(index,k,4);
  assert.deepEqual(r,k===3?[0,4,1]:k>=2?[m,n,1]:[a,b,s]);
  assert.equal(C.clamp(Infinity,r),r[1]);assert.equal(C.clamp(-1,r),r[0]);
 }
 assert.deepEqual(C.range(index,0,1,true),[100,5000,50]);
}
const find=C.directory(air),port=C.directory(sea);
for(const key of ['CGK','JFK','HND','LHR','NRT','SYD','SRG','KNO','DPS','AKL'])assert.equal(find(key)[0][0],key);
assert.equal(port('Tanjung Priok')[0][0],'IDTPP');
assert.equal(port('singapore')[0][0],'SGSIN');
for(const row of [...air,...sea]){
 const stamp=C.local(Date.UTC(2026,11,29),row[6]);
 assert(C.instants(stamp,row[6]).includes(Date.UTC(2026,11,29)));
}
assert.equal(C.instants('2026-03-08T02:30','America/New_York').length,0);
assert.equal(C.instants('2026-11-01T01:30','America/New_York').length,2);
const time=(t,z)=>C.instants(t,z)[0];
assert.equal(C.local(time('2026-12-30T00:45','Asia/Tokyo'),'Asia/Jakarta'),'2026-12-29T22:45');
const arc=C.arc(find('NRT')[0],find('JFK')[0]);
assert(arc.every((x,i)=>!i||Math.abs(arc[i-1][1]-x[1])<20));
const trip={before:1,delay:45,points:[{at:1000},{at:3000000},{at:6000000}]};
assert.equal(C.wake(trip,30),3900000);
let now=3000000,cb=null,rings=0;
const ctx={TravelClock:C,Date:{now:()=>now},kind:0,state:'wait',minutes:30,sim:false,clearInterval(){cb=null},setInterval(fn){cb=fn;return 1},ringNow(){rings++;ctx.state='ring'},refresh(){}};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require.resolve('../web/voyage.js'),'utf8'),ctx);
ctx.test={...trip,backup:true};vm.runInContext('voyage=test;backupLost=true;armBackup();backupLost=true',ctx);
cb();assert.equal(rings,0);now=3900000;cb();cb();assert.equal(rings,1);assert.equal(cb,null);
console.log('PASS 7 profiles, '+(air.length+sea.length)+' hub zones, DST, dateline, ship stops and offline fallback');
// Real clock path with no GPS, no fetch and no network. Simulate suspended timer callbacks.
const local=new Map(),nodes=new Map();
let fired=0;
const c={TravelClock:C,Date:{now:()=>now},navigator:{onLine:false},state:'',sim:false,draw:null,kind:5,token:0,user:null,activeTime:null,ride:4,minutes:30,mode:0,
 $:id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id)},
 performance:{now:()=>1},stopSound(){},audioReady(){},closeSearch(){},keepScreen(){},vibWarning:()=>false,refresh(){},tell(){},
 setInterval(fn){cb=fn;return 2},clearInterval(){cb=null},ringNow(){c.stopClock();fired++;c.state='ring'},get:(k,d)=>local.get(k)??d,set:(k,v)=>local.set(k,v)};
vm.createContext(c);vm.runInContext(fs.readFileSync(require.resolve('../web/voyage.js'),'utf8'),c);
now=10000;
c.plan={mode:4,points:[{hub:find('CGK')[0],at:now},{hub:find('HND')[0],at:now+31*60000}],before:0,delay:0,remember:true};
vm.runInContext('voyage=plan;saveTrip();voyage=storedTrip(4);startClock(false)',c);
assert.equal(c.state,'near');now+=59000;cb();assert.equal(fired,0);
const staleTick=cb;now+=4000;cb();assert.equal(fired,1);staleTick();assert.equal(fired,1);assert.equal(cb,null);
console.log('PASS saved manual trip and local timer after a late offline callback');
