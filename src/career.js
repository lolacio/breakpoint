import {avenue,districtOf,center,districts,coords} from './atlas.js';
export const city=Array.from({length:135},(_,i)=>i);
export const totals=S=>Object.values(S.blocks).filter(b=>b.clear).length;
const jobs=[
 ['Hit different buildings',8,'buildings'],['Strike above 4 m',12,'high'],
 ['Damage different props',10,'props'],['Break a support pier',1,'pier'],
 ['Hit glass, paint or metal',14,'shine'],['Knock sections loose',6,'fall'],
 ['Hit different crates',6,'crates'],['Strike above 6 m',8,'sky'],
 ['Damage masonry or concrete',13,'stone'],['Hit different vehicles',3,'cars'],
 ['Hit 4 different materials',4,'materials'],['Hit below 1 m',16,'low'],
 ['Hit the landmark',4,'landmark'],['Hit over 8 m away',13,'far'],
 ['Cause 3 pier failures',3,'piers']
];
const themes=['Sea freight','Upper deck','Heavy industry','Old town','Hillside','After hours','Marina','Monument row','Rail freight'];
const marks=['gantry','sky tower','silos','clock tower','villa','sky tower','lighthouse','clock tower','gantry'];
export const blocksIn=d=>city.filter(i=>districtOf(i)===d);
export function orders(id){
 const d=districtOf(id),idx=blocksIn(d).indexOf(id);
 const start=id===center(4);
 let a=(idx+3*d)%15,b=(a+7+d%3)%15;
 if(start)return [['Damaging hits',45,'hits'],jobs[2],jobs[0]];
 const count=78+((idx*7+d*3)%9)*6;
 return [['Damaging hits',count,'hits'],jobs[a],jobs[b]].map(([label,n,key])=>{
  if(key==='landmark')label='Hit the '+(d===4?'clock tower':marks[d]);
  return [label,n,key]
 })
}
export const names=['Overdrive','Bore','Shock front'];
export const thresholds=[1,15,45];
export const powers=['A wider impact with a 2.3 m radius','Drive a narrow cut 6 m into a surface','A 3 m impact with a 7 m pulse on props'];
export function record(S,event){
 const {block,id,building,kind,name,y,failed,collapse,landmark,distance}=event;
 const b=S.blocks[block]??={t:[0,0,0],seen:{}};
 if(b.clear)return;
 const jobs=orders(block);
 const checks={hits:true,buildings:building,high:y>=4,props:!building,pier:building&&failed,
  shine:['glass','paint','metal'].includes(kind),fall:collapse>.08,crates:name==='Timber crate',
  sky:y>=6,stone:['lime','rock','pave'].includes(kind),cars:name==='Parked coupe',
  materials:true,low:y<1,landmark,far:distance>8,piers:building&&failed};
 for(let i=0;i<3;i++){
  const [,n,key]=jobs[i];
  if(b.t[i]>=n||!checks[key])continue;
  if(['buildings','props','crates','cars','materials'].includes(key)){
   const set=b.seen[i]??=[],value=key==='materials'?kind:id;
   if(set.includes(value))continue;
   set.push(value)
  }
  b.t[i]++
 }
 if(!jobs.every(([,n],i)=>b.t[i]>=n))return;
 b.clear=true;delete b.seen;
 const n=totals(S),d=districtOf(block),district=blocksIn(d).every(id=>S.blocks[id]?.clear);
 const reward=district?35000:2500;
 S.bank+=reward;S.xp+=district?1800:250;
 const gain=thresholds.indexOf(n);
 if(gain>=0){S.burst=gain;S.charge=12-Math.floor(S.mastery[1]/2)}
 return n===135?'City complete  /  135 blocks mastered':(district?districts[d][0]+' mastered':avenue(block)+' cleared')+'  +$'+reward.toLocaleString('en-US')+(gain>=0?'  /  '+names[gain]+' unlocked':'')
}
const pad=n=>String(n).padStart(2,'0');
export function status(S,id){
 const b=S.blocks[id],jobs=orders(id);
 return jobs.map(([title,n,key],i)=>({title,n,value:b?.t[i]||0,key}))
}
export function route(S,id){
 const d=districtOf(id),blocks=blocksIn(d);
 return [...blocks.slice(blocks.indexOf(id)+1),...blocks,...city].find(i=>!S.blocks[i]?.clear)
}
export function screen(S,selection){
 const n=totals(S),id=selection??S.location,d=districtOf(id),b=S.blocks[id],color=districts[d][2];
 const next=route(S,S.location);
 const board=districts.map(([name,desc,col],j)=>{
  const blocks=blocksIn(j),done=blocks.filter(i=>S.blocks[i]?.clear).length;
  return '<button class="region '+(j===d?'selected':'')+'" style="--tint:'+col+'" data-do="region '+j+'"><small>'+pad(j+1)+' &nbsp; '+(districtOf(S.location)===j?'● HERE':'')+'</small><strong>'+name+'</strong><span>'+done+' / 15</span><i>'+blocks.map(i=>'<em class="'+(S.blocks[i]?.clear?'won':S.blocks[i]?'started':'')+'"></em>').join('')+'</i></button>'
 }).join('');
 const tiles=blocksIn(d).map((i,k)=>'<button data-do="pin '+i+'" class="'+(i===id?'picked ':'')+(S.blocks[i]?.clear?'won':'')+'" title="'+avenue(i)+'">'+(i===S.location?'● ':S.blocks[i]?.clear?'✓ ':'')+pad(k+1)+'</button>').join('');
 const todo=status(S,id).map(({title,n,value})=>'<div class="objective '+(value===n?'met':'')+'"><span>'+(value===n?'✓ ':'')+title+'</span><b>'+value+' / '+n+'</b></div>').join('');
 const here=id===S.location;
 return '<div class="citytop"><div><h3>'+ (n===135?'City mastered':'City tour')+'</h3><b>'+n+' / 135 blocks</b></div><div class="meter"><i style="width:'+100*n/135+'%"></i></div>'+(next!==undefined?'<button data-do="pin '+next+'">Next job ↗</button>':'')+'</div>'+
 '<div class="planner" style="--tint:'+color+'"><div><div class="board">'+board+'</div><p>Select a district, then a block. Each district runs west to east in three rows. You can travel freely.</p></div>'+
 '<section class="detail"><small>'+themes[d]+'</small><h2>'+districts[d][0]+'</h2><p>'+districts[d][1]+'</p><div class="tiles">'+tiles+'</div><div class="row"><b>'+avenue(id)+'</b><small>'+(b?.clear?'Cleared':here?'Here':'$2,500')+'</small></div>'+todo+
 '<button class="active go" data-do="travel '+id+'">'+(here?'Return to block start':'Travel here')+'  →</button></section></div>'+
 '<p>All three objectives advance together. Earn $35,000 for the last block of a district. Each cleared block adds 1% to cash per hit. Street props and buildings rebuild without resetting your objectives.</p>'+
 '<details><summary>Tips for the tour</summary><p>Look for the landmark halfway down the street. Hit a concrete pier at its base with Power, Pulse or Surge to trigger a failure. Check the back lanes for parked cars. Target upper floors with ranged abilities, or use Flight. Rebuild from Settings if you need a fresh target.</p></details>'+
 '<h3 style="margin-top:18px">Charged abilities</h3><p>Charge with '+(12-Math.floor(S.mastery[1]/2))+' damaging strikes. Select a mode here, then tap the bolt or press Q to prime your next manual hit.</p>'+
 names.map((name,i)=>'<div class="item"><div><b>'+name+'</b><p>'+powers[i]+'</p></div><button data-do="mode '+i+'" class="'+(i===S.burst&&n?'active':'')+'" '+(n<thresholds[i]?'disabled':'')+'>'+(n<thresholds[i]?thresholds[i]+' blocks':i===S.burst?'Selected':'Select')+'</button></div>').join('')
}

