import {T,scene,cam,renderer,lighting,reflections,skyAt,sunAt,mat,V,pi,shadow,soft} from './engine.js';
import {impact,restore,rebuild,removed} from './damage.js';
import {animateFalls,rubbleTop} from './rubble.js';
import {world,buildings,props,traffic,walls,locals,floor} from './world.js';
import {stream} from './city.js';
import {halfX,halfZ,blockAt,coords,DX,DZ,districtOf,districts,center} from './atlas.js';
import {human} from './person.js';
import {$,S,save,open,menu,initUI,rank,award,speed,power,notify,updateAuto,routeHUD,prime,primed} from './progress.js';
const clamp=T.MathUtils.clamp;
world();
for(const m of [...traffic,...locals.map(h=>h.root)])scene.attach(m);
const man=human(scene),actor=man.root,pos=actor.position,contact=shadow(scene,0,0,0,1.18,.8);
const glow=man.fists.map(f=>{let sprite=new T.Sprite(new T.SpriteMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false}));sprite.position.y=-.367;sprite.scale.setScalar(.315);f.add(sprite);return sprite});
let yaw=.18,pitch=.155,vy=0,air=false,flying=false,walk=0,stride=0,time=0,hit=0,cool=0,combo=0,lastJump=-1,target=null;
let audio,loaded=false;
function sound(freq=115,dur=.16,noise=false,vol=.125){
 if(!S.audio)return;
 try{
 audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
 let node,g=audio.createGain(),t=audio.currentTime;
 if(noise){
 let buf=audio.createBuffer(1,audio.sampleRate*dur,audio.sampleRate),data=buf.getChannelData(0),p=0;
 for(let i=0;i<data.length;i++)data[i]=p=.58*p+.42*(Math.random()*2-1);
 node=audio.createBufferSource();node.buffer=buf
 }else{node=audio.createOscillator();node.frequency.value=freq;node.frequency.exponentialRampToValueAtTime(freq*.43,t+dur)}
 g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.0001,t+dur);node.connect(g).connect(audio.destination);node.start();node.stop(t+dur)
 }catch{}
}
const ding=()=>{sound(740,.27);setTimeout(()=>sound(1140,.35),89)};
function home(){
 pos.set(6.48,.14,10);yaw=.18;pitch=.155;actor.rotation.y=-.17;vy=0;air=flying=false
}
home();
S.damage??={};
let objects=[],solids=[];
function entry(id){
 const [i,j]=coords(id);
 pos.set(i*DX,0,j*DZ+22);yaw=id%2?-.48:.48;pitch=-.073;actor.rotation.y=yaw
}
function travel(id){
 home();
 if(id!==center(4))entry(id);
 updateCity(true);movement(0);aim()
}
function updateCity(force=false){
 if(!stream(pos,initObject,o=>{if(o.records?.length)rebuild(o)},force))return;
 objects=[...props,...buildings];
 solids=[...walls,...props].filter(o=>Math.abs(pos.x-o.x)<o.w+13&&Math.abs(pos.z-o.z)<o.d+13);
 const id=blockAt(pos.x,pos.z);
 $('district').textContent=districts[districtOf(id)][0];
 if(S.location!==id){S.location=id;routeHUD();save()}
}
function repair(){
 for(let o of objects){rebuild(o);o.until=undefined}
 S.damage={};save();notify('City rebuilt')
}
function initObject(o){
 o.g.updateWorldMatrix(true,true);
 for(const m of o.g.children)if(m.userData.blocks)m.owner=o;
 let d=S.damage[o.id];
 if(d?.cuts?.length&&(!S.rebuild||d.until>Date.now())){restore(o,d.cuts);o.until=d.until||Date.now()+90000}
 else if(d)delete S.damage[o.id]
}
for(const o of [...props,...buildings])initObject(o);
const savedLocation=S.location??center(4);
if(Number.isInteger(savedLocation)&&savedLocation>=0&&savedLocation<135&&savedLocation!==center(4)){
 entry(savedLocation)
}
updateCity(true);
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,S.sharp?1.65:1)*Math.min(1,Math.sqrt(1500000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;
 cam.fov=cam.aspect<1?73:59;cam.updateProjectionMatrix()
}
function light(){
 lighting(S.warm);sunAt(pos.x,pos.z);
 const mobile=[actor,...traffic,...locals.map(o=>o.root)],old=mobile.map(o=>o.visible);
 mobile.forEach(o=>o.visible=false);
 reflections();mobile.forEach((o,i)=>o.visible=old[i])
}
initUI({home:()=>travel(center(4)),travel,repair,resize,ding,light});resize();window.addEventListener('resize',resize);
const debris=[],dust=[],piece=new T.BoxGeometry(),glassPiece=new T.CylinderGeometry(.72,.54,1,3);
const plume=document.createElement('canvas');plume.width=plume.height=64;
const pc=plume.getContext('2d'),gradient=pc.createRadialGradient(32,32,0,32,32,32);
gradient.addColorStop(0,'#ffffffbd');gradient.addColorStop(.55,'#ffffff4a');gradient.addColorStop(1,'#fff0');
pc.fillStyle=gradient;pc.fillRect(0,0,64,64);const smokeMap=new T.CanvasTexture(plume);
for(let s of glow)s.material.map=smokeMap;
const puff=new T.SpriteMaterial({map:smokeMap,opacity:.42,depthWrite:false,color:0xffe6b8,blending:T.NormalBlending});
function fragments(o,broken,point,normal,radius,kind=o.k){
 const building=o.building,metal=kind==='metal'||kind==='paint';
 let glass=kind==='glass',amt=building?Math.round(8+radius*21):broken?(glass?36:23):7;
 const colors=glass?[0x82c4df,0xe2fdff,0x4e8ba6]:kind==='oak'?[0xab7747,0xc89665,0x70452b]:metal?[o.color,0x858384,0x35363a]:[o.color,0xb6a99b,0x928578];
 for(let i=0;i<amt;i++){
 let m=new T.Mesh(glass?glassPiece:piece,new T.MeshPhongMaterial({color:colors[i%3],shininess:glass?75:12}));
 let size=(building?Math.min(.134,radius*.135):broken?.12:.037)*(.35+Math.random());
 m.scale.set(size*(glass?.11:.75),size*(1+Math.random()*2),size*(glass?1.7:.56));
 if(broken&&glass)m.scale.set(size*1.4,size*.14,size*1.8);
 if(broken&&o.k==='oak'&&i%2===1)m.scale.set(.039,.23+Math.random()*.61,.103);
 if(broken&&o.k==='paint'&&i%3===0)m.scale.set(.14,.41,.43);
 m.position.copy(point).addScaledVector(V().randomDirection(),radius*Math.random()*.8).addScaledVector(normal,.04);
 let v=V().randomDirection().multiplyScalar(1+Math.random()*3).addScaledVector(normal,1.7+Math.random()*2.1);v.y+=1.3;
 m.rotation.set(v.y,v.z,v.x);m.castShadow=true;scene.add(m);debris.push({m,v,t:2+Math.random()*1.83,b:0})
 }
 for(let i=0;i<(broken?8:2);i++){
 let m=new T.Sprite(puff.clone());m.position.copy(point).addScaledVector(normal,.09);scene.add(m);
 dust.push({m,glass,t:.65,v:V(Math.random()*2-1,Math.random(),Math.random()*2-1)})
 }
}
const ring=new T.Mesh(new T.RingGeometry(.942,1,64),new T.MeshBasicMaterial({color:0x70dbff,transparent:true,depthWrite:false,side:T.DoubleSide}));
ring.rotation.x=-pi/2;ring.visible=false;scene.add(ring);
let wave=0;
let lastCrash=-1;
function physics(dt){
 animateFalls(dt,(o,p)=>{
  if(time-lastCrash>.09){sound(61,.52,false,.22);sound(90,.74,true,.3);lastCrash=time}
  fragments(o,false,p,V(0,1,0),.32)
 });
 if(wave>0){wave=Math.max(0,wave-dt);ring.visible=wave>0;ring.scale.setScalar((1-wave/.42)*(2.1+.28*rank(6)));ring.material.opacity=wave*2.24}
 for(let set of [debris,dust])for(let i=set.length-1;i>=0;i--){
 let b=set[i],{m,v}=b;b.t-=dt;
 if(b.t<=0||i<set.length-110){scene.remove(m);m.material.dispose();set.splice(i,1);continue}
 if(set===dust){m.position.addScaledVector(v,dt);m.scale.setScalar(4-5*b.t);m.material.opacity=b.t*(b.glass?.43:.84);continue}
 if(b.b<4){
 v.y-=14*dt;m.position.addScaledVector(v,dt);m.rotation.x+=dt*v.z*3;m.rotation.z+=dt*v.x*3;
 let y=floor(m.position.x,m.position.z)+(m.geometry===glassPiece?m.scale.y:m.scale.x)*.53;
 if(m.position.y<y){m.position.y=y;v.y*=-.39;v.x*=.57;v.z*=.57;b.b++;m.rotation.z=m.geometry===glassPiece?0:pi*.5;m.rotation.x=0}
 }
 if(b.t<.52)m.scale.multiplyScalar(Math.pow(.006,dt))
 }
}
function proximity(o){
 return Math.hypot(Math.max(Math.abs(pos.x-o.x)-o.w,0),Math.max(Math.abs(pos.z-o.z)-o.d,0))
}
const ray=new T.Raycaster();
function range(){
 return Math.max(primed?26:0,2.35+.64*rank(5),rank(6)||rank(7)||rank(0)?10+.5*power()+.6*rank(5)+S.mastery[3]*.6:0)
}
function radius(){
 if(primed)return [2.3,1.17,3][S.burst];
 return rank(0)||rank(6)||rank(7)?Math.min(1.65,.64+.09*power()+.25*Number(!!rank(7))+.17*Number(!!rank(6))):.155
}
function trace(x,y,nearby){
 ray.setFromCamera(new T.Vector2(x,y),cam);ray.far=range()+3.65;
 const hit=ray.intersectObjects(nearby,false)[0];
 if(!hit)return null;
 const m=hit.object,o=m.owner;
 const normal=hit.face.normal.clone().transformDirection(m.matrixWorld);
 const kind=['glass','rock','oak','lime','paint','metal','leaf','flat','pave'].find(k=>mat(k)===m.material)||o.k;
 return {o,point:hit.point,normal,kind,valid:hit.point.distanceTo(V(pos.x,pos.y+1.17,pos.z))<=range()}
}
function acquire(x,y){
 cam.updateMatrixWorld();
 let nearby=[],r=range(),assist=[];
 for(let o of objects){
  if(o.empty||proximity(o)>r+.6||pos.y>o.y+o.h+r)continue;
  for(let m of o.g.children)if(m.visible&&m.owner)nearby.push(m);
  if(!o.building&&proximity(o)<2.04){
   let pt=V(o.x,o.y+o.h*.56,o.z).project(cam);
   if(pt.z>0&&pt.z<1&&Math.abs(pt.x)<.9&&Math.abs(pt.y)<.9)assist.push({pt,o,score:pt.x*pt.x+pt.y*pt.y+proximity(o)*.24})
  }
 }
 if(x!==undefined)return trace(x/innerWidth*2-1,1-y/innerHeight*2,nearby);
 let result=trace(0,0,nearby);
 if(result?.valid)return result;
 for(const {pt,o} of assist.sort((a,b)=>a.score-b.score)){
  let alt=trace(pt.x,pt.y,nearby);
  if(alt?.valid&&alt.o===o)return alt
 }
 return result
}
function aim(){
 target=acquire();
 const chosen=target?.valid?target.o:null,pt=chosen?target.point.clone().project(cam):V();
 $('aim').style.left=(pt.x+1)*50+'%';
 $('aim').style.top=(1-pt.y)*50+'%';
 let isPier=false;
 if(chosen?.building){
  const local=chosen.g.worldToLocal(target.point.clone());
  isPier=local.y<3.15&&local.z>2.4&&local.z<5.22&&(chosen.bays?[-6.72,-2.24,2.24,6.72]:chosen.style?[]:[-7.18,1.17,7.18]).some(x=>Math.abs(x-local.x)<.235)
 }
 let key=chosen?Number(isPier)+':'+chosen.id+':'+chosen.records?.length+':'+target.kind+':'+radius():'';
 if($('target').dataset.key!==key){
  $('target').dataset.key=key;$('target').hidden=!chosen;$('aim').classList.toggle('on',!!chosen);
  if(chosen?.building){
   let name=({glass:'Glass',oak:'Timber',lime:'Concrete',rock:'Masonry',metal:'Metal',flat:'Trim',leaf:'Foliage',pave:'Stone'})[target.kind];
   if(isPier)name='Support pier';else if(chosen.landmark)name=chosen.name+' / '+name;
   $('target').innerHTML='<div class="row">'+name+' <small class="gold">'+(radius()*2).toFixed(1)+' m hit</small></div>'
  }else if(chosen)$('target').innerHTML='<div class="row">'+chosen.name+' <small class="gold">'+(chosen.records?.length?'Damaged':'Intact')+'</small></div>'
 }
}
function smash(x,y){
 if(menu||!loaded||cool>.001)return;
 const strike=acquire(x,y);cool=.32*(1-.03*S.mastery[2]);hit=1;
 if(!strike?.valid){
  sound(112,.15,true,.085);
  notify(strike?'Move closer or equip Power, Pulse or Surge':'Aim at a nearby object or wall');return
 }
 const {o,point,normal,kind}=strike;
 actor.rotation.y=Math.atan2(pos.x-point.x,pos.z-point.z);
 let pulse=primed&&S.burst===2?17.5:rank(6),broken=false,r=radius();
 if(pulse){
  ring.position.copy(point).addScaledVector(normal,.05);
  ring.quaternion.setFromUnitVectors(V(0,0,1),normal);wave=.42
 }
 let damage=0,collapse=0,failed=false;
 function strikeAt(obj,q,n,rad,depth,material){
  const result=impact(obj,q,n,rad,depth);

  obj.until=Date.now()+90000;
  S.damage[obj.id]={cuts:obj.records,until:obj.until};
  damage+=result.damage;collapse+=result.collapse;failed||=result.failed;
  if(result.damage>.00001){
   const heavy=rad>.4||result.collapse>.3;
   broken||=heavy;fragments(obj,heavy,q,n,rad,material)
  }
 }
 if(o.building){
  const dir=cam.position.clone().sub(point).normalize();
  let axis=normal;
  if(r>.2&&dir.dot(normal)<.48){
   const major=['x','y','z'].sort((a,b)=>Math.abs(dir[b])-Math.abs(dir[a]))[0];
   axis=V();axis[major]=Math.sign(dir[major])
  }
  strikeAt(o,point,axis,r,primed&&S.burst===1?6:r<.2?.119:r*2.08,kind)
 }
 for(let prop of props){
  if(prop.empty)continue;
  let q=point,n=normal,rad=r;
  if(prop!==o){
   if(!pulse)continue;
   q=V(clamp(point.x,prop.x-prop.w,prop.x+prop.w),clamp(point.y,prop.y,prop.y+prop.h),clamp(point.z,prop.z-prop.d,prop.z+prop.d));
   const dist=q.distanceTo(point),reach=2.1+.28*pulse;
   if(dist>reach)continue;
   n=point.clone().sub(q).normalize();if(!n.lengthSq())n=normal;
   rad*=1-.75*dist/reach
  }
  const metal=prop.k==='metal'||prop.k==='paint';
  const s=r<.2&&metal?r+.145:Math.min(prop.k==='paint'?1.09:.79,rad);
  strikeAt(prop,q,n,s,r<.2?(metal?s*.38:s*.95):s*1.69,prop===o?kind:prop.k)
 }
 if(failed)notify(o.building?'Support failed':'Base severed');
 award(damage,collapse,{block:o.block,id:o.id,charged:primed,distance:point.distanceTo(pos),kind,name:o.name,y:point.y,building:o.building,landmark:o.landmark,collapse,failed,flying});
 sound(broken?141:94,.22);sound(90,broken?.52:.16,true,.34);
 if(kind==='glass')sound(1930,.33,false,.073);
 aim()
}
function jump(){
 if(menu)return;
 if(rank(8)&&(flying||time-lastJump<.38)){flying=!flying;vy=0;lastJump=-2;notify(flying?'Flight • Look up and move forward':'Landing');return}
 lastJump=time;
 if(!air){vy=5.62+.52*rank(2);air=true;sound(233,.2,false,.035)}
}
const keys=new Set();let look=null,joy=null,mx=0,my=0;
function release(){
 keys.clear();joy=look=null;mx=my=0;$('knob').style.transform=''
}
window.addEventListener('blur',release);
addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 let k=e.code;
 if(k==='KeyQ')prime();
 if(k==='KeyM'){open(menu?'':'map');release();return}
 if(k==='Escape'||k==='KeyB'||k==='KeyC'){open(menu?'':k==='KeyB'?'bag':k==='KeyC'?'loot':'settings');release();return}
 if(menu)return;
 keys.add(k);if(k==='Space'){e.preventDefault();jump()}if(k==='KeyF')smash()
});
addEventListener('keyup',e=>keys.delete(e.code));
$('hit').onpointerdown=e=>{e.preventDefault();smash()};$('jump').onpointerdown=e=>{e.preventDefault();jump()};
$('pad').onpointerdown=e=>{if(joy!==null)return;joy=e.pointerId;$('pad').setPointerCapture(joy);stick(e)};
function stick(e){
 if(joy!==e.pointerId)return;
 let r=$('pad').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,k=Math.max(39,Math.hypot(x,y));
 mx=x/k;my=-y/k;$('knob').style.transform='translate('+mx*39+'px,'+(-my*39)+'px)'
}
$('pad').onpointermove=stick;$('pad').onlostpointercapture=e=>{if(joy===e.pointerId){joy=null;mx=my=0;$('knob').style.transform=''}};
$('view').oncontextmenu=e=>e.preventDefault();
$('view').onpointerdown=e=>{
 if(look||menu)return;look={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};$('view').setPointerCapture(e.pointerId)
};
$('view').onpointermove=e=>{
 if(look?.id!==e.pointerId)return;
 let x=e.clientX-look.x,y=e.clientY-look.y;look.d+=Math.abs(x)+Math.abs(y);
 yaw-=x*.005;pitch=clamp(pitch+y*.004,-.76,1.16);look.x=e.clientX;look.y=e.clientY
};
$('view').onpointerup=e=>{if(look?.id===e.pointerId){if(look.d<9)smash(e.clientX,e.clientY);look=null}};
$('view').onpointercancel=()=>look=null;

function occupied(o,x,z,r){
 return !o.empty&&Math.abs(x-o.x)<o.w+r&&Math.abs(z-o.z)<o.d+r
}
function gone(o,x,y,z,span=0){
 const owner=o.structure||o;
 if(!owner.cuts?.length)return false;
 const lo=o.y||0,hi=lo+o.h,px=clamp(x,o.x-o.w,o.x+o.w),pz=clamp(z,o.z-o.d,o.z+o.d);
 if(!span)return removed(owner,px,clamp(y,lo,hi),pz);
 let bottom=clamp(y+.12,lo,hi),top=clamp(y+span,lo,hi);
 return removed(owner,px,bottom,pz)&&removed(owner,px,top,pz)&&removed(owner,px,(top+bottom)*.5,pz)
}
function movement(dt){
 updateCity();
 const down=k=>Number(keys.has(k)),a=mx+down('KeyD')-down('KeyA'),b=my+down('KeyW')-down('KeyS');
 yaw+=dt*2.45*(down('ArrowLeft')-down('ArrowRight'));
 pitch=clamp(pitch+dt*1.2*(down('ArrowDown')-down('ArrowUp')),-.76,1.16);
 let c=Math.cos(yaw),s=Math.sin(yaw),len=Math.hypot(a,b),m=Math.min(1,len),spd=(flying?11*(1+.05*S.mastery[0]):speed())*dt/Math.max(1,len);
 let dx=(a*c-b*s)*spd,dz=(-b*c-a*s)*spd;
 if(len>.07&&hit<.4)actor.rotation.y+=Math.atan2(Math.sin(Math.atan2(-dx,-dz)-actor.rotation.y),Math.cos(Math.atan2(-dx,-dz)-actor.rotation.y))*Math.min(1,dt*14);
 if(!rank(8))flying=false;
 if(flying)vy=clamp(-b*Math.sin(pitch)*13,-9,9);else vy-=14.5*dt;
 let ground=floor(pos.x,pos.z);
 for(let k of ['x','z']){
 let prev=pos[k];pos[k]+=k==='x'?dx:dz;
 for(let o of objects)if(o.pile&&proximity(o)<6){
  const h=rubbleTop(o,pos.x,pos.z)+o.y;
  if(h>pos.y+.48&&h>o.y+rubbleTop(o,k==='x'?prev:pos.x,k==='z'?prev:pos.z)+.07){pos[k]=prev;break}
 }
 let edge=(k==='x'?halfX:halfZ)-.54;pos[k]=clamp(pos[k],-edge,edge);
 for(let o of solids){
 if(!occupied(o,pos.x,pos.z,.22))continue;
 let top=(o.y??.14)+o.h;
 if(pos.y>=top-.2||pos.y+1.7<(o.min||0)||gone(o,pos.x,pos.y,pos.z,1.63))continue;
 if(k==='x'?!occupied(o,prev,pos.z,.22):!occupied(o,pos.x,prev,.22)){pos[k]=prev;break}
 }
 }
 ground=floor(pos.x,pos.z);
 for(let o of solids){
 if(!occupied(o,pos.x,pos.z,.213))continue;
 let top=(o.y??.14)+o.h;
 if(gone(o,pos.x,top,pos.z))continue;
 if(pos.y>=top-.2)ground=Math.max(ground,top);
 if(o.min&&pos.y+1.72<=o.min&&pos.y+vy*dt+1.72>o.min)vy=0
 }
 for(let o of objects)if(o.pile&&proximity(o)<6){
  let top=o.y+rubbleTop(o,pos.x,pos.z);
  if(top<=pos.y+.48)ground=Math.max(ground,top)
 }
 pos.y+=vy*dt;if(pos.y<=ground){pos.y=ground;vy=0;air=false}else air=true;
 if(flying)pos.y=clamp(pos.y,ground+.4,52);
 walk+=(m-walk)*Math.min(1,dt*14);stride+=m*dt*10.86;
 hit=Math.max(0,hit-dt*3.3);cool=Math.max(0,cool-dt);
 man.pose(time,stride,walk,hit,flying,air);
 contact.position.set(pos.x,ground+.012,pos.z);contact.visible=!air;
 // Third-person boom retracts against facades
 let back=3.32*Math.cos(pitch),side=cam.aspect<1?.38:.625,base=pos.clone().add(V(0,1.52,0));
 let d=V(back*s+side*c,3.32*Math.sin(pitch),back*c-side*s),t=1;
 for(let j=1;j<=22;j++){
 let u=j/22,x=base.x+d.x*u,z=base.z+d.z*u,y=base.y+d.y*u;
 if(y<floor(x,z)+.21||objects.some(o=>o.pile&&proximity(o)<8&&y<o.y+rubbleTop(o,x,z))||solids.some(o=>occupied(o,x,z,.12)&&y>=(o.min||0)&&y<(o.y??.14)+o.h+.08&&!gone(o,x,y,z))){t=(j-.8)/22;break}
 }
 cam.position.copy(base).addScaledVector(d,t);actor.visible=t>.26;
 cam.rotation.set(-pitch,yaw,0,'YXZ');
 skyAt();sunAt(pos.x,pos.z);
 let degrees=((-yaw*180/pi)%360+360)%360;
 $('bearing').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(degrees/45)%8]+'  '+Math.floor(degrees)+'°';
}
function activity(dt){
 for(let i=0;i<glow.length;i++){
 const part=glow[i];part.visible=!!(rank(0)||rank(7)||rank(6)||flying);
 if(part.visible){part.material.color.setHex(flying?0xffc562:rank(6)?0x56cbff:0xff7721);part.material.opacity=.42+.19*Math.sin(time*4.7+i*.49)+.3*Math.sin(hit*pi)}
 }
 for(let o of objects){
 if(o.until&&S.rebuild&&Date.now()>o.until&&proximity(o)>1&&!rubbleTop(o,pos.x,pos.z)){
  rebuild(o);delete S.damage[o.id];o.until=undefined;save()
 }
 }
 for(let car of traffic){
 let sign=car.userData.direction??=(car.position.x<0?1:-1);
 car.position.x=Math.round(pos.x/DX)*DX-1.7*sign;
 if(Math.abs(car.position.x-pos.x)>.99||(pos.z-car.position.z)*sign<0||Math.abs(car.position.z-pos.z)>4.9||pos.y>1.7)car.position.z+=sign*dt*5.7;
 if(Math.abs(car.position.z-pos.z)>99)car.position.z=pos.z-sign*(76+Math.abs(car.position.z)%14);
 if(Math.abs(car.position.z)>halfZ-5)car.position.z=pos.z-sign*91
 }
 for(let [i,m] of locals.entries()){
 let p=m.root.position,dir=m.root.rotation.y===0?-1:1;
 const lane=Math.round(pos.x/DX)*DX,side=i===3?1:-1;
 if(Math.abs(p.z-pos.z)>63){p.z=pos.z-dir*(32+i*5)}
 if(Math.abs(p.z)>halfZ-6){p.z=Math.sign(p.z)*(halfZ-6);m.root.rotation.y=dir<0?pi:0;dir*=-1}
 let targetX=lane+side*7.92;
 if(props.some(o=>occupied(o,targetX,p.z+dir*.55,.39)))targetX=lane+side*6.78;
 if(Math.abs(p.x-lane)>16||Math.sign(p.x-lane)!==side)p.x=targetX;
 p.x+=(targetX-p.x)*Math.min(1,dt*6);p.y=floor(p.x,p.z);
 let hurry=p.distanceTo(pos)<6&&cool>0;
 p.z+=dir*dt*(hurry?3.9:1.04);
 m.pose(time,time*4+i,.46,0,false,false)
 }
}
let last=performance.now(),wasMenu=false;
function loop(now){
 let dt=Math.min(.065,Math.max(0,(now-last)/1000));last=now;
 if(menu){if(!wasMenu)release();wasMenu=true;requestAnimationFrame(loop);return}
 wasMenu=false;time+=dt;movement(dt);activity(dt);physics(dt);aim();updateAuto(dt);
 renderer.render(scene,cam);requestAnimationFrame(loop)
}
T.DefaultLoadingManager.onLoad=()=>{
 if(loaded)return;
 light();loaded=true;$('loading').hidden=true;loop(performance.now())
};
T.DefaultLoadingManager.onError=()=>{$('status').textContent='A local texture failed to load'};

