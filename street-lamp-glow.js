'use strict';
function createAlleyLampGlowRenderer(gl,lamps){
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,'precision highp float;attribute vec3 aPosition;attribute vec2 aUV;uniform mat4 uVP;varying mediump vec2 vUV;void main(){vUV=aUV;gl_Position=uVP*vec4(aPosition,1.);}'));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying mediump vec2 vUV;uniform float uNight;void main(){float r=length(vUV*2.-1.);if(r>=1.)discard;float halo=exp(-r*r*7.)*(1.-smoothstep(.55,1.,r));gl_FragColor=vec4(1.,1.,1.,halo*.16*uNight);}'));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const position=gl.getAttribLocation(program,'aPosition'),uv=gl.getAttribLocation(program,'aUV'),vp=gl.getUniformLocation(program,'uVP'),nightUniform=gl.getUniformLocation(program,'uNight'),buffer=gl.createBuffer();
 return (matrix,camera,night)=>{
  if(night<.01)return;
  gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);
  gl.uniformMatrix4fv(vp,false,matrix);gl.uniform1f(nightUniform,night);
  const right=[Math.cos(camera.yaw),0,Math.sin(camera.yaw)],up=[Math.sin(camera.yaw)*Math.sin(camera.pitch),Math.cos(camera.pitch),-Math.cos(camera.yaw)*Math.sin(camera.pitch)];
  const data=[];
  for(const lamp of lamps){
   const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[...lamp.map((v,i)=>v+(right[i]*x+up[i]*y)*.44),(x+1)/2,(y+1)/2]);
   for(const i of [0,1,2,0,2,3])data.push(...corners[i]);
  }
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,data.length/5);
  gl.depthMask(true);gl.disable(gl.BLEND);
 };
}
globalThis.createAlleyLampGlowRenderer=createAlleyLampGlowRenderer;
