import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const read=(path)=>readFile(new URL('../'+path,import.meta.url),'utf8');
const c=JSON.parse(await read('toolkit/catalog.json'));
assert.equal(Object.keys(c.profiles).length,11);assert.equal(c.gsap.modules.length,21);assert.equal(c.skills.length,8);
const dirs=(await readdir(new URL('../.agents/skills/',import.meta.url),{withFileTypes:true})).filter(d=>d.isDirectory()&&d.name.startsWith('belentani-'));
assert.equal(dirs.length,15);
for(const d of dirs){const path=d.name+'/SKILL.md';const original=await read('skills/'+path);assert.ok(original.startsWith('---\nname: '+d.name+'\n'));assert.equal(await read('.agents/skills/'+path),original);assert.equal(await read('.claude/skills/'+path),original);}
assert.ok(Object.values(c.profiles).every(p=>new Set(p).size===p.length));
console.log('Toolkit catalog and 15 identical skill copies verified');

const upstream=JSON.parse(await read('toolkit/gsap-skills-source.json'));
assert.equal(upstream.files.length,8);
assert.ok((await read('toolkit/licenses/gsap-skills-LICENSE.txt')).includes('MIT License'));
for(const f of upstream.files){const path=f.name+'/SKILL.md';const original=await read('.agents/skills/'+path);assert.ok(original.includes('license: MIT'));assert.equal(await read('.claude/skills/'+path),original);}
console.log('Eight official GSAP skills and license checked');

import {createHash} from 'node:crypto';
const verified=JSON.parse(await read('toolkit/verified-skills-source.json'));
for(const f of verified){const p=f.name+'/'+f.dest;const a=await read('.agents/skills/'+p);assert.equal(await read('.claude/skills/'+p),a);const bytes=Buffer.from(a);assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),f.blob);}
assert.equal(c.cliVersions.skills,'1.10.1');assert.equal(c.cliVersions.impeccable,'4.13.8');
console.log('Additional upstream skill files and pinned tools checked');

const lottie=JSON.parse(await read('toolkit/lottie-motion-source.json'));
assert.equal(lottie.files.length,19);
for(const f of lottie.files){const path='motion-design/'+f.path;const a=await read('.agents/skills/'+path);assert.equal(await read('.claude/skills/'+path),a);const bytes=Buffer.from(a);assert.equal(createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex'),f.blob);}
assert.ok(c.skills.find(s=>s.source==='LottieFiles/motion-design-skill').installedInRepository);
console.log('Complete LottieFiles motion-design references and hashes checked');
