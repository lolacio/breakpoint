import {T,group,box,cyl,rod,ball,V,pi,bake} from './engine.js';
const iron=0x343e46,bone=0xf8eed5,sea=0x207f89,brick=0xb45c38,red=0xc43826,amber=0xffac33;
const themes={
 plaza:[0x65b19e,0x417878,0xd17050],tank:[0xc69a57,0x8e4931,0xa59271],station:[0x239985,0xe9aa43,0xde5440],
 port:[0x467887,0xa04f37,0x415774],mill:[0x87574b,0xb77746,0x777878],depot:[0x788685,0xd09547,0x366e92],
 neon:[0x403e5b,0x26576b,0x523846],tower:[0xc3cdd4,0x878782,0x485362],resort:[bone,0xd3eee9,0xffd4a8],
 civic:[0xcdb79b,0xbeb4a5,0xdfcfbb],arcade:[0xedb279,0xffebbe,0xd17f57],
 crane:[amber,red,0xe46124],clock:[0xf2cc9e,0xffefd0,0xded6c6],silo:[0xbdc3bd,0xb15d42,0x697687],
 beacon:[0xf2e7cb,0xe9c597,0xdad6cb],spire:[0x43698c,0x2d5065,0x53717c]
};
const labels={plaza:'Rotunda',tank:'Water tower',station:'Tram stop',port:'Wharf',mill:'Foundry',depot:'Warehouse',resort:'Hotel',tower:'Offices',neon:'Cinema',arcade:'Market',civic:'Court',crane:'Gantry',clock:'Clock tower',silo:'Silos',beacon:'Lighthouse',spire:'Sky tower'};
export function design(style,v){
 const g=group(),far=group(),walls=[];
 const c=themes[style][v],trim=[0x137278,0xdc522d,0xf6b844][v],pane=[0x234960,0x3d5663,0x384256][v];
 const B=(x,y,z,w,h,d,col,k='flat')=>box(g,x,y,z,w,h,d,col,k,0,.29);
 const C=(x,y,z,r,h,col,k='lime',n=16)=>cyl(g,x,y,z,r,r,h,col,k,n);
 const F=(x,y,z,w,h,d,col)=>box(far,x,y,z,w,h,d,col);
 let bays=null;
 function stripe(y,z,width,col){B(0,y,z,width,.115,.14,col,'paint')}
 function frame(h,front=5.2){
  bays={front,h};
  B(0,.09,0,14.8,.18,12,0x978b78,'pave');
  B(0,1.83,-1.5,14,3.62,8.7,c,'rock');
  B(0,1.85,3,13.6,3.38,.19,pane,'glass');
  for(let x=-6;x<=6;x++)B(x,1.84,3.13,.075,3.4,.12,iron);
  for(let x of [-6.72,-2.24,2.24,6.72]){
   B(x,1.83,front-.73,.5,3.66,1.86,c,'lime');
   B(x,.32,front-.73,.75,.45,2.05,iron,'rock')
  }
  B(0,3.75,0,14.72,.38,11.78,c,'lime');
  F(0,1.85,-1,14,3.7,9.6,iron)
 }
 if(['tower','resort','neon','spire'].includes(style)){
  const neon=style==='neon',hotel=style==='resort',spire=style==='spire';
  let floors=spire?10:neon?2+v:hotel?3+v:4+v*2;
  const H=3.94+floors*3;
  frame(H);
  B(0,3.94+1.5*floors,-4.98,13.68,floors*3,1.08,c,'lime');
  B(0,3.94+1.5*floors,-1.62,3.18,floors*3,6.1,0x7d7369,'rock');
  for(let s of [-1,1])B(s*6.68,3.94+1.5*floors,0,.34,floors*3,10.62,c,'lime');
  F(0,H/2+.8,0,13.71,H-1.6,10.68,pane);
  for(let i=0;i<floors;i++){
   let y=3.94+i*3;
   B(0,y+1.48,4.94,13.41,2.95,.14,pane,'glass');
   B(0,y+2.83,0,14,.35,11.15,c,'lime');
   B(0,y+.34,5.15,13.7,.67,.26,c,hotel?'lime':'metal');
   F(0,y+.35,0,13.99,.7,11,c);
   if(hotel){
    B(0,y+.14,5.84,14,.22,2.07,bone,'lime');
    B(0,y+.63,6.78,13.87,.94,.08,0x4b969d,'glass');
    stripe(y+1.12,6.78,14,bone);
    for(let x of [-6.6,-2.2,2.2,6.6])B(x,y+1.5,5.87,.18,3,1.9,bone,'lime')
   }
  }
  for(let i=-5;i<=5;i++)B(1.23*i,(H+3.94)/2,5.08,.088,H-3.94,.21,iron,'metal');
  for(let s of [-1,1])for(let j=-2;j<=2;j++)B(s*6.87,(H+3.94)/2,j*1.86,.09,H-4,.98,pane,'glass');
  B(0,H+.65,-1,6.85,1.3,4.2,c,'lime');
  B(-2,H+1.56,-1,1.56,.71,1.65,iron,'metal');
  if(spire){
   for(let i=0;i<4;i++)B(0,H+1+i*1.61,0,8-i*1.57,1.61,7-i*1.35,i%2?c:iron,'metal');
   C(0,H+9,0,.16,6,bone,'metal');F(0,H+3.2,0,4,6.4,4,iron)
  }
  if(neon){
   const neonColor=[0xff4484,0x42ebe9,0xffac39][v];
   B(0,3.83,5.99,11.88,1.21,1.52,iron,'metal');
   B(0,3.84,6.76,11.74,.76,.055,0xffda8b,'paint');
   for(let n=-11;n<=11;n++)B(n*.483,3.82,6.8,.28,.32,.03,n%3?iron:0xc04942);
   for(let y of [3.24,4.4])stripe(y,6.8,11.98,neonColor);
   B(-5.33,7.55,5.73,1.74,7.66,1.1,iron,'metal');
   for(let i=0;i<6;i++)B(-5.33,5.1+i*1.03,6.33,1.26,.62,.15,neonColor,'paint').rotation.z=.24;
   for(let j=0;j<3;j++)stripe(H-.3*j,5.65,14.2,neonColor);
  }else{
   B(0,3.25,5.15,5.42,.21,3.29,hotel?sea:iron,'metal');
   stripe(3.17,6.75,5.5,hotel?bone:amber);
  }
 }else if(style==='arcade'||style==='civic'){
  const civic=style==='civic',H=civic?10.05:7.02;
  frame(H);
  B(0,(H+3.85)/2,-.87,13.92,H-3.85,9.45,c,'lime');
  for(let j=-1;j<=1;j++){
   let x=j*4.48;
   if(civic){
    for(let s of [-1,1]){
     C(x+s*1.12,6.92,5,.286,6,c);
     C(x+s*1.12,9.75,5,.445,.47,bone)
    }
   }else{
    for(let i=0;i<11;i++){
     let a=pi*(i+.5)/11;
     B(x+2.18*Math.cos(a),1.38+2.18*Math.sin(a),5.1,.68,.49,.86,bone,'rock').rotation.z=a+pi/2
    }
    B(x,4.22,5.68,4.12,.17,2.08,trim,'cloth').rotation.x=.23;
    for(let i=-3;i<=3;i++)B(x+i*.577,4.25,5.69,.26,.18,2.11,bone).rotation.x=.23;
    B(x,.69,4.98,3.11,1,1.21,0xa46737,'oak');
    for(let i=-4;i<=4;i++)ball(g,x+i*.33,1.25,5.29,.16,.16,.16,[0xeeb02c,0xbc3520,0x8ea633][j+1])
   }
   B(x,(H+4.74)/2,3.91,2.3,H-5.12,.19,pane,'glass');
   B(x,(H+4.74)/2,4.06,.112,H-5.1,.16,bone)
  }
  B(0,H,0,14.86,.54,11.98,bone,'lime');
  for(let s of [-1,1])B(0,H+1.04,s*2.96,15.01,.36,6.38,civic?0x49887f:brick,civic?'metal':'rock').rotation.x=s*.253;
  F(0,H*.5,0,14,H,10,c);F(0,H+.52,0,15,1.15,12,civic?sea:brick)
 }else if(['mill','port','depot'].includes(style)){
  let H=style==='mill'?9:6.37;
  frame(H);
  B(0,(H+3.82)/2,-.61,14.11,H-3.82,10.46,c,style==='mill'?'rock':'metal');
  for(let j=-1;j<=1;j++){
   let x=j*4.48;
   B(x,1.92,4.29,3.91,3.37,.19,j===0?iron:c,'metal');
   for(let y=.44;y<3.54;y+=.33)B(x,y,4.42,3.9,.063,.11,0x7e8381,'paint');
   B(x,2.76,4.46,3.63,.31,.062,0x578ba0,'glass');
   B(x,H-1.04,4.73,4.02,1.43,.19,pane,'glass');
   for(let i=-2;i<=2;i++)B(x+i*.79,H-1,4.87,.063,1.6,.11,bone);
   for(let s of [-1,1])C(x+s*1.52,.57,5.38,.082,1.14,amber,'paint')
  }
  B(0,H,0,14.87,.39,11.84,iron,'metal');
  stripe(3.94,5.91,14.72,amber);
  for(let s of [-1,1])for(let j=-3;j<=3;j++)B(7.12*s,H/2,j*1.52,.15,H,.13,iron,'metal');
  F(0,H/2,0,14,H,10,c);F(0,H,0,15,.41,12,iron);
  if(style==='mill')for(let x of [-4.9,-2.4]){
   C(x,H+4,-2,.79,8,brick,'rock');
   for(let i=0;i<3;i++)C(x,H+5+i*1.13,-2,.815,.53,bone);
   F(x,H+4,-2,1.58,8,1.58,brick)
  }
 }else if(style==='plaza'){
  // Open-air bandstand, with a tapered copper dome and a ring of columns.
  for(let i=0;i<3;i++)C(0,.112+i*.213,0,6.18-i*.54,.224,bone,'rock',32);
  for(let i=0;i<10;i++){
   const a=i*pi/5,x=4.66*Math.cos(a),z=4.66*Math.sin(a);
   C(x,2.98,z,.254,4.86,bone);C(x,.883,z,.388,.51,iron,'rock');
   C(x,5.1,z,.391,.52,bone,'rock');F(x,2.98,z,.48,4.86,.48,bone)
  }
  C(0,5.46,0,5.63,.41,bone,'lime',32);
  for(let i=0;i<6;i++){
   const r=t=>5.74*Math.sqrt(1-(t/6)**2);
   cyl(g,0,5.92+i*.51,0,r(i+1),r(i),.515,c,'metal',24)
  }
  ball(g,0,8.98,0,.28,.52,.28,amber,'metal');F(0,5.95,0,10,1.4,10,c)
 }else if(style==='tank'){
  for(let s of [-1,1])for(let t of [-1,1]){
   B(3*s,5.6,3*t,.41,11.2,.41,iron,'metal');
   B(3*s,.52,3*t,1.16,1.04,1.16,0xb8b0a1,'rock');
   rod(g,V(3*s,1,3*t),V(-3*s,10,3*t),.116,iron,'metal');
   rod(g,V(3*s,1,3*t),V(3*s,10,-3*t),.116,iron,'metal');
   F(3*s,5.6,3*t,.41,11.2,.41,iron)
  }
  B(0,11,0,9.6,.44,9.6,iron,'metal');
  C(0,13.74,0,4.28,5.14,c,'oak',32);
  for(let i=0;i<6;i++)C(0,11.43+i*.9,0,4.37,.139,iron,'metal',32);
  cyl(g,0,17.37,0,.23,4.86,2.22,iron,'metal',32);
  F(0,13.76,0,8.63,5.55,8.63,c)
 }else if(style==='station'){
  B(0,.22,0,14.7,.44,9.5,bone,'pave');
  for(let x of [-6.2,-2.1,2.1,6.2]){
   B(x,2.25,-1,.22,4.31,.22,iron,'metal');
   B(x,4.29,.21,.19,.23,8.9,iron,'metal');
   F(x,2.25,-1,.22,4.31,.22,iron)
  }
  for(let j=-1;j<=1;j++){
   B(j*4.15,2.12,-1.13,4.09,3.42,.12,pane,'glass');
   B(j*4.15,.77,.15,3.24,.7,.77,0xa17043,'oak');
   B(j*4.15,1.14,.15,3.32,.11,.86,bone,'lime');
   B(j*4.15,2.53,-1,3.96,.21,.18,c,'metal')
  }
  B(0,4.5,.25,14.85,.19,9.15,c,'metal');
  B(0,4.47,4.86,14.86,.48,.18,c,'paint');
  stripe(4.44,4.96,14.44,bone);F(0,4.5,0,14.85,.45,9.15,c)
 }else if(style==='crane'){
  for(let x of [-5,5])for(let z of [-3,3]){
   B(x,.59,z,1.75,1.18,1.95,iron,'metal');
   B(x,7.64,z,.85,14.6,.85,c,'paint');
   for(let n=1;n<5;n++)B(x,3*n,z,.98,.32,.98,iron,'metal');
   F(x,7.5,z,.86,15,.86,c)
  }
  for(let z of [-3,3]){
   B(0,14.93,z,15.6,1.24,1.1,c,'paint');
   F(0,14.93,z,15.6,1.24,1.1,c);
   for(let x of [-5,5])rod(g,V(x,8,z),V(0,14.61,z),.23,iron,'metal')
  }
  for(let x of [-5,2,5])B(x,15,0,1.07,.96,7.06,c,'paint');
  for(let x of [1.62,2.38])C(x,10.58,0,.055,8,iron,'metal');
  B(2,6.55,0,3.65,.58,2.34,c,'paint');
  B(-5,13,3,2.42,2.68,2.53,c,'metal');B(-5,13.3,3,2.52,1.32,2.61,pane,'glass')
 }else if(style==='silo'){
  for(let x of [-4.8,0,4.8]){
   let H=x===0?16:12;
   C(x,H/2,0,2.31,H,c,'metal',24);
   for(let i=1;i<H;i+=2)C(x,i,0,2.36,.135,iron,'metal',24);
   cyl(g,x,H+.83,0,.6,2.4,1.68,iron,'metal',24);
   C(x,H-.91,0,2.34,1,amber,'paint',24);
   F(x,H/2,0,4.68,H,4.68,c)
  }
 }else{
  let lighthouse=style==='beacon';
  for(let i=0;i<5;i++){
   let w=6.9-i*.69,y=i*3.28+1.64;
   if(lighthouse)C(0,y,0,w/2,3.28,i%2?red:bone,'lime',24);
   else B(0,y,0,w,3.28,w,c,'rock');
   F(0,y,0,w,3.28,w,lighthouse&&i%2?red:c);
   B(0,y,w/2,.94,1.51,.17,pane,'glass')
  }
  B(0,16.54,0,5.62,.39,5.62,iron,'metal');
  B(0,18.24,0,4.37,3.16,4.37,lighthouse?0xffcf68:bone,lighthouse?'glass':'lime');
  if(!lighthouse)for(let i=0;i<4;i++){
   let a=group(g);a.rotation.y=i*pi/2;
   cyl(a,0,18.24,2.22,1.39,1.39,.12,iron,'metal',32).rotation.x=pi/2;
   cyl(a,0,18.24,2.31,1.22,1.22,.13,bone,'flat',32).rotation.x=pi/2;
   box(a,.39,18.46,2.4,.96,.12,.09,iron).rotation.z=.55;
   box(a,-.26,18.57,2.41,.12,.91,.09,iron).rotation.z=.67
  }
  cyl(g,0,21.2,0,.13,4,3,sea,'metal',lighthouse?16:4).rotation.y=pi/4;
  F(0,18.64,0,4.6,4.5,4.6,sea)
 }
 const bb=new T.Box3().setFromObject(g),h=bb.max.y;
 for(const m of g.children){
  if(!m.geometry)continue;
  const a=new T.Box3().setFromObject(m),p=a.getCenter(V()),size=a.getSize(V());
  if(size.y<.12||Math.max(size.x,size.z)<.25)continue;
  walls.push({u:p.x,v:p.z,w:size.z/2,d:size.x/2,min:a.min.y+.14,h:size.y})
 }
 return {style,name:labels[style],bays,g:bake(g,true),far:bake(far),walls,h,k:'lime',color:c}
}

