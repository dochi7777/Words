/* Keep dialogue copy inside its illustrated frame after resizing or zooming. */
window.createDialogueTextFitter=function(panel,text){
 let pending=0;
 function fit(){
  pending=0;
  if(panel.hidden||!text.clientWidth||!text.clientHeight)return;
  text.style.removeProperty('font-size');
  const maximum=parseFloat(getComputedStyle(text).fontSize);
  const range=document.createRange();range.selectNodeContents(text);
  const fits=size=>{
   text.style.fontSize=size+'px';
   const bounds=range.getBoundingClientRect();
   return bounds.width<=text.clientWidth-.5&&bounds.height<=text.clientHeight-.5;
  };
  if(fits(maximum))return;
  let low=.5,high=maximum;
  for(let i=0;i<12;i++){
   const middle=(low+high)/2;
   if(fits(middle))low=middle;else high=middle;
  }
  fits(Math.floor(low*100)/100);
 }
 const schedule=()=>{if(!pending)pending=requestAnimationFrame(fit)};
 new ResizeObserver(schedule).observe(panel);
 window.addEventListener('resize',schedule);
 window.visualViewport?.addEventListener('resize',schedule);
 document.fonts?.ready.then(schedule);
 return schedule;
};
