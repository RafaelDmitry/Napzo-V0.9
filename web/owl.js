// Original articulated owl. The costume pieces share joints with the wings and head.
function owl(pose){
 if(outfits.includes(pose))return travelOwl(pose);
 const pj=['sleeping','waking','ringing'].includes(pose),asleep=pose==='sleeping',waking=pose==='waking',ringing=pose==='ringing';
 const purple='#9653d3',violet='#7236ac',light='#c59afa',cream='#fff4dc',gold='#ffbd43',blue='#65c8df',ink='#30183f',lilac='#b986f7';
 const g=(cl,s)=>'<g class="'+cl+'">'+s+'</g>';
 const p=(d,c='none',extra='')=>'<path d="'+d+'" fill="'+c+'" '+extra+'/>';
 const e=(x,y,rx,ry,c,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" '+extra+'/>';
 const r=(x,y,w,h,a,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+a+'" fill="'+c+'"/>';
 const star=(x,y,z)=>'<path transform="translate('+x+' '+y+') scale('+z+')" d="M0 -10 3 -3 10 -2 5 3 6 10 0 6 -6 10 -5 3 -10 -2 -3 -3Z" fill="'+gold+'" stroke="none"/>';
 const face=p('M39 84C39 59 65 42 86 54Q95 59 100 67Q118 41 144 57C171 71 165 108 139 119Q102 135 63 119Q39 110 39 84Z',cream,'stroke="none"');
 const eyes=[-1,1].map(side=>{
 const x=100+side*24;
 const shut=asleep||ringing||waking&&side<0;
 return e(x-5*side+side*14,100,9,4,'#ffb49d','stroke="none"')+g('eye',shut?p('M'+(x-9)+' 88q9 10 18 0'):waking?p('M115 91q9 -5 18 0'):['train','cheer'].includes(pose)&&side>0?p('M116 90q8 -12 17 0'):e(x,87,8.8,11.4,ink,'stroke="none"')+e(x-2,82.7,3.5,3.7,'white','stroke="none"')+e(x+3.5,90,1.6,1.6,'white','stroke="none"'))
 }).join('');
 const beak=waking?e(100,105,6,8,'#e88158'):p(asleep||ringing?'M93 97Q100 91 107 97L100 104Z':'M92 97Q100 91 108 97Q101 116 92 97Z',gold,'stroke-width="2.7"');
 const head=p('M30 81Q31 55 52 42L49 28Q64 28 78 34Q100 27 122 34Q136 28 151 28L148 43Q171 57 170 85C170 115 139 131 100 131C58 131 27 114 30 81Z',purple)+p('M38 67Q53 39 89 40','none','stroke="#c68af1" stroke-width="5"')+face+eyes+beak;
 const badge=e(100,38,10,10,gold)+p('M95 38l4 4 6-8');
 const cap=p('M44 49C18 21 74 12 100 10C127 12 178 22 156 48L142 52H57Z',pose==='boat'?cream:pose==='plane'?'#435791':violet)+p('M49 46Q100 35 151 46L152 55Q100 46 48 55Z',gold)+p('M48 55Q100 45 152 55C137 70 63 70 48 55Z',ink)+badge;
 const helmet=p('M30 96Q13 70 35 40C62 1 131 1 160 38Q180 65 170 99L151 114L145 95Q173 57 101 57Q27 57 55 96L48 114Z',gold)+p('M79 14Q69 34 74 54L88 53Q85 32 94 12Z',cream,'stroke="none"')+g('visor',p('M36 58Q100 44 164 58L158 96Q98 111 42 96Z','#68caf4','fill-opacity=".36"')+p('M54 70l12-6m0 14 21-13','none','stroke="#fff" stroke-width="5"'));
 const nightcap=p('M45 54Q56 14 113 20Q167 24 175 63L149 53Z',lilac)+star(106,34,.85)+p('M39 51Q96 33 153 50Q161 54 154 63Q99 50 43 64Q35 62 39 51Z',cream)+e(175,62,10,10,cream);
 const hat=pj?nightcap:pose==='motorbike'?helmet:['train','plane','boat'].includes(pose)?g('hat',cap):'';
 const shoe=x=>g(x<100?'shoeA':'shoeB',e(x,193,20,11,pj?light:cream)+p('M'+(x-17)+' 196h34')+p('M'+(x-5)+' 189h10'));
 const body=p('M57 128Q99 92 143 128L151 168Q148 192 100 190Q50 191 49 168Z',pj?lilac:violet)+p('M58 176Q100 183 142 176','none','stroke="'+light+'"')+
 (pj?star(76,154,1)+star(120,165,.8)+star(95,177,.6)+p('M84 131l16 12 16-12M100 143v32'):p('M77 134v14m46-14v14','none','stroke="'+cream+'" stroke-width="4"')+p('M100 169Q89 158 89 151a11 11 0 0 1 22 0Q111 158 100 169Z',gold)+e(100,151,3,3,ink));
 const bag=pose==='walk'?g('pack',r(26,114,57,67,18,blue)+r(18,140,26,36,9,gold)):pose==='bus'?p('M65 180l70-60 6 10-69 59Z',blue)+r(43,157,41,30,8,blue)+p('M46 166h34'):'';
 const belt=pose==='car'?p('M59 177l74-61 10 10-77 60Z','#6c6992')+r(63,163,14,14,3,'#ff786b'):'';
 const pillow=pose==='car'?g('pillow',p('M50 115Q28 124 48 143Q77 160 90 145Q99 129 74 126Z',blue)+p('M150 115Q172 124 152 143Q123 160 110 145Q101 129 126 126Z',blue)):'';
 const ticket='<g transform="rotate(-16 42 115)">'+r(25,88,36,50,4,gold)+r(33,95,20,14,4,cream)+p('M33 117h19m-19 8h9')+'</g>';
 const plane=p('M125 138l13-5-7-21 8-2 19 16 19-8Q194 115 190 127L153 145 143 161 135 162 137 148Z',cream)+p('M166 125l3 5m5-9 3 5');
 const buoy=e(150,149,35,35,'#ff865a')+e(150,149,17,17,cream)+p('M127 126l10 10m26 26 10 10m0-46-10 10m-26 26-10 10','none','stroke="'+cream+'" stroke-width="11"');
 const atlas=p('M76 138l31 7 25-10 30 6v39l-28-5-27 10-31-8Z',cream)+p('M107 145v40m25-50 2 40','none','stroke="#cead8c" stroke-width="2"')+p('M84 165q9-17 22-5t21-1l15-6','none','stroke="#629e87" stroke-dasharray="4 5"')+e(145,153,5,5,'#f38a63');
 const bell=p('M153 140l8-30 8 2-5 30Z',gold)+e(175,95,6,6,gold)+p('M151 109Q163 76 162 75Q191 86 190 94Q173 106 166 117Z',gold)+p('M157 73l35 20','none','stroke="'+ink+'" stroke-width="5"');
 const left=g('wingA',(['bus','check'].includes(pose)?ticket:'')+p('M57 123C30 116 18 157 35 164Q50 172 64 144Q68 130 57 123Z',pj?light:purple)+p('M37 149l4 6','none','stroke="#dbafff"'));
 const right=g('wingB',(pose==='plane'?plane:pose==='boat'?buoy:'')+p('M143 123C170 116 182 157 165 164Q150 172 136 144Q132 130 143 123Z',pj?light:purple)+p('M163 149l-4 6','none','stroke="#dbafff"'));
 if(asleep||ringing||waking){
  // The same pillow, mattress and clock anchor both sides of the wake-up.
  const flat='stroke="none"';
  const bed=g('cushion',
    r(4,140,207,36,14,'#9776df')+p('M17 165H193','none','stroke="#cebcf9"')+
    p('M10 99C9 55 -2 36 10 28Q16 23 34 29C83 18 138 21 171 28Q208 17 201 44C195 80 212 123 197 147H16Q5 143 10 99Z','#abe0f5')+
    p('M14 35Q56 41 93 33Q149 29 193 37Q188 68 194 100Q156 75 120 89Q56 65 16 100Z','#dbf5fc',flat)+
    p('M23 48l11 8m-14 21 10 2M179 47l-9 9m14 13-8 3','none','stroke="#79b8da" stroke-width="3"'));
  const sheets=g('quilt',
    p('M9 131Q20 112 68 118C115 110 177 117 200 131L209 155Q170 166 100 163Q48 164 4 155Z','#8858ce')+
    p('M18 136Q41 143 83 139Q54 151 12 145ZM112 140Q148 133 187 138L194 154Q172 142 112 140Z','#683da8',flat)+
    star(45,149,.76)+star(101,145,.51)+star(151,150,.76)+
    p('M6 133Q-1 118 21 116Q54 110 87 119Q106 122 124 117Q153 111 189 117Q206 121 201 135C162 125 118 139 88 134Q46 127 6 133Z',cream,'stroke-width="3.8"')+
    g('rubWing',p('M27 129C24 112 40 106 52 113Q67 119 60 130Q53 138 45 134Q32 138 27 129Z',purple,'stroke-width="3.6"')+
    p('M36 120l6-2','none','stroke="#d8afff" stroke-width="3.5"')));
  const clock=g('bedclock',p('M190 116l-9 14m32-14 10 14','none','stroke="#ffab56" stroke-width="6"')+e(184,81,12,9,gold)+e(216,81,12,9,gold)+e(200,102,24,24,'#ff795c')+e(200,102,18,18,cream)+p('M200 90v12l9 4')+(ringing?g('soundwaves',p('M225 86q10 13 3 23m6-28q14 17 4 34M176 87q-9 11-5 22','none','stroke="#ffcf54" stroke-width="5"')):''));
  const ginger='#f99583', stripe='#af5358', milk='#ffead5';
  const catEyes=g('catClosed',p('M149 92q-5 4-10 0m25 3q5 6 10 2M151 101l5 1-3 3Z M153 105q-5 6-9 0m9 0q3 7 8 3','none','stroke-width="2.9"'))+
    (ringing?g('catAlert',[142,169].map((x,i)=>e(x,90+i*2,8.4,9.6,'#fffef9','stroke-width="3.8"')+
       e(x-2,91+i*2,2.1,3.1,ink,flat)).join('')+
       p('M150 99q4-2 8 1l-5 4Z',ink,'stroke-width="1.8"')+
       g('catCry',p('M143 119Q141 102 154 103Q165 103 165 121Q165 127 158 126L146 125Q142 124 143 119Z','#852e46','stroke-width="3.3"')+
         p('M145 121Q151 112 162 119L162 123L146 122Z','#ff9b9c',flat))+
       p('M137 103l-18 -4m17 9-15 4M176 106l17-1m-16 6 14 6','none','stroke-width="2.8"')):'');
  const cat=g('catPillow',
    p('M125 113Q119 102 131 84L134 65Q135 60 141 64L155 74Q166 72 175 78L188 73Q196 70 193 80L189 96C201 138 137 137 125 113Z',ginger,'stroke-width="4"')+
    p('M137 80L139 70L148 78M180 82L189 78L186 89','#c75262',flat)+
    p('M132 115Q130 100 147 99Q156 93 162 99Q183 100 178 119Q155 132 132 115Z',milk,flat)+catEyes+
    p('M158 76l-1 6m8-5-2 6M177 107l8 1m-9 4 7 4','none','stroke="#af5358" stroke-width="2.8"'));
  // Draw the reclining face in its resting orientation, with its chin tucked into the quilt.
  const feathers=p('M26 84C27 51 57 37 87 38C126 37 151 60 150 90Q150 131 91 134Q26 135 26 84Z',purple)+
    p('M35 88C34 62 68 52 89 75C106 55 139 65 140 90Q141 125 88 126Q34 122 35 88Z',cream,flat);
  const closed=p('M52 88Q62 93 73 87M102 88Q112 94 123 88','none','stroke-width="5.6"')+
    p('M52 88l-3-2m74 2 3-2','none','stroke-width="3"');
  const rosy=[49,124].map(x=>e(x,100,10,5,'#ffaeac',flat)+p('M'+(x-5)+' 102l2-4m4 4 2-4','none','stroke="#e17c89" stroke-width="2"')).join('');
  // One hinge for both calls to the same beak. The tongue stays inside the lower bill.
  const bill=g('bill',g('lowerBill',
    p('M73 94Q86 88 101 94C101 104 93 113 87 113C81 113 73 104 73 94Z','#ff971e','stroke-width="3.2"')+
    p('M75 94Q87 90 99 94Q98 105 87 109Q76 105 75 94Z','#612438',flat)+
    p('M79 103Q84 99 88 101Q92 100 95 103Q92 107 87 109Q82 107 79 103Z','#ff8274',flat))+
    g('upperBill',p('M73 94Q77 87 87 87Q97 87 101 94Q102 96 99 97Q93 98 89 101Q87 103 85 101Q81 98 75 97Q72 96 73 94Z',gold,'stroke-width="3.2"')+
    p('M77 95Q87 93 97 95L87 100Z','#ff9f1c',flat)+
    p('M80 92q2-2 6-2','none','stroke="#fff2ae" stroke-width="2.2"')));
  const bubble=g('dreamBubble',
    p('M98 92C102 89 98 81 105 74C118 62 136 75 128 90C121 103 109 91 98 92Z','#b7ecfc','fill-opacity=".49" stroke="#709dc0" stroke-width="2"')+
    p('M108 78Q112 74 117 75','none','stroke="white" stroke-width="3.4"'));
  const awakeEyes=waking?g('wakeEyes',[63,112].map((x,i)=>g(i?'firstPeek':'lastPeek',
    e(x,88,10,12,ink,flat)+e(x-3,84,3.6,4,'white',flat)+e(x+3,92,2,2,cream,flat))).join('')):'';
  const expression=waking?g('wakeLids',p('M102 88Q112 94 123 88','none','stroke-width="5.6"'))+
    g('rubLid',p('M52 88Q62 93 73 87','none','stroke-width="5.6"'))+awakeEyes+bill:closed+bill+bubble;
  const restHead=g('restFace','<g transform="rotate(6 87 100)">'+feathers+
    '<g transform="translate(-1 13) scale(.85 .89)">'+nightcap+'</g>'+rosy+expression+'</g>');
  const cuddle=g('sleepHug',p('M125 120C128 102 150 105 151 117Q155 130 126 129Z',lilac,'stroke-width="3.5"')+
    p('M132 113l5-2','none','stroke="#e9cdff" stroke-width="3"'));
  // The kitten springs backwards. Each paw has a different bend and follows the spine.
  const leapingBody=ringing?g('catBody',
    g('catTail',p('M45 4C57 -4 50 -20 63 -34L64 -28Q72 -42 85 -44L82 -37L90 -38C90 -19 79 -6 73 -4L76 -1Q66 12 52 13Z',ginger)+
      p('M70 -28l10 5m-17 5 10 6M59 -7l5 4','none','stroke="'+stripe+'" stroke-width="4"')+
      p('M73 -34l8-6-2 6 8-1-2 9Z',milk,flat))+
    g('hindFar',p('M38 9Q48 16 40 32L32 47Q24 57 18 49Q15 44 22 39L23 19Z','#d56e57')+e(24,46,5,4,milk,flat))+
    g('foreFar',p('M8 12Q-16 17 -25 4L-33 -10Q-36 -17 -44 -13Q-51 -10 -46 -1Q-36 28 -8 33L8 28Z',ginger)+
      p('M-45 -4Q-48 -10 -42 -11Q-37 -13 -35 -6L-34 -2L-43 2Z',milk,flat))+
    p('M0 10Q-1 -12 12 -21L11 -27L20 -24L22 -32L29 -28L34 -35L39 -27L46 -31L48 -22L56 -24L55 -16Q67 -4 62 16Q60 26 48 27L38 22L32 26L29 21Q22 44 6 40Q-10 36 -9 16Z',ginger)+
    p('M-6 17Q4 22 14 12L24 13Q19 39 5 38Q-8 35 -6 17Z',milk,flat)+
    p('M31 -24l1 9m10-8-2 11m11-4-4 7','none','stroke="'+stripe+'" stroke-width="4.5"')+
    g('hindNear',p('M42 11Q35 25 47 35L53 51Q55 60 64 58Q71 55 66 47L58 26Q66 18 62 5',ginger)+
      p('M54 48l10-4q8 11-1 12q-5 2-9-8Z',milk,flat)+p('M48 28l7-4','none','stroke="'+stripe+'"'))+
    g('foreNear',p('M10 34Q11 19 22 9Q30 -2 37 6Q44 14 34 20L27 26Q23 39 15 39',ginger)+
      p('M25 11Q32 0 37 11Q40 16 32 19Z',milk,flat))) : '';
  const accents=ringing?g('catShock',
    g('flashCrown',p('M-15 -39L-26 -55L-11 -50L-7 -66L2 -51L15 -61L10 -40Z',gold,'stroke-width="3.5"'))+
    g('catJolt',p('M-42 -31L-50 -20L-59 -29L-63 -13M-46 14L-58 18L-53 29L-68 31','none','stroke="'+ink+'" stroke-width="8"')+
      p('M-42 -31L-50 -20L-59 -29L-63 -13M-46 14L-58 18L-53 29L-68 31','none','stroke="#ffdb68" stroke-width="4"'))+
    g('catDrops',p('M-28 -10Q-48 -30 -47 -14Q-47 -5 -28 -10ZM-26 0Q-47 -2 -39 8Q-35 14 -26 0ZM23 -15Q23 -34 33 -27Q39 -19 23 -15Z','#73defc','stroke-width="2.6"'))):'';
  const kitty=g('kitty',g('catArc',leapingBody+g('catTilt','<g transform="translate(-158 -96)">'+cat+'</g>')+accents));
  const sleepy=g('curled',restHead);
  const letters=asleep?g('sleepLetters',[[139,12,.69],[158,3,.85],[182,-9,1.1]].map(([x,y,k])=>
    '<g transform="translate('+x+' '+y+') scale('+k+')">'+g('sleepZ',
      p('M0 0H14L0 17H14','none','stroke-width="9"')+
      p('M0 0H14L0 17H14','none','stroke="#fff4dc" stroke-width="4.5"'))+'</g>').join('')):'';
  let surprise='';
  if(ringing){
   // A seated pose, anchored at the hips and always behind the folded duvet.
   const pajama=p('M56 104Q37 120 39 151H158Q163 124 143 104Z',light)+p('M73 115L98 142L125 115M98 142V150')+star(61,135,.83)+star(134,135,.83);
   const arm=p('M51 124Q40 107 23 97Q8 89 9 105Q11 127 34 141Q43 145 52 137',lilac)+p('M17 109L25 118','none','stroke="#e7cdff" stroke-width="4"');
   const wings=g('startledWing',arm)+'<g transform="translate(200 0) scale(-1 1)">'+g('startledWing',arm)+'</g>';
   // The whites stay empty. Each contour uses a slightly different hand-drawn loop.
   const shockEyes=[68,132].map((x,i)=>'<g transform="translate('+x+' '+(i?80:83)+') rotate('+(i?9:-12)+')" stroke="#211624">'+
    e(0,0,14,14.6,'#fffef9','stroke-width="3.2"')+
    p('M-12 10C-21 3-15-18 1-16S20 2 11 12S-10 18-15 5M-9-7C1-19 14-8 11 3S-8 16-11 4Q-12-4-7-9','none','stroke-width="1.8"')+'</g>').join('');
   const cheeks=[53,147].map(x=>e(x,102,12,5,'#ffb5b7','stroke="none"')+
    p('M'+(x-6)+' 105l3-6m3 6 3-6m3 6 3-6','none','stroke="#e27884" stroke-width="1.7"')).join('');
   const mouth=p('M80 120C78 115 81 107 86 104Q92 102 96 100Q101 96 107 100C118 100 124 111 122 120Q121 124 116 123Q98 121 85 123Q81 124 80 120Z','#f7a0a7','stroke="#643047" stroke-width="2.8"')+
    p('M85 116Q90 108 98 111Q108 107 117 116','none','stroke="#ffcbbe" stroke-width="2.5"');
   const mask=p('M37 84C37 53 77 44 100 66C122 43 164 54 163 84C164 115 135 129 100 129C66 129 36 114 37 84Z',cream,'stroke="none"');
   const plumage=p('M29 82Q31 32 99 32Q169 30 171 82Q173 129 100 132Q27 130 29 82Z',purple);
   // Short tapered pen strokes hug the cap, cheeks, wings and pajama seams.
   function hatch(points){
    return points.map(([x,y,length,slant=0,w=2.7])=>p('M'+x+' '+y+'l'+(slant+w/2)+' '+(length*.44)+' '+(-w/2)+' '+(length*.56)+' '+(-w/2)+' '+(-length*.41)+'Z','#291836','stroke="none"')).join('')
   }
   const edges=[[42,31,32,-2],[48,23,23,-1],[54,24,15,1],[59,18,14],[72,16,11],[80,12,18],[94,11,14],[110,13,13],[121,14,19],[133,18,18],[144,24,20],[152,27,28],[159,35,25],[166,41,19],[26,62,23],[31,56,35],[35,67,14],[23,78,16],[32,91,19],[39,98,18],[44,108,14],[49,115,14],[165,66,20],[170,57,32],[175,64,16],[177,81,16],[168,88,21],[161,97,22],[156,107,17],[150,115,14]];
   const seams=[[7,91,25],[12,98,23],[17,112,19],[22,119,14],[28,126,16],[34,128,21],[40,133,15],[46,130,19],[54,133,12],[66,128,12],[75,128,10]];
   const ticks=points=>g('shockInk',hatch(points))+g('shockInk echo',hatch(points.filter((_,i)=>i%2===0).map(([x,y,l])=>[x+3,y-4,l*.84,-1,1.9])));
   const faceNow=g('shockFace',plumage+mask+hat+cheeks+shockEyes+mouth+ticks(edges));
   surprise=g('sit',g('shiver',pajama+wings+faceNow+ticks([...seams,...seams.map(([x,y,l])=>[200-x,y,l])])));
   surprise+=g('lap',p('M25 151Q29 135 47 136C80 132 118 140 148 134Q185 128 198 155Q111 166 27 157Z','#8954d3')+
    p('M28 145Q34 130 50 130Q87 135 142 130Q174 124 183 141Q158 137 139 142Q87 149 47 141Q37 140 28 145Z',cream,'stroke-width="3"')+star(66,152,.72)+star(134,151,.72));
  }
  return '<svg class="owl bed '+pose+'" viewBox="-6 -16 250 206" aria-hidden="true" stroke="'+ink+'" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">'+
    g('bedCamera',bed+sleepy+surprise+kitty+sheets+cuddle+clock+letters)+'</svg>'
 }
 return '<svg class="owl '+pose+'" viewBox="0 0 206 218" aria-hidden="true" stroke="'+ink+'" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">'+
 e(100,201,59,7,'#372144','stroke="none" opacity=".24"')+g('lift',shoe(75)+shoe(125)+g('torso',(pose==='walk'?bag:'')+body+(pose==='bus'?bag:'')+belt+g('head',head+hat)+pillow+(left+right)+(pose==='walk'?g('atlas',atlas):'')))+'</svg>'
}
function replay(el){
 const art=el.querySelector('svg');if(!art||!motion||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 for(const a of art.getAnimations({subtree:true})){a.cancel();a.play()}
 if(!art.matches('.bed,.tripOwl'))art.animate([{transform:'translateY(0)'},{transform:'translateY(-5%)',offset:.42},{transform:'translateY(0)'}],{duration:350,easing:'ease-out'})
}
