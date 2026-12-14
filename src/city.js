import {T,group,box,cyl,ball,rod,V,pi,bake,scene,shadow} from './engine.js';
import {DX,DZ,X,Z,halfX,halfZ,sector,address,districts,center} from './atlas.js';
import {design} from './architecture.js';
const ink=0x263243,white=0xfff3db,yellow=0xf5b439;
const tiles=new Map(),catalog=new Map(),trees=[],models=[],homes=[];
const fleet=[];
const special=['crane','spire','silo','clock','clock','spire','beacon','clock','crane'];
let avenue,cross,origin,stock,refs,lastX=Infinity,lastZ=Infinity;
function pavement(crossing){
 const g=group();
 if(!crossing){
  box(g,0,-.181,0,11,.36,124,0x9b9ba2,'tar');
  for(let s of [-1,1]){
   box(g,s*.11,.002,0,.087,.004,124,yellow,'lime');
   box(g,s*18.71,.039,0,26.58,.20,124,white,'pave');
   box(g,s*5.41,.052,0,.18,.18,124,0xc7c1b9,'pave');
   box(g,s*5.08,.002,0,.46,.004,124,0xb2aea4,'pave');
   for(let j=-10;j<=10;j++){
    box(g,s*3.16,.005,j*5.78,.116,.005,2,white,'lime');
    box(g,s*5.32,.092,j*5.78,.097,.166,1.92,0xcf5949);
    box(g,s*29,.142,j*5.78,3.85,.004,.11,0xe5cf9e,'lime')
   }
   for(let j=-2;j<=2;j++){
    const z=j*25.1+5;
    cyl(g,5.72*s,3.19,z,.057,.11,6.3,ink,'metal');
    rod(g,V(5.72*s,6.24,z),V(4.32*s,6.69,z),.068,ink,'metal');
    box(g,4.31*s,6.67,z,1,.19,.36,ink);
    box(g,4.31*s,6.57,z,.81,.046,.33,white)
   }
  }
 }else{
  box(g,0,-.189,68,64,.38,12,0x92959c,'tar');
  for(let s of [-1,1]){
   box(g,19.6*s,.005,68,24.8,.006,.133,yellow,'lime');
   for(let n=-5;n<=5;n++){
    box(g,n*.876,.005,68+4.87*s,.445,.006,1.88,white,'lime');
    box(g,s*6.02,.006,68+n*.88,1.85,.006,.38,white,'lime')
   }
   for(let t of [-1,1]){
    cyl(g,6.32*s,1.53,68+t*6.61,.061,.093,3.06,ink,'metal');
    box(g,6.32*s,2.87,68+t*6.61,1.48,.41,.12,0x156c60,'paint');
    box(g,6.32*s,2.87,68+t*6.61,1.07,.062,.13,white)
   }
  }
 }
 bake(g);for(const m of g.children)m.castShadow=false;
 return g
}
// Instances share all uncut geometry. Cutting swaps only the struck mesh.
function instance(g){
 const out=group();
 for(const m of g.children){
  if(!m.userData.blocks)continue;
  const copy=new T.Mesh(m.geometry,m.material);copy.userData=m.userData;
  copy.castShadow=copy.receiveShadow=true;out.add(copy)
 }
 return out
}
function container(v){
 let g=group(),color=[0xc35134,0x347580,0x3b4c71][v];
 box(g,0,1.28,0,2.42,2.56,5.84,color,'metal');
 for(let s of [-1,1]){
  for(let j=-8;j<=8;j++)box(g,s*1.224,1.28,j*.33,.076,2.41,.147,color,'paint');
  for(let x of [-1,-.27,.27,1])box(g,x,1.28,s*2.946,.058,2.44,.079,0xc7bdb5,'metal');
  box(g,.62,1.84,s*2.958,.45,.32,.034,white)
 }
 return {g:bake(g,true),w:1.28,d:3,h:2.6,k:'paint',color,name:'Cargo container'}
}
function template(style,v){
 const key=style+v;
 if(!catalog.has(key))catalog.set(key,design(style,v));
 return catalog.get(key)
}
export function initCity(start,buildings,props,walls,palm){
 origin=start;refs={buildings,props,walls};
 stock={b:buildings.length,p:props.length,w:walls.length};
 for(let o of [...buildings,...props])o.block=center(4);
 for(let i of [0,1,2]){
  let a=group();palm(a,0,0,6.72+i*1.65);trees.push(bake(a));
  const b=buildings[i],side=Math.sign(b.x);
  const far=group();box(far,0,b.h/2-.44,0,14,b.h-1.2,10,b.color);
  box(far,0,2,4.9,13.4,2.6,.34,ink);box(far,0,4.98,4.25,11.52,2.59,.41,0x455362);
  homes.push({...b,far:bake(far),walls:walls.filter(o=>o.structure===b).map(o=>({u:side*(o.z-b.z),v:-side*(o.x-b.x),w:o.w,d:o.d,min:o.min,h:o.h}))});
  models.push(container(i))
 }
 for(let name of ['Timber crate','Cedar bench','Garden planter','Street sign','Fire hydrant','Road barrier','Parked coupe'])
  models.push(props.find(o=>o.name===name));
 // Preserve pristine prototypes even as the first block is damaged.
 fleet.push(...props.filter(o=>o.name==='Parked coupe'));
 for(let o of [...homes,...models,...fleet])o.template=instance(o.g);
 avenue=pavement(false);cross=pavement(true);
 const shore=group(scene);
 box(shore,0,-.95,0,halfX*2,1.45,halfZ*2,0x796f60,'rock');
 for(let s of [-1,1]){
  box(shore,halfX*s,-.58,0,.61,1.5,halfZ*2,0xc4bba9,'rock');
  box(shore,0,-.58,halfZ*s,halfX*2,1.5,.59,0xc4bba9,'rock');
  for(let i=-23;i<=23;i++){
   box(shore,s*(halfX+5),-.26,i*24,10,.41,3.54,0xa17d54,'oak');
   for(let u of [-1,1])cyl(shore,s*(halfX+9.64),-.41,i*24+1.64*u,.167,.217,2.34,ink)
  }
 }
 // Masts, canvas and dark hulls mark the western marina.
 for(let i=0;i<27;i++){
  const boat=group(shore,-halfX-16-(i%3)*7,-.92,140+i*16);
  boat.rotation.y=.25+.61*Math.sin(1.23*i);
  const sail=i%4?white:0xffb461;
  box(boat,0,.35,0,2.55,1.01,8.22,i%2?ink:white,'paint',.45);
  box(boat,0,.91,.2,2.61,.23,7.95,white);
  box(boat,0,1.25,1.67,1.92,.8,2.37,white,'paint',.19);
  cyl(boat,0,6,0,.052,.089,12,ink,'metal');
  for(const s of [-1,1]){
   const verts=[0,2,.24*s,0,2,3.95*s,0,s===1?11.5:9.6,.24*s,.68,4.72,1.36*s];
   const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   let col=new T.Color(sail);mesh.setAttribute('color',new T.Float32BufferAttribute(Array(4).fill(col.toArray()).flat(),3));
   mesh.setIndex([0,1,3,3,1,2,3,2,0]);mesh.computeVertexNormals();
   const m=new T.Mesh(mesh,trees[0].children.find(m=>m.material.side===T.DoubleSide).material);
   m.castShadow=true;boat.add(m)
  }
 }
 bake(shore)
}
function make(i,j){
 const x=i*DX,z=j*DZ,d=sector(i,j),id=address(i,j),style=districts[d][3],g=group(scene,x,0,z);
 const lots=[],fixed=[],foliage=[];
 let seed=(id+821)*249791;
 const rnd=n=>Math.floor(n*((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296));
 function add(model,u,v,s,building=false,landmark=false){
  const lot={model,x:x+u,z:z+v,u,v,s,building,block:id,id:'a'+id+'-'+lots.length,landmark};
  lots.push(lot);
  if(building){
   lot.low=model.far.clone();lot.low.position.set(u,.14,v);lot.low.rotation.y=-s*pi/2;g.add(lot.low)
  }
 }
 g.add(cross.clone());
 if(j===-Z){let edge=cross.clone();edge.position.z=-DZ;g.add(edge)}
 if(id!==center(4))g.add(avenue.clone());
 else for(let s of [-1,1])box(g,28*s,.039,0,8,.2,124,white,'pave');
 const industrial=[0,2,8].includes(d);
 for(let s of [-1,1]){
  for(let k=-3;k<=3;k++){
   let v=17.16*k,idx=rnd(3),landmark=s===(id%2?1:-1)&&k===0;
   if(id!==center(4)){
    const varied=rnd(6);
    const gap=((k+3)*2+(s>0?1:0)+id*3)%7===0;
    const adjacent=['mill','neon','depot','civic','resort','tower','arcade','tower','port'][d];
    const type=landmark?special[d]:gap?(industrial?'tank':(id+k)%2?'station':'plaza'):varied===0?adjacent:style;
    let model=type==='villa'?homes[idx]:template(type,idx);
    const setback=landmark?16.5:gap?14.7:15.1+((id+idx*2+k+4)%4)*.54;
    add(model,setback*s,v,s,true,landmark);
    add(models[3],s*7.35,v+5.92,s);
    add(models[[4,5,6,7,8][rnd(5)]],s*6.17,v+1.07,s);
    if(k===-2||k===2||(k+s*idx)%2===0)add(fleet[(id+idx+k+4)%4],s*4.17,v-1.6,s);
    if(!industrial||k%2===0){
     let tree=trees[rnd(3)].clone();tree.position.set(s*6.28,0,v-5.19);g.add(tree);foliage.push(tree);
     fixed.push({x:x+s*6.28,z:z+v-5.19,w:.218,d:.218,h:7})
    }else add(models[8],s*6.58,v-5.06,s)
   }
   if(industrial||rnd(4)===0)add(models[rnd(3)],s*24.7,v,s);
   else if(k%2===0)add(fleet[(idx+id)%4],s*25,v,s);
   else add(models[5],s*24,v,s);
   if(k%2===0)add(models[3],s*25,v+4.94,s)
  }
 }
 return {g,lots,fixed,x,z,id,foliage}
}
function activate(tile,lot,init){
 const {model,x,z,s,u,v,building,block,id,landmark}=lot;
 const g=instance(model.template||model.g),y=building||Math.abs(u)>5.4?.14:0;
 tile.g.add(g);g.position.set(u,y,v);
 const {color,k,name,h,style,bays}=model;
 const o=lot.obj={g,x,z,y,id,building,block,landmark,k,color,name,h,style,bays,w:building?7:model.w,d:building?8:model.d};
 if(building){
  g.rotation.y=-s*pi/2;
  lot.colliders=model.walls.map(a=>({x:x-s*a.v,z:z+s*a.u,w:a.w,d:a.d,y:a.min,min:a.min,h:a.h,structure:o}));
  shadow(g,0,0,4,19,9)
 }else o.shade=shadow(g,0,0,0,4*o.w,4*o.d);
 if(lot.low)lot.low.visible=false;
 init(o)
}
function drop(lot,clear){
 if(!lot.obj)return;
 if(lot.low)lot.low.visible=true;
 clear(lot.obj);lot.obj.g.removeFromParent();lot.obj=lot.colliders=null
}
export function stream(pos,init,clear,force=false){
 if(!force&&Math.hypot(pos.x-lastX,pos.z-lastZ)<5)return false;
 lastX=pos.x;lastZ=pos.z;
 const {buildings,props,walls}=refs;
 buildings.length=stock.b;props.length=stock.p;walls.length=stock.w;
 origin.visible=Math.abs(pos.x)<149&&Math.abs(pos.z)<190;
 const dist=(x,z)=>Math.hypot(Math.max(0,Math.abs(pos.x-x)-DX/2),Math.max(0,Math.abs(pos.z-z)-DZ/2));
 for(let [id,t] of tiles)if(dist(t.x,t.z)>169){
  t.g.removeFromParent();for(let l of t.lots)drop(l,clear);tiles.delete(id)
 }
 for(let i=-X;i<=X;i++)for(let j=-Z;j<=Z;j++){
  let id=address(i,j);
  if(!tiles.has(id)&&dist(i*DX,j*DZ)<159)tiles.set(id,make(i,j))
 }
 for(let t of tiles.values()){
  let near=dist(t.x,t.z);
  t.g.visible=near<154;
  for(const m of t.foliage)m.visible=Math.hypot(t.x+m.position.x-pos.x,t.z+m.position.z-pos.z)<82;
  if(near<46)walls.push(...t.fixed);
  for(let l of t.lots){
   const d=Math.hypot(l.x-pos.x,l.z-pos.z);
   const reach=l.building?54:39;
   if(!l.obj&&d<reach)activate(t,l,init);
   else if(l.obj&&d>reach+10)drop(l,clear);
   if(!l.obj)continue;
   if(l.building){buildings.push(l.obj);if(d<24)walls.push(...l.colliders)}
   else props.push(l.obj)
  }
 }
 return true
}

