(function(root){
 'use strict';
 const options={
  time:[['morning','아침 · 07:00'],['afternoon','낮 · 14:00'],['evening','해 질 녘 · 18:00'],['night','밤 · 22:00']],
  weather:[['clear','맑음'],['cloudy','흐림'],['rain','비'],['snow','눈']]
 };
 const defaults={time:'morning',weather:'clear'};
 function normalize(value){return Object.fromEntries(Object.entries(defaults).map(([key,fallback])=>[key,options[key].some(([id])=>id===value?.[key])?value[key]:fallback]))}
 let state={...defaults},listener=()=>{};
 try{const stored=localStorage.getItem('alley-street-settings-v1');state=normalize(stored?JSON.parse(stored):{weather:localStorage.getItem('alley-weather-v1')==='rain'?'rain':'clear'})}catch{}
 const get=id=>document.getElementById(id),dialog=get('streetSettingsDialog'),form=get('streetSettingsForm');
 function summary(value){return Object.entries(options).map(([key,values])=>values.find(([id])=>id===value[key])[1]).join(' / ')}
 function appearance(value=state){
  const brightness={morning:1.04,afternoon:1.22,evening:.78,night:.40}[value.time];
  const cloud={clear:0,cloudy:.65,rain:.9,snow:.72}[value.weather];
  const frost=value.weather==='snow'?.55:0;
  return {environment:[brightness,cloud,frost,value.time==='night'?1:0]};
 }
 function draft(){return normalize(Object.fromEntries(Object.keys(options).map(key=>[key,form.querySelector(`input[name="${key}"]:checked`)?.value])))}
 for(const [key,values] of Object.entries(options)){
  const group=get('street-'+key);
  values.forEach(([id,label])=>{
   const item=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');
   input.type='radio';input.name=key;input.value=id;input.required=true;text.textContent=label;item.append(input,text);group.append(item);
  });
 }
 form.addEventListener('input',()=>{get('streetSettingsSummary').textContent=summary(draft())});
 form.addEventListener('submit',event=>{
  event.preventDefault();state=draft();
  try{localStorage.setItem('alley-street-settings-v1',JSON.stringify(state));localStorage.setItem('alley-weather-v1',state.weather==='rain'?'rain':'clear')}catch{}
  listener({...state});dialog.close();
 });
 get('cancelStreetSettings').onclick=()=>dialog.close();
 root.AlleyStreet={
  get:()=>({...state}),appearance,summary:()=>summary(state),subscribe:callback=>{listener=callback},
  reset(){
   state={...defaults};
   try{localStorage.setItem('alley-street-settings-v1',JSON.stringify(state));localStorage.setItem('alley-weather-v1','clear')}catch{}
   for(const key of Object.keys(options))form.querySelectorAll(`input[name="${key}"]`).forEach(input=>{input.checked=input.value===state[key]});
   get('streetSettingsSummary').textContent=summary(state);listener({...state});
  },
  open(){for(const key of Object.keys(options))form.querySelectorAll(`input[name="${key}"]`).forEach(input=>{input.checked=input.value===state[key]});get('streetSettingsSummary').textContent=summary(state);dialog.showModal()}
 };
})(globalThis);
