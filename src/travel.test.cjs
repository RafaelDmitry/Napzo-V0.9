const assert = require('node:assert/strict');
const vm = require('node:vm');
const read = file => require('node:fs').readFileSync('web/' + file, 'utf8');
const ctx = vm.createContext({snoozeUntil:0});
const run = code => vm.runInContext(code, ctx);
for (const f of ['travel-owl.js', 'owl.js', 'zozo.js']) run(read(f));
const actions = {
  train:'saluting', bus:'busPass', car:'cushionLeft', motorbike:'visorPane',
  plane:'paperPlane', boat:'waveFront', walk:'mapFold'
};
const css = read('travel-owl.css');
assert.doesNotMatch(css, /infinite/);
assert.deepEqual([...run('outfits')], Object.keys(actions));
for (const [index, [mode, action]] of Object.entries(actions).entries()) {
  const pose = run('poseFor('+index+',"")');
  assert.equal(pose,mode);
  const svg = ctx.owl(pose);
  assert(svg.includes('class="tripOwl '+mode+'"'));
  assert(svg.includes('class="'+action+'"'));
  assert(css.includes('.tripOwl.'+mode+' .'+action+'{'));
  assert(!/NaN|undefined/.test(svg));
  for(const phase of ['wait','active','near','ring']){
    const frame = run('poseFor('+index+',"'+phase+'")');
    assert.equal(frame,phase==='ring'?'ringing':'sleeping');
    assert(ctx.owl(frame).includes('class="owl bed '+frame+'"'));
  }
  ctx.snoozeUntil=1;
  assert.equal(run('poseFor('+index+',"ring")'),'sleeping');
  ctx.snoozeUntil=0;
}
for(const [,name] of css.matchAll(/animation-name:([\w-]+)/g)){
  if(name!=='none')assert(css.includes('@keyframes '+name+'{'),name);
}
assert(read('ticket.css').includes('prefers-reduced-motion:reduce'));
run('vectorOwl=false');
assert.equal(run('poseFor(3,"near")'),'waking');
console.log('Zozo: seven travel gestures, pajamas, alarm, snooze and classic mode passed');
const sleep = ctx.owl('sleeping');
const alarm = ctx.owl('ringing');
for(const part of ['restFace','catPillow','dreamBubble','sleepHug','quilt','bedclock']){
  assert(sleep.includes('class="'+part+'"'));
  assert(alarm.includes('class="'+part+'"'));
}
assert(!sleep.includes('class="shockFace"'));
assert(alarm.includes('class="shockFace"'));
assert(alarm.includes('class="shockInk"'));
assert(read('app.js').includes('#zozo-sleep'));
assert(read('journey9.css').includes('.still .bed .dreamBubble{display:none}'));
console.log('Zozo: sleep, cat pillow, reduced motion and wake-up scene passed');
const wake = ctx.owl('waking');
const bedCSS = read('journey9.css');
assert.match(wake,/class="owl bed waking"/);
for(const element of ['wakeEyes','rubWing','firstPeek','lastPeek']){
  assert(wake.includes('class="'+element+'"'));
}
for(const part of ['bill','upperBill','lowerBill']){
  for(const pose of [sleep,wake]) assert(pose.includes('class="'+part+'"'));
}
for(const pose of [sleep,wake,alarm]){
  assert.equal((pose.match(/class="catPillow"/g)||[]).length,1);
  assert.equal((pose.match(/class="sleepZ"/g)||[]).length,pose===sleep ? 3 : 0);
  assert(!/NaN|undefined/.test(pose));
}
for(const element of ['catShock','flashCrown','catDrops','catJolt','catArc','bedCamera','catBody','catAlert','foreFar','foreNear','hindNear','hindFar','catTail']){
  assert(alarm.includes('class="'+element+'"'));
}
assert(!bedCSS.includes('tuckCat'));
assert(!alarm.includes('landingShadow'));
assert.match(bedCSS,/\.owl\.bed\.ringing\{[^}]*overflow:hidden/);
assert.match(bedCSS,/\.bed\.ringing \.kitty\{transform:translateX\(340px\);animation:catExit/);
const exit = bedCSS.match(/@keyframes catExit\{([\s\S]*?)\n\}/)[1];
assert.match(exit,/100%\{transform:translateX\(340px\)\}/);
assert.doesNotMatch(exit,/opacity|visibility/);
const camera = bedCSS.match(/@keyframes alarmCamera\{([\s\S]*?)\n\}/)[1];
assert.match(camera,/translate\(/);
for(const [,scale] of camera.matchAll(/scale\(([\d.]+)\)/g)) assert(Number(scale)>=.96 && Number(scale)<=1);
assert(read('app.js').includes('#zozo-wake'));
console.log('Zozo: ordered sleep letters, shared beak, close camera and cat exit passed');
