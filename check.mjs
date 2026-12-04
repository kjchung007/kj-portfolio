import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const nodes=new Map();
const context={clearRect(){},save(){},restore(){},scale(){},rotate(){},translate(){},drawImage(){},fillRect(){},strokeRect(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},fill(){},fillText(){},ellipse(){},setTransform(){},getImageData:()=>({data:new Uint8Array(1141*1378*4).fill(255)})};
function node(id){if(!nodes.has(id))nodes.set(id,{hidden:false,style:{},classList:{add(){},toggle(){}},dataset:{},isConnected:true,setAttribute(n,v){this[n]=v},getContext:()=>context,getBoundingClientRect:()=>({width:1280,height:720,left:0,top:0}),addEventListener(n,f){this[n]=f},focus(){},remove(){},querySelectorAll:()=>[],showModal(){this.open=true},close(){this.open=false;this.closeEvent?.()},setPointerCapture(){}});return nodes.get(id);}
const panel=node('#panel');panel.addEventListener=(n,f)=>{if(n==='close')panel.closeEvent=f;else panel[n]=f;};
let callback;
const window={addEventListener(n,f){this[n]=f;}};
const sandbox={console,window,document:{querySelector:node,querySelectorAll:()=>[],createElement:()=>node('offscreen'),addEventListener(){},body:node('body')},Image:class{width=1141;height=1378;decode(){return Promise.resolve()}},ResizeObserver:class{constructor(cb){this.cb=cb}observe(){this.cb()}},devicePixelRatio:1,matchMedia:()=>({matches:true}),requestAnimationFrame:f=>callback=f,Uint8Array,Math};
vm.createContext(sandbox);for(const f of ['costumes.js','education.js','plane-frames.js','plane-windows.js','travel-frames.js','journey.js','app.js'])vm.runInContext(fs.readFileSync('dist/'+f,'utf8'),sandbox);await new Promise(r=>setImmediate(r));
assert.equal(window.townDebug.state().ready,true);
let t=0;const advance=n=>{for(let i=0;i<n;i++)callback(t+=50)};
advance(200);assert.equal(window.townDebug.state().sleeping,false,'awake before timeout');advance(50);assert.equal(window.townDebug.state().sleeping,true,'nap after inactivity');
const key=k=>window.keydown({key:k,preventDefault(){},target:{tagName:'CANVAS'}});
key('ArrowRight');advance(2);assert.equal(window.townDebug.state().sleeping,false,'input wakes mascot');assert.ok(window.townDebug.state().walkDistance>0);window.keyup({key:'ArrowRight'});
window.townDebug.showProject('look');key('ArrowDown');assert.equal(window.townDebug.state().modal,false,'Down exits shop');
window.townDebug.showMap();key('ArrowDown');assert.equal(window.townDebug.state().modal,true,'Down preserves map scrolling');panel.close();
for(const [x,id,district] of [[510,'secondary','Secondary school'],[1555,'stpm','STPM · 2022']]){window.townDebug.go(x,id);advance(700);assert.equal(window.townDebug.state().modal,true);assert.equal(window.townDebug.state().near,id);assert.equal(window.townDebug.state().district,district);assert.match(node('#panel-body').innerHTML,/panel-title/);if(id==='secondary'){assert.equal(window.townDebug.state().costume,'secondary');assert.match(node('#panel-body').innerHTML,/Additional Mathematics/);}if(id==='stpm'){assert.equal(window.townDebug.state().costume,'stpm');assert.match(node('#panel-body').innerHTML,/2.83/);assert.match(node('#panel-body').innerHTML,/Mathematics \(M\)/);}key('ArrowDown');assert.equal(window.townDebug.state().modal,false);}
window.townDebug.go(3374,'flight');advance(215);assert.ok(['boarding','takeoff','cruise'].includes(window.townDebug.state().flight));assert.equal(window.townDebug.state().costume,null,'school uniform removed before boarding');advance(100);assert.equal(window.townDebug.state().hasFlown,true);assert.equal(window.townDebug.state().flight,'idle');assert.ok(window.townDebug.state().player>4024);
for(const [x,id,district] of [[7196,'kuching','Kuching waterfront'],[8136,'university','Toward university'],[8313,'pak-kopi','Toward university'],[8521,'soy','Project town'],[9353,'studio','Rainforest'],[10138,'look','Seafront']]){window.townDebug.go(x,id);advance(1000);assert.equal(window.townDebug.state().modal,true,id);assert.equal(window.townDebug.state().near,id);assert.equal(window.townDebug.state().district,district);key('ArrowDown');assert.equal(window.townDebug.state().modal,false);}
window.townDebug.go(-900);advance(2200);assert.equal(window.townDebug.state().player,50);
window.townDebug.go(99999);advance(2200);assert.equal(window.townDebug.state().player,10328);
window.townDebug.showMap();assert.match(node('#panel-body').innerHTML,/data-go="look"/);
for(const f of ['index.html','style.css','app.js','education.js','costumes.js','journey.js','plane-frames.js','assets/plane-sheet.png','assets/sandakan-airport.png','assets/kuching-arrival.png','assets/flight-sky.png','assets/sandakan.png','assets/school-years.png','assets/school-years-named.png','assets/penguin-secondary.png','assets/penguin-stpm.png','assets/penguin.png','assets/Chung-Kai-Jian-Resume.pdf'])assert.ok(fs.existsSync('dist/'+f));
// Validate the cinematic independently at normal speed, including exact cruise duration and skip.
let landed=0,finished=0;const NormalFlight=vm.runInContext('PlaneJourney',sandbox);const sequence=new NormalFlight({onLanding:()=>landed++,onFinish:()=>finished++});sequence.start();sequence.update(4.2);assert.equal(sequence.stage,'cruise');sequence.update(3.59);assert.equal(sequence.stage,'cruise');sequence.update(.02);assert.equal(sequence.stage,'landing');sequence.update(5);assert.equal(sequence.active,false);assert.equal(landed,1);assert.equal(finished,1);sequence.start();sequence.skip();assert.equal(finished,2);
const pose=vm.runInContext('boardingPose',sandbox);assert.equal(pose(0).lift,0);assert.equal(pose(.5).opacity,1);assert.ok(pose(.7).lift>60);assert.equal(pose(1).opacity,0,'penguin disappears only after reaching doorway');assert.ok(pose(.82).x>pose(.18).x,'stairs progress toward the door');
vm.runInContext("region='sandakan';flight.hasFlown=false;player=BOARDING_X-100;",sandbox);panel.close();window.townDebug.go(7196,'kuching');advance(700);assert.equal(window.townDebug.state().hasFlown,true);assert.equal(window.townDebug.state().near,'kuching');assert.equal(window.townDebug.state().modal,true,'queued destination resumes after first flight');

// Return trips must board from the destination airport and keep the destination queued.
panel.close();window.townDebug.go(510,'secondary');advance(1300);
assert.equal(window.townDebug.state().region,'sandakan');
assert.equal(window.townDebug.state().near,'secondary');
assert.equal(window.townDebug.state().direction,-1,'return plane faces Sandakan');
key('ArrowDown');
// Walking and dragging cannot cross the regional boundary.
vm.runInContext("player=KUCHING_AIRPORT_START-51;target=null;boardingArmed=false;",sandbox);
key('ArrowRight');advance(100);window.keyup({key:'ArrowRight'});
assert.equal(window.townDebug.state().region,'sandakan');
assert.equal(window.townDebug.state().player,4134);
const canvas=node('#town');canvas.pointerdown({pointerId:1,clientX:100,clientY:500});canvas.pointermove({clientX:-9000});canvas.pointerup({clientX:-9000});
assert.equal(window.townDebug.state().player,4134,'drag stays in Sandakan');
// Approaching either parked plane automatically boards; no immediate rebound after arrival.
vm.runInContext("player=BOARDING_X-20;boardingArmed=true;target=null;",sandbox);
key('ArrowRight');advance(2);window.keyup({key:'ArrowRight'});
assert.equal(window.townDebug.state().flight,'boarding');advance(60);
assert.equal(window.townDebug.state().region,'kuching');assert.equal(window.townDebug.state().flight,'idle');
advance(40);assert.equal(window.townDebug.state().region,'kuching','arrival does not auto-reboard');
key('ArrowLeft');advance(15);window.keyup({key:'ArrowLeft'});
assert.notEqual(window.townDebug.state().flight,'idle','walking back to plane boards automatically');advance(60);
assert.equal(window.townDebug.state().region,'sandakan');assert.equal(window.townDebug.state().direction,-1);
// Passenger identities and windows stay fixed across airborne updates.
const calls=[];context.drawImage=(...args)=>calls.push(args);
vm.runInContext("flight.start('sandakan');flight.stage='cruise';flight.elapsed=0;",sandbox);
advance(1);const snapshot=()=>calls.filter(a=>a[0].src==='assets/plane-sheet.png'&&a[1]===15).map(a=>a.slice(1,5));
const first=snapshot();calls.length=0;advance(1);assert.deepEqual(snapshot(),first,'same aircraft frame on successive cruise renders');
assert.ok(first.length>0,'aircraft actually rendered');
vm.runInContext('flight.skip()',sandbox);
const exit=vm.runInContext('disembarkPose',sandbox);
assert.equal(exit(1,1).x,365);assert.equal(exit(1,-1).x,-365);
console.log('PASS: both flight directions, automatic stairs and exit, fixed cruise cabin, no immediate reboarding, regional walking/drag bounds, queued map destinations, 3.6-second cruise, skip, school outfits, nap and shop controls.');
