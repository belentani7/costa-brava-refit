/* MAX v5 — local interactive enhancements; no trackers, no remote AI. */
(()=>{'use strict';const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];const zones=all('.deck-zone');function zone(b){zones.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));all('[data-marker]').forEach(x=>x.classList.toggle('active-marker',x.dataset.marker===b.dataset.zone));$('#deck-label').textContent=b.textContent;}zones.forEach(b=>b.addEventListener('click',()=>zone(b)));if(zones.length)zone(zones[0]);const q=$('#nuria-question');if(q){const a=JSON.parse($('#nuria-data').textContent);q.addEventListener('change',()=>$('#nuria-answer').textContent=a[Number(q.value)]||'');}
const form=$('#planner');if(!form)return;const print=$('#print-enquiry'),out=$('#result'),wa=$('#wa-result'),share=$('#share');const label=id=>{const el=$('#'+id);return el?.closest('label')?.childNodes[0]?.textContent.trim()||''};const val=id=>$('#'+id)?.value||'';const line=(id,v)=>v?`${label(id)}: ${v}`:'';let draft='';const originalShare=share.textContent;
// Existing app.js is replaced by the shared core below; this handler is the sole enquiry handler.
function clear(){draft='';out.textContent='';wa.hidden=true;wa.removeAttribute('href');share.hidden=true;print.hidden=true;share.textContent=originalShare;$('#guests').setCustomValidity('');$('#children').setCustomValidity('');}
form.addEventListener('input',clear);form.addEventListener('change',clear);form.addEventListener('submit',e=>{e.preventDefault();clear();if(Number(val('children'))>Number(val('guests'))){$('#children').setCustomValidity($('#children').dataset.invalid||'≤ '+val('guests'));$('#children').reportValidity();return;}if(!form.reportValidity())return;draft=[form.dataset.brand,$('.plan-warning').textContent,$('#experience').selectedOptions[0].textContent,line('date',val('date')),line('guests',val('guests')),line('children',val('children')),line('boarding-preference',val('boarding-preference')),val('note').trim()].filter(Boolean).join('\n');out.textContent=draft;const url=new URL(form.dataset.wa);if(url.protocol==='https:'&&url.hostname==='wa.me'){url.searchParams.set('text',draft);wa.href=url.href;wa.hidden=false;}share.hidden=false;print.hidden=false;});print.addEventListener('click',()=>{if(!draft)return;let sheet=document.getElementById('enquiry-sheet');if(!sheet){sheet=document.createElement('pre');sheet.id='enquiry-sheet';document.body.append(sheet);}sheet.textContent=draft;document.body.classList.add('print-enquiry');window.print();});window.addEventListener('afterprint',()=>document.body.classList.remove('print-enquiry'));share.addEventListener('click',async()=>{if(!draft)return;if(navigator.share){try{await navigator.share({text:draft});return;}catch(e){if(e.name==='AbortError')return;}}try{await navigator.clipboard.writeText(draft);share.textContent=share.dataset.copied;}catch{const r=document.createRange();r.selectNodeContents(out);getSelection().removeAllRanges();getSelection().addRange(r);}});
})();


/* BELENTANI Motion 2027: progressive enhancement. No scroll hijacking. */
(()=>{
'use strict';
const src=document.currentScript?.src;
const media=matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
if(!src||!document.querySelector('.hero,.sectionhead'))return;
const asset=new URL('gsap-motion.js',src).href;
let loading,mm,disposed=false,active=false;
function load(){
 if(window.gsap&&window.ScrollTrigger&&window.SplitText)return Promise.resolve();
 if(!loading)loading=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=asset;script.async=true;
  script.onload=resolve;script.onerror=()=>{script.remove();reject(new Error('Local animation library unavailable'));};
  document.head.append(script);
 });
 return loading;
}
function stop(){if(mm){mm.revert();mm=null;}active=false;}
async function start(){
 if(disposed||active||!media.matches||navigator.connection?.saveData||document.hidden)return;
 if(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<4)return;
 active=true;
 try{
  await load();
  if(disposed||!media.matches||document.hidden){active=false;return;}
  const {gsap,ScrollTrigger,SplitText}=window;
  if(!gsap||!ScrollTrigger||!SplitText){active=false;return;}
  gsap.registerPlugin(ScrollTrigger,SplitText);
  mm=gsap.matchMedia();
  mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)',()=>{
   const splits=new Set(),animations=new Set();
   const hero=document.querySelector('.hero-art');
   const photo=hero?.querySelector('img.photo');
   // The LCP image is already loaded and visible before enhancing it.
   if(photo&&photo.complete&&photo.naturalWidth){
    gsap.fromTo(photo,{scale:1.02,yPercent:0},{scale:1.065,yPercent:1.2,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:.6}});
   }
   for(const heading of document.querySelectorAll('.sectionhead h2')){
    if(heading.children.length||heading.getBoundingClientRect().top<innerHeight*.9)continue;
    ScrollTrigger.create({trigger:heading,start:'top 94%',once:true,onEnter(){
     if(!media.matches||document.hidden)return;
     const split=SplitText.create(heading,{type:'words',aria:'auto'});
     splits.add(split);
     const tween=gsap.fromTo(split.words,{y:8,opacity:.85},{y:0,opacity:1,duration:.5,stagger:.035,ease:'power2.out',onComplete:()=>{split.revert();splits.delete(split);animations.delete(tween);}});
     animations.add(tween);
    }});
   }
   for(const card of document.querySelectorAll('#experiencias .cardmedia,.gallery-tile')){
    const image=card.querySelector('img');
    if(!image||card.getBoundingClientRect().top<innerHeight*.9)continue;
    gsap.fromTo(image,{scale:1.035},{scale:1,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'center 35%',scrub:.5}});
   }
   return()=>{for(const tween of animations)tween.kill();for(const split of splits)split.revert();};
  });
 }catch{stop();} // Essential content and booking remain available.
}
function refresh(){if(!media.matches||document.hidden)stop();else start();}
function idleStart(){if('requestIdleCallback' in window)window.requestIdleCallback(start,{timeout:1600});else setTimeout(start,350);}
if(document.readyState==='complete')idleStart();else window.addEventListener('load',idleStart,{once:true});
media.addEventListener('change',refresh);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('pagehide',()=>{disposed=true;stop();media.removeEventListener('change',refresh);document.removeEventListener('visibilitychange',refresh);},{once:true});
})();
