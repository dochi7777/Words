'use strict';
// Cut hidden, coplanar rectangles out of opaque faces instead of biasing depth per frame.
// Attributes remain mapped to the original face so clipping creates no new ink outlines.
function cleanAlleySurfaces(meshes,{excludedTextures=new Set()}={}){
 const groups=new Map(),untouched=[],epsilon=1e-7;
 function rectangle(mesh,order){
  if(mesh.paper||excludedTextures.has(mesh.tex)||mesh.data.length!==60)return null;
  const corners=[0,10,20,50].map(i=>mesh.data.slice(i,i+10));
  for(let axis=0;axis<3;axis++){
   if(!corners.every(p=>Math.abs(p[axis]-corners[0][axis])<epsilon&&Math.abs(p[5+axis])>.999999))continue;
   const axes=[0,1,2].filter(a=>a!==axis);
   const min=axes.map(a=>Math.min(...corners.map(p=>p[a]))),max=axes.map(a=>Math.max(...corners.map(p=>p[a])));
   if(max[0]-min[0]<epsilon||max[1]-min[1]<epsilon)return null;
   return {mesh,order,corners,axis,axes,plane:corners[0][axis],min,max,area:(max[0]-min[0])*(max[1]-min[1])};
  }
  return null;
 }
 function subtract(rect,cover){
  const lo=rect.min.map((v,i)=>Math.max(v,cover.min[i])),hi=rect.max.map((v,i)=>Math.min(v,cover.max[i]));
  if(hi[0]-lo[0]<epsilon||hi[1]-lo[1]<epsilon)return [rect];
  const pieces=[];
  const add=(a,b,c,d)=>{if(c-a>epsilon&&d-b>epsilon)pieces.push({min:[a,b],max:[c,d]})};
  add(rect.min[0],rect.min[1],lo[0],rect.max[1]);
  add(hi[0],rect.min[1],rect.max[0],rect.max[1]);
  add(lo[0],rect.min[1],hi[0],lo[1]);
  add(lo[0],hi[1],hi[0],rect.max[1]);
  return pieces;
 }
 function clipped(entry,rect){
  const {corners:p,axes,axis,plane}=entry;
  const e1=axes.map(k=>p[1][k]-p[0][k]),e2=axes.map(k=>p[3][k]-p[0][k]),det=e1[0]*e2[1]-e1[1]*e2[0];
  let points=[[rect.min[0],rect.min[1]],[rect.max[0],rect.min[1]],[rect.max[0],rect.max[1]],[rect.min[0],rect.max[1]]];
  if(det<0)points.reverse();
  const vertices=points.map(point=>{
   const d=point.map((v,i)=>v-p[0][axes[i]]),u=(d[0]*e2[1]-d[1]*e2[0])/det,v=(e1[0]*d[1]-e1[1]*d[0])/det;
   const out=p[0].map((_,k)=>(1-u)*(1-v)*p[0][k]+u*(1-v)*p[1][k]+u*v*p[2][k]+(1-u)*v*p[3][k]);
   out[axis]=plane;out[axes[0]]=point[0];out[axes[1]]=point[1];return out;
  });
  const data=[];for(const i of [0,1,2,0,2,3])data.push(...vertices[i]);
  return {...entry.mesh,data};
 }
 for(const [order,mesh] of meshes.entries()){
  const entry=rectangle(mesh,order);
  if(!entry){untouched.push(mesh);continue}
  const key=entry.axis+':'+entry.plane.toFixed(6);
  if(!groups.has(key))groups.set(key,[]);groups.get(key).push(entry);
 }
 let clippedFaces=0,removedFaces=0;
 const result=[...untouched];
 for(const group of groups.values()){
  // Small exterior fittings take precedence over the broad backing wall beneath them.
  group.sort((a,b)=>a.area-b.area||b.order-a.order);
  const covered=[];
  for(const entry of group){
   let pieces=[{min:entry.min,max:entry.max}];
   for(const cover of covered){
    if(!pieces.length)break;
    if(cover.max[0]<=entry.min[0]+epsilon||cover.min[0]>=entry.max[0]-epsilon||cover.max[1]<=entry.min[1]+epsilon||cover.min[1]>=entry.max[1]-epsilon)continue;
    pieces=pieces.flatMap(piece=>subtract(piece,cover));
   }
   covered.push(entry);
   if(!pieces.length){removedFaces++;continue}
   if(pieces.length===1&&pieces[0].min===entry.min){result.push(entry.mesh);continue}
   clippedFaces++;for(const piece of pieces)result.push(clipped(entry,piece));
  }
 }
 return {meshes:result,clippedFaces,removedFaces};
}
globalThis.AlleySurfaceCleanup={clean:cleanAlleySurfaces};
