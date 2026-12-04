const ROUTE_BLEND=160;
const AIRPORT_START=SCHOOL_WIDTH-ROUTE_BLEND;
// The airports belong to separate walkable regions. Only flights connect them.
const KUCHING_AIRPORT_START=AIRPORT_START+2172;
const KUCHING_START=KUCHING_AIRPORT_START+2172-ROUTE_BLEND;
const PROJECT_START=KUCHING_START+2172-ROUTE_BLEND;
const DEPARTURE_PLANE_X=AIRPORT_START+1590;
const BOARDING_X=DEPARTURE_PLANE_X-228;
const ARRIVAL_X=KUCHING_AIRPORT_START+600;
const RETURN_BOARDING_X=ARRIVAL_X+228;
const airportX=region=>region==='sandakan'?DEPARTURE_PLANE_X:ARRIVAL_X;
const gateX=region=>region==='sandakan'?BOARDING_X:RETURN_BOARDING_X;
const airportFacing=region=>region==='sandakan'?1:-1;

class PlaneJourney {
  constructor({reduced=false,onLanding=()=>{},onFinish=()=>{}}={}){this.reduced=reduced;this.onLanding=onLanding;this.onFinish=onFinish;this.stage='idle';this.elapsed=0;this.total=0;this.hasFlown=false;this.origin='sandakan';this.destination='kuching';this.direction=1;this.durations=reduced?{boarding:.12,takeoff:.2,cruise:.2,landing:.2,disembark:.12,turn:.12}:{boarding:3.2,takeoff:1,cruise:3.6,landing:1.1,disembark:3,turn:.7};}
  get active(){return this.stage!=='idle';}
  get progress(){return this.active?Math.min(1,this.elapsed/this.durations[this.stage]):0;}
  start(origin='sandakan'){if(this.active)return;this.origin=origin;this.destination=origin==='sandakan'?'kuching':'sandakan';this.direction=airportFacing(origin);this.stage='boarding';this.elapsed=0;this.total=0;}
  update(dt){if(!this.active)return;this.elapsed+=dt;this.total+=dt;while(this.active&&this.elapsed>=this.durations[this.stage]){this.elapsed-=this.durations[this.stage];const order=['boarding','takeoff','cruise','landing','disembark','turn'];const next=order[order.indexOf(this.stage)+1];if(!next){this.stage='idle';this.hasFlown=true;this.onFinish();break;}this.stage=next;if(next==='landing')this.onLanding();}}
  skip(){if(!this.active)return;this.onLanding();this.stage='idle';this.hasFlown=true;this.elapsed=0;this.onFinish();}
}

const GROUND_PLANE_WIDTH=620;
function disembarkPose(progress,direction){
 const p=Math.max(0,Math.min(1,progress));
 if(p<.65){const pose=boardingPose(1-p/.65);return {...pose,x:pose.x*direction,facing:-direction};}
 const t=(p-.65)/.35;
 return {x:direction*(-228+t*593),lift:0,opacity:1,facing:direction};
}
function boardingPose(progress){
 const p=Math.max(0,Math.min(1,progress));
 if(p<.18)return {x:-228+p/.18*28,lift:0,opacity:1};
 if(p<.82){const t=(p-.18)/.64;return {x:-200+t*86,lift:t*84,opacity:1};}
 const t=(p-.82)/.18;return {x:-114+t*17,lift:84,opacity:Math.max(0,1-Math.max(0,(t-.3)/.7))};
}
