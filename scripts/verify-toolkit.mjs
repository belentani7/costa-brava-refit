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
