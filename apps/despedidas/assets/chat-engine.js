/* Local multilingual intent retrieval; no remote calls or persistent personal data. */
(function(root){
'use strict';
const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const words=s=>norm(s).split(' ').filter(Boolean);
function distance(a,b){let r=Array.from({length:b.length+1},(_,i)=>i),prev;for(let i=1;i<=a.length;i++){let q=[i];for(let j=1;j<=b.length;j++){let v=Math.min(q[j-1]+1,r[j]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,prev[j-2]+1);q[j]=v;}prev=r;r=q;}return r[b.length];}
function wordScore(a,b){if(a===b)return 1;if(Math.min(a.length,b.length)<4||Math.abs(a.length-b.length)>2)return 0;let d=distance(a,b);return d<= (Math.max(a.length,b.length)>=8?2:1)?1-d/Math.max(a.length,b.length):0;}
function compare(a,b){if(a===b)return 1;const x=words(a),y=words(b);if(!x.length||!y.length)return 0;if((' '+a+' ').includes(' '+b+' '))return y.length===1?.93:.98;const hit=y.reduce((s,t)=>s+Math.max(0,...x.map(w=>wordScore(w,t))),0)/y.length;const recall=x.reduce((s,t)=>s+Math.max(0,...y.map(w=>wordScore(w,t))),0)/x.length;return .72*hit+.28*recall;}
const priority={allergy:5,access:4,cancel:3,complaint:3,payment:3,safety:2,identity:2,price:1,availability:1};
function create(data,preferred='es'){
 let state={lang:data[preferred]?preferred:'es',intent:null,turn:0,people:null,date:null};
 const index=[];for(const [lang,rows] of Object.entries(data))for(const [intent,row] of Object.entries(rows))for(const phrase of row.queries)index.push({lang,intent,phrase:norm(phrase)});
 function classify(text){const n=norm(text);if(!n||n.length>500)return [];let best=new Map();for(const item of index){const score=compare(n,item.phrase);const key=item.lang+'|'+item.intent;const old=best.get(key);if(!old||old.score<score)best.set(key,{...item,score});}return [...best.values()].sort((a,b)=>(b.score+(b.lang===state.lang?.035:0))-(a.score+(a.lang===state.lang?.035:0)));}
 function reply(text){let n=norm(text);state.turn++;const original=String(text);if(/(?:\d[ -]?){13,19}/.test(original))return result('payment',data[state.lang].payment.answer,0);const candidates=classify(text);let best=candidates[0];let fallback=()=>result('fallback',data[state.lang].fallback.answer,0);
 const count=n.match(/^(\d{1,3})(?:\s+(?:personas|persones|people|personen|personnes|persone|pessoas|personen|osob|osob|человек|человека))?$/u);
 if(count&&state.intent&&['group','private','party','availability','booking'].includes(state.intent)&&Number(count[1])>0){state.people=Number(count[1]);return result('followup',root.CB_CHAT_UI[state.lang][7].replace('{n}',state.people),1);}
 const date=original.match(/^\s*(\d{4}-\d{2}-\d{2}|\d{1,2}[/.]\d{1,2}(?:[/.]\d{2,4})?)\s*$/);if(date&&state.intent){state.date=date[1];return result('followup',root.CB_CHAT_UI[state.lang][8].replace('{date}',state.date),1);}
 if(!best||best.score<.73)return fallback();
 if(candidates[1]&&candidates[1].intent!==best.intent&&candidates[1].lang===best.lang&&best.score<.9&&best.score-candidates[1].score<.045)return fallback();
 state.lang=best.lang;let selected=[best];for(const c of candidates){if(c.lang!==best.lang||c.intent===best.intent||c.score<.95||selected.some(s=>s.intent===c.intent)||['greet','thanks'].includes(c.intent))continue;if(selected.length<3)selected.push(c);}
 if(selected.length>1)selected=selected.filter(c=>!['greet','thanks'].includes(c.intent)).sort((a,b)=>(priority[b.intent]||0)-(priority[a.intent]||0));
 state.intent=selected[0].intent;return result(state.intent,selected.map(c=>data[state.lang][c.intent].answer).join('\n\n'),best.score);
 }
 function result(intent,text,confidence){return {intent,text,confidence,lang:state.lang,state:{...state}};}
 return {reply,classify,reset(){state={lang:data[preferred]?preferred:'es',intent:null,turn:0,people:null,date:null};},getState(){return {...state};},setLanguage(lang){if(data[lang])state.lang=lang;}};
}
root.CBChatEngine={create,norm,distance};if(typeof module!=='undefined')module.exports=root.CBChatEngine;
})(globalThis);
