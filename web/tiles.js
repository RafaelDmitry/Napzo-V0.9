// OpenFreeMap vector tiles on a Leaflet grid. The central Semarang patch is bundled for the demo.
function streetLayer(){
const pending=new Map(),cache=new Map(), bundled=(x,y,z)=>z===14&&x>=13216&&x<=13219&&y>=8509&&y<=8510||z===13&&[6608,6609].includes(x)&&[4254,4255].includes(y);
let index;
function load(x,y,z){
 const key=[x,y,z].join('/');
 if(!pending.has(key))pending.set(key,fetchTile(x,y,z).finally(()=>pending.delete(key)));
 return pending.get(key)
}
async function fetchTile(x,y,z){
 const k=[z,x,y].join('-');
 if(cache.has(k))return cache.get(k);
 let url;
 if(bundled(x,y,z))url='tiles/'+k+'.pbf';
 else{
 index??=fetch('https://tiles.openfreemap.org/planet').then(r=>r.json()).then(o=>o.tiles[0]).catch(()=>null);
 const base=await index;if(!base||!base.startsWith('https://tiles.openfreemap.org/'))throw Error('Tile source');
 url=base.replace('{x}',x).replace('{y}',y).replace('{z}',z)
 }
 let r=await fetch(url);if(!r.ok)throw Error('Map unavailable');
 let a=await r.arrayBuffer();if(cache.size>40)cache.delete(cache.keys().next().value);cache.set(k,a);return a
}
function paint(c,l,z,m,dx,dy){
 const day=document.documentElement.classList.contains('day'),col=(night,light)=>day?light:night;
 c.fillStyle=col('#121628','#eeebe7');c.fillRect(0,0,512,512);c.translate(-512*dx,-512*dy);c.scale(m,m);
 function each(key,fn){
 const layer=l[key];if(!layer)return;
 for(let n=0;n<layer.length;n++){const f=layer.feature(n);fn(f.properties.class,f.properties,f)}
 }
 function draw(f,color,w=0,dash=[]){
 c.beginPath();const s=512/f.extent;for(const part of f.loadGeometry())for(let j=0;j<part.length;j++){const p=part[j];j?c.lineTo(p.x*s,p.y*s):c.moveTo(p.x*s,p.y*s)}
 if(w){c.setLineDash(dash);c.lineWidth=w/Math.pow(m,.61);c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill('evenodd')}
 }
 each('landuse',(k,p,f)=>draw(f,/cemetery|park|pitch/.test(k)?col('#20413b','#cde7c5'):/industrial|railway/.test(k)?col('#20223a','#dcdbe7'):col('#191d34','#e9e5de')));
 for(let k of ['landcover','park'])each(k,(a,p,f)=>draw(f,col('#1d3938','#cfe2bf')));
 each('water',(k,p,f)=>draw(f,col('#164977','#a1d2ed')));
 each('waterway',(k,p,f)=>draw(f,col('#21669b','#8cc2e4'),k==='river'?5:k==='stream'?3:1.2));
 if(z>=14)each('building',(k,p,f)=>draw(f,col('#242a44','#ddd7d2')));
 const roads=[],rails=[];
 each('transportation',(k,p,f)=>{
 if(k==='rail'){rails.push(f);return}
 const w={motorway:5,trunk:4.5,primary:4,secondary:3.4,tertiary:2.9,minor:1.8,service:1.15,path:.85,track:1,pier:2}[k];if(w&&f.type===2)roads.push([w,f])});
 c.lineCap='round';c.lineJoin='round';
 roads.sort((a,b)=>a[0]-b[0]);for(const [w,f] of roads)draw(f,col(w>=3?'#7782a9':w>=2?'#56618a':w>=1.6?'#404969':'#343c5d',w>=3?'#fffdf5':'#fff'),w*(z<14?.8:1));
 for(const f of rails){draw(f,col('#262335','#aaa0b2'),3);draw(f,col('#a699bf','white'),1.5,[3,3])}
 const used=[];c.setLineDash([]);c.textAlign='center';c.lineWidth=3/m;
 function label(name,x,y,ang,big){
 if(m>1)return;
 if(!name||x<41||x>471||y<16||y>496||used.some(([a,b])=>Math.abs(x-a)<100&&Math.abs(y-b)<50))return;
 if(z>=13&&/Tawang|Semarang|Kota Lama|Johar|Poncol|Blenduk|Kauman/i.test(name))return;
 used.push([x,y]);c.save();c.translate(x,y);c.rotate(ang);c.font=(big?'bold 12':'10')+'px sans-serif';c.strokeStyle=col('#121529','#fcfbf5');c.fillStyle=col(big?'#d5d7e7':'#acb3d2',big?'#443b57':'#655c75');c.strokeText(name,0,0);c.fillText(name,0,0);c.restore()
 }
 each('place',(k,p,f)=>{if(f.type!==1||!p.name||z>11&&k==='city')return;const q=f.loadGeometry()[0][0];label(p.name,q.x/8,q.y/8,0,true)});
 each('transportation_name',(k,p,f)=>{if(!p.name||!['primary','secondary','tertiary','trunk'].includes(k)||f.type!==2)return;
 const a=f.loadGeometry()[0],x=a[0],y=a.at(-1),dx=y.x-x.x,dy=y.y-x.y;if(Math.hypot(dx,dy)<920)return;
 label(p.name.replace('Jalan ','Jl. '),(x.x+y.x)/16,(x.y+y.y)/16,Math.atan(dy/dx),false)})
}
const Grid=L.GridLayer.extend({createTile(coords,done){
 const tile=document.createElement('canvas');tile.width=tile.height=1024;
 const c=tile.getContext('2d');c.scale(2,2);
 const {x,y,z}=coords;
 const m=2**Math.max(0,z-15),sourceZ=Math.min(z-1,14);
 load(Math.floor(x/m),Math.floor(y/m),sourceZ).then(a=>{paint(c,decodeTile(a),sourceZ,m,x%m,y%m);done(null,tile)}).catch(()=>{
 const fallback=new Image();fallback.crossOrigin='anonymous';fallback.onload=()=>{if(!document.documentElement.classList.contains('day'))c.filter='invert(96%) hue-rotate(177deg) brightness(88%)';c.drawImage(fallback,0,0,512,512);done(null,tile)};fallback.onerror=()=>done(new Error('Network'),tile);fallback.src='https://tile.openstreetmap.org/'+(z-1)+'/'+x+'/'+y+'.png'
 });return tile;
}});
return new Grid({tileSize:512,maxNativeZoom:18,keepBuffer:1,updateWhenIdle:true})
}
