/* Collection-linked color fields, expressed in world coordinates. */
(function(root){
 'use strict';
 // Match perceived lightness and chroma across the six paper hues.
 const paintPalette={
  '#ffd9f0':'#f1c1db', // pink
  '#b9f5bf':'#b7ddb7', // green
  '#f9f1c8':'#ded1a1', // yellow
  '#d5d2ff':'#d3c9f8', // lavender
  '#c8daff':'#b1d5fb', // blue
  '#ffddbe':'#f2c8a7'  // peach
 };
 class AlleyColorSpread{
  constructor(sentences,saved=[]){
   this.sentences=sentences;this.columns=Math.max(1,sentences.length);this.duration=5.5;this.radius=10.5;this.radiusEncoding=32;
   this.time=0;this.starts=new Map();this.needsUpload=true;this.data=new Uint8Array(this.columns*2*4);
   for(const id of saved)if(sentences[id])this.starts.set(id,-this.duration);
  }
  get count(){return this.starts.size}
  get completion(){
   if(!this.sentences.length||this.count!==this.sentences.length)return 0;
   const latest=Math.max(...this.starts.values()),t=Math.max(0,Math.min(1,(this.time-latest)/this.duration));
   return t*t*(3-2*t);
  }
  collect(id){if(!this.sentences[id]||this.starts.has(id))return false;this.starts.set(id,this.time);this.needsUpload=true;return true}
  reset(){this.starts.clear();this.time=0;this.needsUpload=true}
  advance(dt){
   const previous=this.time;this.time+=Math.max(0,Math.min(dt,.05));
   if([...this.starts.values()].some(start=>previous-start<this.duration))this.needsUpload=true;
  }
  pixels(){
   const byte=n=>Math.round(Math.max(0,Math.min(1,n))*255);this.data.fill(0);let column=0;
   for(const [id,start] of this.starts){
    const sentence=this.sentences[id],t=Math.max(0,Math.min(1,(this.time-start)/this.duration));
    const ease=t*t*(3-2*t),radius=.12+(this.radius-.12)*ease;
    const p=column*4,c=(this.columns+column)*4;
    this.data[p]=byte((sentence.x+10)/60);this.data[p+1]=byte((sentence.z+120)/140);
    this.data[p+2]=byte(radius/this.radiusEncoding);this.data[p+3]=byte(Math.min(1,t*2.5));
    const rgb=(paintPalette[sentence.color.toLowerCase()]||sentence.color).replace('#','');
    this.data[c]=parseInt(rgb.slice(0,2),16);this.data[c+1]=parseInt(rgb.slice(2,4),16);this.data[c+2]=parseInt(rgb.slice(4,6),16);this.data[c+3]=255;
    column++;
   }
   this.needsUpload=false;return this.data;
  }
 }
 root.AlleyColorSpread=AlleyColorSpread;
})(globalThis);
