import React from "react";
import {createRoot} from 'react-dom/client';
import {Slider, SliderControl, SliderTrack, SliderIndicator, SliderThumb} from './slider';
import {MotionConfig} from 'motion/react';
import {VectorTile} from '@mapbox/vector-tile';
import Pbf from 'pbf';
window.decodeTile = data=>new VectorTile(new Pbf(new Uint8Array(data))).layers;
const app=createRoot(document.getElementById('slider'));
window.sliderView=(value,lang,vehicle,onDrag,onDone,kind=0,[min,max,step])=>{
app.render(<MotionConfig reducedMotion="user"><Slider min={min} max={max} step={step} value={[value]} onValueChange={v=>onDrag(v[0])} onValueCommitted={onDone}>
<SliderControl><SliderTrack><SliderIndicator/></SliderTrack>
<SliderThumb aria-label={(lang?['Radius alarm','Sisa rute','Waktu sebelum tiba','Jumlah pemberhentian','Waktu Smart','Menit sebelum jadwal']:['Wake-up radius','Route distance','Minutes before arrival','Stops before arrival','Smart minutes','Schedule lead time'])[kind]} aria-valuetext={value+(kind===3?(lang?' pemberhentian':' stops'):kind>=2?' min':' m')}><span className='machine' key={vehicle} dangerouslySetInnerHTML={{__html:window.rideSvg(vehicle)}} /></SliderThumb>
</SliderControl></Slider></MotionConfig>)
};

// Animated Tabs by Build UI (MIT), discovered on 21st.dev and adapted from
// https://buildui.com/recipes/animated-tabs for Napzo's service & Zozo pickers.
import {motion,LayoutGroup} from 'motion/react';
const mounts=new WeakMap();
window.ticketTabs=(host,labels,selected,select)=>{
 if(!mounts.has(host))mounts.set(host,createRoot(host));
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('still');
 mounts.get(host).render(<LayoutGroup id={host.id}>
 {labels.map((label,i)=><button key={label} type="button" aria-pressed={i===selected} onClick={()=>select(i)}>
 {i===selected&&<motion.span layoutId="bubble" className="bubble" transition={reduced?{duration:0}:{type:"spring",bounce:.2,duration:.48}}/>}
 <span>{label}</span></button>)}</LayoutGroup>)
};
window.clearTicketTabs=()=>document.querySelectorAll('.tabstrip').forEach(host=>{mounts.get(host)?.unmount();mounts.delete(host)});
