const $ = (s) => document.querySelector(s);
const projects = [
 {id:'pak-kopi',name:'Pak Kopi',place:'Old town · Coffee shop',x:105,door:420,crop:'left 48%',status:'Hosted proposal · Awaiting business adoption',intro:'Coffee ordering, from customer to counter.',description:'A platform for a coffee business, connecting a customer ordering PWA with staff workflows and an admin management system.',contribution:'I researched the business, planned the experience, directed AI-assisted implementation, reviewed changes and tested the ordering and management workflows.',features:'Menu browsing and orders, staff order handling, and administration for menus, promotions, campaigns, branches and accounts. Built with Supabase, a HitPay integration and Vercel hosting.',tags:['Ordering PWA','Supabase','HitPay','Vercel']},
 {id:'soy',name:'SOY Crochet',place:'Old town · Yarn shop',x:313,door:410,crop:'15% 48%',status:'Business website',intro:'A little website for things made with love.',description:'A website for my mother’s crochet business, showing her creations and the person behind them.',contribution:'I created a visual story around her work, bringing together product showcases, making-of videos and a clear path to ordering through WhatsApp.',features:'A scroll-led product story with crochet bags, charms, responsive layouts and an accessible reduced-motion presentation.',tags:['TypeScript','Product storytelling','Responsive design']},
 {id:'studio',name:'Kai’s Studio',place:'Rainforest · Builder’s cabin',x:1145,door:412,crop:'55% 48%',status:'About the builder',intro:'Curiosity goes a long way.',description:'I’m Chung Kai Jian, a Computer Science graduate from UNIMAS, based in Sandakan, Sabah. I enjoy making useful web and mobile products.',contribution:'I research user needs and visual references, plan workflows, work with AI coding tools, review changes and test the experience.',features:'My foundation includes Java, MySQL, JavaScript, React, HTML and CSS. I use Codex, Claude Code and Lovable frequently, and keep experimenting with tools and workflows.',tags:['UNIMAS · CGPA 3.74','English & Mandarin','AI-assisted development']},
 {id:'look',name:'Look',place:'Seafront · Receipt studio',x:1930,door:480,crop:'right 56%',status:'In development · App Store release planned',intro:'Shared meals. Simpler splits.',description:'An AI receipt-scanning and bill-splitting app inspired by the everyday expense challenges I experienced at university.',contribution:'I researched similar apps and interface references, planned user-friendly screens, integrated an image-recognition API to extract receipt fields, and used Supabase for storage.',features:'AI receipt scanning, a calendar of expense records, and a split-records tab that tracks who owes you and whom you owe. The app is not publicly released yet.',tags:['React Native','AI image recognition','Supabase','Bill splitting']}
];
projects.forEach(p=>p.x+=PROJECT_START);
projects.unshift(...EDUCATION_STOPS.map(p=>({...p,x:p.x+(p.x>=4024?2172:0)})));
projects.splice(3,0,{id:'return-flight',name:'Fly back to Sandakan',place:'Kuching · Return boarding gate',x:RETURN_BOARDING_X,door:440,kind:'flight'});
// Append future artwork sections here; the original Sandakan image stays untouched.
const roadSegments=[{id:'school-years',src:'assets/school-years-named.png',width:SCHOOL_WIDTH,districts:[{start:0,name:'Secondary school'},{start:1030,name:'STPM · 2022'},{start:1830,name:'Toward the airport'}]},{id:'airport',src:'assets/sandakan-airport-v2.png',width:2172,blend:ROUTE_BLEND,districts:[{start:0,name:'Sandakan airport'}]},{id:'kuching-airport',src:'assets/kuching-airport.png',width:2172,districts:[{start:0,name:'Kuching airport'}]},{id:'kuching',src:'assets/kuching-arrival.png',width:2172,blend:ROUTE_BLEND,districts:[{start:0,name:'Kuching · Arrival'},{start:850,name:'Kuching waterfront'},{start:1780,name:'Toward university'}]},{id:'sandakan',src:'assets/sandakan.png',width:2172,blend:ROUTE_BLEND,districts:[{start:0,name:'Project town'},{start:730,name:'Rainforest'},{start:1370,name:'Seafront'}]}];
let roadOffset=0;for(const segment of roadSegments){roadOffset-=segment.blend||0;segment.x=roadOffset;roadOffset+=segment.width;segment.image=new Image();segment.image.src=segment.src;}
const WORLD_WIDTH=roadOffset,WORLD_HEIGHT=724,WALK_MIN=50,WALK_MAX=WORLD_WIDTH-52;
let region='sandakan',boardingArmed=true;
function regionOf(x){return x<KUCHING_AIRPORT_START?'sandakan':'kuching';}
function regionBounds(){return region==='sandakan'?[WALK_MIN,KUCHING_AIRPORT_START-50]:[KUCHING_AIRPORT_START+50,WALK_MAX];}
function clampWalk(x){const [min,max]=regionBounds();return bound(x,min,max);}
function clampCamera(x){const min=region==='sandakan'?0:KUCHING_AIRPORT_START,max=region==='sandakan'?KUCHING_AIRPORT_START:WORLD_WIDTH;return bound(x,min,Math.max(min,max-W/scale));}
function regionName(value){return value==='sandakan'?'Sandakan':'Kuching';}
function districtAt(x){const segment=roadSegments.find(s=>x>=s.x&&x<s.x+s.width)||roadSegments.at(-1);return [...segment.districts].reverse().find(d=>x-segment.x>=d.start)?.name||segment.id;}
const canvas=$('#town'),ctx=canvas.getContext('2d'),world=$('#world');
const bg=new Image(),sheet=new Image(),nap=new Image();bg.src='assets/sandakan.png';sheet.src='assets/penguin.png';nap.src='assets/penguin-nap.png';
const uniforms={secondary:new Image(),stpm:new Image()};uniforms.secondary.src='assets/penguin-secondary.png';uniforms.stpm.src='assets/penguin-stpm.png';
function costumeAt(x){return x<1030?'secondary':x<AIRPORT_START?'stpm':null;}
let napBounds=null;
const NAP_AFTER=12;let lastActivity=0,walkDistance=0,sleeping=false;
function wake(){lastActivity=time;sleeping=false;}
for(const event of ['pointerdown','pointermove','keydown','wheel'])document.addEventListener(event,wake,{passive:true,capture:true});
let ready=false,W=0,H=0,scale=1,baseScale=1,viewOffsetY=0,camera=0,player=window.location?.hash==='#airport'?BOARDING_X-90:300,target=null,heading=1,moving=false,near=null,last=0,time=0,frames=[],modal=false,arrive=null,drag=null;
const keys=new Set();const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const aircraft=new Image(),sky=new Image(),travelArt=new Image();travelArt.src='assets/travel-accessories.png';aircraft.src='assets/plane-sheet.png';sky.src='assets/flight-sky.png';
let afterFlight=null;
const flight=new PlaneJourney({reduced,onLanding:()=>{
 region=flight.destination;player=airportX(region);camera=clampCamera(player-W/scale*.5);
},onFinish:()=>{
 region=flight.destination;player=airportX(region)+flight.direction*365;heading=flight.direction;
 boardingArmed=false;wake();
 $('#status').textContent=`Landed in ${regionName(region)}. Walk ${region==='kuching'?'right toward the waterfront':'left toward your schools'}, or return to the plane to fly back.`;
 $('#arrival-message').textContent=`Welcome to ${regionName(region)}. Your journey continues here.`;
 $('#arrival-message').hidden=false;$('#arrival-message').dataset.until=String(time+7);
 if(afterFlight){const next=afterFlight;afterFlight=null;go(next.x,next.id);}
}});

const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
function resize(){const r=world.getBoundingClientRect();W=r.width;H=r.height;const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0);ctx.imageSmoothingEnabled=false;baseScale=Math.max(H/WORLD_HEIGHT,W/WORLD_WIDTH);scale=Math.abs(player-airportX(region))<600?Math.min(baseScale,W/820):baseScale;viewOffsetY=H*574/724-574*scale;camera=clampCamera(player-W/scale*.46);}
new ResizeObserver(resize).observe(world);
function sliceFrames(){
// Measured opaque-character rectangles: the generated sheet is NOT a uniform grid.
const bounds=[
[[70,35,214,178],[243,35,385,178],[415,36,556,178],[585,36,728,179],[756,35,900,178],[928,35,1071,178]],
[[70,199,214,346],[242,203,385,347],[413,199,556,346],[585,203,728,347],[756,203,900,346],[928,199,1071,346]],
[[70,369,214,508],[243,369,384,508],[414,369,554,508],[586,369,727,508],[757,369,898,508],[928,369,1071,508]],
[[70,531,214,674],[242,531,385,674],[413,531,556,674],[585,531,728,675],[756,531,899,674],[928,530,1071,674]],
[[69,695,203,839],[245,695,377,840],[417,696,548,840],[588,696,720,840],[759,696,890,839],[930,696,1062,839]],
[[69,861,208,1010],[245,858,380,1009],[417,862,552,1010],[588,862,722,1010],[760,858,895,1010],[930,862,1066,1010]],
[[78,1028,213,1175],[251,1027,385,1174],[422,1028,555,1175],[593,1028,726,1175],[766,1028,898,1175],[937,1028,1070,1175]],
[[76,1194,213,1343],[248,1194,384,1344],[418,1195,555,1344],[591,1195,726,1344],[761,1194,898,1342],[933,1194,1071,1344]]];
frames=bounds.map(row=>row.map(([x,y,right,bottom])=>({x,y,w:right-x,h:bottom-y})));
const c=document.createElement('canvas');c.width=nap.width;c.height=nap.height;const g=c.getContext('2d');g.drawImage(nap,0,0);const data=g.getImageData(0,0,c.width,c.height).data;let left=c.width,top=c.height,right=0,bottom=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){if(data[(y*c.width+x)*4+3]>150){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}}napBounds={x:left,y:top,w:right-left+1,h:bottom-top+1};}
Promise.all([bg.decode(),sheet.decode(),nap.decode(),aircraft.decode(),sky.decode(),travelArt.decode(),...roadSegments.map(s=>s.image.decode()),...Object.values(uniforms).map(i=>i.decode())]).then(()=>{sliceFrames();ready=true;$('#loading').remove();if(window.location?.hash==='#airport')dismiss();resize();requestAnimationFrame(tick);}).catch(()=>{$('#loading').innerHTML='<p>The town artwork could not load.</p><button onclick="location.reload()">Try again</button>';});
function dismiss(){ $('#welcome').classList.add('dismissed'); }
function go(x,id=null){if(flight.active)return;if(regionOf(x)!==region){afterFlight={x,id};x=gateX(region);id=region==='sandakan'?'flight':'return-flight';}wake();dismiss();target=clampWalk(x);arrive=id;keys.clear();if(modal)closePanel();canvas.focus({preventScroll:true});}
function nearest(){return projects.find(p=>Math.abs(player-p.x)<110)||null;}
function tick(t){const elapsed=(t-last)/1000||0,dt=Math.min(elapsed,.05);last=t;time+=dt;flight.update(Math.min(elapsed,.25));document.body.classList.toggle('flying',flight.active);$('#skip-flight').hidden=!flight.active;$('#flight-caption').hidden=!flight.active;if(flight.active){$('#flight-caption').textContent=({boarding:`Boarding · ${regionName(flight.origin)} → ${regionName(flight.destination)}`,takeoff:`Leaving ${regionName(flight.origin)}`,cruise:`${regionName(flight.origin)} → ${regionName(flight.destination)}`,landing:`Hello, ${regionName(flight.destination)}`,disembark:'Walking down the stairs',turn:'Ready for the next journey'})[flight.stage];$('#enter').hidden=true;$('#district').textContent=flight.stage==='cruise'?'Above Borneo':['landing','disembark','turn'].includes(flight.stage)?`${regionName(flight.destination)} arrival`:`${regionName(flight.origin)} airport`;moving=false;sleeping=false;updateTravelView(dt);draw();requestAnimationFrame(tick);return;}if(!$('#arrival-message').hidden&&time>Number($('#arrival-message').dataset.until))$('#arrival-message').hidden=true;let dir=0;if(!modal){if(keys.has('ArrowLeft')||keys.has('a'))dir=-1;if(keys.has('ArrowRight')||keys.has('d'))dir=1;if(dir){target=null;arrive=null;}else if(target!==null){const dist=target-player;if(Math.abs(dist)<4){player=target;target=null;if(arrive){const id=arrive;arrive=null;showProject(id);}}else dir=Math.sign(dist);}}moving=!!dir&&!modal;if(moving){heading=dir;const oldPlayer=player;player=clampWalk(player+dir*Math.min(170*dt,target===null?Infinity:Math.abs(target-player)));walkDistance+=Math.abs(player-oldPlayer);wake();dismiss();}updateTravelView(dt);near=nearest();$('#enter').hidden=!near||modal;document.body.classList.toggle('near-shop',!!near);if(near)$('#near-name').textContent=near.name;if(Math.abs(player-gateX(region))>90)boardingArmed=true;if(boardingArmed&&moving&&Math.abs(player-gateX(region))<12){beginFlight();}if(flight.active){draw();requestAnimationFrame(tick);return;}sleeping=!moving&&!modal&&time-lastActivity>=NAP_AFTER;const district=districtAt(player);$('#district').textContent=district;$('#journey-marker').style.left=`${player/WORLD_WIDTH*99}%`;draw();requestAnimationFrame(tick);}
function draw(){ctx.clearRect(0,0,W,H);ctx.fillStyle='#199df9';ctx.fillRect(0,0,W,H);ctx.fillStyle='#128cc8';ctx.fillRect(0,H*.79,W,H*.21);ctx.save();ctx.translate(0,viewOffsetY);ctx.scale(scale,scale);ctx.translate(-camera,0);drawRoad();drawGroundPlanes();for(const p of projects){if(regionOf(p.x)!==region)continue;const selected=near?.id===p.id;const bob=reduced?0:Math.sin(time*2+p.x)*3;const y=p.door+bob;ctx.fillStyle=selected?'#efbd54':'#fff3d9';ctx.strokeStyle='#2a3c2c';ctx.lineWidth=2;ctx.fillRect(p.x-17,y-37,34,28);ctx.strokeRect(p.x-17,y-37,34,28);ctx.beginPath();ctx.moveTo(p.x-5,y-9);ctx.lineTo(p.x,y-3);ctx.lineTo(p.x+5,y-9);ctx.fill();ctx.font='bold 18px monospace';ctx.textAlign='center';ctx.fillStyle='#2a3c2c';ctx.fillText(p.kind==='education'?'▤':'+',p.x,y-16);}
if(!flight.active)drawPenguin(player);else if(flight.stage==='boarding'){const pose=boardingPose(flight.progress);drawPenguin(airportX(flight.origin)+pose.x*flight.direction,pose.opacity,pose.lift,true);}else if(flight.stage==='disembark'){const pose=disembarkPose(flight.progress,flight.direction);drawPenguin(airportX(flight.destination)+pose.x,pose.opacity,pose.lift,true);}else if(flight.stage==='turn'){drawPenguin(airportX(region)+flight.direction*365,1,0,false);}ctx.restore();drawFlightOverlay();}
function drawPenguin(px,opacity=1,lift=0,walking=moving){
const facing=flight.stage==='disembark'?disembarkPose(flight.progress,flight.direction).facing:flight.active?flight.direction:heading;const row=facing<0?5:7;const phase=flight.active?flight.progress*24:walkDistance/22;const f=reduced?0:Math.floor(phase)%6;
const costume=costumeAt(px);const costumeRow=sleeping?3:walking?(facing<0?1:2):0;
const s=costume?UNIFORM_FRAMES[costume][costumeRow][walking?f:0]:sleeping?napBounds:walking?frames[row][f]:frames[0][0];
// A shared pixel scale preserves proportions across frames; stride follows distance travelled.
const pixelScale=costume?72/UNIFORM_FRAMES[costume][0][0].h:72/149;const h=costume?s.h*pixelScale:sleeping?72+(reduced?0:Math.sin(time*1.8)*.8):s.h*pixelScale;
const w=costume?s.w*pixelScale:sleeping?65:s.w*pixelScale;const bob=walking&&!reduced?Math.abs(Math.sin(phase*Math.PI/3))*1.8:0;
ctx.save();ctx.globalAlpha=opacity;if(!costume&&px>=AIRPORT_START&&px<KUCHING_START)drawLuggage(px,574-lift,facing,walking?f%4:0);ctx.fillStyle='#102d3060';ctx.beginPath();ctx.ellipse(px,574,27,5,0,0,Math.PI*2);ctx.fill();
ctx.save();ctx.translate(Math.round(px),574-bob-lift);if(walking&&!reduced)ctx.rotate(Math.sin(phase*Math.PI/3)*.025);
ctx.drawImage(costume?uniforms[costume]:sleeping?nap:sheet,s.x,s.y,s.w,s.h,Math.round(-w/2),Math.round(-h),Math.round(w),Math.round(h));ctx.restore();
if(sleeping){const lift=reduced?0:(time*.35%1)*12;ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillStyle='#fff3d9';ctx.fillText('z',px+29,Math.round(496-lift));}ctx.restore();}
window.addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;wake();if(flight.active){if(k==='Escape'){e.preventDefault();flight.skip();}return;}if(modal){if(k==='ArrowDown'&&dialog.dataset.view==='project'&&!['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName)){e.preventDefault();closePanel();canvas.focus({preventScroll:true});}return;}if(['ArrowLeft','ArrowRight','a','d','ArrowUp','ArrowDown','Enter',' '].includes(k)){e.preventDefault();if(k==='Enter'||k==='ArrowUp'||k===' '){if(near)showProject(near.id);}else if(k==='ArrowDown'){heading=1;target=null;}else keys.add(k);}});
window.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>{keys.clear();drag=null;});document.addEventListener('visibilitychange',()=>keys.clear());
for(const [id,key] of [['left','ArrowLeft'],['right','ArrowRight']]){const b=$('#'+id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);target=null;keys.add(key);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>keys.delete(key));}
canvas.addEventListener('pointerdown',e=>{if(!ready||modal||flight.active)return;canvas.setPointerCapture(e.pointerId);drag={start:e.clientX,last:e.clientX,y:e.clientY,camera,travel:0};});
canvas.addEventListener('pointermove',e=>{if(!drag)return;drag.travel=Math.max(drag.travel,Math.abs(e.clientX-drag.start));if(drag.travel>8){target=null;arrive=null;const dx=(drag.last-e.clientX)/scale;player=clampWalk(player+dx);walkDistance+=Math.abs(dx);wake();heading=dx<0?-1:1;dismiss();}drag.last=e.clientX;});
canvas.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;if(d.travel>8)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/scale+camera,y=(e.clientY-r.top-viewOffsetY)/scale;const p=projects.find(p=>Math.abs(x-p.x)<95&&y>p.door-90&&y<580);go(p?p.x:x,p?.id||null);});canvas.addEventListener('pointercancel',()=>drag=null);
$('#begin').onclick=()=>go(510,'secondary');$('#home').onclick=()=>go(300);$('#enter').onclick=()=>near&&showProject(near.id);
const dialog=$('#panel');let returnFocus=null;
function openPanel(kicker,html){if(flight.active)return;wake();dialog.dataset.view='general';keys.clear();target=null;arrive=null;modal=true;returnFocus=document.activeElement;$('#panel-kicker').textContent=kicker;$('#panel-body').innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('#close-panel').focus();}
function closePanel(){wake();dialog.close();}
dialog.addEventListener('close',()=>{modal=false;keys.clear();if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});});$('#close-panel').onclick=closePanel;
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel();}});
function tags(xs){return `<div class="tags">${xs.map(x=>`<span>${x}</span>`).join('')}</div>`;}
function showProject(id){const p=projects.find(p=>p.id===id);if(!p)return;if(p.kind==='flight'){beginFlight();return;}if(p.kind==='arrival'){showKuching();return;}if(p.kind==='education'){showEducation(p);return;}openPanel(p.place,`<span class="project-status">${p.status}</span><h2 id="panel-title">${p.name}</h2><p class="project-intro">${p.intro}</p><div class="project-art" style="background-position:${p.crop}" role="img" aria-label="${p.name} shop in the illustrated town"></div><p>${p.description}</p><div class="project-sections"><section><h3>What I did</h3><p>${p.contribution}</p></section><section><h3>${id==='studio'?'How I work':'Inside the project'}</h3><p>${p.features}</p></section></div>${tags(p.tags)}<div class="links"><a class="link-button" href="https://github.com/kjchung007" target="_blank" rel="noopener">My GitHub <span>↗</span></a><button class="link-button secondary" id="back-town">Back to town <span>↓</span></button></div>`);dialog.dataset.view='project';$('#back-town').onclick=closePanel;}
function showMap(){openPanel('YOUR LITTLE FIELD GUIDE',`<h2 id="panel-title">A little journey, so far.</h2><p>Start with school in Sandakan, follow the next chapter to university, or jump straight to a project.</p><div class="road-map">${roadSegments.map(segment=>`<img class="map-preview" style="width:${segment.width/roadSegments.reduce((n,s)=>n+s.width,0)*100}%" src="${segment.src}" alt="${segment.id} neighbourhood">`).join('')}</div><div id="project-list" class="project-list">${projects.map((p,i)=>`<button data-go="${p.id}"><span class="shop-number">0${i+1}</span><span><strong>${p.name}</strong><small>${p.place}</small></span><span class="arrow">→</span></button>`).join('')}</div><p style="font-size:12px">More streets, and more projects, will find a home here.</p>`);dialog.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const p=projects.find(p=>p.id===b.dataset.go);go(p.x,p.id);});}
function showAbout(){openPanel('MEET YOUR TOWN GUIDE',`<h2 id="panel-title">Hi, I’m Kai Jian.</h2><p class="project-intro">I turn everyday problems into web and mobile projects.</p><p>I’m a Computer Science graduate specialising in Network Computing from UNIMAS. I grew up in Sandakan and studied in Kuching; this little world takes inspiration from the places where my ideas started.</p><div class="about-facts"><span><strong>3.74</strong>University CGPA</span><span><strong>Sabah, Malaysia</strong>Based in Sandakan · UTC+8</span><span><strong>English & Mandarin</strong>Fluent in both</span></div><h3>Curious by default.</h3><p>I research similar products, collect references and plan clear user journeys. I use Codex, Claude Code and Lovable to support development, then review changes and test how everything fits together.</p>${tags(['Java','MySQL','JavaScript','React','HTML & CSS','AI-assisted development'])}<div class="links"><a class="link-button" href="assets/Chung-Kai-Jian-Resume.pdf" target="_blank" rel="noopener">Read my résumé ↗</a><a class="link-button secondary" href="https://github.com/kjchung007" target="_blank" rel="noopener">GitHub ↗</a></div>`);}
function showContact(){openPanel('THE TOWN POST OFFICE',`<h2 id="panel-title">Let’s make something.</h2><p class="project-intro">Have a developer opportunity or a project in mind? I’d love to hear about it.</p><p>Based in Sandakan, Sabah. Available for remote work from 1 December 2026.</p><div class="links"><a class="link-button" href="mailto:kjchung007@gmail.com">kjchung007@gmail.com <span>↗</span></a><a class="link-button secondary" href="https://github.com/kjchung007" target="_blank" rel="noopener">GitHub <span>↗</span></a></div>`);}
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>({map:showMap,about:showAbout,contact:showContact})[b.dataset.panel]());
$('.skip').onclick=e=>{e.preventDefault();showMap();};
window.townDebug={state:()=>({player,camera,moving,ready,region,boardingArmed,direction:flight.direction,destination:flight.destination,district:$('#district').textContent,near:near?.id,modal,sleeping,walkDistance,worldWidth:WORLD_WIDTH,costume:costumeAt(player),flight:flight.stage,flightProgress:flight.progress,hasFlown:flight.hasFlown}),go,showProject,showMap,beginFlight,skipFlight:()=>flight.skip()};

function showEducation(p){
 if(p.id==='university'){
 openPanel('A NEW CHAPTER · 2022',`<h2 id="panel-title">University. A new chapter.</h2><p class="project-intro">From Sandakan to university in Sarawak.</p><div class="boarding-pass"><div class="flight-route"><strong>SDK<small>Sandakan</small></strong><span class="plane" aria-hidden="true">✈</span><strong>KCH<small>Kuching</small></strong></div><div class="ticket-line">DESTINATION <strong>Universiti Malaysia Sarawak</strong></div><div class="ticket-line">CHAPTER <strong>October 2022 – July 2026</strong></div></div><p>I flew to Kuching to begin my Computer Science journey at UNIMAS, specialising in Network Computing.</p><div class="about-facts"><span><strong>3.74</strong>University CGPA</span><span><strong>Network Computing</strong>Bachelor in Computer Science</span></div><p>University brought team projects, hackathons and my Faculty Room Booking and Facility Management System.</p><div class="links"><button id="next-projects" class="link-button">Explore my projects →</button><button id="back-town" class="link-button secondary">Back to the road ↓</button></div>`);
 dialog.dataset.view='project';$('#next-projects').onclick=()=>go(PROJECT_START+105,'pak-kopi');$('#back-town').onclick=closePanel;return;
 }
 const isSpm=p.id==='secondary',results=isSpm?SPM_RESULTS:STPM_RESULTS;
 openPanel(isSpm?'WHERE MY JOURNEY BEGAN':'THE NEXT STEP · 2022',`<span class="project-status">${isSpm?'Secondary school · Sandakan':'STPM 2022 · Sandakan'}</span><h2 id="panel-title">${p.school}</h2><p class="project-intro">${isSpm?'Before the apps and ideas, there were school days.':'A different uniform. The next chapter.'}</p><div class="report-card ${isSpm?'spm-card':'stpm-card'}"><span class="report-label">${isSpm?'MY SPM REPORT CARD':'MY STPM REPORT CARD · 2022'}</span><div class="report-score">${isSpm?'2 A <span>+ 2 A−</span>':'2.83 <span>CGPA</span>'}</div><p>${isSpm?'Across ten subjects. A little piece of where I started.':'Four subjects passed. Next destination: university.'}</p><button class="report-open" id="reveal-results" aria-expanded="false" aria-controls="result-details">Open my report card <span>＋</span></button><div id="result-details" hidden><table class="results"><caption>${isSpm?'SPM subject results':'STPM 2022 subject results'}</caption><thead><tr><th scope="col">Subject</th><th scope="col">Grade</th>${isSpm?'':'<th scope="col">Points</th>'}</tr></thead><tbody>${results.map(r=>`<tr><th scope="row">${r[0]}</th><td>${r[1]}</td>${isSpm?'':`<td>${r[2]}</td>`}</tr>`).join('')}</tbody></table></div></div><div class="links"><button class="link-button" id="next-chapter">${isSpm?'Walk to STPM →':'Walk to the plane →'}</button><button class="link-button secondary" id="back-town">Back to the road ↓</button></div>`);
 dialog.dataset.view='project';$('#reveal-results').onclick=()=>{wake();const show=$('#result-details').hidden;$('#result-details').hidden=!show;$('#reveal-results').setAttribute('aria-expanded',String(show));$('#reveal-results').innerHTML=show?'Close report card <span>−</span>':'Open my report card <span>＋</span>';};
 $('#next-chapter').onclick=()=>go(isSpm?1555:BOARDING_X,isSpm?'stpm':'flight');$('#back-town').onclick=closePanel;
}

function ease(p){return p*p*(3-2*p);}
function drawRoad(){for(const segment of roadSegments){if(regionOf(segment.x)!==region)continue;if(segment.x+segment.width<camera||segment.x>camera+W/scale)continue;const blend=segment.blend||0;if(!blend){ctx.drawImage(segment.image,segment.x,0,segment.width,WORLD_HEIGHT);continue;}const ratio=segment.image.width/segment.width;for(let x=0;x<blend;x+=4){ctx.globalAlpha=(x+2)/blend;ctx.drawImage(segment.image,x*ratio,0,4*ratio,segment.image.height,segment.x+x,0,4,WORLD_HEIGHT);}ctx.globalAlpha=1;ctx.drawImage(segment.image,blend*ratio,0,segment.image.width-blend*ratio,segment.image.height,segment.x+blend,0,segment.width-blend,WORLD_HEIGHT);}}
function planeAt(x,bottom,width,row=1,frame=0,angle=0,facing=1){const s=PLANE_FRAMES[row][frame],height=s.h/s.w*width;ctx.save();ctx.translate(x,bottom);ctx.rotate(angle);ctx.scale(facing,1);ctx.drawImage(aircraft,s.x,s.y,s.w,s.h,-width/2,-height,width,height);drawPassengers(s,width,height,row,frame);ctx.restore();}
function drawGroundPlanes(){
 if(['takeoff','cruise','landing'].includes(flight.stage))return;
 const source=flight.active?flight.origin:region,destination=flight.destination;
 let x=airportX(region),bottom=574,row=1,frame=0,facing=airportFacing(region);
 if(flight.active){
   facing=flight.direction;
   if(['boarding','takeoff'].includes(flight.stage)){
     x=airportX(source);const p=flight.stage==='takeoff'?ease(flight.progress):0;
     x+=p*150*flight.direction;bottom-=p*230;
     if(flight.stage==='takeoff'){row=0;frame=0;}
   }else if(['landing','disembark','turn'].includes(flight.stage)){
     x=airportX(destination);const p=flight.stage==='landing'?ease(flight.progress):1;
     x-=85*(1-p)*flight.direction;bottom-=180*(1-p);
     if(flight.stage==='turn')facing=flight.direction*Math.cos(Math.PI*ease(flight.progress));
   }else return;
 }
 planeAt(x,bottom,GROUND_PLANE_WIDTH,row,frame,0,facing);
}
function beginFlight(){
 if(flight.active)return;
 const gate=gateX(region);
 if(Math.abs(player-gate)>14){go(gate,region==='sandakan'?'flight':'return-flight');return;}
 if(modal)closePanel();keys.clear();target=null;arrive=null;drag=null;
 heading=airportFacing(region);wake();flight.start(region);
 $('#status').textContent=`Boarding the plane to ${regionName(flight.destination)}. Press Escape or Skip flight to skip the animation.`;
}
function drawFlightOverlay(){
 if(!flight.active)return;
 let alpha=0;if(flight.stage==='takeoff')alpha=ease(bound((flight.progress-.2)/.7,0,1));if(flight.stage==='cruise')alpha=1;if(flight.stage==='landing')alpha=1-ease(flight.progress);
 if(!['takeoff','cruise','landing'].includes(flight.stage))return;ctx.save();ctx.globalAlpha=alpha;
 const tileW=H*sky.width/sky.height,offset=H*.35+(reduced?0:flight.total*36*flight.direction);for(let x=-((offset%tileW+tileW)%tileW);x<W;x+=tileW)ctx.drawImage(sky,x,0,tileW,H);
 // Different cloud speeds create depth while the aircraft remains the visual anchor.
 for(let i=0;i<4;i++){const f=PLANE_FRAMES[2][i],w=100+i*23;const x=((W+360)-(flight.total*(42+i*9)+i*W*.36)%(W+700));ctx.drawImage(aircraft,f.x,f.y,f.w,f.h,x,H*(.12+(i%3)*.18),w,w*f.h/f.w);}
 const landing=flight.stage==='landing'?ease(flight.progress):0,takeoff=flight.stage==='takeoff'?ease(flight.progress):1;
 const groundX=(airportX(flight.destination)-85*(1-landing)*flight.direction-camera)*scale;
 const sourceX=(airportX(flight.origin)+150*takeoff*flight.direction-camera)*scale;
 const sourceY=viewOffsetY+(574-230*takeoff)*scale;
 const px=flight.stage==='takeoff'?sourceX*(1-takeoff)+W*.5*takeoff:W*.5*(1-landing)+groundX*landing;
 const py=flight.stage==='takeoff'?sourceY*(1-takeoff)+H*.5*takeoff:H*.5*(1-landing)+(viewOffsetY+(574-180*(1-landing))*scale)*landing;
 // One stable aircraft frame keeps every porthole and passenger in the same seat.
 ctx.globalAlpha=1;const bob=reduced?0:Math.sin(flight.total*3)*2*(1-landing)*takeoff;planeAt(px,py+bob,Math.min(GROUND_PLANE_WIDTH*scale,W*.88),flight.stage==='landing'?1:0,0,0,flight.direction);
 for(let i=0;i<2;i++){const f=PLANE_FRAMES[2][i+1],w=180+i*50,x=(W+380)-((flight.total*(175+i*35)+i*W*.8)%(W+850));ctx.globalAlpha=alpha*.72;ctx.drawImage(aircraft,f.x,f.y,f.w,f.h,x,H*(i?.58:.3),w,w*f.h/f.w);}
 ctx.restore();
}
function showKuching(){openPanel('ARRIVAL · SARAWAK · 2022',`<h2 id="panel-title">Hello, Kuching.</h2><p class="project-intro">A new city before a new chapter.</p><div class="project-art kuching-art" role="img" aria-label="Pixel-art Kuching-inspired waterfront with cat statues and a riverside skyline"></div><p>I flew from Sandakan to Kuching to begin my university journey. This riverside scene is inspired by the city’s cats, shophouses and waterfront.</p><div class="links"><button id="walk-uni" class="link-button">Continue to university →</button><button id="back-town" class="link-button secondary">Explore the waterfront ↓</button></div>`);dialog.dataset.view='project';$('#walk-uni').onclick=()=>go(KUCHING_START+1940,'university');$('#back-town').onclick=closePanel;}
$('#skip-flight').onclick=()=>flight.skip();

function updateTravelView(dt){
 let focusX=airportX(region);
 const attention=bound((640-Math.abs(player-focusX))/320,0,1);
 const desiredScale=baseScale+(Math.min(baseScale,W/820)-baseScale)*attention;
 scale=reduced?desiredScale:scale+(desiredScale-scale)*Math.min(1,dt*4);
 viewOffsetY=H*574/724-574*scale;
 const desired=clampCamera((player-W/scale*.46)*(1-attention)+(focusX-W/scale*.5)*attention);
 camera=clampCamera(reduced?desired:camera+(desired-camera)*Math.min(1,dt*6));
}
function drawLuggage(px,bottom,facing,frame){const s=TRAVEL_FRAMES[1][frame],h=44,w=s.w/s.h*h;ctx.save();ctx.translate(px-facing*37,bottom);ctx.scale(facing<0?-1:1,1);ctx.drawImage(travelArt,s.x,s.y,s.w,s.h,-w/2,-h,w,h);ctx.restore();}
function drawPassengers(sprite,width,height,row,frame){
 const mainVisible=flight.active?(flight.stage==='boarding'?flight.progress>.94:['disembark','turn'].includes(flight.stage)?false:true):false;
 const unit=width/sprite.w,windows=PLANE_WINDOWS[row][frame];
 windows.forEach(([x,y,w,h],i)=>{
   if(i===2&&!mainVisible)return;
   const head=TRAVEL_FRAMES[0][i===2?0:[1,2,1,3,2,3][i%6]];
   const ww=w*unit,hh=h*unit,left=-width/2+x*unit,top=-height+y*unit;
   ctx.save();ctx.beginPath();ctx.ellipse(left+ww/2,top+hh/2,ww*.48,hh*.48,0,0,Math.PI*2);ctx.clip();
   const portraitH=hh*.9,portraitW=head.w/head.h*portraitH;
   ctx.drawImage(travelArt,head.x,head.y,head.w,head.h,left+(ww-portraitW)/2,top+hh-portraitH,portraitW,portraitH);
   ctx.globalAlpha*=.12;ctx.fillStyle='#d1f4ff';ctx.fillRect(left,top,ww*.25,hh);ctx.restore();
 });
}
