import {readFile,mkdir,writeFile,access} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const catalog=JSON.parse(await readFile(resolve(root,'toolkit/catalog.json'),'utf8'));
const args=process.argv.slice(2);
const apply=args.includes('--apply');
const command=args[0]||'list';
const npm=process.platform==='win32'?'npm.cmd':'npm';
const npx=process.platform==='win32'?'npx.cmd':'npx';
const safePackage=/^(?:@[a-z0-9._-]+\/)?[a-z0-9._-]+(?:@[0-9]+\.[0-9]+\.[0-9]+)?$/;
const safeSource=/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/;
const safeSkill=/^(?:[a-zA-Z0-9_-]+|\*)$/;
function run(exe,argv,cwd=root,capture=false){
 const r=spawnSync(exe,argv,{cwd,encoding:'utf8',stdio:capture?['ignore','pipe','inherit']:'inherit',shell:process.platform==='win32',timeout:300000});
 if(r.error||r.status!==0)throw new Error(exe+' failed: '+argv.join(' '));
 return r.stdout?.trim();
}
function show(exe,argv){console.log(exe,argv.map(x=>JSON.stringify(x)).join(' '))}
if(command==='list'){
 console.log(JSON.stringify(catalog,null,2));
}else if(command==='skills'){
 for(const item of catalog.skills){
  if(item.installedInRepository){console.log('Bundled project skills:',item.source,item.installedSkills.join(', '));continue;}
  if(!safeSource.test(item.source)||!item.selection.every(x=>safeSkill.test(x)))throw new Error('Invalid source or skill');
  const list=['--yes','skills','add',item.source,'--list','--no-telemetry'];
  const install=['--yes','skills','add',item.source,'--skill',...item.selection,'--agent','codex','claude-code','cursor','github-copilot','--project','--audit','--no-telemetry','--copy','--yes'];
  show(npx,apply?install:list);
  if(apply)run(npx,install);
 }
 if(!apply)console.log('Plan only. Review upstream sources and use skills --apply to install audited project-scoped skills. Do not use global installation or bypass audit.');
}else if(command==='packages'){
 const requested=args[1]||'all';
 const names=requested==='all'?Object.keys(catalog.profiles):[requested];
 for(const name of names){
  if(!Object.hasOwn(catalog.profiles,name))throw new Error('Unknown profile: '+name);
  const specs=catalog.profiles[name];
  if(!specs.every(s=>safePackage.test(s)))throw new Error('Invalid package spec');
  console.log('\nPROFILE',name);
  show(npm,['install','--save-exact','--ignore-scripts','--no-fund',...specs]);
  if(!apply)continue;
  const dir=resolve(root,'toolkit/workspaces',name);await mkdir(dir,{recursive:true});
  const manifest=resolve(dir,'package.json');
  try{await access(manifest)}catch{await writeFile(manifest,JSON.stringify({name:'belentani-'+name,version:'1.0.0',private:true,type:'module'},null,2)+'\n',{flag:'wx'})}
  // Inspect each direct package's metadata; npm resolves actual peer requirements.
  for(const spec of specs){const info=JSON.parse(run(npm,['view',spec,'version','license','deprecated','peerDependencies','--json'],dir,true));if(info.deprecated||!info.license)throw new Error('Review package metadata before installing: '+spec);console.log(spec,JSON.stringify(info));}
  run(npm,['install','--save-exact','--ignore-scripts','--no-fund',...specs],dir);
  run(npm,['audit','--audit-level=high'],dir);
 }
 if(!apply)console.log('Plan only. Profiles install into isolated development workspaces, never into published sites. Some packages require separately reviewed lifecycle scripts or peer-compatible profiles.');
}else throw new Error('Use list | skills | packages [profile|all], optional --apply');
