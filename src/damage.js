import {T,V,pi,mat} from './engine.js';
import {frameFor,fractureBox} from './structure.js';
import {release,chips,settle,clearFalls,resupport} from './rubble.js';

// All work happens in the rigid mesh's local space. Store the cuts, not a huge
// serialized mesh. A plane's negative half space is inside the cutting volume.
const axis=n=>Math.abs(n.y)<.85?V(0,1,0):V(1,0,0);
const basis=n=>{let u=axis(n).cross(n).normalize();return [u,n.clone().cross(u)]};
const vertex=(p,n,c,u)=>({p,n,c,u});
function mix(a,b,t){
 return vertex(a.p.clone().lerp(b.p,t),a.n.clone().lerp(b.n,t),a.c.clone().lerp(b.c,t),a.u.clone().lerp(b.u,t))
}
function bisect(poly,plane){
 let inside=[],outside=[],a=poly[poly.length-1],da=plane.distanceToPoint(a.p);
 for(const b of poly){
  const db=plane.distanceToPoint(b.p);
  if((da<0)!==(db<0)){
   let q=mix(a,b,da/(da-db));inside.push(q);outside.push(q)
  }
  (db<=0?inside:outside).push(b);a=b;da=db
 }
 return [inside,outside]
}
function clip(poly,planes){
 for(const pl of planes){
  if(poly.length<3)return [];
  if(!poly.every(v=>pl.distanceToPoint(v.p)<=0))poly=bisect(poly,pl)[0]
 }
 return poly
}
function subtract(poly,cut,out){
 const planes=cut.planes;
 // Avoid tessellating faces where only the infinite plane extensions intersect.
 const {min,max}=cut.bounds;
 if(poly.every(v=>v.p.x<min.x)||poly.every(v=>v.p.x>max.x)||poly.every(v=>v.p.z<min.z)||poly.every(v=>v.p.z>max.z)||poly.every(v=>v.p.y<min.y)||poly.every(v=>v.p.y>max.y)){out.push(poly);return}
 for(const pl of planes)if(poly.every(v=>pl.distanceToPoint(v.p)>=-1e-6)){out.push(poly);return}
 let keep=[],part=poly;
 for(const pl of planes){
  if(part.every(v=>pl.distanceToPoint(v.p)<=0))continue;
  let [inside,outside]=bisect(part,pl);
  if(inside.length<3){out.push(poly);return}
  if(outside.length>=3)keep.push(outside);
  part=inside
 }
 out.push(...keep);return part
}
function cutter(p,n,r,depth,seed){
 const [u,v]=basis(n),planes=[];
 function add(vec,d){
  let plane=new T.Plane(vec,-vec.dot(p)-d).normalize();planes.push(plane)
 }
 add(n.clone(),r*.49);add(n.clone().negate(),depth);
 const count=19;
 for(let i=0;i<count;i++){
  let a=pi*2*(i+.16*Math.sin(5*i+seed))/count+seed;
  let dir=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
  // Wider chipped lip, steep sides, then a series of tapered facets.
  add(dir.clone().addScaledVector(n,.09),r*(1+.05*Math.cos(7*i+seed)));
  add(dir.clone().addScaledVector(n,-.54*r/depth),r*(.97+.052*Math.sin(i*7.1+seed)));
  if(i%2===0)add(dir.addScaledVector(n,-2.4*r/depth),r*(2.42+.19*Math.sin(i+seed)))
 }
 const size=Math.hypot(r*1.22,Math.max(r*.5,depth));
 return {p,n,r,depth,planes,bounds:new T.Box3().setFromCenterAndSize(p,V(2,2,2).multiplyScalar(size))}
}
function capFaces(cut){
 const {planes,p,n,r,depth}=cut;
 let corners=[],scale=(r+depth)*2.5;
 for(const plane of planes){
  let normal=plane.normal.clone().negate(),[a,b]=basis(normal),q=plane.projectPoint(p,V());
  let poly=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>vertex(q.clone().addScaledVector(a,x*scale).addScaledVector(b,y*scale),normal,V(),new T.Vector2(x*scale,y*scale)));
  poly=clip(poly,planes.filter(k=>k!==plane));
  if(poly.length>=3)corners.push(poly)
 }
 return corners
}
function boxPlanes(block){
 let planes=[];
 for(const [d,extent] of [[V(1),block.width],[V(0,1),block.height],[V(0,0,1),block.depth]]){
  for(let sign of [-1,1])planes.push(new T.Plane(d.clone().multiplyScalar(sign),-extent/2).applyMatrix4(block.matrix))
 }
 return planes
}
function read(geo){
 const {position,normal,color,uv}=geo.attributes,idx=geo.index,points=[],polys=[];
 for(let i=0;i<position.count;i++)points.push(vertex(V().fromBufferAttribute(position,i),V().fromBufferAttribute(normal,i),V().fromBufferAttribute(color,i),new T.Vector2().fromBufferAttribute(uv,i)));
 for(let i=0;i<idx.count;i+=3)polys.push([points[idx.getX(i)],points[idx.getX(i+1)],points[idx.getX(i+2)]]);
 return polys
}
function replace(m,polys){
 let p=[],c=[],u=[],n=[],idx=[];
 for(const face of polys){
  const j=p.length/3;
  for(const v of face){
   p.push(v.p.x,v.p.y,v.p.z);c.push(v.c.x,v.c.y,v.c.z);u.push(v.u.x,v.u.y);n.push(v.n.x,v.n.y,v.n.z)
  }
  for(let i=2;i<face.length;i++)idx.push(j,j+i-1,j+i)
 }
 const geo=new T.BufferGeometry();
 for(const [name,a,size] of [['position',p,3],['color',c,3],['uv',u,2],['normal',n,3]])geo.setAttribute(name,new T.Float32BufferAttribute(a,size));
 geo.setIndex(idx);geo.computeBoundingBox();geo.computeBoundingSphere();
 if(m.original)m.geometry.dispose();else m.original=m.geometry;
 m.geometry=geo;m.faces=polys;m.visible=idx.length>0
}
// Subdivide just the impacted triangles of sheet metal, preserving shared edges.
function dent(poly,cut,out){
 let change=0;
 let {p,n,r,depth}=cut;
 function split(a,b,c,level){
  const tri=new T.Triangle(a.p,b.p,c.p);
  if(level<18&&tri.getArea()>1e-9&&tri.closestPointToPoint(p,V()).distanceToSquared(p)<r*r){
   let ab=a.p.distanceToSquared(b.p),bc=b.p.distanceToSquared(c.p),ca=c.p.distanceToSquared(a.p);
   if(Math.max(ab,bc,ca)>r*r*.072){
    if(bc>ab&&bc>=ca)[a,b,c]=[b,c,a];else if(ca>ab&&ca>bc)[a,b,c]=[c,a,b];
    const m=mix(a,b,.5);split(a,m,c,level+1);split(m,b,c,level+1);return
   }
  }
  let area=tri.getArea();
  out.push([a,b,c].map(v=>{
   let delta=v.p.clone().sub(p),d=delta.length()/r;
   if(d>=1)return v;
   let t=(1-d*d)**2,normal=v.n.clone();
   if(v.n.dot(n)>.2)normal.addScaledVector(delta.addScaledVector(n,-delta.dot(n)),-4*depth*(1-d*d)/(r*r)).normalize();
   change+=area*t/3;
   return vertex(v.p.clone().addScaledVector(n,-depth*t),normal,v.c.clone().multiplyScalar(1-.48*t),v.u)
  }))
 }
 split(poly[0],poly[1],poly[2],0);return change
}
function intersectingCaps(m,cut,previous,faces,out,loose,o){
 let base=m.material===mat('glass')?0xb1dae0:m.material===mat('oak')?0xbd8149:m.material===mat('flat')||m.material===mat('metal')?0x777474:0x998676;
 let pigment=new T.Color(base);
 for(const block of m.userData.blocks){
  if(!block.bounds.intersectsBox(cut.bounds))continue;
  let planes=boxPlanes(block);
  for(const face of faces){
   let patch=clip(face,planes);if(patch.length<3)continue;
   let sections=[patch];
   for(const old of previous){
    if(!old.bounds.intersectsBox(cut.bounds))continue;
    let keep=[];for(let poly of sections)subtract(poly,old,keep);
    sections=keep;if(!sections.length)break
   }
   for(const poly of sections){
    if(o.hasLoose&&o.frame.detached(centroid(poly)))continue;
    let patch=poly.map(({p,n,u})=>{
    let inset=cut.n.dot(cut.p.clone().sub(p))/cut.depth;
    const f=(.96-.58*Math.max(0,inset))*(.78+.21*Math.sin(48*p.x+103*p.y+57*p.z));
    return vertex(p,n,V(pigment.r,pigment.g,pigment.b).multiplyScalar(f),u)
   });
    out.push(patch);
    if(loose)loose.push(patch.map(v=>vertex(v.p,v.n.clone().negate(),v.c,v.u)).reverse())
   }
  }
 }
}
// Generate branching fissures on the plane of each affected finish. Clip the
// ribbons at panel edges and remove them wherever later cuts take material away.
let crackMaterial;
function fissures(o,cut,seed){
 const {p,n,r,depth}=cut,[u,v]=basis(n),patches=[];
 let state=Math.floor(seed*100000);
 function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 for(const m of o.g.children){
  if(!m.visible||!m.userData.blocks)continue;
  const glass=m.material===mat('glass'),wood=m.material===mat('oak');
  for(const block of m.userData.blocks){
   if(!cut.bounds.intersectsBox(block.bounds))continue;
   const planes=boxPlanes(block),pl=planes.find(b=>b.normal.dot(n)>.999);
   if(!pl)continue;
   const inset=pl.distanceToPoint(p);
   if(inset<-.28*r||inset>depth*.9)continue;
   const center=pl.projectPoint(p,V());
   if(block.bounds.distanceToPoint(center)>r*1.11)continue;
   const limits=planes.filter(b=>b!==pl);
   function ribbon(start,end,w1,w2,col){
    const dir=end.clone().sub(start).cross(n).normalize();
    let face=[[start,-w1],[end,-w2],[end,w2],[start,w1]].map(([point,w])=>vertex(point.clone().addScaledVector(dir,w),n,V(col,col,col),new T.Vector2()));
    face=clip(face,limits);if(face.length<3)return;
    let segments=[face];
    for(const previous of o.cuts){
     if(!previous.bounds.intersectsBox(block.bounds))continue;
     let keep=[];for(let section of segments)subtract(section,previous,keep);
     segments=keep
    }
    patches.push(...segments)
   }
   const count=glass?31:wood?14:24;
   for(let i=0;i<count;i++){
    let a=2*pi*(i+random())/count;
    let radial=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
    let side=radial.clone().cross(n);
    let rim=Infinity;
    for(const plane of cut.planes){
     let dot=radial.dot(plane.normal);
     if(dot>.001)rim=Math.min(rim,-plane.distanceToPoint(center)/dot)
    }
    if(!isFinite(rim)||rim<.04)continue;
    let start=center.clone().addScaledVector(radial,rim+.0003);
    if(block.bounds.distanceToPoint(start)>.015)continue;
    const len=r*(.09+random()**2*(glass?.76:wood?.36:.59));
    const dark=glass?(random()<.62?.92:.022):.028;
    const width=r*(.0035+.008*random())+.002;
    for(let j=0;j<6;j++){
     let next=start.clone().addScaledVector(radial,len*(.11+random()*.12)).addScaledVector(side,len*(random()-.5)*.19);
     const w=width*(1-j/6);
     ribbon(start,next,j===0?w*(glass?2:5):w,w*.68,dark);
     if(j===2&&random()>.35){
      ribbon(start,start.clone().addScaledVector(radial,len*.19).addScaledVector(side,len*(random()>.5?.25:-.25)),w*.82,0,dark)
     }
     start=next
    }
   }
  }
 }
 if(!o.cracks&&patches.length){
  if(!crackMaterial)crackMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  o.cracks=new T.Mesh(new T.BufferGeometry(),crackMaterial);o.g.add(o.cracks)
 }
 if(o.cracks){
  for(const f of o.cracks.faces||[])subtract(f,cut,patches);
  replace(o.cracks,patches)
 }
}

function centroid(poly){
 let p=V();for(const v of poly)p.add(v.p);return p.multiplyScalar(1/poly.length)
}
function areaOf(poly){
 let area=0;
 for(let j=2;j<poly.length;j++)area+=new T.Triangle(poly[0].p,poly[j-1].p,poly[j].p).getArea();
 return area
}
function addPart(g,m,polys){
 if(!polys.length)return;
 const piece=new T.Mesh(new T.BufferGeometry(),m.material);
 piece.castShadow=piece.receiveShadow=true;replace(piece,polys);piece.original.dispose();piece.original=piece.faces=null;g.add(piece)
}
function split(o,cut,metal=false){
 const faces=metal?[]:capFaces(cut),g=cut.shear?new T.Group():null;
 let area=0,biggest=0,material,shade,weighted=0;
 for(const m of [...o.g.children]){
  if(!m.visible||(!m.userData.blocks&&m!==o.cracks)||(!cut.shear&&m===o.cracks))continue;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  if(!m.geometry.boundingBox.intersectsBox(cut.bounds))continue;
  const next=[],loose=cut.shear?[]:null;
  let exposed=0,color;
  for(const poly of m.faces||read(m.geometry)){
   if(metal){
    let d=dent(poly,cut,next);exposed+=d;
    if(d>0)color=poly[0].c
   }else{
    const patch=subtract(poly,cut,next);
    if(!patch)continue;
    if(loose)loose.push(patch);
    if(m!==o.cracks){
     const a=areaOf(patch);
     exposed+=a;if(!color||a>.005)color=patch[0].c
    }
   }
  }
  if(!metal&&m.userData.blocks)intersectingCaps(m,cut,o.cuts,faces,next,loose,o);
  if(loose)addPart(g,m,loose);
  if(exposed>biggest){material=m.material;shade=color;biggest=exposed}
  area+=exposed;
  weighted+=exposed*(m.material===mat('leaf')?.12:m.material===mat('metal')||m.material===mat('paint')?1.45:m.material===mat('glass')?1.22:1);
  if(cut.shear){m.faces=next;m.pending=true}
  else replace(m,next)
 }
 if(!metal){o.cuts.push(cut);o.frame.erase(cut)}
 return {g,area,weighted,shade,material}
}
function islands(o,random){
 if(!o.frame.detach())return 0;
 o.hasLoose=true;
 const groups=new Map();
 let area=0;
 for(const m of [...o.g.children]){
  if(!m.visible||(!m.userData.blocks&&m!==o.cracks))continue;
  const keep=[],parts=new Map();
  for(let poly of m.faces||read(m.geometry)){
   const p=centroid(poly);
   const label=o.frame.detached(p);
   if(!label){keep.push(poly);continue}
   const k=label;
   if(!parts.has(k))parts.set(k,[]);
   parts.get(k).push(poly);
   if(m!==o.cracks)area+=areaOf(poly)
  }
  if(parts.size){
   replace(m,keep);
   for(let [k,polys] of parts){
    if(!groups.has(k))groups.set(k,new T.Group());
    addPart(groups.get(k),m,polys)
   }
  }
 }
 for(let g of groups.values())release(o,g,V(random()-.5,.1,random()-.3),V(random()*2-.5,random()-.5,random()*2-1),true);
 return area
}
function apply(o,data){
 const [x,y,z,i,j,k,r,depth,seed,mode]=data,cut=cutter(V(x,y,z),V(i,j,k).normalize(),r,depth,seed);
 let state=Math.round(seed*100000);
 const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 o.cuts??=[];o.records??=[];
 const metal=mode===1||(mode===undefined&&(o.k==='paint'||o.k==='metal'));
 frameFor(o);
 const result=split(o,cut,metal);
 o.records.push(data);
 let collapse=0,failures=[];
 if(!metal){
  fissures(o,cut,seed);
  failures=o.frame.failures(cut);
  let falling=[];
  for(const box of failures){
   const part=split(o,fractureBox(box));
   collapse+=part.area;
   if(part.g.children.length)falling.push([part.g,box.min.y])
  }
  for(const m of o.g.children)if(m.pending){replace(m,m.faces);m.pending=false}
  for(const [g,y] of falling){
   if(!o.building){
    const dir=cut.n.clone();dir.y=0;dir.normalize();
    release(o,g,dir.clone().multiplyScalar(-1.15).add(V(.23,.26,0)),V(-dir.z,.23,dir.x).multiplyScalar(5.2),true);
    continue
   }
   release(o,g,V(random()*2.6-1.3,.04,1.65+random()*1.65+y*.21),V((y>3.49&&y<6?1.35:.14)+random()*.73,random()*.8-.4,random()*.8-.4),true,y*.04+random()*.135)
  }
  collapse+=islands(o,random);
  // The deformed surface can split before the coarser sampling grid.
  // Detect empty horizontal slices on actual surviving triangles.
  if(!o.building){
   const spans=[];
   for(const m of o.g.children)if(m.visible&&m.userData.blocks){
    for(const poly of m.faces||read(m.geometry)){
     let lo=Infinity,hi=-Infinity;
     for(const v of poly){lo=Math.min(lo,v.p.y);hi=Math.max(hi,v.p.y)}
     spans.push([lo,hi])
    }
   }
   let top=.013;
   for(const [lo,hi] of spans.sort((a,b)=>a[0]-b[0])){
    if(lo>top+.006)break;
    top=Math.max(top,hi)
   }
   if(spans.some(([lo])=>lo>top+.006)){
    const g=new T.Group();
    for(const m of [...o.g.children])if(m.visible&&(m.userData.blocks||m===o.cracks)){
     const keep=[],loose=[];
     for(const poly of m.faces||read(m.geometry)){
      if(centroid(poly).y>top+.003){loose.push(poly);collapse+=areaOf(poly)}
      else keep.push(poly)
     }
     if(loose.length){addPart(g,m,loose);replace(m,keep)}
    }
    const gap=fractureBox(new T.Box3(V(-6,top+.002,-6),V(6,o.h+1,6)));
    o.cuts.push(gap);o.frame.erase(gap);
    release(o,g,V(.26,.04,.54),V(2,.4,-1),true)
   }
  }
  if(o.building)resupport(o);
  if(result.area>.0001)chips(o,cut,result.material,result.shade,result.area,random)
 }
 o.empty=!o.g.children.some(m=>m.userData.blocks&&m.visible);
 if(o.shade)o.shade.visible=!o.empty;
 return {damage:result.weighted,collapse,failed:failures.length>0}
}
export function impact(o,point,normal,r,depth){
 let p=o.g.worldToLocal(point.clone()),n=normal.clone().transformDirection(o.g.matrixWorld.clone().invert());
 // Sheet metal yields first, then tears on a powered or repeated strike.
 const metal=(o.k==='paint'||o.k==='metal')&&r<.5&&!o.cuts?.length&&
  !(o.records||[]).some(([x,y,z])=>Math.hypot(x-p.x,y-p.y,z-p.z)<r*.85);
 let data=[...p.toArray(),...n.toArray(),r,depth,Math.random()*6.28,Number(metal)].map(v=>Math.round(v*100000)/100000);
 return apply(o,data)
}
export function restore(o,records){
 o.replaying=true;
 for(const data of records||[])apply(o,data);
 o.replaying=false;settle(o)
}
export function rebuild(o){
 clearFalls(o);o.empty=o.hasLoose=false;if(o.shade)o.shade.visible=true;
 if(o.cracks){o.g.remove(o.cracks);o.cracks.geometry.dispose();o.cracks.original?.dispose();o.cracks=null}
 for(const m of o.g.children)if(m.original){
  m.geometry.dispose();m.geometry=m.original;m.original=m.faces=null;m.visible=true
 }
 o.cuts=[];o.records=[]
}
export function removed(o,x,y,z){
 if(o.empty)return true;
 if(!o?.cuts?.length)return false;
 const p=V(x,y,z).applyMatrix4(o.g.matrixWorld.clone().invert());
 return (o.hasLoose&&o.frame.detached(p))||o.cuts.some(c=>c.bounds.containsPoint(p)&&c.planes.every(pl=>pl.distanceToPoint(p)<0))
}
