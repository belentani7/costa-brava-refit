import {spawnSync} from 'node:child_process';
const r=spawnSync('git',['branch','--format=%(refname:short)'],{encoding:'utf8'});
if(r.status!==0)throw new Error('Cannot inspect local branches');
const names=r.stdout.trim().split(/\r?\n/).filter(Boolean);
const permitted=new Set(['main','second','third']);
if(names.length>3||names.some(n=>!permitted.has(n)))throw new Error('Branch policy violation: '+names.join(', '));
console.log('Local branches comply:',names.join(', '));
