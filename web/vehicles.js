// Original moving miniature vehicles. Each is drawn facing the direction of travel.
const wheel=(x,r=5)=>'<g stroke="#1a122e" stroke-width="2"><circle cx="'+x+'" cy="32" r="'+r+'" fill="#675981"/><circle cx="'+x+'" cy="32" r="1.8" fill="#fff3d8" stroke="none"/></g>';
const windows=(n,x,y,w,h,gap=3)=>Array.from({length:n},(_,i)=>'<rect fill="#ffd776" rx="1.6" x="'+(x+(w+gap)*i)+'" y="'+y+'" width="'+w+'" height="'+h+'" stroke-width="1.3"/>').join('');
const miniature=[
'<g fill="#bfa5ff"><path d="M2 32V17q0-4 4-4h60q7 0 10 4l9 10q3 6-4 6H4Z"/><path d="M3 28h81M42 14v18" fill="none"/><path d="M18 12 27 6h-9m-4 0h17" fill="none"/>'+windows(3,6,17,7,8)+windows(2,47,17,7,8)+'<path d="M68 17h6l7 8H68Z" fill="#ffe597"/><path d="M33 32V17h6v15m17 0V17h7v15" fill="#8b6fce"/><path d="M9 35h9m10 0h7m15 0h8m12 0h8" stroke-width="3"/></g>',
'<path d="M15 32V15q0-5 5-5h48q5 0 6 5l3 16h-3v2H16Z" fill="#bfa5ff"/>'+windows(4,19,14,8,10)+'<path d="M64 14h8l2 10H64Z" fill="#ffe18c"/><path d="M16 28H75" stroke="#6e53ad"/>'+wheel(27)+wheel(64),
'<path d="M19 30v-6l8-3 10-10h14q5 0 13 10l9 4 2 7H19Z" fill="#bda3ff"/><path d="M33 21l6-7h7v7zm16-7h3l8 7H49Z" fill="#ffdc7c"/><path d="M69 26h4" stroke="#ffe98c"/>'+wheel(31)+wheel(62),
wheel(28,7)+wheel(61,7)+'<path d="M28 32l12-11h13l-8 11H28m33 0L52 15h-5" fill="#ffa950" stroke-width="3"/><path d="M23 20h12l3 4H26Z" fill="#ffc97c"/><path d="M45 32l-7-11 4-9 6 6h6" stroke="#c29dfd" stroke-width="5" fill="none"/><circle cx="44" cy="7" r="6" fill="#c9afff"/><path d="M44 6h6" stroke-width="2.7"/>',
'<path d="M9 9h8l9 10h13L29 3h8l20 16h15q7 0 10 6-3 4-11 4H23q-8 0-10-7Z" fill="#cab6ff"/>'+windows(5,31,22,4,4)+'<path d="M49 27 32 38h9l22-11" fill="#9977d8"/><path d="M71 21h7" stroke="#ffe974" stroke-width="3"/>',
'<path d="M26 24V12h29v5h11v8M31 12V5h7v7m5 0V7h7v5" fill="#cfadff"/>'+windows(4,30,17,5,5)+'<path d="M11 24h66L66 35H21Z" fill="#ae8bfa"/><path d="M12 36q6-4 12 0t12 0 12 0 12 0 12 0" stroke="#77c7ff" fill="none" stroke-width="3"/>',
'<g stroke="#dcc4ff" stroke-width="4" fill="none"><path class="leg" d="M43 22l-4 10-6 4"/><path class="leg back" d="M43 22l7 6 2 9"/><path d="M43 22l3-10 5 6 5 1m-11-6-7 2-5 6"/><path d="M43 22l3-9" stroke-width="8"/></g><circle cx="48" cy="6" r="5.5" fill="#ffda85"/>'
];
window.rideSvg=i=>'<svg aria-hidden="true" viewBox="0 0 88 42" stroke="#201337" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+miniature[i]+'</svg>';
