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
const failures=[],passed=[];
function run(exe,argv,cwd=root,capture=false){
 // All argument values originate from the validated catalog or literal flags.
 const r=spawnSync(exe,argv,{cwd,encoding:'utf8',stdio:capture?['ignore','pipe','inherit']:'inherit',shell:process.platform==='win32',timeout:300000,env:{...process.env,DISABLE_TELEMETRY:'1',DO_NOT_TRACK:'1'}});
 if(r.error||r.status!==0)throw new Error(exe+' failed: '+argv.join(' '));
 return r.stdout?.trim();
}
function show(exe,argv){console.log(exe,argv.map(x=>JSON.stringify(x)).join(' '))}
async function attempt(label,fn){try{await fn();passed.push(label)}catch(error){failures.push({label,error:String(error.message||error)});console.error('FAILED',label,String(error.message||error));}}
if(command==='list'){console.log(JSON.stringify(catalog,null,2));}
else if(command==='skills'){
 for(const item of catalog.skills){
  if(item.installedInRepository){console.log('Bundled:',item.source,item.installedSkills.join(', '));continue;}
  if(!safeSource.test(item.source)||!item.selection.every(x=>safeSkill.test(x)))throw new Error('Invalid source or skill');
  const cli='skills@'+catalog.cliVersions.skills;
  const list=['--yes',cli,'add',item.source,'--list','--no-config','--no-telemetry'];
  const install=['--yes',cli,'add',item.source,'--skill',...item.selection,'--agent','codex','claude-code','cursor','github-copilot','--project','--audit','--no-config','--no-telemetry','--copy','--yes'];
  // For partially bundled collections, do not overwrite known project skill files.
  if(item.bundledSkills?.length&&item.selection.includes('*')){
   console.log('MANUAL SELECTION REQUIRED',item.source,'already bundled',item.bundledSkills.join(', '));show(npx,list);continue;
  }
  if(item.installer==='impeccable'){
   const v='impeccable@'+catalog.cliVersions.impeccable;
   console.log('Official Impeccable installer (review project changes before running):');show(npx,['--yes',v,'install']);
   // Installers can add hooks and other files, so leave this distinct opt-in.
   if(apply&&args.includes('--include-impeccable'))await attempt(item.source,()=>run(npx,['--yes',v,'install']));
   continue;
  }
  show(npx,apply?install:list);
  if(apply)await attempt(item.source,()=>run(npx,install));
 }
 if(!apply)console.log('Plan only. No installation performed.');
}else if(command==='packages'){
 const requested=args[1]&&!args[1].startsWith('--')?args[1]:'all';
 const names=requested==='all'?Object.keys(catalog.profiles):[requested];
 for(const name of names){
  if(!Object.hasOwn(catalog.profiles,name))throw new Error('Unknown profile: '+name);
  const specs=catalog.profiles[name];
  if(!specs.every(s=>safePackage.test(s)))throw new Error('Invalid package spec');
  console.log('\nPROFILE',name);
  for(const spec of specs){
   const label=name+'/'+spec;
   show(npm,['install','--save-exact','--ignore-scripts','--no-fund',spec]);
   if(!apply)continue;
   await attempt(label,async()=>{
    const versioned=/(?:@[0-9]+\.[0-9]+\.[0-9]+)$/.test(spec);
    const query=versioned?spec:spec+'@latest';
    const slug=spec.replace(/^@/,'').replace(/[^a-z0-9._-]/g,'-');
    const dir=resolve(root,'toolkit/workspaces',name,slug);await mkdir(dir,{recursive:true});
    const manifest=resolve(dir,'package.json');
    try{await access(manifest)}catch{await writeFile(manifest,JSON.stringify({name:'belentani-'+slug,version:'1.0.0',private:true,type:'module'},null,2)+'\n',{flag:'wx'})}
    const info=JSON.parse(run(npm,['view',query,'version','license','deprecated','peerDependencies','--json'],dir,true));
    if(info.deprecated||!info.license||typeof info.version!=='string'||!/^\d+\.\d+\.\d+$/.test(info.version))throw new Error('Metadata needs review: '+spec);
    const base=versioned?spec.replace(/@[0-9]+\.[0-9]+\.[0-9]+$/,''):spec;
    const exact=base+'@'+info.version;
    if(!safePackage.test(exact))throw new Error('Invalid resolved package');
    console.log(exact,JSON.stringify(info));
    run(npm,['install','--package-lock-only','--save-exact','--ignore-scripts','--no-fund',exact],dir);
    run(npm,['audit','--audit-level=high'],dir);
    run(npm,['ci','--ignore-scripts','--no-fund'],dir);
   });
  }
 }
 if(!apply)console.log('Plan only. Each alternative has its own development workspace; no published assets affected.');
}else throw new Error('Use list | skills | packages [profile|all], optional --apply');
if(apply){
 const report={command,passed,failures};
 const dir=resolve(root,'toolkit/workspaces');await mkdir(dir,{recursive:true});
 await writeFile(resolve(dir,'last-'+command+'.json'),JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify(report,null,2));if(failures.length)process.exitCode=1;
}
