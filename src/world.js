import {T,pi,V,group,box,cyl,rod,ball,rnd,bake,surface,shadow,scene,sea} from './engine.js';
import {human} from './person.js';
export const buildings=[],props=[],walls=[],traffic=[],locals=[];
const asphalt=0x99999f,grey=0x414044,frame=0x292c30,cream=0xfff6ec,wood=0xc17c4d;
import {floor} from './atlas.js';
import {initCity} from './city.js';
let origin;
export {floor};
function solid(x,z,w,d,h=10){walls.push({x,z,w:w/2,d:d/2,h})}
let nextProp=0;
function prop(x,z,w,h,d,name,color,k='flat',y=floor(x)){
 let g=group(scene,x,y,z);
 let o={id:nextProp++,x,z,y,w:w/2,d:d/2,h,name,color,k,g};
 props.push(o);return g
}
function done(g,ao=true){
 bake(g,true);let o=props.find(o=>o.g===g);
 if(ao)o.shade=shadow(g,0,0,0,o.w*4.4,o.d*4.4);return g
}
function palm(p,x,z,H){
 let a=rnd(-.09,.09),b=rnd(-.07,.07),base=V(x,.12,z);
 let top=V(x+a*H,H,z+b*H);
 rod(p,base,top,.217,0x79513b,'flat',.119,10);
 for(let i=0;i<H;i+=.22)rod(p,base.clone().lerp(top,i/H),base.clone().lerp(top,(i+.085)/H),.23-i/H*.095,0x997459,'flat',.211-i/H*.09);
 ball(p,...top.toArray(),.32,.68,.34,0x534123);
 // Fronds are individual curved ribs with tapered, drooping leaflets
 let vert=[],ix=[],cs=[];
 function tri(a,b,c,col,f){
 let j=vert.length/3;vert.push(...a.toArray(),...b.toArray(),...c.toArray());ix.push(j,j+1,j+2);
 for(let t of [.42,.94,.69])cs.push(col.r*f*t,col.g*f*t,col.b*f*t)
 }
 for(let i=0;i<24;i++){
 let ang=i*2.399,up=i/24,L=rnd(2.25,3.38)*(1-up*.43),A=V(Math.cos(ang),0,Math.sin(ang)),B=V(-A.z,0,A.x);
 let col=new T.Color([0x9bb13b,0x708e2b,0x55701d,0x89a42c,0x4c7523][i%5]);
 if(i<4)col.setHex(0x78652c);
 function pt(t){return top.clone().addScaledVector(A,t*L).add(V(0,t*(.66+up*4)-t*t*2.68,0))}
 for(let j=0;j<20;j++){
 let t=j/20,c=pt(t),n=pt(t+.06),r=.034*(1-t);
 for(let s of [-1,1]){
 let start=c.clone().addScaledVector(B,s*r),width=(.118+.36*Math.sin(pi*t))*(1-t*.34)*rnd(.75,1.12);
 let end=pt(Math.min(1.12,t+.13)).addScaledVector(B,s*width).add(V(0,-width*rnd(.55,1.4),0));
 tri(c,start,n,col,1);tri(c,n,end,col,rnd(.85,1.42))
 }
 }
 }
 surface(p,vert,ix,cs,'leaf');
 shadow(scene,x,.14,z,1.6,1.6)
}
function yucca(p,x,y,z,size){
 let verts=[],cs=[],ix=[];
 for(let i=0;i<38;i++){
 let a=i*2.399,t=i/38,r=size*(1-t*.78),w=rnd(.034,.086)*size,h=(.33+.97*t)*size;
 let c=new T.Color([0x788a45,0x617939,0x97ab54,0x496136][i%4]),j=verts.length/3;
 for(let [u,v,f,b] of [[0,0,.18,0],[.42,.76,.68,-1],[.38,.85,.54,0],[.42,.76,.87,1],[1,1,1.35,0]]){
 verts.push(x+Math.cos(a)*u*r+Math.sin(a)*b*w,y+v*h,z+Math.sin(a)*u*r-Math.cos(a)*b*w);cs.push(c.r*f,c.g*f,c.b*f)}
 for(let n of [0,1,2,0,2,3,1,4,2,2,4,3])ix.push(j+n)
 }surface(p,verts,ix,cs,'leaf')
}
function crate(x,z,size=1){
 let g=prop(x,z,size,size,size,'Timber crate',0xb9753d,'oak');
 let S=group(g);S.scale.setScalar(size);
 box(S,0,.5,0,.91,.94,.91,0xbb7946,'oak');
 for(let j=0;j<4;j++){
 let f=group(S);f.rotation.y=j*pi/2;
 for(let i of [-1,1]){
 box(f,0,.5+i*.427,.472,.978,.122,.054,0xe4a866,'oak');
 box(f,.421*i,.5,.474,.121,.74,.051,0xd39b60,'oak');
 for(let v of [-1,1])box(f,i*.42,.5+v*.42,.504,.023,.023,.009,0x392820)
 }
 box(f,0,.5,.479,.103,.949,.051,0xd59659,'oak').rotation.z=-.785;
 if(j%2===0){
 box(f,.206,.63,.462,.214,.126,.014,0xe8d6ae);
 for(let i=0;i<7;i++)box(f,.14+i*.02,.635,.471,i%2?.012:.005,.066,.005,0x413e37)
 }
 }done(g)
}
function pot(x,z){
 let g=prop(x,z,.75,1.18,.75,'Garden planter',0xc07c58,'lime');
 cyl(g,0,.31,0,.346,.228,.62,0xcd8060,'lime',24);cyl(g,0,.59,0,.372,.364,.092,0xe89d76,'lime',24);
 cyl(g,0,.637,0,.326,.32,.014,0x31251d);yucca(g,0,.62,0,.52);done(g)
}
function bench(x,z){
 let g=prop(x,z,.74,.9,2.1,'Cedar bench',wood,'oak');
 for(let s of [-.77,.77]){
 for(let i of [-.24,.24])box(g,i,.228,s,.056,.45,.082,frame,'metal');
 box(g,0,.45,s,.71,.067,.086,frame,'metal');box(g,.305,.66,s,.069,.54,.073,frame,'metal').rotation.z=-.16
 }
 for(let i=0;i<5;i++)box(g,-.26+i*.13,.497,0,.117,.056,2.1,wood,'oak');
 for(let i=0;i<3;i++)box(g,.25+i*.019,.61+i*.13,0,.053,.117,2.1,wood,'oak');done(g)
}
function stop(x,z){
 let g=prop(x,z,.62,2.29,.62,'Street sign',0xb3b6b4,'metal');
 cyl(g,0,1,0,.036,.039,2,0x8f9595,'metal');
 for(let i=0;i<2;i++)cyl(g,0,1.98,i*.028,.36-i*.03,.36-i*.03,.032,i?0xca2520:0xf2eee1,'flat',8).rotation.set(pi/2,pi/8,0);
 box(g,0,1.98,.052,.393,.092,.023,0xfff6e9);done(g)
}
function hydrant(x,z){
 let g=prop(x,z,.53,.88,.53,'Fire hydrant',0xc53521,'metal');
 for(let [y,r,h] of [[.36,.139,.71],[.064,.192,.128],[.61,.169,.056],[.675,.166,.041],[.816,.063,.083]])cyl(g,0,y,0,r,r,h,0xb82b15,'paint');
 ball(g,0,.687,0,.151,.122,.151,0xe34e26);cyl(g,0,.416,0,.088,.088,.51,0xd83519,'paint').rotation.z=pi/2;
 for(let s of [-1,1])cyl(g,s*.242,.416,0,.1,.1,.073,0xf6a621,'metal',8).rotation.z=pi/2;done(g)
}
function barricade(x,z){
 let g=prop(x,z,1.57,1,.54,'Road barrier',0xe98127);
 for(let s of [-1,1]){
 box(g,s*.59,.5,0,.071,.95,.081,0x3d4447,'metal');box(g,s*.59,.064,0,.24,.125,.56,frame);
 cyl(g,s*.59,1,0,.061,.062,.09,0xffa000,'paint')
 }
 for(let y of [.43,.8]){
 box(g,0,y,0,1.57,.24,.085,0xfff4df);
 for(let i=-3;i<=3;i++)box(g,i*.205,y,0,.119,.217,.093,0xf2530e).rotation.z=-.43
 }done(g)
}
function villa(side,z,index){
 let x=side*13.4,g=group(scene,x,.14,z);g.rotation.y=-side*pi/2;
 let c=index%2?0xf9f0e4:0xe7e5e0,accent=index%3?0xad7448:0x9a8a77;
 let ww=14.8;

 // Recessed ground floor, deep eaves and cantilevered bedrooms
 box(g,0,.085,0,ww,.17,10,c,'pave');
 box(g,0,1.59,-1.8,ww,3.18,6.3,0x837c72,'rock',0,.57);
 
 
 for(let dx of [-7.18,1.17,7.18]){
 box(g,dx,1.65,3.16,.45,3.3,3.69,c,'lime',0,.38);
 }
 box(g,0,3.28,.32,ww+.6,.42,10.94,c,'lime');
 let offset=index%2?1:-1;
 if(index%3!==1){
 // A hollow upper storey with a real room behind the glazing.
 const mid=offset*1.48;
 box(g,mid,4.97,-4.41,11.82,3.14,.34,c,'lime',0,.29);
 for(let s of [-1,1])box(g,mid+s*5.74,4.97,-.42,.34,3.14,8.32,c,'lime',0,.29);
 box(g,mid,3.52,-.45,11.34,.1,8.24,0x936b50,'oak');
 box(g,mid,3.59,3.64,11.4,.19,.2,c,'lime');
 box(g,mid,6.43,3.64,11.4,.13,.2,c,'lime');
 box(g,mid+1.9,4.97,-1.66,.17,3.14,5.43,0xe0d8ce,'lime');
 {
   box(g,mid-1.35,4.04,-3.41,3.64,.86,.73,0x715037,'oak');
   box(g,mid-1.35,4.51,-3.41,3.74,.09,.79,0xe5dac6,'lime');
   box(g,mid-1.35,5.32,-4.2,2.7,1.29,.1,0x222531);
   box(g,mid+3.58,4.08,-2,1.46,.96,1.64,0xa69981,'lime');

 }
 box(g,offset*1.48,6.55,.295,12.68,.36,10.63,c,'lime');
 box(g,offset*1.48,6.774,.295,12.77,.108,10.73,frame);
 box(g,offset*1.48,5.03,3.79,11.45,2.74,.119,0x385266,'glass');
 for(let j=-5;j<=5;j++)box(g,offset*1.48+j,5.04,3.88,.055,2.77,.13,frame);
 for(let i of [-1,1])box(g,offset*1.48+i*5.693,4.98,4.58,.41,3,1.87,c,'lime');
 box(g,-offset*1.3,5,4.69,3.88,3.08,.3,accent,'oak');
 for(let j=-10;j<=10;j++)box(g,-offset*1.3+j*.18,5,4.94,.076,3.06,.19,accent,'oak');
 box(g,offset*1.48,3.99,5.48,11.62,.91,.058,0x779197,'glass');
 box(g,offset*1.48,4.466,5.48,11.67,.047,.081,frame,'metal');
 for(let j=-5;j<=5;j++)box(g,offset*1.48+j,3.99,5.498,.041,.96,.08,frame);
 box(g,offset*4,7.05,-1.7,1.52,1.58,1.54,0x807873,'rock');
 }else{
 box(g,0,3.58,0,15.53,.18,11.16,frame);
 box(g,1.45,3.88,1.17,6.53,.44,5.65,0xc6b298,'rock');
 for(let u=0;u<14;u++)yucca(g,-1.49+u*.46,4.1,3.21,.72);
 }
 // Entrance, garage and breakable glazing
 box(g,4.2,1.57,4.064,5.6,3.04,.16,accent,'oak');
 for(let j=0;j<5;j++)box(g,4.2,.37+j*.57,4.17,5.27,.548,.083,j==4?0x45535b:accent,j==4?'glass':'oak');
 
 for(let j=0;j<5;j++){
 let dx=-6.108+1.37*j;
 box(g,dx-.68,1.59,4.38,.063,2.965,.12,frame);
 if(j===4){
 box(g,dx,1.59,4.35,1.31,2.92,.14,0x744b34,'oak');
 box(g,dx+.43,1.62,4.456,.046,.76,.033,0xe2b87f,'metal');
 
 }else{
 // Keep the old pane ID reserved so existing prop saves still line up.
 nextProp++;
 box(g,dx,1.625,4.38,1.29,2.91,.09,0x355467,'glass');
 }
 }
 // Low boundary wall and planting
 box(g,-4,.38,5.785,6.4,.76,.54,c,'rock',0,.4);
 box(g,-4,.796,5.785,6.51,.096,.636,c,'lime');
 
 for(let i=0;i<10;i++)yucca(g,-7+i*.64,.36,5.31,rnd(.67,1.21));
 if(!(side===1&&z===3)){
 box(g,7.93,.32,3.15,1.16,.64,5.42,0x948775,'rock');
 for(let j=0;j<8;j++)yucca(g,7.93,.63,.8+j*.65,.81);
 
 }
 for(let dx of [-7.18,1.17,7.18]){
 box(g,dx,2,5.05,.163,.41,.128,frame);box(g,dx,2.03,5.124,.105,.237,.012,0xffdfa1)
 }
 const structure={g,id:'villa'+buildings.length,building:true,x,z,y:.14,w:6,d:8.6,h:8,name:'Villa',color:c,k:'lime'};
 buildings.push(structure);
 // Broad-phase collision boxes are taken from the same pieces as the architecture.

 for(const m of g.children){
   if(m.geometry?.type!=='BoxGeometry')continue;
   const {width:w,height:h,depth:d}=m.geometry.parameters;
   const p=m.position;
   if(h<.2&&d<.4||w<.12&&d<.28)continue;
   walls.push({x:x-side*p.z,z:z+side*p.x,w:d/2,d:w/2,y:.14+p.y-h/2,min:.14+p.y-h/2,h,structure});
 }
 bake(g,true);
 shadow(scene,side*8.19,.14,z,2.42,18.9);
 shadow(scene,side*7.57,.14,z-side*4,1.31,8.1);
}
function car(x,z,color,moving){
 let g=moving?group(scene,x,0,z):prop(x,z,1.93,1.56,4.41,'Parked coupe',color,'paint');
 box(g,0,.581,0,1.89,.638,4.4,color,'paint',.156);
 box(g,0,.832,-.021,1.92,.328,4.17,color,'paint',.138);
 box(g,0,1.106,.17,1.693,.67,2.58,0x172935,'glass',.257);
 box(g,0,1.423,.216,1.53,.113,1.943,color,'paint',.085);
 for(let s of [-1,1]){
 rod(g,V(s*.71,1.44,-.69),V(s*.829,.903,-1.48),.049,color,'paint');
 rod(g,V(s*.71,1.43,1.09),V(s*.83,.878,1.64),.077,color,'paint');
 box(g,s*.844,1.165,.318,.049,.52,.098,frame);
 box(g,s*.96,1.063,-.816,.234,.116,.196,color,'paint',.04);
 for(let t of [-1,1]){
 cyl(g,s*.91,.363,t*1.39,.361,.361,.231,0x171719,'flat',24).rotation.z=pi/2;
 cyl(g,s*1.03,.363,t*1.39,.237,.237,.022,0x8c949a,'metal',16).rotation.z=pi/2;
 cyl(g,s*1.046,.363,t*1.39,.153,.153,.024,frame,'metal').rotation.z=pi/2;
 box(g,s*.652,.794,t*2.176,.453,.119,.055,t===1?0xce201b:0xfff9e2,'paint',.024);
 }
 box(g,0,.423,s*2.194,1.6,.14,.046,frame);
 box(g,0,.63,s*2.213,.49,.149,.025,0xfffbd7)
 }
 for(let t of [-1,1]){
 box(g,0,.806,t*2.195,.802,.103,.039,frame);
 box(g,0,.813,t*2.218,.119,.051,.013,0xf3dfc1,'metal');
 box(g,t*.964,.637,0,.018,.019,3.66,0x56534a,'metal');
 box(g,t*.966,.892,.041,.026,.033,.166,frame,'metal');
 for(let z of [1.39,-1.39]){
 for(let a=0;a<5;a++)box(g,t*1.062,.362,z,.012,.418,.031,0x9a9892,'metal').rotation.x=pi*a/5;
 }
 }
 if(moving){bake(g);shadow(g,0,0,0,3.5,6.42);traffic.push(g);if(x<0)g.rotation.y=pi}else done(g)
}
export function world(){
 const first=scene.children.length;
 let road=group(scene);
 box(road,0,-.19,0,11,.38,125,asphalt,'tar').castShadow=false;
 for(let s of [-1,1]){
 box(road,s*.105,.003,0,.095,.005,124,0xe19a2f,'lime').castShadow=false;
 for(let i=0;i<110;i++){
 let z=rnd(-60,60),x=rnd(.25,4.8)*s;
 box(road,x,.005,z,rnd(.009,.096),.005,rnd(.01,.09),0x484039).rotation.y=rnd(0,pi)
 }
 box(road,s*5.46,.045,0,.18,.197,124,0xc6beb3,'pave').castShadow=false;
 box(road,s*14.75,.042,0,18.58,.193,124,cream,'pave').castShadow=false;
 box(road,s*5.08,.002,0,.48,.004,124,0xa8a49c,'pave').castShadow=false;
 for(let j=-10;j<11;j++){
 box(road,s*3.2,.005,j*5.8,.105,.004,2,0xece4d4,'lime').castShadow=false;
 box(road,s*5.32,.085,j*5.8,.128,.165,1.93,0xd56d58,'lime');
 }
 for(let j=-3;j<=3;j++){
 let z=j*16.6+3;
 villa(s,z,j+3+(s===1?0:1));
 if(!(j===0&&s===1))crate(s*6.72,z+4,rnd(.85,1.09));
 pot(s*8.17,z+1.9);
 if(j%2)bench(s*5.94,z+.3);else hydrant(s*5.92,z-.6);
 let trees=group(scene);palm(trees,5.97*s,z-5.83,rnd(6.8,10.2));bake(trees);
 box(road,s*5.97,.148,z-5.83,.91,.022,.94,0x544235,'turf');
 for(let t of [-1,1]){
 box(road,s*5.97+t*.471,.167,z-5.83,.051,.051,1.026,0x96887e);
 box(road,s*5.97,.167,z-5.83+t*.493,.92,.051,.041,0x96887e)
 }
 solid(s*5.97,z-5.83,.38,.38,8);
 if(j%2===0 && !(s===1&&j===0)){
 let l=group(road,s*5.59,.14,z+5.85);
 cyl(l,0,2.89,0,.054,.1,5.78,grey,'metal');
 rod(l,V(0,5.7,0),V(-s*1.34,6.13,0),.058,grey,'metal');box(l,-s*1.58,6.106,0,.86,.128,.32,frame);
 box(l,-s*1.58,6.045,0,.676,.054,.256,cream)
 }
 }
 }
 for(let i=-5;i<=5;i++)box(road,i*.86,.007,-10,.437,.008,2.62,0xe0ddda,'lime').castShadow=false;
 // Cast iron drains, reflective lane studs and a pair of recessed service covers.
 for(let s of [-1,1]){
 for(let i=-5;i<6;i++){
 let z=i*10.2-1.72;
 box(road,s*5.068,.008,z,.405,.011,.717,0x252525);
 for(let k=-5;k<=5;k++)box(road,s*5.068,.014,z+.06*k,.414,.012,.023,0x514b45,'metal');
 box(road,0,.012,z,.091,.024,.158,0xe5a741,'metal');
 }
 let x=s*2.54,z=s*6.88;
 cyl(road,x,.012,z,.455,.455,.014,0x302e2d,'flat',32);
 cyl(road,x,.026,z,.39,.39,.015,0x514f50,'metal',32);
 for(let j=-7;j<=7;j++)box(road,x,.038,z+j*.046,Math.sqrt(.13-(j*.046)**2)*1.92,.014,.018,0x302f2f)
 }
 bake(road);
 crate(7.044,8.12,1.047);crate(8.255,8.923,.816);pot(8.27,10.47);
 barricade(4.21,5.76);stop(5.958,-8.21);barricade(-4.1,-17);
 car(4.18,-4.47,0x226475);car(-4.12,7.08,0xe4d8c3);car(-4.11,-16.7,0xa9472a);car(4.21,26,0x405063);
 car(-1.71,-37,0x28455a,true);car(1.7,33,0xbdbab7,true);
 for(let i=0;i<4;i++){
 let m=human(scene,[0x9b4134,0xe8c687,0x419493,0xf4efdc][i],false);
 m.root.position.set(i===3?6.8:-6.81,.14,[-17,3,31,-27][i]);m.root.rotation.y=i%2?pi:0;locals.push(m)
 }
 const start=scene.children.slice(first);
 origin=group(scene);origin.add(...start);
 initCity(origin,buildings,props,walls,palm);
 let far=group(scene);
 sea();
 for(let j=0;j<95;j++){
 let a=rnd(-pi,pi),d=rnd(855,935),h=rnd(19,45);
 let ob=cyl(far,Math.sin(a)*d,0,Math.cos(a)*d,rnd(3,14),rnd(35,93),h,0x686f7a,'flat',9);
 ob.rotation.x=rnd(-.28,.28);ob.castShadow=false
 }
 bake(far)

}
