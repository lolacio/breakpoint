import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {T};
export const scene=new T.Scene(), cam=new T.PerspectiveCamera(56,1,.045,540);
export const renderer=new T.WebGLRenderer({canvas:document.querySelector('#view'),antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.14;
scene.fog=new T.FogExp2(0xc8daeb,.0119);
const sun=new T.DirectionalLight(0xffdeb0,3.85);
const dir=new T.Vector3(-31,27,13);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:1,far:99});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.00023;sun.shadow.normalBias=.024;
const fill=new T.HemisphereLight(0xbad7ff,0xffc99f,1.64);
scene.add(sun,sun.target,fill);
export function lighting(warm){
 dir.set(-31,warm?13:27,warm?22:13);
 sun.color.setHex(warm?0xffb36a:0xffdeb0);
 sun.intensity=warm?4.36:3.85;
 fill.intensity=warm?1.17:1.64;fill.color.setHex(warm?0xadc4fc:0xbad7ff);
 sky.material.uniforms.s.value.copy(dir).normalize();
 sky.material.uniforms.warm.value=warm?1:0;
 scene.fog.color.setHex(warm?0xf6c5a5:0xc8daeb);
}
export function sunAt(x,z){sun.target.position.set(Math.round(x),0,Math.round(z));sun.position.copy(dir).add(sun.target.position)}
sunAt(4,5);
let seed=61922;
export function rnd(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),pi=Math.PI;
export function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p?.add(g);return g}
const textures={},materials={},geos={};
function tex(name){if(!textures[name]){
 let t=new T.TextureLoader().load(ART[name]);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
 if(!name.endsWith('H')&&name!=='cloud')t.colorSpace=T.SRGBColorSpace;textures[name]=t}
 return textures[name]}
const sky=new T.Mesh(new T.SphereGeometry(410,48,28),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{warm:{value:0},s:{value:dir.clone().normalize()},n:{value:tex('cloud')}},
vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`uniform float warm;uniform vec3 s;uniform sampler2D n;varying vec3 v;
void main(){
 vec3 d=normalize(v);float h=max(d.y,0.);float a=max(0.,dot(s,d));
 vec3 c=mix(vec3(1.35,1.05,.85),vec3(.105,.415,.87),smoothstep(-.065,.32,h));
 c=mix(c,vec3(.035,.19,.5),smoothstep(.16,.93,h));
 c=mix(c,mix(vec3(1.55,.65,.3),vec3(.19,.34,.62),smoothstep(-.025,.38,h)),warm*.85);
 vec2 u=d.xz/(.16+h)*vec2(.135,.22);
 float f=texture2D(n,u).r*.76+texture2D(n,u*2.1).r*.24;
 c=mix(c,vec3(1.26,1.18,1.),smoothstep(.55,.84,f)*smoothstep(.015,.16,h)*.76);
 c+=vec3(1.,.67,.34)*(.36*pow(a,6.)+2.7*pow(a,130.)+17.*pow(a,3200.));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`}));
sky.renderOrder=-1;scene.add(sky);
export function skyAt(){sky.position.copy(cam.position);tide.value.set(performance.now()*.000015,performance.now()*.000004)}
const tide={value:new T.Vector2()};
export function sea(){
 const water=new T.MeshPhongMaterial({color:0x147682,bumpMap:tex('cloud'),bumpScale:.15,specular:0x889eaa,shininess:72});
 water.onBeforeCompile=s=>{
  s.uniforms.tide=tide;
  s.vertexShader='uniform vec2 tide;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vBumpMapUv+=tide;');
 };
 const plane=new T.PlaneGeometry(2100,2400),uv=plane.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*191,uv.getY(i)*74);
 const ocean=new T.Mesh(plane,water);
 ocean.rotation.x=-pi/2;ocean.position.y=-.95;ocean.receiveShadow=true;scene.add(ocean)
}
const sizes={pave:2.15,tar:5.5,rock:3.4,oak:2.35,lime:3,turf:3};
export function mat(kind='flat'){
 if(typeof kind!=='string')return kind;
 if(!materials[kind]){
 let opt={vertexColors:true,specular:0x101010,shininess:16};
 if(sizes[kind])Object.assign(opt,{map:tex(kind),bumpMap:tex(kind+'H'),bumpScale:kind==='rock'?.09:.038});
 if(kind==='metal'||kind==='glass'||kind==='paint')Object.assign(opt,{specular:0x909090,shininess:95});
 if(kind==='leaf')opt.side=T.DoubleSide;
 if(kind==='cloth'){
 let data=new Uint8Array(128*128*4);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
 let i=4*(x+y*128),q=253-((x+y)%4===0?23:0)-Math.random()*15;
 data[i]=data[i+1]=data[i+2]=q;data[i+3]=255
 }
 let t=new T.DataTexture(data,128,128);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 opt.map=t;opt.bumpMap=t;opt.bumpScale=.013;opt.specular=0x121316
 }
 materials[kind]=new T.MeshPhongMaterial(opt);
 }return materials[kind]
}
let rt;
export function reflections(){
 const old=rt;
 rt=new T.WebGLCubeRenderTarget(384,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,type:T.UnsignedByteType});
 const c=new T.CubeCamera(.2,480,rt);c.position.set(.12,3.3,3);c.update(renderer,scene);old?.dispose();
 for(let [key,r] of [['glass',.425],['metal',.15],['paint',.24]])Object.assign(mat(key),{envMap:rt.texture,combine:T.MixOperation,reflectivity:r,needsUpdate:true});
}
export function mesh(p,geo,x,y,z,col,k='flat',ao=0){
 let m=mat(k),a=geo.attributes.position;
 if(!geo.attributes.color){
 let arr=[],color=new T.Color(col);
 if(ao)geo.computeBoundingBox();
 for(let i=0;i<a.count;i++){
 let b=geo.boundingBox,t=ao?1-ao*Math.pow(1-(a.getY(i)-b.min.y)/Math.max(.001,b.max.y-b.min.y),2):1;
 arr.push(color.r*t,color.g*t,color.b*t)
 }geo.setAttribute('color',new T.Float32BufferAttribute(arr,3))}
 const ob=new T.Mesh(geo,m);ob.position.set(x,y,z);ob.castShadow=ob.receiveShadow=true;p.add(ob);return ob
}
export function box(p,x,y,z,w,h,d,c,k='flat',r=0,ao=.12){
 let g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d);
 if(sizes[k]){
 let {position:a,uv,normal:n}=g.attributes;
 for(let i=0;i<a.count;i++){
 let u=Math.abs(n.getX(i))>.6?a.getZ(i):a.getX(i),v=Math.abs(n.getY(i))>.6?a.getZ(i):a.getY(i);
 uv.setXY(i,u/sizes[k]+.5,v/sizes[k]+.5)}
 }
 return mesh(p,g,x,y,z,c,k,ao)
}
export function ball(p,x,y,z,w,h,d,c,k='flat',s=12){
 let key=[c,s].join('-');let geo=geos[key]??=new T.SphereGeometry(1,s,Math.floor(s*.66));
 let ob=mesh(p,geo,x,y,z,c,k,.2);ob.scale.set(w,h,d);return ob
}
export function cyl(p,x,y,z,t,b,h,c,k='flat',s=12){
 return mesh(p,new T.CylinderGeometry(t,b,h,s),x,y,z,c,k,.23)
}
export function rod(p,a,b,r,c,k='flat',r2=r,s=8){
 let d=b.clone().sub(a),o=cyl(p,...a.clone().lerp(b,.5).toArray(),r2,r,d.length(),c,k,s);
 o.quaternion.setFromUnitVectors(V(0,1),d.normalize());return o
}
export function bake(g,breakable=false){
 // Batch geometry by surface, preserving local transforms and independent breakable groups.
 g.updateWorldMatrix(true,true);let inv=g.matrixWorld.clone().invert(),buckets=new Map();
 g.traverse(o=>{if(!o.isMesh)return;
 let key=o.material.uuid+(o.castShadow?'S':'');
 if(!buckets.has(key))buckets.set(key,{m:o.material,shadow:o.castShadow,blocks:[],parts:[],p:[],n:[],c:[],u:[],i:[]});
 let b=buckets.get(key),matrix=inv.clone().multiply(o.matrixWorld),norm=new T.Matrix3().getNormalMatrix(matrix);
 let {position:p,normal:n,color:c,uv:u}=o.geometry.attributes,idx=o.geometry.index,offset=b.p.length/3,v=V();
 if(breakable){
  const bounds=new T.Box3().setFromBufferAttribute(p).applyMatrix4(matrix);
  b.parts.push({bounds,matrix,shape:o.geometry.type,params:o.geometry.parameters});
 }
 if(breakable&&o.geometry.type==='BoxGeometry'){
  const {width,height,depth}=o.geometry.parameters;
  b.blocks.push({matrix,width,height,depth,bounds:new T.Box3().setFromBufferAttribute(p).applyMatrix4(matrix)});
 }
 for(let i=0;i<p.count;i++){
 v.fromBufferAttribute(p,i).applyMatrix4(matrix);b.p.push(v.x,v.y,v.z);
 v.fromBufferAttribute(n,i).applyNormalMatrix(norm);b.n.push(v.x,v.y,v.z);
 b.c.push(c.getX(i),c.getY(i),c.getZ(i));b.u.push(u?.getX(i)||0,u?.getY(i)||0)
 }
 for(let j=0;j<(idx?idx.count:p.count);j++)b.i.push(offset+(idx?idx.getX(j):j))
 });
 g.clear();
 for(let b of buckets.values()){
 let geo=new T.BufferGeometry();for(let [k,a,s] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,s));
 geo.setIndex(b.i);let o=new T.Mesh(geo,b.m);o.castShadow=b.shadow;o.receiveShadow=true;if(breakable){o.userData.blocks=b.blocks;o.userData.parts=b.parts;}g.add(o)}
 return g
}
let cv=document.createElement('canvas');cv.width=cv.height=128;
let ct=cv.getContext('2d'),grad=ct.createRadialGradient(64,64,4,64,64,64);
grad.addColorStop(0,'rgba(20,12,9,.68)');grad.addColorStop(.55,'rgba(26,19,15,.25)');grad.addColorStop(1,'rgba(20,16,12,0)');ct.fillStyle=grad;ct.fillRect(0,0,128,128);
export const soft=new T.CanvasTexture(cv);
let shade=new T.MeshBasicMaterial({map:soft,transparent:true,depthWrite:false});
const plane=new T.PlaneGeometry();
export function shadow(p,x,y,z,w,d){
 let o=new T.Mesh(plane,shade);o.rotation.x=-pi/2;o.position.set(x,y+.009,z);o.scale.set(w,d,1);p.add(o);return o
}
export function surface(p,v,ix,colors,kind){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();return mesh(p,geo,0,0,0,0xffffff,kind)
}
