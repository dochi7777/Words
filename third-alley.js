'use strict';
// Quiet residential details specific to the final street; the middle stays open.
function buildThirdAlleyDetails({box,quad,beam,cylinder,concrete,metal,dark,cream,windowGlass,shutter,weatheredDoor,pot,leaf,cloth}){
 let fixtures=0;
 function frontage(x,z,normal,variant){
  const p=(u,y,out)=>[x+normal*out,y,z+u];
  const fit=(u,y,out,w,h,d,tex)=>{const a=p(u,y,out);box(...a,d,h,w,tex);fixtures++};
  // Recessed entry, transom, handle, and a narrow two-step threshold.
  fit(0,.05,.055,1.18,2.18,.09,cream);
  fit(0,.16,.115,.98,1.96,.035,weatheredDoor);
  fit(0,1.48,.14,.79,.48,.018,windowGlass);
  fit(.29,.93,.17,.035,.23,.03,metal);
  fit(0,.016,.23,1.35,.09,.46,concrete);
  fit(0,.11,.14,1.23,.065,.28,concrete);
  fit(0,2.29,.24,1.49,.07,.50,metal);
  // A small bell and letter slot, rather than another blank signboard.
  fit(.83,1.18,.10,.11,.17,.06,dark);
  fit(-.82,.87,.10,.35,.32,.13,metal);
  fit(-.82,1.07,.18,.28,.025,.015,dark);
  if(variant%2===0){
   fit(2.12,.12,.08,1.25,1.98,.06,shutter);
  }
 }
 frontage(27,-75,1,0);frontage(37,-98,-1,1);frontage(27,-94,1,1);
 // Upper-floor balconies, flower boxes, and individual window frames.
 for(const [x,z,normal] of [[27,-76,1],[37,-78,-1],[27,-92,1],[37,-103,-1]]){
  const p=(u,y,out)=>[x+normal*out,y,z+u];
  const fit=(u,y,out,w,h,d,tex)=>{box(...p(u,y,out),d,h,w,tex);fixtures++};
  fit(0,4.0,.09,2.05,1.42,.12,cream);
  fit(0,4.07,.17,1.85,1.28,.025,windowGlass);
  fit(0,4.07,.20,.04,1.28,.025,metal);
  fit(0,3.88,.38,2.28,.10,.77,concrete);
  for(let j=0;j<10;j++)fit(-1.02+j*.226,3.98,.74,.022,.71,.022,metal);
  fit(0,4.70,.74,2.13,.035,.04,metal);
  for(const u of [-.80,.76]){
   fit(u,3.99,.44,.32,.23,.30,pot);
   for(let j=0;j<3;j++)fit(u+(j-1)*.10,4.22+j%2*.10,.44,.18,.25,.22,leaf);
  }
 }
 // Wall-bound utility conduits and worn brick plinths anchor the lower facades.
 for(const [x,normal] of [[27,1],[37,-1]])for(const z of [-72,-88,-104]){
  box(x+normal*.045,.10,z,.07,.30,5.2,concrete);
  cylinder(x+normal*.13,.43,z-2.4,.025,5.7,metal);
  for(const y of [1,2.7,4.4,6.0])box(x+normal*.13,y,z-2.4,.10,.045,.10,dark);
 }
 // Shallow floor courses and roof coping tie the former white wall into its neighbors.
 for(let z=-73;z>-111;z-=8){
  for(const y of [3.34,5.48])box(36.95,y,z,.10,.065,7.65,concrete);
  box(36.91,7.42,z,.18,.12,7.72,concrete);
 }
 for(const y of [.20,3.34,5.48,8.12])box(32,y,-111.96,9.7,y===.20?.23:.075,.08,concrete);
 // One high clothesline with a few modest cloth shapes; no text or signs.
 for(let i=0;i<16;i++){
  const a=i/16,b=(i+1)/16;
  beam([27.2+a*9.4,6.4-Math.sin(a*Math.PI)*.36,-97],[27.2+b*9.4,6.4-Math.sin(b*Math.PI)*.36,-97],.007,dark);
 }
 for(let i=0;i<4;i++){
  const x=29.2+i*1.1,y=6.4-Math.sin((x-27.2)/9.4*Math.PI)*.36;
  quad([[x,y,-97],[x+.54,y-.015,-97],[x+.52,y-.66,-97.05],[x-.015,y-.61,-97.05]],i%2?cloth:cream);
  box(x+.06,y-.02,-97,.025,.065,.035,dark);box(x+.44,y-.02,-97,.025,.065,.035,dark);
 }
 // Narrow channel drains and a recessed service cover give the ground some scale.
 for(const z of [-78,-94,-108])for(const x of [28.0,36.0]){
  quad([[x-.15,.023,z-.58],[x+.15,.023,z-.58],[x+.15,.023,z+.58],[x-.15,.023,z+.58]],dark);
  for(let i=0;i<10;i++)box(x,.024,z-.51+i*.113,.26,.006,.027,metal);
 }
 quad([[35.45,.023,-105.7],[36.20,.023,-105.7],[36.20,.023,-106.7],[35.45,.023,-106.7]],metal);
 for(let i=0;i<8;i++)beam([35.53,.026,-105.79-i*.115],[36.12,.026,-105.79-i*.115],.004,dark);
 return {fixtures};
}
globalThis.buildThirdAlleyDetails=buildThirdAlleyDetails;
