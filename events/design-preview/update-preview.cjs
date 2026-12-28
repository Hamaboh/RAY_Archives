#!/usr/bin/env node
'use strict';
// Read-only source, isolated build, then opt-in local replacement. Never publishes or writes to Sheets.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');
const source=__dirname;
const generated=['event-data.js','profile-data.js','notice-data.js','song-data.js','limited-data.js','lineup-song-data.js','discography-data.js','media-data.js','goods-data.js','collections-data.js'];
const args=process.argv.slice(2),apply=args.includes('--apply'),checkCurrent=args.includes('--check-current'),allowRemovals=args.includes('--allow-removals'),allowRenumbering=args.includes('--allow-id-renumbering');
let input;
for(let i=0;i<args.length;i++){
 const a=args[i];
 if(a==='--input'){if(input||!args[i+1]||args[i+1].startsWith('--'))throw Error('--input requires one JSON file');input=path.resolve(args[++i]);}
 else if(!['--apply','--check-current','--allow-removals','--allow-id-renumbering'].includes(a))throw Error('Unknown option: '+a);
}
if(checkCurrent&&input)throw Error('--check-current and --input are mutually exclusive');
function run(dir,script,options=[]){
 const r=spawnSync(process.execPath,[path.join(dir,script),...options],{cwd:dir,stdio:'inherit'});
 if(r.error)throw r.error;
 if(r.status!==0)throw Error(script+' failed; original preview was not updated');
}
function loadData(dir,name){
 const content=fs.readFileSync(path.join(dir,name),'utf8'),constant=content.match(/^const (\w+) = /)?.[1];
 if(!constant)throw Error('Cannot read '+name);
 return vm.runInNewContext(content+'\n'+constant+';');
}
function length(value){return Array.isArray(value)?value.length:Object.values(value).reduce((n,v)=>n+(Array.isArray(v)?v.length:0),0);}
function diff(oldEvents,newEvents){
 const before=new Map(oldEvents.map(e=>[e.id,e])),after=new Map(newEvents.map(e=>[e.id,e]));
 return {added:[...after.keys()].filter(id=>!before.has(id)),removed:[...before.keys()].filter(id=>!after.has(id)),changed:[...after].filter(([id,e])=>before.has(id)&&JSON.stringify(before.get(id))!==JSON.stringify(e)).map(([id])=>id)};
}
function main(){
 const stage=fs.mkdtempSync(path.join(os.tmpdir(),'ray-update-'));
 try{
  for(const name of fs.readdirSync(source))if(/\.(?:js|cjs|html|css)$/.test(name))fs.copyFileSync(path.join(source,name),path.join(stage,name));
  if(!checkCurrent)run(stage,'sync-preview.cjs',input?['--input',input]:[]);
  run(stage,'verify-preview.cjs');
  run(stage,'build-release.cjs');
  const oldEvents=loadData(source,'event-data.js'),newEvents=loadData(stage,'event-data.js');
  const changes=diff(oldEvents,newEvents);
  // A reused ID can pass referential-integrity validation while attaching the wrong tracks.
  const identity=e=>[e.date,e.title,e.venue].join('\u001f');
  const newIdentity=new Map();for(const e of newEvents){const k=identity(e);if(!newIdentity.has(k))newIdentity.set(k,[]);newIdentity.get(k).push(e.id)}
  const renumbered=oldEvents.filter(e=>newIdentity.get(identity(e))?.length===1&&newIdentity.get(identity(e))[0]!==e.id).map(e=>({old:e.id,new:newIdentity.get(identity(e))[0]}));
  if(renumbered.length){console.log('Possible event ID renumbering: '+renumbered.length+' events; verify setlist IDs and curated links.');if(apply&&!allowRenumbering)throw Error('Event IDs renumbered. Reconcile source and references before using --allow-id-renumbering.');}
  const counts=generated.map(name=>({dataset:name,before:length(loadData(source,name)),after:length(loadData(stage,name))}));
  console.log(JSON.stringify({eventChanges:{added:changes.added.length,removed:changes.removed.length,changed:changes.changed.length},removedEventIds:changes.removed,counts},null,2));
  if(!apply){console.log('CHECK OK — source data and local release unchanged.');return;}
  // The approved repertoire exclusions are no longer part of the limited-performance dataset.
  // Compare only in-scope rows so intentional exclusions cannot mask other data losses.
  const limitedInScope=dir=>loadData(dir,'limited-data.js').filter(row=>{
   const title=String(row[3]??'').normalize('NFKC').trim();
   return !/T\s*\.\s*M\s*\.\s*P\s*\.?\s*Remix/i.test(title)&&title!=='maboroshi(ピューパ!! cover Produced by RAY)';
  }).length;
  // Identical activity-form rows may be deduplicated without removing any information.
  const profileInScope=dir=>{const p=loadData(dir,'profile-data.js');return length(p)-p.forms.length+new Set(p.forms.map(row=>JSON.stringify(row))).size;};
  if(!allowRemovals&&(changes.removed.length||counts.some(x=>x.dataset==='limited-data.js'?limitedInScope(stage)<limitedInScope(source):x.dataset==='profile-data.js'?profileInScope(stage)<profileInScope(source):x.dataset!=='media-data.js'&&x.after<x.before)))throw Error('Data removal detected. Review the summary, then use --allow-removals only if intentional.');
  const files=[...generated,...fs.readdirSync(path.join(stage,'release-preview')).map(n=>path.join('release-preview',n))];
  const modified=[];
  fs.mkdirSync(path.join(source,'release-preview'),{recursive:true});
  // Save prior bytes for rollback on a write failure; stage builds before any original file is touched.
  try{
   for(const name of files){
    const dest=path.join(source,name),next=fs.readFileSync(path.join(stage,name)),prev=fs.existsSync(dest)?fs.readFileSync(dest):null;
    if(prev?.equals(next))continue;
    const temp=dest+'.update-'+process.pid;
    fs.writeFileSync(temp,next,{flag:'wx'});
    try{fs.renameSync(temp,dest);}finally{if(fs.existsSync(temp))fs.unlinkSync(temp);}
    modified.push({dest,prev});
   }
  }catch(error){
   for(const {dest,prev} of modified.reverse())if(prev===null)fs.unlinkSync(dest);else fs.writeFileSync(dest,prev);
   throw error;
  }
  console.log('APPLY OK — '+modified.length+' local files updated; no public deployment or spreadsheet edits.');
 }finally{fs.rmSync(stage,{recursive:true,force:true});}
}
try{main()}catch(e){console.error(e.message);process.exitCode=1;}
