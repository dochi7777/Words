(function(){
 'use strict';
 const data=window.AlleyStoryData;
 const get=id=>document.getElementById(id);
 function element(tag,className,text){const node=document.createElement(tag);node.className=className;if(text!==undefined)node.textContent=text;return node}
 function record(id){return data.entries[id]||{category:data.categoryBySentence[id]||data.categories[0].id,example:true}}
 function category(id){const r=record(id);return data.categories.find(c=>c.id===r.category)||data.categories[0]}
 function applyPaperStyle(dialog,sentence){
  const styles={'#ffd9f0':'pink','#b9f5bf':'green','#f9f1c8':'yellow','#d5d2ff':'lavender','#c8daff':'blue','#ffddbe':'peach'};
  const color=sentence.color.toLowerCase();
  const paperStyle=styles[color]||'pink';
  dialog.dataset.paperStyle=paperStyle;
  dialog.style.setProperty('--sentence-paper-button',`url('assets/collection-button-${paperStyle}.png')`);
  const rgb=[1,3,5].map(start=>parseInt(color.slice(start,start+2),16));
  dialog.style.setProperty('--sentence-paper-wash',`rgba(${rgb.join(',')},.5)`);
 }
 function render(id,sentence){
  const entry=record(id);
  get('photoTitle').textContent=sentence.text.replace(/\n/g,' ');
  if(entry.reflection)get('photoReflection').replaceChildren(...entry.reflection.map(line=>element('p','',line)));
  applyPaperStyle(get('photoDialog'),sentence);
 }
 function renderText(id,sentence){
  applyPaperStyle(get('sentenceDialog'),sentence);
  get('sentenceText').textContent=sentence.text;
  const container=get('sentencePersonalRecord'),entry=record(id),reflection=entry.reflection||sentence.reflection||[];
  container.replaceChildren();container.hidden=!reflection.length;
  if(reflection.length){
   container.append(...reflection.map(line=>element('p','',line)));
  }
 }
 function open(sentences,preview){
  const tabs=get('perspectiveTabs');tabs.replaceChildren();
  let active=data.categories[0].id;
  function draw(){
   const list=get('perspectiveList');list.replaceChildren();
   tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===active)));
   sentences.forEach((sentence,id)=>{
    if(category(id).id!==active)return;
    const card=element('button','perspective-entry');card.type='button';
    const imageArea=element('div','perspective-image');
    if(sentence.photo){const image=element('img','');image.src=sentence.photo;image.alt=sentence.photoAlt||sentence.text.replaceAll('\n',' ');image.loading='lazy';imageArea.append(image)}
    else imageArea.append(element('p','perspective-text-preview',sentence.text));
    const copy=element('div','perspective-copy');copy.append(element('h3','',sentence.text.replace(/\n/g,' ')));
    card.append(imageArea,copy);card.onclick=()=>{get('perspectiveDialog').close();preview(id)};list.append(card);
   });
  }
  data.categories.forEach(group=>{
   const button=element('button','perspective-tab');button.type='button';button.dataset.category=group.id;
   button.append(element('span','',group.name));
   button.onclick=()=>{active=group.id;draw()};tabs.append(button);
  });
  draw();get('perspectiveDialog').showModal();
 }
 window.AlleyPerspective={render,renderText,open,category};
})();
