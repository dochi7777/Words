'use strict';
// A flat illustration walks only along clear stretches of the existing road.
class AlleyPaperWalker {
 constructor(sentence,random=Math.random,options={}){this.sentence=sentence;this.random=random;this.sentenceId=options.sentenceId??0;this.width=options.width??.72;this.height=options.height??1.84;this.laneOffset=options.laneOffset??0;this.reset()}
 reset(){this.active=false;this.placed=false;this.age=0;this.walkTime=0;this.target=null;this.wait=0;this.x=0;this.z=0;this.moving=false;this.yaw=0;this.path=[];this.navigation=null;this.patrolDirection=1;this.dialogueOpen=false;this.guardState=null;this.userFacingYaw=null}
 collect(id,wait=0){
  if(id!==this.sentenceId||this.active)return;
  this.active=true;
  this.wait=this.stationary?0:wait;
 }
 talk(){if(!this.active||!this.placed)return false;this.dialogueOpen=true;this.moving=false;return true}
 endTalk(){this.dialogueOpen=false}
 clear(x,z,canWalk,r=.28){return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>canWalk(x+dx,z+dz))}
 segment(x,z,canWalk,r=.65){const count=Math.ceil(Math.hypot(x-this.x,z-this.z)/.04);for(let i=1;i<=count;i++){const t=i/count;if(!this.clear(this.x+(x-this.x)*t,this.z+(z-this.z)*t,canWalk,r))return false}return true}
 place(canWalk){
  const s=this.sentence;
  if(!this.stationary){
   const candidates=[];
   for(let inward=.8;inward<=4.2;inward+=.15)for(let along=-2;along<=2;along+=.25)candidates.push({inward,along,d:inward*inward+along*along});
   candidates.sort((a,b)=>a.d-b.d);
   for(const {inward,along} of candidates){
    const x=s.axis==='x'?s.x+s.normal*inward:s.x+along;
    const z=s.axis==='x'?s.z+along:s.z+s.normal*inward;
    if(this.clear(x,z,canWalk,.65)){this.x=x;this.z=z;this.placed=true;return}
   }
  }
  for(const offset of [1.1,1.7,2.3,3.1,4.1])for(const along of [0,1,-1,2,-2]){
   const x=s.axis==='x'?s.x+s.normal*offset:s.x+along;
   const z=s.axis==='x'?s.z+along:s.z+s.normal*offset;
   if(this.clear(x,z,canWalk,.65)){this.x=x;this.z=z;this.placed=true;return}
  }
  const {nearX,nearZ}=AlleyLayout.patrolEnds;
  this.x=nearX;
  this.z=nearZ;
  this.placed=this.clear(this.x,this.z,canWalk,.65);
 }
 buildNavigation(canWalk){
  // Keep the connected road through all three alleys in the navigation grid.
  const nodes=new Map();
  const bounds=AlleyLayout.patrolBounds;
  for(let z=bounds.minZ;z<=bounds.maxZ;z++)for(let x=bounds.minX;x<=bounds.maxX;x++)if(this.clear(x,z,canWalk,.65))nodes.set(`${x},${z}`,{x,z});
  this.navigation=nodes;
 }
 chooseTarget(canWalk){
  if(!this.navigation)this.buildNavigation(canWalk);
  const nodes=this.navigation;
  let start=null,nearest=Infinity;
  for(const [key,n] of nodes){const d=Math.hypot(n.x-this.x,n.z-this.z);if(d<nearest&&this.segment(n.x,n.z,canWalk)){nearest=d;start=key}}
  if(start===null)return;
  // Search the connected road instead of choosing only nearby, visible waypoints.
  const queue=[start],parents=new Map([[start,null]]);
  for(let i=0;i<queue.length;i++){
   const n=nodes.get(queue[i]);
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const key=`${n.x+dx},${n.z+dz}`;
    if(!nodes.has(key)||parents.has(key))continue;
    const steps=25;
    let clear=true;
    for(let j=1;j<=steps;j++)if(!this.clear(n.x+dx*j/steps,n.z+dz*j/steps,canWalk,.65)){clear=false;break}
    if(clear){parents.set(key,queue[i]);queue.push(key)}
   }
  }
  const {nearX,nearZ,farX,farZ}=AlleyLayout.patrolEnds;
  const headingToFarEnd=this.patrolDirection<0;
  const goal={
   x:(headingToFarEnd?farX+.45:nearX-.45)+this.laneOffset,
   z:headingToFarEnd?farZ:nearZ
  };
  let key=queue[0],best=Infinity;
  for(const candidate of queue){const n=nodes.get(candidate),d=Math.hypot(n.x-goal.x,n.z-goal.z);if(d<best){key=candidate;best=d}}
  const route=[];
  while(key!==null){const n=nodes.get(key);route.push([n.x,n.z]);key=parents.get(key)}
  route.reverse();
  // Remove grid zigzags while retaining collision-free paths around the bends.
  this.path=[];let anchor=[this.x,this.z],index=0;
  const originalX=this.x,originalZ=this.z;
  while(index<route.length){
   this.x=anchor[0];this.z=anchor[1];let end=index;
   for(let j=index;j<route.length;j++){if(!this.segment(...route[j],canWalk))break;end=j}
   anchor=route[end];this.path.push(anchor);index=end+1;
  }
  // Extend the grid path to the actual turnaround, keeping space for the walking arc.
  [this.x,this.z]=anchor;
  if(this.clear(goal.x,goal.z,canWalk,.65)&&this.segment(goal.x,goal.z,canWalk,.65))this.path.push([goal.x,goal.z]);
  this.x=originalX;this.z=originalZ;
  this.target=this.path.at(-1)||null;
 }
 // A slow local patrol circles the original paper position rather than the whole alley.
 stepGuard(dt,canWalk){
  if(!this.guardState)this.guardState={x:this.x,z:this.z,phase:Math.PI,target:null};
  const guard=this.guardState,s=this.sentence;
  const nextTarget=()=>{
   guard.phase-=Math.PI/4;
   const inward=.75+.75*Math.cos(guard.phase),along=1.25*Math.sin(guard.phase);
   return s.axis==='x'?[guard.x+s.normal*inward,guard.z+along]:[guard.x+along,guard.z+s.normal*inward];
  };
  if(guard.target&&Math.hypot(guard.target[0]-this.x,guard.target[1]-this.z)<.22)guard.target=null;
  if(!guard.target)for(let i=0;i<8;i++){const target=nextTarget();if(this.clear(...target,canWalk)){guard.target=target;break}}
  if(!guard.target)return;
  const heading=Math.atan2(guard.target[0]-this.x,guard.target[1]-this.z);
  const difference=Math.atan2(Math.sin(heading-this.yaw),Math.cos(heading-this.yaw));
  this.yaw+=Math.sign(difference)*Math.min(Math.abs(difference),dt*1.7);
  const stride=dt*.42,x=this.x+Math.sin(this.yaw)*stride,z=this.z+Math.cos(this.yaw)*stride;
  const inward=(s.axis==='x'?x-guard.x:z-guard.z)*s.normal,along=s.axis==='x'?z-guard.z:x-guard.x;
  if(inward<-.25||inward>1.75||Math.abs(along)>1.5||!this.clear(x,z,canWalk)){guard.target=null;return}
  this.x=x;this.z=z;this.moving=true;this.walkTime+=dt*.75;
 }
 step(dt,canWalk,camera){
  if(!this.active)return;
  dt=Math.max(0,Math.min(dt,.05));
  if(this.faceUser&&camera&&this.placed){
   const target=Math.atan2(camera.x-this.x,camera.z-this.z);
   if(this.userFacingYaw===null)this.userFacingYaw=this.yaw;
   const difference=Math.atan2(Math.sin(target-this.userFacingYaw),Math.cos(target-this.userFacingYaw));
   this.userFacingYaw=this.exactFaceUser?target:this.userFacingYaw+difference*(1-Math.exp(-dt*7));
  }
  if(this.dialogueOpen){this.moving=false;return}
  if(!this.placed){this.place(canWalk);if(this.placed&&camera)this.yaw=Math.atan2(camera.x-this.x,camera.z-this.z)}
  if(!this.placed)return;
  if(this.exactFaceUser&&camera)this.userFacingYaw=Math.atan2(camera.x-this.x,camera.z-this.z);
  this.age+=dt;this.moving=false;
  if(this.stationary)return;
  if(this.wait>0){
   this.wait=Math.max(0,this.wait-dt);
   return;
  }
  if(this.guarding){this.stepGuard(dt,canWalk);return}
  // Reach the entrance first, then alternate between the two ends of the route.
  while(this.path.length){
   const waypoint=this.path[0];
   if(Math.hypot(waypoint[0]-this.x,waypoint[1]-this.z)>=.001)break;
   this.path.shift();
   if(!this.path.length)this.patrolDirection*=-1;
  }
  if(!this.path.length)this.chooseTarget(canWalk);
  if(!this.path.length)return;
  const aim=this.path[0];
  // Rotate before advancing at a turnaround; a fixed-radius walking arc can
  // overshoot the shorter alley and circle indefinitely around its endpoint.
  const desired=Math.atan2(aim[0]-this.x,aim[1]-this.z);
  const difference=Math.atan2(Math.sin(desired-this.yaw),Math.cos(desired-this.yaw));
  this.yaw+=Math.sign(difference)*Math.min(Math.abs(difference),dt*2.16);
  const remaining=Math.atan2(Math.sin(desired-this.yaw),Math.cos(desired-this.yaw));
  if(Math.abs(remaining)>Math.PI/3)return;
  const speedScale=this.speedScale??1;
  const stride=Math.min(Math.hypot(aim[0]-this.x,aim[1]-this.z),dt*.78*speedScale*Math.max(0,Math.cos(remaining)));
  // The movement follows the same checked corridor as the planned route.
  const x=this.x+Math.sin(desired)*stride,z=this.z+Math.cos(desired)*stride;
  if(!this.clear(x,z,canWalk,.65)){
   this.path=[];this.target=null;this.navigation=null;return;
  }
  this.x=x;this.z=z;this.moving=true;this.walkTime+=dt*1.2*speedScale;
  if(this.exactFaceUser&&camera)this.userFacingYaw=Math.atan2(camera.x-this.x,camera.z-this.z);
 }
 get roll(){return this.swayInPlace?Math.sin(this.age*1.955)*.045:0}
 get scale(){return this.sizeScale??1.2}
 get displayYaw(){return this.faceUser?(this.userFacingYaw??this.yaw):this.wallParallel?(this.sentence.axis==='x'?this.sentence.normal*Math.PI/2:this.sentence.normal>0?0:Math.PI):this.yaw}
 get bob(){return this.noBob?0:this.runningBounce?.03*Math.pow(Math.sin(this.walkTime*6.25),2):this.stationary?Math.sin(this.age*1.8)*.012:this.moving?Math.sin(this.walkTime*7)*.018:0}
}
window.AlleyPaperWalker=AlleyPaperWalker;

// Separate transparent pass preserves the drawing's colors and architectural depth.
window.createPaperWalkerRenderer=function(gl,image,artwork={uv:[.308,.01,.692,.99]}){
 if(!image)return ()=>{};
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,'attribute vec3 aPosition;attribute vec2 aUV;uniform mat4 uVP;varying vec2 vUV;void main(){vUV=aUV;gl_Position=uVP*vec4(aPosition,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 vUV;uniform sampler2D uImage;uniform float uShadow;uniform vec3 uPaperColor;void main(){if(uShadow>.5){float d=length((vUV-.5)*2.);gl_FragColor=vec4(.13,.09,.18,(1.-smoothstep(.2,1.,d))*.25);}else{vec4 c=texture2D(uImage,vUV);if(c.a<.02)discard;gl_FragColor=gl_FrontFacing?c:vec4(uPaperColor,c.a);}}'));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const position=gl.getAttribLocation(program,'aPosition'),uv=gl.getAttribLocation(program,'aUV'),vp=gl.getUniformLocation(program,'uVP'),shadow=gl.getUniformLocation(program,'uShadow'),sampler=gl.getUniformLocation(program,'uImage'),paperColor=gl.getUniformLocation(program,'uPaperColor'),buffer=gl.createBuffer(),texture=gl.createTexture();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
 for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
 for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
 function quad(points,coords){const data=[];for(const i of [0,1,2,0,2,3])data.push(...points[i],...coords[i]);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,6)}
 return (walker,matrix,camera)=>{
  if(!walker.active||!walker.placed||walker.scale<=0)return;
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);
  gl.uniformMatrix4fv(vp,false,matrix);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(sampler,0);
  const hex=walker.sentence.color.replace('#','');gl.uniform3f(paperColor,parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4,6),16)/255);
  const x=walker.x,z=walker.z,s=walker.scale,ground=walker.groundHeight||0;
  gl.uniform1f(shadow,1);quad([[x-.4*s,.025+ground,z-.24*s],[x+.4*s,.025+ground,z-.24*s],[x+.4*s,.025+ground,z+.24*s],[x-.4*s,.025+ground,z+.24*s]],[[0,0],[1,0],[1,1],[0,1]]);
  const angle=walker.displayYaw,rx=Math.cos(angle)*walker.width/2*s,rz=-Math.sin(angle)*walker.width/2*s,y=.035+ground+walker.bob,h=walker.height*s;
  gl.uniform1f(shadow,0);
  const [u0,v0,u1,v1]=artwork.uv;
  const roll=walker.roll,cr=Math.cos(roll),sr=Math.sin(roll);
  const point=(side,height)=>{const horizontal=side*walker.width*s/2*cr+height*sr,vertical=-side*walker.width*s/2*sr+height*cr;return [x+Math.cos(angle)*horizontal,y+vertical,z-Math.sin(angle)*horizontal]};
  quad([point(-1,0),point(1,0),point(1,h),point(-1,h)],[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
  gl.depthMask(true);gl.disable(gl.BLEND);
 };
};
