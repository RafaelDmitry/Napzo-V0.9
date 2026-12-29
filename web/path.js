// Positions along a polyline are measured from its first point, in meters.
class TravelPath {
 constructor(points,seconds,weights) {
  this.points=points;
  this.m=[0];this.s=[0];
  const timed=weights?.length===points.length-1;
  for(let i=1;i<points.length;i++){
   const length=points[i-1].distanceTo(points[i]);
   this.m.push(this.m[i-1]+length);
   this.s.push(this.s[i-1]+(timed?Math.max(0.001,weights[i-1]):length));
  }
  this.length=this.m.at(-1);
  this.duration=seconds;
  if(!(this.length>1 && Number.isFinite(seconds) && seconds>0 && this.s.at(-1)>0))throw Error('Empty path');
  this.s=this.s.map(t=>seconds*t/this.s.at(-1));
 }
 lookup(x,axis=this.m){
  let i=1,j=axis.length-1;
  while(i<j){let mid=(i+j)>>1;if(axis[mid]<x)i=mid+1;else j=mid}
  return [i,Math.max(0,Math.min(1,(x-axis[i-1])/(axis[i]-axis[i-1]||1)))];
 }
 convert(x,axis,out){
  const [i,f]=this.lookup(x,axis);
  return out[i-1]+f*(out[i]-out[i-1])
 }
 at(d){
  const [i,f]=this.lookup(d),a=this.points[i-1],b=this.points[i];
  return [a.lat+(b.lat-a.lat)*f,a.lng+(b.lng-a.lng)*f]
 }
 remaining(d){return Math.max(0,this.duration-this.convert(d,this.m,this.s))}
 trigger(kind,meters,seconds){
  return kind===1?Math.max(0,this.length-meters):this.convert(this.duration-seconds,this.s,this.m)
 }
 // Closest point on each segment, with continuity at crossings and hairpins.
 match(p,previous=null,budget=Infinity){
  const k=111195,c=k*Math.cos(p.lat*Math.PI/180);let best=Infinity,hit;
  for(let i=1;i<this.points.length;i++){
   const a=this.points[i-1],b=this.points[i];
   const x=(p.lng-a.lng)*c,y=(p.lat-a.lat)*k,u=(b.lng-a.lng)*c,v=(b.lat-a.lat)*k;
   const f=Math.min(1,Math.max(0,(x*u+y*v)/(u*u+v*v||1)));
   const along=this.m[i-1]+f*(this.m[i]-this.m[i-1]),gap=Math.hypot(x-f*u,y-f*v);
   const delta=previous===null?0:Math.abs(along-previous);
   const score=gap+Math.min(delta*.08,22)+Math.max(0,delta-budget);
   if(score<best){best=score;hit={along,gap}}
  }
  return hit
 }
}
if(typeof module!=='undefined')module.exports=TravelPath;
