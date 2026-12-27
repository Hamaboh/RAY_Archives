#!/usr/bin/env node
'use strict';
// Initial deployment only: ensure source matches the reviewed baseline without uploading raw snapshots.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const {spawnSync}=require('node:child_process'),base=require('./initial-baseline.json');
const root=__dirname;
function load(name){const source=fs.readFileSync(path.join(root,name),'utf8'),v=source.match(/^const (\w+) = /)?.[1];if(!v)throw Error('Invalid dataset '+name);return vm.runInNewContext(source+'\n'+v+';');}
function digest(value){return crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');}
function count(value){return Array.isArray(value)?value.length:Object.values(value).reduce((n,v)=>n+(Array.isArray(v)?v.length:0),0);}
function main(){
 const names=Object.keys(base.datasets);
 const present=names.filter(n=>fs.existsSync(path.join(root,n)));
 if(present.length===names.length){const r=spawnSync(process.execPath,[path.join(root,'update-preview.cjs'),'--apply'],{stdio:'inherit'});if(r.error||r.status!==0)throw Error('Update failed');return;}
 if(present.length!==0)throw Error('Partial baseline; aborting');
 const r=spawnSync(process.execPath,[path.join(root,'sync-preview.cjs')],{stdio:'inherit'});if(r.error||r.status!==0)throw Error('Initial source sync failed');
 const results=names.map(n=>{const value=load(n);return {dataset:n,count:count(value),reviewedCount:base.datasets[n].count,match:digest(value)===base.datasets[n].sha256};});
 console.log(JSON.stringify(results,null,2));
 if(results.some(x=>!x.match))throw Error('Initial source differs from reviewed snapshot. Review differences before publication.');
 for(const script of ['verify-preview.cjs','build-release.cjs']){const p=spawnSync(process.execPath,[path.join(root,script)],{stdio:'inherit'});if(p.error||p.status!==0)throw Error(script+' failed');}
}
try{main()}catch(e){console.error(e.message);process.exitCode=1;}
