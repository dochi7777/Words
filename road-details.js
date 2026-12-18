'use strict';
function buildAlleyRoadDetails({quad,lineTexture,bumpTexture,layout}){
 let dashes=0;
 // Each side is one continuous route through both corners, never across a street mouth.
 const edgePaths=[
  [[-3.42,12],[-3.42,-65.15],[28.75,-65.15],[28.75,-111]],
  [[3.42,12],[3.42,-58.85],[35.25,-58.85],[35.25,-111]]
 ];
 const world=p=>[layout.x(p[0]),layout.z(p[1])];
 const original=p=>[layout.originalX(p[0]),.018,layout.originalZ(p[1])];
 function paintSegment(a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<1e-7)return;
  const ox=-dz/length*.085,oz=dx/length*.085;
  quad([original([a[0]+ox,a[1]+oz]),original([b[0]+ox,b[1]+oz]),original([b[0]-ox,b[1]-oz]),original([a[0]-ox,a[1]-oz])],lineTexture,[1,1,1],[0,0,1,0,1,1,0,1],'none');dashes++;
 }
 const gap=1.3,targetDash=1.4,cornerArm=targetDash/2;
 for(const rawPath of edgePaths){
  const path=rawPath.map(world);
  // Fit each straight between the corner arms with the same exact empty gap.
  // Do not overlay extra corner strokes on an independent repeating pattern.
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const p=t=>a.map((v,k)=>v+(b[k]-v)*t/length);
   const leading=i===1?targetDash:cornerArm,trailing=i===path.length-1?targetDash:cornerArm;
   paintSegment(a,p(leading));paintSegment(p(length-trailing),b);
   const available=length-leading-trailing;
   const count=Math.max(1,Math.round((available-gap)/(targetDash+gap)));
   const dashLength=(available-(count+1)*gap)/count;
   for(let j=0;j<count;j++){
    const start=leading+gap+j*(dashLength+gap);
    paintSegment(p(start),p(start+dashLength));
   }
  }
  // Fill only the square at each bend; the adjoining arms are already painted.
  for(const [x,z] of path.slice(1,-1)){
   const r=.085;
   quad([original([x-r,z-r]),original([x+r,z-r]),original([x+r,z+r]),original([x-r,z+r])],lineTexture,[1,1,1],[0,0,1,0,1,1,0,1],'none');
  }
 }
 // Smooth, low humps are road surfaces, not blocking collision boxes.
 const bumpLength=1.92/(layout.longitudinalScale||.5);
 const bumps=[{x:0,z:-20,width:6.3,length:bumpLength,height:.075},{x:32,z:-96,width:6.3,length:bumpLength,height:.075}];
 for(const bump of bumps){
  const {x,z,width,length,height}=bump,slices=32;
  const y=t=>.009+height*.5*(1-Math.cos(t*Math.PI*2));
  const normal=t=>{const slope=height*Math.PI/length*Math.sin(t*Math.PI*2)/(layout.longitudinalScale||.5),l=Math.hypot(1,slope);return [0,1/l,-slope/l]};
  for(let i=0;i<slices;i++){
   const a=i/slices,b=(i+1)/slices,za=z-length/2+a*length,zb=z-length/2+b*length;
   quad([[x-width/2,y(a),za],[x+width/2,y(a),za],[x+width/2,y(b),zb],[x-width/2,y(b),zb]],bumpTexture,[1,1,1],[0,a,1,a,1,b,0,b],'none',[normal(a),normal(a),normal(b),normal(b)]);
  }
 }
 return {bumps,dashes,edgePaths};
}
function alleyRoadHeightAt(x,z,layout,bumps){
 const worldX=layout.originalX(x),worldZ=layout.originalZ(z);
 for(const bump of bumps){
  if(Math.abs(worldX-bump.x)>bump.width/2||Math.abs(worldZ-bump.z)>bump.length/2)continue;
  const t=(worldZ-bump.z)/bump.length+.5;
  return bump.height*.5*(1-Math.cos(t*Math.PI*2));
 }
 return 0;
}
globalThis.buildAlleyRoadDetails=buildAlleyRoadDetails;
globalThis.alleyRoadHeightAt=alleyRoadHeightAt;
