// Read-only providers. No client-supplied URLs, tokens, raw provider results or GPS trails.
const cache=new Map(),waiting=new Map()
const plans={adsb:[460,10],avinor:[240,10],fin:[480,10],aviation:[95,7],vessel:[145,7]}
const month=s=>['aviation','vessel'].includes(s)
const base=(s,now=Date.now())=>s+':'+new Date(now).toISOString().slice(0,month(s)?7:10)
const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'}})
function fault(status){throw Object.assign(new Error('Provider unavailable'),{status})}
async function take(db,name,max){
 const r=await db.prepare('INSERT INTO usage_limits(bucket,count) VALUES(?,1) ON CONFLICT(bucket) DO UPDATE SET count=count+1 WHERE count < ? RETURNING count').bind(name,max).first()
 if(!r)fault(429)
}
async function meter(db,s){
 const limit=plans[s][0],period=month(s)?'month':'day'
 const used=(await db.prepare('SELECT count FROM usage_limits WHERE bucket=?').bind(base(s)).first())?.count||0
 return {used,limit,period}
}
async function read(env,s,k,ttl,url,headers={},xml=false){
 const key=s+'/'+k,now=Date.now(),prev=cache.get(key)
 if(prev?.expires>now)return prev.data
 if(waiting.has(key))return waiting.get(key)
 const job=(async()=>{
  await take(env.DB,'minute:'+Math.floor(now/60000),20)
  await take(env.DB,base(s),plans[s][0])
  const resp=await fetch(url,{signal:AbortSignal.timeout(10000),redirect:'error',headers})
  if(!resp.ok)fault(resp.status===429?429:resp.status===404?404:502)
  const data={raw:xml?await resp.text():await resp.json(),updated:Date.now()}
  if(cache.size>=50)cache.delete(cache.keys().next().value)
  cache.set(key,{data,expires:now+ttl*1000})
  return data
 })()
 waiting.set(key,job)
 try{return await job}finally{waiting.delete(key)}
}
const coord=(lat,lon)=>Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=85&&Math.abs(lon)<=180?[lat,lon]:null
const speed=n=>Number.isFinite(n)&&n>=0&&n<1000?Math.round(n*1.852):null
export function aircraft(raw){
 return (raw.ac||[]).filter(v=>/^[A-Z]{3}\d[A-Z0-9]{0,4}$/.test(v.flight?.trim())&&coord(v.lat,v.lon)&&Number.isFinite(v.seen_pos)).map(v=>({id:v.flight.trim(),label:v.flight.trim(),airframe:v.hex,position:[v.lat,v.lon],speed:speed(v.gs),at:Math.round(raw.now-v.seen_pos*1000),status:v.alt_baro==='ground'?'ground':'air'})).slice(0,50)
}
export function board(raw,airport,updated){
 const list=[]
 for(const part of raw.matchAll(/<flight\s+uniqueID="(\d+)"[^>]*>([\s\S]*?)<\/flight>/gi)){
  const text=part[2],tag=n=>text.split('<'+n+'>')[1]?.split('<')[0],status=text.match(/<status\b[^>]*>/)?.[0]||'',code=status.match(/code="(\w+)"/)?.[1]
  const scheduled=Date.parse(tag('schedule_time')),eta=Date.parse(status.match(/time="([^"]+)"/)?.[1])
  if(tag('arr_dep')!=='A'||!tag('flight_id')||!scheduled)continue
  list.push({id:part[1],label:tag('flight_id'),from:tag('airport'),to:airport,at:Date.parse(raw.match(/lastUpdate="([^"]+)"/)?.[1])||updated,scheduled,eta:['A','E'].includes(code)&&eta?eta:scheduled,status:({A:'arrived',C:'cancelled',E:'estimate'})[code]||'schedule'})
 }
 return list
}
export function etaDate(x,t){
 const m=x>>16,d=x>>11&31,h=x>>6&31,n=x&63
 if(m<1||m>12||!d||h>=24||n>=60||!t)return null
 const year=new Date(t).getUTCFullYear()
 const result=[year-1,year,year+1].map(y=>Date.UTC(y,m-1,d,h,n)).sort((a,b)=>Math.abs(a-t)-Math.abs(b-t))[0]
 return new Date(result).getUTCDate()===d&&Math.abs(result-t)<40*864e5?result:null
}
export function ships(meta,positions){
 const by=new Map(positions.features.map(v=>[v.mmsi,v]))
 return meta.filter(v=>v.shipType>=60&&v.shipType<70&&v.name&&by.has(v.mmsi)).map(v=>{
  const g=by.get(v.mmsi),p=g.properties
  return {id:String(v.mmsi),imo:v.imo||null,label:v.name.trim(),to:v.destination?.trim()||'',eta:etaDate(v.eta,v.timestamp),etaAt:v.timestamp,at:p.timestampExternal,position:coord(g.geometry.coordinates[1],g.geometry.coordinates[0]),speed:p.sog<102.3?speed(p.sog):null,status:'ais'}
 }).sort((a,b)=>b.at-a.at)
}
const zones={CGK:'-6.12/lon/106.66',DPS:'-8.75/lon/115.17',SIN:'1.36/lon/103.99',HND:'35.55/lon/139.78',LHR:'51.47/lon/-0.46',JFK:'40.64/lon/-73.78'}
async function query(s,key,hub,env){
 const now=Date.now()
 if(s==='adsb'){
  if(!key&&!Object.hasOwn(zones,hub)||key&&!/^[A-Z]{3}\d[A-Z0-9]{0,4}$/.test(key))fault(400)
  const path=key?'callsign/'+key:'lat/'+zones[hub]+'/dist/100'
  const {raw}=await read(env,s,path,60,'https://api.adsb.lol/v2/'+path)
  return aircraft(raw).filter(v=>!key||v.id===key)
 }
 if(s==='avinor'){
  if(!['OSL','BGO','TRD','SVG','TOS','BOO'].includes(hub))fault(400)
  const {raw,updated}=await read(env,s,hub,180,'https://asrv.avinor.no/XmlFeed/v1.0?TimeFrom=1&TimeTo=7&airport='+hub+'&direction=A',{},true)
  return board(raw,hub,updated).filter(v=>!key||v.id===key||v.label===key).sort((a,b)=>(a.eta<now)-(b.eta<now)||a.eta-b.eta)
 }
 if(s==='fin'){
  const fetchFi=n=>read(env,s,n,n==='locations'?90:180,'https://meri.digitraffic.fi/api/ais/v1/'+n,{'Accept-Encoding':'gzip','Digitraffic-User':'Napzo/0.9'})
  const [a,b]=await Promise.all([fetchFi('vessels'),fetchFi('locations')])
  return ships(a.raw,b.raw).filter(v=>!key||v.id===key||String(v.imo)===key||v.label.toUpperCase().includes(key)).slice(0,45)
 }
 if(s==='aviation'){
  if(!env.AVIATIONSTACK_KEY)fault(503)
  if(!/^[A-Z0-9]{2}\d{1,4}[A-Z]?$/.test(key))fault(400)
  const {raw,updated}=await read(env,s,key,600,'https://api.aviationstack.com/v1/flights?flight_iata='+key+'&access_key='+encodeURIComponent(env.AVIATIONSTACK_KEY))
  if(!Array.isArray(raw.data))fault(502)
  return raw.data.filter(v=>v.flight?.iata===key&&v.arrival&&v.departure).map(v=>({id:key,label:key,from:v.departure.iata,to:v.arrival.iata,depart:Date.parse(v.departure.scheduled),scheduled:Date.parse(v.arrival.scheduled),eta:Date.parse(v.arrival.estimated||v.arrival.scheduled),status:v.flight_status,at:Date.parse(v.live?.updated)||updated,position:coord(v.live?.latitude,v.live?.longitude),speed:v.live?.speed_horizontal??null}))
 }
 if(s==='vessel'){
  if(!env.VESSELAPI_KEY)fault(503)
  if(key.length<3)fault(400)
  const numeric=/^(\d{7}|\d{9})$/.test(key)
  const path=numeric?'vessel/'+key+'/position?filter.idType='+(key.length===7?'imo':'mmsi'):'search/vessels?pagination.limit=15&filter.name='+encodeURIComponent(key)
  const {raw}=await read(env,s,key,600,'https://api.vesselapi.com/v1/'+path,{Authorization:'Bearer '+env.VESSELAPI_KEY})
  if(!numeric)return (raw.vessels||raw.results||raw.data||[]).filter(v=>v.mmsi||v.imo).map(v=>({id:String(v.mmsi||v.imo),label:v.vessel_name||v.name,status:'lookup'}))
  const p=raw.vesselPosition,t=raw.vesselEta
  if(!p||p.suspected_glitch||raw.positionCheck?.suspected_glitch)return []
  return [{id:key,imo:p.imo,label:p.vessel_name||key,to:t?.destination_port||t?.destination,eta:Date.parse(t?.eta),etaAt:Date.parse(t?.timestamp),position:coord(p.latitude,p.longitude),at:Date.parse(p.timestamp),speed:speed(p.sog),status:'ais'}]
 }
 fault(400)
}
export async function serve(request,env){
 const u=new URL(request.url)
 if(request.method!=='GET')return json({},405)
 if(request.headers.get('Sec-Fetch-Site')==='cross-site')return json({},403)
 const s=u.searchParams.get('source'),key=(u.searchParams.get('key')||'').toUpperCase().trim(),hub=u.searchParams.get('hub')||''
 if(s==='config')return json({aviation:!!env.AVIATIONSTACK_KEY,vessel:!!env.VESSELAPI_KEY})
 if(!Object.hasOwn(plans,s)||key.length>45)return json({},400)
 try{
  const results=await query(s,key,hub,env)
  return json({results,meter:await meter(env.DB,s),checked:Date.now()})
 }catch(e){return json({unavailable:true},e.status||502)}
}
