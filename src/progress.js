import {center,districtOf,avenue} from './atlas.js';
import {record,screen,totals,status,blocksIn,names,thresholds} from './career.js';
export const $=id=>document.getElementById(id);
const paths={
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17m6-14v17',
 cash:'M2 5h20v14H2z M2 10l5-5m10 0 5 5M2 14l5 5m10 0 5-5 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 crate:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10M7 5l10 5v5',
 bag:'M9 5V3h6v2M5 10a7 6 0 0 1 14 0l1 10q0 2-2 2H6q-2 0-2-2z M8 20v-6h8v6M9 10h6',
 settings:'M10 2h4l.6 2.5 2 .9L19 4l2 3-1.7 2.3.5 1.5 2.2.8v3l-2.6.7-.8 1.8.9 2.2-2.8 1.9-2-1.5-1.2.4L13 22h-3l-.6-2.3-1.7-.7-2.2 1-2-2.6 1.1-2.2-.6-1.6L2 13v-3l2.3-.7.7-1.7-1-2.1 2.6-2 2.1 1.2 1-.4z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 up:'M5 12l7-7 7 7M12 5v14M5 21h14',
 smash:'M4 9V6a2 2 0 0 1 4 0v4-6a2 2 0 0 1 4 0v6-5a2 2 0 0 1 4 0v5-3a2 2 0 0 1 4 0v7l-3 5v3H8v-3l-5-5V9h6v3H6m3 0 2 3',
 plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',bolt:'M14 2 4 14h7l-1 8 10-13h-8z',
 wave:'M2 13h5l3-9 4 16 3-10 2 3h3',speed:'M4 5l7 7-7 7M13 5l7 7-7 7',fly:'M2 11 22 2l-8 20-3-8z M11 14 22 2',
 reach:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6M8 12h8M12 8v8'
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const fmt=n=>n.toLocaleString('en-US'),coin=n=>'$'+fmt(n);
const key='breakpoint.pacific.v1';
const defaults={xp:0,level:1,money:0,bank:0,count:0,quest:0,done:0,items:{},equipped:[],rev:0,opened:0,auto:'Off',collect:true,upgrade:false,rebuild:true,audio:true,warm:false,sharp:true,spent:0,location:67,blocks:{},charge:0,burst:0,mastery:[0,0,0,0],autoPrime:false};
export let S={...defaults};
let storage=true;
try{Object.assign(S,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storage=false}
let cleanup=0;
export function save(){
 if(S.rebuild&&Date.now()>cleanup){
  cleanup=Date.now()+20000;
  for(const [id,d] of Object.entries(S.damage||{}))if(d.until<Date.now())delete S.damage[id]
 }
 try{localStorage.setItem(key,JSON.stringify(S));storage=true}
 catch{
  storage=false;
  try{localStorage.setItem(key,JSON.stringify({...S,damage:{}}));notify('Storage full. Progress saved without damage.')}catch{}
 }
}
addEventListener('pagehide',save);
const list=[
 ['Power','smash',0,'Bigger impacts and ranged strikes'],['Sprint','speed',0,'Faster movement'],['Vault','up',0,'Higher jumps'],
 ['Payday','cash',1,'More cash per damaging hit'],['Focus','bolt',1,'Bonus XP'],['Reach','reach',1,'Longer smash range'],
 ['Pulse','wave',2,'Ranged impacts and area damage on props'],['Surge','bolt',2,'Boosts Power and widens ranged strikes'],['Flight','fly',3,'Double jump to fly or land']
];
const rarity=['Common','Uncommon','Rare','Legendary'],colors=['#c6d3df','#69deb6','#68baff','#ffab42'];
const crates=['Mixed','Physical','Power','City'],prices=[150,250,600,35000];
const perks=[['Slipstream','Flight speed +5%'],['Reserve','Charge 1 hit sooner every 2 ranks'],['Cadence','Manual hit cooldown -3%'],['Longshot','Ranged reach +0.6 m']];
export const chargeLimit=()=>12-Math.floor(S.mastery[1]/2);
const cityFull=()=>S.mastery.every(n=>n>=12);
function cityRoll(){
 const opts=S.mastery.map((n,i)=>i).filter(i=>S.mastery[i]<12);
 const id=opts[Math.floor(Math.random()*opts.length)];
 S.mastery[id]++;S.opened++;
 return perks[id][0]+' +1 / Rank '+S.mastery[id]
}
const odds=[[28,25,19,10,8,6,2,1.9,.1],[30,26,24,0,0,20,0,0,0],[0,0,0,27,27,22,12,11,1]];
const required=()=>100+(S.level-1)*55;
const slots=()=>Math.min(8,2+Math.floor((S.level-1)/6)+S.rev);
export function rank(i){return S.equipped.includes(i)?S.items[i].lvl:0}
export const speed=()=>4.5+.49*rank(1);
export const power=()=>Math.floor((1+rank(0))*(rank(7)?2+.2*(rank(7)-1):1));
const quests=[['Land 6 damaging hits',6,200],['Earn $1,000',1000,350],['Land 12 damaging hits',12,550],['Land 16 damaging hits',16,450],['Land 20 damaging hits',20,780]];
let timer,gt;
export function notify(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,2800)}
export let menu='';
let receipt='';
export function award(damage,collapse,event){
 if(damage<.00001&&collapse<.00001){save();return}
 // Diminishing returns keep the value of a large blast in line with crate
 // prices. A pulse counts as a single hit, even across several targets.
 const base=64*Math.pow(damage,.43)+11*Math.sqrt(collapse);
 const reward=Math.max(1,Math.round(base*(1+.24*rank(3))*(1+.5*S.rev)*(1+totals(S)*.01)));
 const xp=Math.ceil((2+Math.sqrt(base))*(1+rank(4)*.22));
 const q=quests[S.quest];
 S.count++;S.bank+=reward;S.xp+=xp;
 S.done+=S.quest===1?reward:1;
 if(S.done>=q[1]){
  S.bank+=q[2];S.xp+=35;notify('Contract complete  +'+coin(q[2]));S.quest=(S.quest+1)%quests.length;S.done=0
 }
 if(event.charged){S.charge=0;primed=false}
 else if(totals(S))S.charge=Math.min(chargeLimit(),S.charge+1);
 let milestone=record(S,event);
 while(S.xp>=required()){S.xp-=required();S.level++;notify('Level '+S.level+'  |  +$100');S.bank+=100}
 if(S.count>=1800&&!S.items[8]){grant(8);notify('Flight unlocked')}
 if(milestone)notify(milestone);
 if(S.collect)collect();
 clearTimeout(gt);$('gain').innerHTML='<b>+'+coin(reward)+'</b><span>+'+xp+' XP</span>'+(collapse>1?'<small>Collapse</small>':'');$('gain').hidden=false;gt=setTimeout(()=>$('gain').hidden=true,1150);
 refresh()
}
function collect(){S.money+=S.bank;S.bank=0}
let selection;
export let primed=false;
export function prime(){
 if(menu||!totals(S))return;
 if(S.charge<chargeLimit()){notify('Charge with '+(chargeLimit()-S.charge)+' more damaging hits');return}
 if(primed&&S.autoPrime)S.autoPrime=false;
 primed=!primed;notify(primed?names[S.burst]+' ready. Aim and strike.':'Charge saved');routeHUD()
}
export function routeHUD(){
 if(S.autoPrime&&S.charge>=chargeLimit())primed=true;
 const id=S.location,b=S.blocks[id],t=status(S,id);
 $('route').innerHTML='<small>'+avenue(id)+'</small><b>'+(b?.clear?'Cleared':t[0].value+' / '+t[0].n)+'</b>';
 if(!b?.clear){
  const next=t.slice(1).find(q=>q.value<q.n);
  if(next)$('route').innerHTML+='<span>'+next.title+' &nbsp; '+next.value+' / '+next.n+'</span>'
 }
 $('burst').hidden=!totals(S);$('burst').classList.toggle('ready',S.charge>=chargeLimit());
 $('burst').innerHTML=svg('bolt')+(primed?'Armed':S.charge>=chargeLimit()?names[S.burst]:S.charge+' / '+chargeLimit());
}
function refresh(){
 routeHUD();
 $('level').textContent='LV '+String(S.level).padStart(2,'0');$('xpText').textContent=fmt(S.xp)+' / '+fmt(required());
 $('xp').style.width=100*S.xp/required()+'%';
 $('wallet').innerHTML=svg('cash')+(S.money<1e6?coin(S.money):'$'+(S.money/1e6).toFixed(1)+'M')+(S.bank?'<small class="gold">+'+coin(S.bank)+'</small>':'');
 const [txt,num,bonus]=quests[S.quest];
 $('task').innerHTML='<div class="row"><small class="gold">Contract</small><span>'+fmt(S.done)+' / '+fmt(num)+'</span></div>'+txt+'<div class="meter"><i style="width:'+100*S.done/num+'%"></i></div>';
 $('slots').innerHTML=Array.from({length:slots()},(_,n)=>{
 let item=list[S.equipped[n]];return '<button data-tab="bag" aria-label="'+(item?.[0]||'Empty ability slot')+'" '+(item?'class="equipped" style="color:'+colors[item[2]]+'"':'')+'><sup>'+(n+1)+'</sup>'+svg(item?item[1]:'plus')+'</button>'}).join('');
 save()
}
function upgrade(i){
 let it=S.items[i];if(it.copies>=it.lvl+1&&it.lvl<10){it.copies-=it.lvl+1;it.lvl++;return true}return false
}
function grant(i){
 let name=list[i][0],it=S.items[i];
 if(!it){S.items[i]={lvl:1,copies:0};if(S.equipped.length<slots())S.equipped.push(i);return name+' unlocked'}
 if(it.lvl>=10||i===8){S.money+=50;return name+' • +$50'}
 it.copies++;if(S.upgrade&&upgrade(i))return name+' upgraded';
 return name+' • +1 copy'
}
function purchase(t,n=1,auto=false){
 let cost=prices[t]*n;if(S.money<cost)return;
 if(t===3&&cityFull())return;
 let results=[];S.money-=cost;S.spent+=cost;
 if(t===3){
  let result=cityRoll();
  receipt='<small class="gold">City crate</small><br><b>'+result+'</b>';
  if(auto)notify(result);
  refresh();return
 }
 for(let j=0;j<n;j++){
 let r=Math.random()*100,i=odds[t].findIndex(w=>(r-=w)<0);
 if(i<0)i=8;
 S.opened++;results.push([i,grant(i)])
 }
 let [i,result]=results.sort((a,b)=>list[b[0]][2]-list[a[0]][2])[0];
 receipt='<small style="color:'+colors[list[i][2]]+'">'+rarity[list[i][2]]+(n>1?' • Best of '+n:'')+'</small><br><b>'+result+'</b>';
 if(auto)notify('Auto-open  •  '+result);
 refresh()
}
let autoT=0;
export function updateAuto(dt){
 if(S.auto==='Off')return;autoT-=dt;
 if(autoT<=0){autoT=1.2;purchase(crates.indexOf(S.auto),1,true)}
}
const button=(text,act,active=false,disabled=false)=>'<button data-do="'+act+'" class="'+(active?'active':'')+'" '+(disabled?'disabled':'')+'>'+text+'</button>';
const switcher=(id,name)=>'<div class="row"><b>'+name+'</b>'+button(S[id]?'On':'Off','toggle '+id,S[id])+'</div>';
function draw(keep=false){
 let scroll=keep?$('body').scrollTop:0;
 $('modal').hidden=!menu;
 if(!menu)return;
 $('heading').textContent={map:'City map',bag:'Abilities',loot:'Supply crates',settings:'Settings & controls'}[menu];
 $('sub').textContent='LV '+S.level+'  /  '+coin(S.money)+'  /  '+S.count+' damaging hits';
 let out='';
 if(menu==='map')out=screen(S,selection);
 else if(menu==='loot'){
 out='<div class="grid">'+crates.slice(0,3).map((c,i)=>'<div class="card"><div style="color:'+colors[i+1]+'">'+svg('crate')+'</div><b>'+c+'</b><p>'+coin(prices[i])+' each</p>'+button('Open','buy '+i,true,S.money<prices[i])+button('Open 10','ten '+i,false,S.money<prices[i]*10)+'</div>').join('')+'</div><div id="result" class="pop">'+(receipt||'Damage surfaces to earn cash on every hit. Your first abilities equip automatically.')+'</div>'+
 '<div class="row"><b>Auto-open</b>'+button(S.auto,'auto',S.auto!=='Off')+'</div><p>When enabled, automatically spends earned cash on the selected crate during play.</p>'+
 '<div class="item"><div><b>City crate</b><p>Permanent perks, no slot required. Each uncapped perk has an equal chance. Max rank 12.</p></div>'+button(cityFull()?'Maxed':'Open $35,000','buy 3',true,cityFull()||S.money<35000)+'</div><details><summary>City perks and ranks</summary>'+perks.map(([name,effect],i)=>'<div class="item"><div><b>'+name+'</b><p>'+effect+'</p></div><b>'+S.mastery[i]+' / 12</b></div>').join('')+'</details>'+
 '<details><summary>Drop rates and Flight unlock</summary>'+list.map(([name],i)=>'<div class="row">'+name+' <b>'+odds.map(a=>a[i]+'%').join(' / ')+'</b></div>').join('')+'<p>Odds shown for Mixed / Physical / Power. Flight is guaranteed after 1,800 damaging hits. Maxed duplicates return $50.</p></details>'+button('View abilities','bag')
 }else if(menu==='bag'){
 out='<h3>'+S.equipped.length+' / '+slots()+' equipped • '+power()+' power</h3><p>Equipped abilities work together. Earn another slot every 6 levels, up to eight. Upgrade with duplicate copies.</p>';
 list.forEach(([name,k,r,hint],i)=>{
 let it=S.items[i],on=S.equipped.includes(i);
 out+='<div class="item"><span style="color:'+colors[r]+'">'+svg(k)+'</span><div><b>'+name+(it?'  ·  Lv '+it.lvl:'')+'</b><p>'+hint+'</p></div>';
 if(!it)out+='<small style="color:'+colors[r]+'">'+rarity[r]+'</small>';
 else{
 if(i!==8&&it.lvl<10)out+=button('↑ '+it.copies+'/'+(it.lvl+1),'upgrade '+i,false,it.copies<=it.lvl);
 out+=button(on?'Remove':'Equip','equip '+i,!on,!on&&S.equipped.length>=slots())
 }out+='</div>'});
 out+=button('Open crates','loot',true)
 }else{
 out='<h3>Controls</h3><p>Move with the stick or WASD. Drag to look. Tap or click the exact spot to hit it. The fist button or F strikes the aiming ring. Equip Power, Pulse or Surge to reach upper floors. Jump with the arrow or Space. With Flight equipped, jump twice to fly or land and look up or down while moving to steer.</p><p>Each hit pays for new damage. Weakening a support pier can bring down the balcony above it. Collapses earn extra cash.</p><p>Press M for the city map, Q to prime your charged ability, C for crates, B for abilities or Esc to resume. Tap your cash to collect unclaimed rewards.</p>'+
 '<h3>Automation</h3>'+switcher('collect','Collect cash')+switcher('autoPrime','Prime charged abilities')+switcher('upgrade','Upgrade duplicates')+switcher('rebuild','Rebuild after 90 seconds')+
 '<div class="row"><b>Auto-open crates</b>'+button(S.auto,'loot',S.auto!=='Off')+'</div><h3>Game</h3>'+switcher('audio','Sound effects')+switcher('warm','Golden hour')+switcher('sharp','High resolution')+
 '<p>'+(storage?'Progress saves on this device.':'Local storage unavailable. Progress lasts this session.')+' Rebuilding restores the city and fills holes in buildings. Returning to the start resets your position.</p><div class="row">'+button('Rebuild city','repair')+button('Return to start','home')+'</div>'+
 '<h3>Rebirth '+S.rev+'</h3><p>At level 40, restart at level 1 with $0. Keep all abilities and earn an extra 50% of base cash per rebirth.</p>'+button('Rebirth','rev',false,S.level<40)
 }
 $('body').innerHTML=out;$('body').scrollTop=scroll
}
export function open(tab=''){menu=tab;selection=S.location;$('sheet').classList.toggle('wide',tab==='map');draw()}
export function initUI(actions){
 if(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)document.body.classList.add('mobile');
 for(let [id,k] of Object.entries({map:'map',bag:'bag',options:'settings',jump:'up',hit:'smash',close:'close',loot:'crate'}))$(id).innerHTML=svg(k)+(id==='loot'?'<span>Crates</span>':'');
 $('map').onclick=$('route').onclick=()=>open('map');
 $('burst').onclick=prime;
 $('wallet').onclick=()=>{let b=S.bank;collect();refresh();notify(b?'Collected '+coin(b):'All cash collected')};
 $('loot').onclick=()=>open('loot');$('bag').onclick=$('slots').onclick=()=>open('bag');$('options').onclick=()=>open('settings');$('close').onclick=()=>open();
 $('modal').onclick=e=>{if(e.target===$('modal'))open()};
 $('body').onclick=e=>{
 let a=e.target.closest('button');if(!a)return;
 let [act,k]=a.dataset.do.split(' '),i=Number(k);
 if(act==='region'){selection=districtOf(S.location)===i?S.location:!S.blocks[center(i)]?.clear?center(i):blocksIn(i).find(id=>!S.blocks[id]?.clear)??center(i);draw(true);return}
 if(act==='pin'){selection=i;draw(true);return}
 if(act==='mode'&&totals(S)>=thresholds[i]){S.burst=i;primed=false}
 if(act==='travel'){actions.travel(i);refresh();open();return}
 if(act==='toggle'){S[k]=!S[k];if(k==='autoPrime'&&!S[k])primed=false;if(S.collect)collect();if(S.upgrade)for(let u in S.items)while(upgrade(u)){}actions.resize();if(k==='warm')actions.light()}
 if(act==='buy'||act==='ten'){purchase(i,act==='ten'?10:1);actions.ding()}
 if(act==='auto'){let arr=['Off',...crates];S.auto=arr[(arr.indexOf(S.auto)+1)%arr.length]}
 if(act==='equip'){if(rank(i))S.equipped.splice(S.equipped.indexOf(i),1);else if(S.equipped.length<slots())S.equipped.push(i)}
 if(act==='upgrade')upgrade(i);
 if(act==='repair'||act==='home'){actions[act]();open();return}
 if(act==='rev'&&S.level>=40){a.textContent='Confirm rebirth';a.dataset.do='confirm';return}
 if(act==='confirm'&&S.level>=40){S.rev++;S.money=S.bank=S.xp=S.done=S.quest=0;S.level=1;actions.repair();actions.home()}
 refresh();
 if(act==='bag'||act==='loot')open(act);else draw(true)
 };
 refresh()
}
