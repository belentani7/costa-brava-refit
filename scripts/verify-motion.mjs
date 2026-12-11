import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
for(const brand of ['catamaran','despedidas']){
 const dir=new URL('../apps/'+brand+'/assets/',import.meta.url);
 for(const name of ['max.js','gsap-motion.js']){const f=new URL(name,dir);execFileSync(process.execPath,['--check',decodeURIComponent(f.pathname.replace(/^\/(?=[A-Za-z]:)/,''))]);}
 const js=await readFile(new URL('max.js',dir),'utf8');const lib=await readFile(new URL('gsap-motion.js',dir),'utf8');const css=await readFile(new URL('max.css',dir),'utf8');
 assert.ok(js.includes('prefers-reduced-motion: no-preference')&&js.includes('SplitText.create')&&js.includes('requestIdleCallback'));
 assert.ok(['GSAP 3.15.1','ScrollTrigger 3.15.1','SplitText 3.15.1'].every(v=>lib.includes(v)));
 assert.ok(css.includes('color-mix(in oklch')&&css.includes('prefers-reduced-motion:reduce'));
}
console.log('Motion source checks passed for both brands');
