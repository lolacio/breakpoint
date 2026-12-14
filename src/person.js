import {T,pi,V,group,box,cyl,rod,ball,rnd,bake,surface} from './engine.js';
// Cross sections are defined in metres from each anatomical pivot.
function loft(p,rings,color,wrinkle=0){
 let v=[],ix=[],cs=[],n=28,c=new T.Color(color);
 rings.forEach(([y,w,d,z=0,l=1],j)=>{
 for(let i=0;i<n;i++){
 let a=pi*2*i/n,q=wrinkle*(.7*Math.sin(a*4+j*.7)+.3*Math.sin(a*7-j*.4)),
 f=1+q*.028,t=l*(1+q*.14);
 v.push(w*Math.sin(a)*f,y+q*.009,z+d*Math.cos(a)*f);cs.push(c.r*t,c.g*t,c.b*t);
 if(j){let h=(j-1)*n+i,b=(j-1)*n+(i+1)%n;ix.push(h,b,h+n,b,b+n,h+n)}
 }});
 let o=surface(p,v,ix,cs,wrinkle?'cloth':'flat');
 if(wrinkle){
 let uv=[];
 for(let i=0;i<v.length/3;i++)uv.push((i%n)/n*4,v[i*3+1]*5.8);
 o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 }
 return o
}
export function human(parent,shirt=0x363e4e,hero=true){
 let root=group(parent),body=group(root,0,.92,0),torso=group(body),legs=[],arms=[];
 const skin=hero?0xad6543:0x9e5938,hair=0x201b1a,pants=hero?0x2e3342:0x434d5c,trim=0x171b22,sole=0xf8f2de,accent=0xfa671a;
 ball(body,0,-.005,0,.177,.126,.119,pants,'flat',20);
 loft(torso,[[-.04,.152,.103],[.04,.173,.119],[.18,.144,.106],[.4,.192,.134,-.01],[.51,.19,.11],[.55,.064,.065]],shirt);
 loft(torso,[[-.019,.165,.124,0,.43],[.02,.173,.127],[.035,.189,.14],[.056,.194,.141,0,.72],[.08,.174,.125],[.116,.189,.137],[.15,.167,.135],[.24,.168,.129],[.35,.191,.149],[.416,.215,.144],[.47,.232,.121],[.503,.2,.111],[.54,.123,.095],[.546,.072,.074]],shirt,1);
 cyl(torso,0,.563,-.006,.068,.075,.155,skin);
 if(hero){
 // heavyweight hood, rolled seam and drawstrings
 loft(torso,[[.327,.02,.026,.121,.4],[.37,.106,.059,.111,.52],[.42,.146,.077,.112],[.456,.164,.075,.108,.65],[.485,.175,.091,.085],[.535,.157,.109,.062],[.572,.125,.107,.056],[.579,.102,.089,.052,.46],[.517,.081,.072,.036,.28]],0x363e4b,.85);
 for(let s of [-1,1]){
 ball(torso,s*.092,.509,-.057,.059,.055,.093,shirt).rotation.z=-s*.45;
 rod(torso,V(s*.065,.51,-.124),V(s*.056,.34,-.16),.005,trim);
 rod(torso,V(s*.056,.34,-.16),V(s*.056,.313,-.16),.005,accent)
 }
 for(let i=-1;i<=1;i++){
 let o=box(torso,i*.043,.242,.141,.029,.105,.006,i==1?accent:sole);o.rotation.z=-.41;
 }
 for(let i=0;i<8;i++)box(torso,-.062+i*.017,.169,.141,.012,i%3?.009:.014,.004,sole)
 }
 let head=group(torso,0,.567,-.018);
 loft(head,[[.007,.04,.055,-.041],[.034,.073,.086,-.025],[.082,.088,.106,-.011],[.132,.092,.107],[.189,.088,.099],[.221,.068,.074],[.238,.001,.001]],skin);
 ball(head,0,.093,-.114,.017,.024,.021,skin);
 ball(head,0,.162,.022,.098,.103,.104,hair);
 ball(head,0,.128,.07,.083,.079,.052,0x352621);
 for(let s of [-1,1]){
 ball(head,s*.09,.092,.004,.015,.027,.017,skin);
 ball(head,s*.038,.114,-.098,.014,.006,.006,hair);
 box(head,s*.04,.13,-.099,.036,.008,.008,hair).rotation.z=s*.13;
 }
 ball(head,0,.057,-.108,.025,.004,.006,0x77382c);
 if(hero)for(let i=0;i<170;i++){
 let a=rnd(0,6.283),b=rnd(.05,1.56),r=rnd(.013,.027);
 ball(head,.088*Math.cos(a)*Math.sin(b),.181+.075*Math.cos(b)+rnd(-.01,.01),.104*Math.sin(a)*Math.sin(b),r,r*1.1,r,i%3?hair:0x2b221d,'flat',7)
 }
 bake(torso);
 for(let s of [-1,1]){
 let arm=group(torso,s*.219,.443,0),sleeve=group(arm);
 loft(sleeve,[[-.34,.068,.064],[-.3,.078,.079],[-.235,.07,.073],[-.2,.074,.081],[-.092,.083,.089],[-.042,.091,.094],[.014,.085,.081],[.061,.059,.063],[.083,.005,.005]],shirt,1);
 if(hero)for(let j=0;j<2;j++)cyl(sleeve,0,-.14-j*.026,0,.082,.08,.015,j?trim:accent,'flat',24);
 bake(sleeve);
 let fore=group(arm,0,-.303,0);
 loft(fore,[[-.304,.046,.044,0,.5],[-.254,.051,.049],[-.24,.069,.067],[-.21,.075,.067],[-.188,.063,.065],[-.14,.071,.069],[-.08,.072,.074],[-.05,.078,.081],[.012,.078,.082],[.039,.056,.06]],shirt,1.1);
 ball(fore,0,-.34,0,.041,.074,.052,skin);ball(fore,-s*.024,-.34,-.043,.021,.042,.021,skin);
 for(let i=0;i<4;i++)ball(fore,-s*.014,-.39,i*.021-.031,.025,.028,.014,skin,'flat',8);
 bake(fore);arms.push({arm,fore,s});
 let thigh=group(body,s*.091,0,0),upper=group(thigh);
 loft(upper,[[-.46,.071,.079],[-.405,.079,.085],[-.367,.074,.09],[-.277,.088,.104],[-.204,.098,.109],[-.13,.1,.114],[-.066,.103,.121],[.025,.087,.103]],pants,.9);
 if(hero){box(upper,s*.084,-.242,.012,.045,.174,.141,0x323742,'flat',.018);box(upper,s*.101,-.19,.014,.025,.051,.152,0x41434b,'flat',.009)}
 bake(upper);
 let shin=group(thigh,0,-.424,0);
 loft(shin,[[-.394,.049,.055],[-.359,.055,.058],[-.339,.064,.061],[-.31,.054,.064],[-.285,.069,.071],[-.24,.067,.074,.014],[-.147,.076,.083,.015],[-.069,.069,.072],[.001,.078,.082],[.034,.069,.069]],pants,1);
 cyl(shin,0,-.387,0,.048,.05,.077,0xdddcd3);
 let shoe=group(shin,0,-.451,-.041);
 box(shoe,0,-.018,-.013,.126,.053,.276,sole,'flat',.023);
 box(shoe,0,.01,-.013,.119,.056,.268,0xd7d6cf,'flat',.024);
 box(shoe,0,.029,.031,.12,.09,.161,trim,'flat',.027);
 box(shoe,0,.043,.108,.057,.04,.013,hero?accent:sole);
 for(let i=0;i<4;i++)box(shoe,0,.042+i*.007,-.092+i*.02,.078,.008,.01,sole);
 bake(shin);legs.push({thigh,shin,s});
 }
 return {root,fists:arms.map(a=>a.fore),pose(time,stride,walk,hit,flying,air){
 let punch=Math.sin(hit*pi),lean=flying?.85:.042+walk*.13+punch*.15;
 body.position.y=.921+Math.sin(time*2.3)*.004-Math.abs(Math.cos(stride))*.041*walk;
 torso.rotation.x=-lean;torso.rotation.y=.15*Math.sin(stride)*walk+punch*.62;
 for(let {s,arm,fore} of arms){
 arm.rotation.z=s*(.128+walk*.08+flying*.18);arm.rotation.x=-Math.sin(stride)*walk*s*.69+.02;
 fore.rotation.x=.32+walk*.58;
 if(s>0){arm.rotation.x+=punch*1.47;fore.rotation.x+=punch*.18}
 if(flying)arm.rotation.x=s>0?2.91:-.46;
 }
 for(let {s,thigh,shin} of legs){
 thigh.rotation.z=s*.07;thigh.rotation.x=.06+Math.sin(stride)*walk*s*.78+(air&&s>0?.48:0);
 shin.rotation.x=-.1-Math.max(0,Math.cos(stride)*s)*walk*1.1-(air?.43:0);
 }
 }}
}
