import {V,T,mat} from './engine.js';

// Damage removes solid samples from a local support lattice. This grid never
// supplies render geometry. The visible break edges come from polygon clipping.
const clamp=T.MathUtils.clamp;
export function frameFor(o){
 if(o.frame)return o.frame;
 const step=o.building?.18:o.k==='paint'?.085:.043;
 const bound=new T.Box3(),parts=[];
 for(const m of o.g.children)for(const part of m.userData.parts||[]){
  bound.union(part.bounds);parts.push([part,m.material])
 }
 const base=bound.min.clone().addScalar(-step*1.45);
 const [nx,ny,nz]=bound.getSize(V()).toArray().map(n=>Math.ceil(n/step)+4);
 const layer=nx*nz,total=layer*ny,grid=new Uint8Array(total),lost=new Uint32Array(total);
 const snap=(x,b)=>Math.round((x-b)/step);
 function near(x,y,z){
  const a=snap(x,base.x),b=snap(y,base.y),c=snap(z,base.z);
  return a<0||b<0||c<0||a>=nx||b>=ny||c>=nz?-1:a+b*layer+c*nx
 }
 function scan(box,op){
  let l=box.min,h=box.max;
  const x0=Math.max(0,snap(l.x,base.x)),x1=Math.min(nx-1,snap(h.x,base.x)),
   z0=Math.max(0,snap(l.z,base.z)),z1=Math.min(nz-1,snap(h.z,base.z)),
   y0=Math.max(0,snap(l.y,base.y)),y1=Math.min(ny-1,snap(h.y,base.y));
  for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)
   op(x+y*layer+z*nx,x*step+base.x,y*step+base.y,z*step+base.z)
 }
 for(let [part,m] of parts){
  const {bounds,shape,params,matrix}=part,inv=matrix.clone().invert(),q=V();
  const bearing=m===mat('lime')||m===mat('rock')||m===mat('pave');
  scan(bounds,(i,x,y,z)=>{
   if(!o.building||o.style){
    q.set(x,y,z).applyMatrix4(inv);
    if(shape==='CylinderGeometry'&&(Math.hypot(q.x,q.z)>Math.max(params.radiusTop,params.radiusBottom)+step*.54||Math.abs(q.y)>params.height/2+step*.54))return;
    if(shape==='BoxGeometry'&&(Math.abs(q.x)>params.width/2+step*.67||Math.abs(q.y)>params.height/2+step*.67||Math.abs(q.z)>params.depth/2+step*.67))return
   }
   grid[i]=Math.max(grid[i],bearing?2:1)
  })
 }
 const q=V(),directions=[1,-1,nx,-nx,layer,-layer];
 function erase(cut){
  scan(cut.bounds,(i,x,y,z)=>{
   if(!grid[i])return;
   q.set(x,y,z);
   if(cut.planes.every(p=>p.distanceToPoint(q)<=0))grid[i]=0
  })
 }
 // Walk from ground contacts. Remaining isolated samples belong to loose islands.
 function detach(){
  const queue=new Uint32Array(total),visited=new Uint8Array(total);
  let end=0;
  const roots=layer*(snap(o.building?.075:.028,base.y)+1);
  for(let i=0;i<roots;i++)if(grid[i]){visited[i]=1;queue[end++]=i}
  for(let start=0;start<end;start++){
   let i=queue[start];
   for(let j=0;j<6;j++){
    const k=i+directions[j];
    if(grid[k]&&!visited[k]){visited[k]=1;queue[end++]=k}
   }
  }
  // Give each disconnected component its own rigid transform.
  let label=0;
  for(let i=0;i<total;i++)if(grid[i]&&!visited[i]){
   queue[0]=i;end=1;grid[i]=0;label++;
   for(let start=0;start<end;start++){
    const j=queue[start];lost[j]=label;
    for(const k of directions)if(grid[j+k]&&!visited[j+k]){grid[j+k]=0;queue[end++]=j+k}
   }
  }
  return label>0
 }
 function detached(p){
  const i=near(p.x,p.y,p.z);
  if(i<0||grid[i])return false;
  if(lost[i])return lost[i];
  for(const d of directions)if(lost[i+d])return lost[i+d];
  return 0
 }
 // A bay carries the facade between the midpoints of adjacent piers. Test
 // the narrowest remaining section of each pier under the cantilever.
 const failed=new Set();
 const roof=parts.find(([p])=>p.shape==='BoxGeometry'&&p.params.width===12.68)?.[0].bounds;
 const roofLoss=new Set();
 function upperSupport(cut,result){
  if(!roof||cut.bounds.max.y<3.5||cut.bounds.min.y>6.4)return;
  const mid=(roof.min.x+roof.max.x)/2;
  for(const side of [-1,1]){
   let x=mid+side*5.72;
   if(roofLoss.has(side)||x<cut.bounds.min.x-.25||x>cut.bounds.max.x+.25)continue;
   let weak=1;
   for(let y=3.69;y<6.35;y+=step){
    let span=0,total=0;
    for(let z=2.31;z<5.5;z+=step)for(let u=-.105;u<=.11;u+=.21){
     if(grid[near(x+u,y,z)]===2)span++;
     total++
    }
    weak=Math.min(weak,span/total)
   }
   if(weak>.29)continue;
   roofLoss.add(side);
   let edge=side===1?roof.max.x+.1:roof.min.x-.1;
   for(let i=0;i<2;i++){
    let a=edge-i*1.86*side,b=a-side*1.86;
    result.push(new T.Box3(V(Math.min(a,b),6.358,2.07),V(Math.max(a,b),7.33,5.83)))
   }
  }
 }
 function failures(cut){
  if(!o.building){
   // A torn neck buckles. Count overlapping dents as loss of section even
   // when the original cylinder's undeformed lattice still touches the base.
   const neck=o.name==='Fire hydrant'?.49:o.name==='Street sign'?1.68:0;
   if(!neck||failed.size||cut.p.y>neck||cut.p.y<-.03)return [];
   const height=Math.max(.055,cut.p.y-.025);
   const width=neck<1?.145:.04;
   let intact=0,total=0;
   for(let x=-width;x<=width;x+=step*.5)for(let z=-width;z<=width;z+=step*.5){
    if(x*x+z*z>width*width)continue;
    total++;
    if(grid[near(x,height,z)])intact++
   }
   const crushed=o.records.some(row=>row[9]===1&&Math.abs(row[1]-height)<.255);
   if(intact>total*(crushed?.88:.38)&&!(crushed&&neck<1))return [];
   failed.add(0);
   return [new T.Box3(V(-1.55,height,-.7),V(1.55,o.h+.25,.7))]
  }
  if(o.style){
   const out=[];
   if(!o.bays||cut.bounds.min.y>3.6||cut.bounds.max.z<3.38)return out;
   for(let x of [-6.72,-2.24,2.24,6.72]){
    if(failed.has(x)||cut.bounds.min.x>x+.3||cut.bounds.max.x<x-.3)continue;
    let strength=1,level;
    for(let y=.4;y<3.54;y+=step){
     let solid=0;
     for(let u of [-.15,0,.15])for(let j=0;j<10;j++)
      if(grid[near(x+u,y,3.66+j*.18)]===2)solid++;
     if(solid/30<strength){strength=solid/30;level=y}
    }
    if(strength>.37)continue;
    failed.add(x);
    // Release the damaged front bay up to the next anchored storey.
    const left=Math.max(-7.6,x-2.24),right=Math.min(7.6,x+2.24);
    for(const [a,b,z] of [[level,3.56,3.29],[3.56,4.23,3.01],[4.23,5.65,3.22],[5.65,6.96,3.22]])
     for(let j=0;j<2;j++)out.push(new T.Box3(V(left+(right-left)*j/2,a,z),V(left+(right-left)*(j+1)/2,b,7.1)))
   }
   return out
  }
  if(cut.bounds.max.z<2.3)return [];
  const result=[];
  upperSupport(cut,result);
  if(cut.bounds.min.y>3.45)return result;
  for(const [x,left,right] of [[-7.18,-7.85,-3.01],[1.17,-3.01,4.18],[7.18,4.18,7.85]]){
   if(failed.has(x)||x<cut.bounds.min.x-.26||x>cut.bounds.max.x+.26)continue;
   let level=0,weakest=1;
   for(let y=.31;y<3.1;y+=step){
    let sum=0,count=0;
    for(let z=2.55;z<4.98;z+=step)for(let u=-.14;u<=.15;u+=.14){
     if(grid[near(x+u,y,z)]===2)sum++;
     count++
    }
    if(sum/count<weakest){weakest=sum/count;level=y}
   }
   if(weakest>.46)continue;
   failed.add(x);
   // Fracture the compromised span at construction joints. Stagger the
   // joints at each storey so the balcony, cladding and roof fall separately.
   for(let [lo,hi,back] of [[level,3.068,2.44],[3.068,3.495,2.44],[3.495,4.63,2.76],[4.63,6.355,2.76],[6.355,7.97,2.87]]){
    if(hi<=lo)continue;
    const n=Math.ceil((right-left)/(lo<3?2.25:1.85));
    for(let j=0;j<n;j++){
     let a=left+(right-left)*j/n,b=left+(right-left)*(j+1)/n;
     result.push(new T.Box3(V(a,lo,back),V(b,hi,5.805)))
    }
   }
  }
  return result
 }
 // Estimate the highest intact support under a falling piece, excluding
 // overhanging parts above it. Contact samples are in the object's local frame.
 function support(x,z,ceiling){
  const a=snap(x,base.x),c=snap(z,base.z);
  if(a<0||a>=nx||c<0||c>=nz)return 0;
  for(let y=Math.min(ny-1,Math.floor((ceiling-base.y)/step));y>=0;y--)
   if(grid[a+y*layer+c*nx]>=(o.building?2:1))return Math.max(0,base.y+y*step+step*.42);
  return 0
 }
 return o.frame={step,erase,detach,detached,failures,support,grid,near,failed}
}

export function fractureBox(box){
 // Give adjacent shears a narrow kerf so shared coplanar end caps
 // cannot survive as isolated sheets in the opening.
 box=box.clone().expandByScalar(.002);
 const p=box.getCenter(V()),s=box.getSize(V()),planes=[];
 for(const key of ['x','y','z'])for(const sign of [1,-1]){
  let n=V();n[key]=sign;
  const edge=p[key]+sign*s[key]/2;
  let d=-sign*edge;
  if(key==='x'){
   // Align adjacent cuts to the same slanted fracture plane.
   const slope=.19*Math.sin(2.37*(edge-sign*.002));
   n.z=sign*slope;d-=n.z*4.1
  }
  planes.push(new T.Plane(n,d).normalize())
 }
 box.min.x-=.46;box.max.x+=.46;
 return {bounds:box,p,n:V(0,0,1),r:s.length(),depth:s.z,planes,shear:true}
}

