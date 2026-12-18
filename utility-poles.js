'use strict';
// Concrete neighborhood poles, built from the same line-art geometry as the alley.
function buildAlleyUtilityPole({x,z,quad,box,concrete,metal,dark,cream,hazard,lampGlass=cream,scaleX=1}){
 const stats={surfaces:0};
 const face=(p,tex,coords=[0,0,1,0,1,1,0,1],normals=null)=>{quad(p,tex,[1,1,1],coords,false,normals);stats.surfaces++};
 function tube(a,b,r,tex,endRadius=r,sides=12,smooth=false,wrap=false){
  const d=b.map((v,i)=>v-a[i]),length=Math.hypot(...d);
  if(length<1e-6)return;
  const n=d.map(v=>v/length),ref=Math.abs(n[1])<.9?[0,1,0]:[1,0,0];
  let u=[n[1]*ref[2]-n[2]*ref[1],n[2]*ref[0]-n[0]*ref[2],n[0]*ref[1]-n[1]*ref[0]];
  const ul=Math.hypot(...u);u=u.map(v=>v/ul);
  const v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
  const radial=t=>u.map((c,i)=>Math.cos(t)*c+Math.sin(t)*v[i]);
  const point=(p,r,t)=>p.map((c,i)=>c+r*radial(t)[i]/(i===0?scaleX:1));
  const normal=t=>{const result=radial(t).map((c,i)=>c-n[i]*(endRadius-r)/length),l=Math.hypot(...result);return result.map(c=>c/l)};
  for(let j=0;j<sides;j++){
   const t=j/sides*Math.PI*2,next=(j+1)/sides*Math.PI*2;
   face([point(a,r,t),point(a,r,next),point(b,endRadius,next),point(b,endRadius,t)],tex,
    wrap?[j/sides,0,(j+1)/sides,0,(j+1)/sides,1,j/sides,1]:undefined,
    smooth?[normal(t),normal(next),normal(next),normal(t)]:null);
  }
 }
 const point=(dx,y,dz=0)=>[x+dx,y,z+dz];
 const radius=y=>.145-y*.006;
 // One continuous round shaft: smooth vertex normals avoid visible polygon strips.
 tube(point(0,0),point(0,8.9),radius(0),concrete,radius(8.9),48,true,true);
 for(let j=0;j<24;j++){
  const a=j/24*Math.PI*2,b=(j+1)/24*Math.PI*2,r=radius(8.9);
  face([point(0,8.9),point(Math.cos(a)*r/scaleX,8.9,Math.sin(a)*r),point(Math.cos(b)*r/scaleX,8.9,Math.sin(b)*r),point(0,8.9)],concrete);
 }
 // A low protective sleeve; diagonals stay in monochrome with the scene.
 tube(point(0,.18),point(0,1.15),.151,hazard,.145,48,true,true);
 for(const y of [1.18,2.35,3.25,4.2,5.45,6.65,7.65,8.35]){
  tube(point(0,y),point(0,y+.035),radius(y)+.013,metal,radius(y)+.013,32,true);
  box(x-.13,y,z-.025,.055,.055,.075,dark);
 }
 // Side-mounted ceramic insulators, each with three distinct skirts.
 for(const y of [6.7,7.4,8.12]){
  tube(point(-.04,y),point(-.40,y+.03),.023,metal);
  tube(point(-.40,y-.07),point(-.40,y+.23),.047,dark);
  for(let k=0;k<3;k++)tube(point(-.40,y+k*.07),point(-.40,y+.034+k*.07),.084,cream,.062,10);
 }
 // A short crossarm, bracing and its paired cable attachment points.
 tube(point(-.72,8.45),point(.55,8.45),.035,metal);
 tube(point(0,7.95),point(-.58,8.43),.018,metal);
 for(const dx of [-.65,.46]){
  tube(point(dx,8.44),point(dx,8.72),.028,dark);
  for(let k=0;k<3;k++)tube(point(dx,8.50+k*.06),point(dx,8.53+k*.06),.068,cream,.049);
 }
 // Junction box and a narrow conduit fastened to the outside of the shaft.
 box(x+.17,4.45,z,.19,.36,.18,dark);
 box(x+.17,4.49,z-.099,.15,.28,.018,metal);
 tube(point(.14,1.25,-.025),point(.14,5.1,-.025),.013,dark);
 for(let i=0;i<5;i++)tube(point(-.06,2.7+i*.48,.10),point(-.25,2.7+i*.48,.14),.013,metal);
 // Looped slack cable beside the telecom connection, rather than floating boxes.
 for(const [y,rx,ry] of [[5.65,.26,.34],[6.08,.20,.26]]){
  for(let j=0;j<20;j++){
   const a=j/20*Math.PI*2,b=(j+1)/20*Math.PI*2;
   tube(point(.12+Math.sin(a)*rx,y+Math.cos(a)*ry,-.12),point(.12+Math.sin(b)*rx,y+Math.cos(b)*ry,-.12),.012,dark,.012,5);
  }
 }
 // A curved streetlight arm points inward, with a shallow hood and underside.
 const arm=[point(-.04,4.05,.08),point(-.22,4.30,.08),point(-.62,4.48,.08),point(-.91,4.50,.08)];
 for(let i=1;i<arm.length;i++)tube(arm[i-1],arm[i],.025,metal);
 box(x-.96,4.41,z+.08,.39,.11,.20,dark);
 box(x-.96,4.403,z+.08,.32,.012,.155,lampGlass);
 return stats;
}
globalThis.buildAlleyUtilityPole=buildAlleyUtilityPole;
