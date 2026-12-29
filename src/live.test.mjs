import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {DatabaseSync} from 'node:sqlite'
import {aircraft,board,ships,etaDate,serve} from '../worker/live.mjs'

const now=Date.parse('2026-12-31T23:00:00Z'),min=60000
const snapshot={now,ac:[{flight:'GIA123 ',lat:-6,lon:106,hex:'xyz',gs:100,seen_pos:3},{flight:'TST321',seen_pos:0}]}
const air=aircraft(snapshot)
assert.equal(air.length,1)
assert.equal(air[0].at,now-3000)
assert.equal(air[0].speed,185)
assert.equal(air[0].eta,undefined)
const xml='<flights lastUpdate="2026-12-31T23:00:00Z"><flight uniqueID="32"><flight_id>TT123</flight_id><arr_dep>A</arr_dep><airport>BGO</airport><schedule_time>2027-01-01T00:00:00Z</schedule_time><status code="E" time="2027-01-01T00:05:00Z"/></flight></flights>'
const [row]=board(xml,'OSL',now)
assert.equal(row.eta,now+65*min)
assert.equal(row.status,'estimate')
const eta=1<<16|1<<11|30
assert.equal(etaDate(eta,now),now+90*min)
assert.equal(etaDate(0,now),null)
const [ship]=ships([{name:'Test',mmsi:42,shipType:60,eta,timestamp:now,destination:'FIHEL'}],{features:[{mmsi:42,geometry:{coordinates:[24,60]},properties:{timestampExternal:now,sog:102.3}}]})
assert.deepEqual(ship.position,[60,24])
assert.equal(ship.speed,null)
const R=vm.runInNewContext(readFileSync('web/live.js','utf8')+';Reports',{})
const old={...row,follow:true,source:'avinor'}
const decision=changes=>R.decision(old,{...old,...changes},['OSL'],row.eta,now)
assert.equal(decision({eta:now+55*min}),'update')
assert.equal(decision({from:'TRD'}),'stale')
assert.equal(decision({at:now-21*min}),'stale')
assert.equal(decision({to:'LHR'}),'changed')
assert.equal(decision({eta:now+300*min}),'changed')
assert.equal(decision({status:'cancelled'}),'cancelled')
assert.equal(decision({status:'arrived'}),'arrived')
assert.equal(R.decision({...old,follow:false},old,['OSL'],row.eta,now),'position')
assert.ok(R.etaOK(ship,['FIHEL'],now))
assert.ok(!R.etaOK({...ship,etaAt:now-65*min},['FIHEL'],now))
assert.ok(!R.etaOK(ship,['GBDVR'],now))
assert.ok(R.interval('adsb',60*min)>R.interval('adsb',5*min))
assert.equal(R.same(air[0],{...air[0],airframe:'other'}),false)
console.log('PASS flight, ship and arrival parsing, identity, delay, stale data and ETA consent')
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0001_usage.sql','utf8'))
const DB={prepare:q=>({bind:(...a)=>({first:()=>db.prepare(q).get(...a)})})}
const api=(q,env={})=>serve(new Request('https://test/api/live?source='+q),{DB,...env})
const orig=globalThis.fetch
let hits=0
try{
 globalThis.fetch=async url=>{hits++;assert.match(url,/^https:\/\/api\.adsb\.lol\//);return Response.json(snapshot)}
 assert.equal((await api('adsb&hub=XXX')).status,400)
 assert.equal((await api('vessel&key=test')).status,503)
 assert.deepEqual(await (await api('config',{AVIATIONSTACK_KEY:'not-returned'})).json(),{aviation:true,vessel:false})
 const [a,b]=await Promise.all([api('adsb&hub=CGK'),api('adsb&hub=CGK')])
 assert.equal(hits,1)
 assert.equal((await a.json()).results[0].label,'GIA123')
 assert.equal((await b.json()).meter.used,1)
 db.exec("UPDATE usage_limits SET count=460 WHERE bucket LIKE 'adsb:%'")
 assert.equal((await api('adsb&hub=DPS')).status,429)
 assert.equal(hits,1)
}finally{globalThis.fetch=orig;db.close()}
console.log('PASS API guards, cache, concurrent calls, quota and credentials')
let ms=now,beeps=0,paused=true
const ctx={state:'ring',sim:false,Date:{now:()=>ms},endTimer:null,stopSound(){paused=true},signal(){paused=false;beeps++},clearInterval(){},clearTimeout(){},setInterval(fn,period){if(period===500)ctx.resume=fn},setTimeout(fn){ctx.second=fn},refresh(){},fold(){}}
vm.createContext(ctx)
vm.runInContext(readFileSync('web/journey9.js','utf8')+';repeat9=true;beep9()',ctx)
assert.equal(beeps,1)
ctx.second();assert.ok(paused)
ms+=59000;ctx.resume();assert.ok(paused)
ms+=1000;ctx.resume();assert.equal(beeps,2)
ctx.snooze9(180000)
ms+=120000;ctx.resume();assert.ok(paused)
ms+=60000;ctx.resume();assert.equal(beeps,3)
console.log('PASS second reminder and manual snooze transitions')
