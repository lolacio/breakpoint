import {T,V,mat} from './engine.js';

// Solve each released rigid section once in object space, then play back its
// transforms. Fixed time steps make reloads reconstruct the same resting pose.
import {floor} from './atlas.js';
const active=new Set(),up=V(0,1,0),tick=1/60;
const size=o=>o.building?.32:.11;
function key(o,x,z){return Math.round(x/size(o))+4096*Math.round(z/size(o))}
export function rubbleTop(o,x,z){
 if(!o.pile)return 0;
 const q=o.g.worldToLocal(V(x,0,z));
 return o.pile.get(key(o,q.x,q.z))||0
}
function ground(o,p){
 const worldX=o.g.matrixWorld.elements[0]*p.x+o.g.matrixWorld.elements[8]*p.z+o.x;
 const worldZ=o.g.matrixWorld.elements[2]*p.x+o.g.matrixWorld.elements[10]*p.z+o.z;
 return floor(worldX,worldZ)-o.y
}
function trajectory(o,g,box,velocity,spin,large){
 const size3=box.getSize(V()),radius=Math.max(.06,size3.length()*.5);
 const p=g.position.clone(),q=g.quaternion.clone(),frames=[[p.clone(),q.clone()]];
 const contact=[],v=V(),offset=V(),rot=new T.Quaternion();
 // Extreme vertices approximate a convex hull for collision and rocking.
 const dirs=[];
 for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)
  if(x||y||z)dirs.push({d:V(x,y,z),best:-Infinity,p:V()});
 for(const m of g.children){
  let a=m.geometry.attributes.position;
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i);
   for(const h of dirs){let dot=h.d.dot(v);if(dot>h.best){h.best=dot;h.p.copy(v)}}
  }
 }
 for(const h of dirs)if(!contact.some(pt=>pt.distanceToSquared(h.p)<.00001))contact.push(h.p);
 const ceiling=Math.max(0,box.min.y-.08);
 let still=0,first=0;
 const inertia=1/Math.max(.003,.33*radius*radius),axis=V(),impulse=V(),velocityAt=V();
 for(let t=1;t<=Math.max(170,Math.ceil(60*Math.sqrt(Math.max(0,box.max.y)/4.9))+87);t++){
  velocity.y-=9.81*tick;p.addScaledVector(velocity,tick);
  let angle=spin.length()*tick;
  if(angle>.000001)q.premultiply(rot.setFromAxisAngle(axis.copy(spin).normalize(),angle)).normalize();
  let low=0;
  for(const pt of contact){
   v.copy(pt).applyQuaternion(q).add(p);
   let y=ground(o,v);
   if(large&&o.building){
    const top=o.pile?.get(key(o,v.x,v.z))||0;
    // Contact from above only. A sliding edge cannot climb a vertical
    // facade or be thrown up to the top of a neighboring panel.
    const limit=v.y+.028+tick*(Math.max(0,-velocity.y)+spin.length()*radius);
    const support=o.frame.support(v.x,v.z,ceiling);
    if(support<=limit&&support>0)y=Math.max(y,support);
    if(top>0&&top<=limit&&top<=ceiling)y=Math.max(y,top)
   }
   if(v.y-y<low){low=v.y-y;offset.copy(v).sub(p)}
  }
  if(low<0){
   p.y-=low;
   const vn=velocityAt.crossVectors(spin,offset).add(velocity).y;
   if(!first&&vn<-1.1)first=t;
   if(vn<0){
    const j=-(1+(vn<-1.35?.16:0))*vn/(1+inertia*(offset.x**2+offset.z**2));
    impulse.copy(up).multiplyScalar(j);
    velocity.add(impulse);spin.addScaledVector(axis.crossVectors(offset,impulse),inertia)
   }
   velocity.x*=.87;velocity.z*=.87;spin.multiplyScalar(.90);
   if(Math.abs(velocity.y)<.19&&spin.length()*radius<.15&&Math.hypot(velocity.x,velocity.z)<.16)still++;
   else still=0
  }else still=0;
  frames.push([p.clone(),q.clone()]);
  if(still>=8)break
 }
 // Clamp the final pose to a real contact, even after the time budget
 // expires. Small pieces cannot balance on a stale height map.
 {
  let lift=-Infinity;
  for(const m of g.children){
   const a=m.geometry.attributes.position;
   for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i).applyQuaternion(q).add(p);
    lift=Math.max(lift,ground(o,v)-v.y)
   }
  }
  if(o.building&&large){
   for(const pt of contact){
    v.copy(pt).applyQuaternion(q).add(p);
    const surface=o.frame.support(v.x,v.z,Math.min(v.y+.015,ceiling));
    const top=o.pile?.get(key(o,v.x,v.z))||0;
    if(surface>0&&surface<=v.y+.045)lift=Math.max(lift,surface-v.y);
    if(top>0&&top<=v.y+.025&&top<=ceiling)lift=Math.max(lift,top-v.y)
   }
  }
  p.y+=lift;frames[frames.length-1][0].copy(p)
 }
 if(large){
  o.pile??=new Map();
  const record={spans:[],points:contact.map(pt=>pt.clone().applyQuaternion(q).add(p)),top:new Map(),frames,ceiling};
  if(o.building){(o.slabs??=[]).push(record);g.record=record}
  // Cache a coarse footprint for later pieces and player step / camera tests.
  function mark(a,b,c){
   const n=Math.min(22,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))/size(o)))||1;
   for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){
    v.copy(a).multiplyScalar(1-(i+j)/n).addScaledVector(b,i/n).addScaledVector(c,j/n);
    let k=key(o,v.x,v.z);
    if(o.building&&(record.top.get(k)??-Infinity)<v.y)record.top.set(k,v.y);
    if((o.pile.get(k)||0)<v.y)o.pile.set(k,v.y)
   }
  }
  const a=V(),b=V(),c=V();
  for(const m of g.children){
   let geo=m.geometry,attr=geo.attributes.position,idx=geo.index;
   for(let i=0;i<idx.count;i+=3){
    a.fromBufferAttribute(attr,idx.getX(i)).applyQuaternion(q).add(p);
    b.fromBufferAttribute(attr,idx.getX(i+1)).applyQuaternion(q).add(p);
    c.fromBufferAttribute(attr,idx.getX(i+2)).applyQuaternion(q).add(p);
    mark(a,b,c)
   }
  }
 }
 return {frames,first}
}

// Sleeping fragments share a draw call per material on each damaged object.
function sleep(o,g){
 o.sleeping??=new Map();g.updateMatrix();
 for(const m of g.children){
  let b=o.sleeping.get(m.material);
  if(!b){
   const mesh=new T.Mesh(new T.BufferGeometry(),m.material);mesh.receiveShadow=mesh.castShadow=true;o.g.add(mesh);
   b={mesh,position:[],normal:[],color:[],uv:[],index:[]};o.sleeping.set(m.material,b)
  }
  m.geometry.applyMatrix4(g.matrix);
  const offset=b.position.length/3;
  for(const name of ['position','normal','color','uv']){
   const arr=m.geometry.attributes[name].array;for(const n of arr)b[name].push(n)
  }
  for(let n of m.geometry.index.array)b.index.push(n+offset);
  if(g.record)g.record.spans.push([b,offset*3,b.position.length]);
  m.geometry.dispose();b.dirty=true
 }
 if(g.record)g.record.frames=null;
 o.g.remove(g)
}
function flush(o){
 for(let b of o.sleeping?.values()||[])if(b.dirty){
  b.dirty=false;
  let geo=new T.BufferGeometry();
  for(const name of ['position','normal','color','uv'])geo.setAttribute(name,new T.Float32BufferAttribute(b[name],name==='uv'?2:3));
  geo.setIndex(b.index);b.mesh.geometry.dispose();b.mesh.geometry=geo
 }
}
export function animateFalls(dt,thud){
 const dirty=new Set();
 for(const body of active){
  const {o,g,frames,first}=body;let old=body.time;body.time+=dt/tick;
  if(body.time<0)continue;
  let i=Math.min(Math.floor(body.time),frames.length-1),a=frames[i],b=frames[i+1];
  g.position.copy(a[0]);g.quaternion.copy(a[1]);
  if(first&&old<first&&body.time>=first&&body.large)thud(o,o.g.localToWorld(g.position.clone()));
  if(!b){active.delete(body);sleep(o,g);dirty.add(o)}
  else{g.position.lerp(b[0],body.time-i);g.quaternion.slerp(b[1],body.time-i)}
 }
 for(const o of dirty)flush(o)
}
export function clearFalls(o){
 for(const b of active)if(b.o===o){
  active.delete(b);o.g.remove(b.g);for(const m of b.g.children)m.geometry.dispose()
 }
 for(const b of o.sleeping?.values()||[]){o.g.remove(b.mesh);b.mesh.geometry.dispose()}
 o.slabs=o.sleeping=o.pile=o.frame=null;o.chips=0
}
// Recheck in landing order when a later strike cuts away the ledge beneath
// a slab. Carry the displacement into bodies resting on it, including those
// already batched for rendering. Never push rubble up through a ceiling.
export function resupport(o){
 if(!o.slabs?.length)return;
 o.pile.clear();
 let dirty=false;
 for(const piece of o.slabs){
  let drop=Infinity;
  for(const v of piece.points){
   let base=ground(o,v);
   const surface=o.frame.support(v.x,v.z,Math.min(piece.ceiling,v.y+.014));
   const pile=o.pile.get(key(o,v.x,v.z))||0;
   if(surface>0&&surface<=v.y+.055)base=Math.max(base,surface);
   if(pile>0&&pile<=v.y+.03)base=Math.max(base,pile);
   drop=Math.min(drop,v.y-base)
  }
  if(drop>.055){
   for(const v of piece.points)v.y-=drop;
   if(piece.frames){
    const frames=piece.frames,[p,q]=frames[frames.length-1];
    for(let t=1;t<=Math.ceil(Math.sqrt(drop/4.905)*60);t++)
     frames.push([p.clone().addScaledVector(up,-Math.min(drop,4.905*(t/60)**2)),q])
   }
   for(let [b,a,end] of piece.spans){
    for(let i=a+1;i<end;i+=3)b.position[i]-=drop;
    dirty=b.dirty=true
   }
   for(const [k,y] of piece.top)piece.top.set(k,y-drop)
  }
  for(const [k,y] of piece.top)if((o.pile.get(k)||0)<y)o.pile.set(k,y)
 }
 if(dirty&&!o.replaying)flush(o)
}
export function settle(o){flush(o)}
export function release(o,g,velocity,spin,large,delay=0){
 const box=new T.Box3();
 for(const m of g.children){
  m.geometry.computeBoundingBox();box.union(m.geometry.boundingBox)
 }
 if(box.isEmpty())return;
 const center=box.getCenter(V());
 for(const m of g.children)m.geometry.translate(-center.x,-center.y,-center.z);
 g.position.copy(center);
 const {frames,first}=trajectory(o,g,box,velocity,spin,large);
 if(o.replaying){
  const a=frames[frames.length-1];g.position.copy(a[0]);g.quaternion.copy(a[1]);sleep(o,g)
 }else{
  o.g.add(g);active.add({g,o,frames,first,time:-delay/tick,large})
 }
}

// A few irregular pieces of displaced material remain with the heavier slabs.
export function chips(o,cut,material,shade,area,random){
 const radius=Math.min(o.building?.31:.21,cut.r*.41,Math.sqrt(area)*.34);
 if(radius<.021)return;
 const amount=Math.min(160-(o.chips||0),Math.ceil(Math.min(11,1.5+area*3)));
 for(let i=0;i<amount;i++){
  const glass=material===mat('glass'),wood=material===mat('oak');
  const s=radius*(.45+.62*random()),w=s*(wood?1.57:1),h=s*(glass?.12:wood?.32:.75),d=s*(wood?.4:.83);
  const geo=new T.DodecahedronGeometry(1,0),a=geo.attributes.position,idx=[],colors=[];
  const tint=shade.clone().multiplyScalar(.65+random()*.52),skew=random()*.7-.35;
  for(let j=0;j<a.count;j++){
   let x=a.getX(j),y=a.getY(j),z=a.getZ(j);
   a.setXYZ(j,(x+skew*y)*w,y*h*(1+.29*x),z*d*(1+.22*y));
   idx.push(j);colors.push(tint.x,tint.y,tint.z)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(idx);geo.computeVertexNormals();
  const vec=V(random()-.5,random()-.45,random()-.5);
  const p=cut.p.clone().addScaledVector(vec,cut.r*.86).addScaledVector(cut.n,s+.04);
  geo.translate(p.x,p.y,p.z);
  let m=new T.Mesh(geo,material),g=new T.Group();m.castShadow=m.receiveShadow=true;g.add(m);
  release(o,g,vec.multiplyScalar(2.4).addScaledVector(cut.n,.55+random()*1.35),V(random()-.5,random()-.5,random()-.5).multiplyScalar(14),false);
  o.chips=(o.chips||0)+1
 }
}

