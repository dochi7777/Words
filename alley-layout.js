/* Compact each straight run by 40%, keeping the width and shape of both bends. */
(function(root){
 'use strict';
 const innerWall=4.65,outerWall=27.35,ratio=(16-2*innerWall)/(outerWall-innerWall);
 const previousX=value=>value<=innerWall?value:value>=outerWall?value-16:innerWall+(value-innerWall)*ratio;
 const previousOriginalX=value=>value<=innerWall?value:value>=outerWall-16?value+16:innerWall+(value-innerWall)/ratio;
 const previousZ=value=>value>=-57?10+(value-10)*.5:value>=-67?value+33.5:-33.5+(value+67)*.5;
 const previousOriginalZ=value=>value>=-23.5?10+(value-10)*2:value>=-33.5?value-33.5:-67+(value+33.5)*2;
 const lengthRatio=.6,entrance=13.1,oldUpper=-23.5,oldLower=-33.5;
 const newUpper=entrance+(oldUpper-entrance)*lengthRatio,newLower=newUpper-10;
 const oldInner=11.35,newInner=innerWall+(oldInner-innerWall)*lengthRatio,xShift=oldInner-newInner;
 const fromPreviousX=value=>value<=innerWall?value:value>=oldInner?value-xShift:innerWall+(value-innerWall)*lengthRatio;
 const restoreX=value=>value<=innerWall?value:value>=newInner?value+xShift:innerWall+(value-innerWall)/lengthRatio;
 const fromPreviousZ=value=>value>=oldUpper?entrance+(value-entrance)*lengthRatio:value>=oldLower?newUpper+(value-oldUpper):newLower+(value-oldLower)*lengthRatio;
 const restoreZ=value=>value>=newUpper?entrance+(value-entrance)/lengthRatio:value>=newLower?oldUpper+value-newUpper:oldLower+(value-newLower)/lengthRatio;
 const x=value=>fromPreviousX(previousX(value)),z=value=>fromPreviousZ(previousZ(value));
 const originalX=value=>previousOriginalX(restoreX(value)),originalZ=value=>previousOriginalZ(restoreZ(value));
 // Turn inside the two ends of the walkable route.
 const patrolEnds={nearX:x(0),nearZ:z(13)-.8,farX:x(32),farZ:z(-105)};
 const patrolBounds={minX:-3,maxX:Math.floor(x(35.7)),minZ:Math.ceil(z(-107)),maxZ:Math.floor(z(13))};
 root.AlleyLayout={x,z,originalX,originalZ,previousX,previousZ,previousOriginalX,previousOriginalZ,fromPreviousX,fromPreviousZ,lengthRatio,longitudinalScale:.5*lengthRatio,
  patrolBounds,
  patrolEnds,
  bounds:{minX:-3,maxX:Math.ceil(x(35.7)),minZ:Math.ceil(z(-107)),maxZ:Math.floor(z(13))}};
})(globalThis);
