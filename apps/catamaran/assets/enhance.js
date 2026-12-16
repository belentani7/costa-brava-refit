/* Progressive enhancement, no tracking, no external scripts. */
(()=>{'use strict';const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];const lang=document.documentElement.lang;
const config=JSON.parse($('#site-config')?.textContent||'{}');
const form=$('#planner'); const experience=$('#experience');
function setProvider(){const url=config.services?.[experience?.value]||config.defaultUrl;if(url)$$('.booking a.provider-link').forEach(a=>a.href=url);}
if(form&&experience){const requested=new URLSearchParams(location.search).get('experience');if(requested&&[...experience.options].some(o=>o.value===requested))experience.value=requested;setProvider();experience.addEventListener('change',setProvider);}
// All detail CTAs preselect the experience without claiming availability.
$$('a[data-experience]').forEach(a=>{let u=new URL(a.getAttribute('href'),document.baseURI);u.searchParams.set('experience',a.dataset.experience);a.href=u.href;});
// Accessible modal gallery; links retain a usable no-JS destination.
const dialog=$('#gallery-dialog');let lastFocus=null;
if(dialog&&typeof dialog.showModal==='function'){$$('.gallery-tile').forEach(tile=>tile.addEventListener('click',e=>{e.preventDefault();lastFocus=tile;const im=$('img',dialog);im.src=tile.href;im.alt=$('img',tile).alt;dialog.showModal();$('.close',dialog).focus();}));$('.close',dialog).addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('close',()=>lastFocus?.focus());}
// Localized mobile nav closes when selecting an item.
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{$('#nav')?.classList.remove('open');$('#menu')?.setAttribute('aria-expanded','false');}));
// Real, optional WebGL caustics over the hero photo. No animation on small screens,
// reduced motion, battery-saving/mobile devices, or when hidden/out of view.
const art=$('.hero-art');const motion=matchMedia('(prefers-reduced-motion: reduce)');const wide=matchMedia('(min-width: 1000px)');
if(document.querySelector('meta[name=robots]')?.content.includes('noindex')||!art||motion.matches||!wide.matches||navigator.connection?.saveData||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<4))return;
const canvas=document.createElement('canvas');canvas.className='shader';canvas.setAttribute('aria-hidden','true');let gl;try{gl=canvas.getContext('webgl',{alpha:true,antialias:false,powerPreference:'low-power',premultipliedAlpha:false});}catch{return;}if(!gl)return;
const vs='attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}';
const fs=`precision mediump float;uniform vec2 r;uniform float t;void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(13.,8.);float w=sin(p.x+sin(p.y*1.3+t*.22)*1.3+t*.18)*sin(p.y+sin(p.x*.9-t*.2)*1.7);float k=pow(max(0.,w),7.);float f=pow(max(0.,1.-uv.y),3.);gl_FragColor=vec4(.54,.91,.93,k*f*.45);}`;
function compile(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}return s;}
const v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs);if(!v||!f)return;const pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);gl.deleteShader(v);gl.deleteShader(f);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const attr=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);const r=gl.getUniformLocation(pr,'r'),t=gl.getUniformLocation(pr,'t');art.append(canvas);let frame=0,visible=false,last=0,dead=false;
function size(){canvas.width=Math.max(1,Math.min(800,Math.round(art.clientWidth*.55)));canvas.height=Math.max(1,Math.min(480,Math.round(art.clientHeight*.55)));gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(r,canvas.width,canvas.height)}
function eligible(){return !dead&&visible&&!document.hidden&&!motion.matches&&wide.matches}function stop(){if(frame)cancelAnimationFrame(frame);frame=0}function loop(ms){frame=0;if(!eligible())return;if(ms-last>=50){last=ms;gl.uniform1f(t,ms*.001);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}frame=requestAnimationFrame(loop)}function sync(){if(eligible()){canvas.hidden=false;if(!frame)frame=requestAnimationFrame(loop)}else{stop();canvas.hidden=true}}
size();const ro=new ResizeObserver(size);ro.observe(art);const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()});io.observe(art);document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);wide.addEventListener('change',sync);canvas.addEventListener('webglcontextlost',()=>{dead=true;stop();canvas.remove();ro.disconnect();io.disconnect()});window.addEventListener('pagehide',()=>{stop();ro.disconnect();io.disconnect();if(!dead){gl.deleteBuffer(buf);gl.deleteProgram(pr)}},{once:true});
})();
