#!/usr/bin/env node
'use strict';
// Build a distinct public artifact, never touch the review noindex files or deploy.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict'),vm=require('node:vm');
const {spawnSync}=require('node:child_process');
const source=__dirname,review=path.join(source,'release-preview'),check=process.argv.includes('--check');
const gate=process.env.RAY_ARCHIVES_PUBLISH_ENABLED==='true';
if(!check&&!gate){console.error('Public artifact blocked until RAY_ARCHIVES_PUBLISH_ENABLED=true after approval.');process.exit(1);}
const aliases={'events':'events.html','profile':'profile.html','history':'history.html','music':'music.html','discography':'discography.html','goods':'goods.html','collections':'collections.html','songs':'songs.html','limited-songs':'limited-songs.html','statistics':'statistics.html','media':'media.html','forms':'forms.html','lineup-songs':'lineup-songs.html'};
const {pages:pageMap,css,data,scripts}=require('./release-manifest.cjs');
const allowed=[...Object.values(pageMap),...css,...data,...scripts];
function redirect(route,target){
 const special=route==='events'?`
const p=new URLSearchParams(location.search),date=p.get('datetime'),event=p.get('event');
if(date&&/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}(?::\\d{2})?$/.test(date)){
 target=new URL('../event-list.html',location.href);
 target.searchParams.set('view','date-'+date.slice(0,16));
}else if(event&&/^E\\d+$/.test(event)){
 target=new URL('../event-list.html',location.href);
 target.searchParams.set('view','event');target.searchParams.set('id',event);target.searchParams.set('event',event);
}`:'';
 const script=`let target=new URL('../${target}',location.href);\ntarget.search=location.search;target.hash=location.hash;\n${special}\nlocation.replace(target.href);`;
 return '<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,follow"><title>RAY_Archives</title></head><body><p><a href="../'+target+'">RAY_Archivesへ移動</a></p><script>'+script+'</script></body></html>\n';
}
function build(out){
 const r=spawnSync(process.execPath,[path.join(source,'build-release.cjs')],{cwd:source,stdio:'inherit'});if(r.status!==0)throw Error('Review build failed');
 fs.mkdirSync(out,{recursive:true});
 let pages=0,assets=0;
 for(const f of allowed){
  // Copy only explicit website files, not administrative tools or arbitrary saved files.
  let value=fs.readFileSync(path.join(review,f),'utf8');
  if(f.endsWith('.html')){assert.ok(value.includes('noindex,nofollow'));value=value.replace(/<meta\s+name="robots"\s+content="noindex,nofollow"\s*\/?\s*>/g,'');assert.ok(!value.includes('noindex,nofollow'));pages++;}
  else assets++;
  fs.writeFileSync(path.join(out,f),value);
 }
 assert.equal(pages,15);assert.equal(assets,31);
 for(const [route,target] of Object.entries(aliases)){
  assert.ok(fs.existsSync(path.join(out,target)));const dir=path.join(out,route);fs.mkdirSync(dir,{recursive:true});
  const html=redirect(route,target);new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
  fs.writeFileSync(path.join(dir,'index.html'),html);
 }
 // Verify legacy redirect on a representative GitHub project-subpath.
 const html=fs.readFileSync(path.join(out,'events','index.html'),'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 function testRedirect(query){
  let dest='';const href='https://example.test/RAY_Archives/events/'+query;
  const u=new URL(href);vm.runInNewContext(script,{URL,URLSearchParams,location:{href,search:u.search,hash:u.hash,replace:x=>{dest=x}}});return new URL(dest);
 }
 assert.equal(testRedirect('').pathname,'/RAY_Archives/events.html');
 assert.equal(testRedirect('?datetime=2021-02-23T17%3A00').searchParams.get('view'),'date-2021-02-23T17:00');
 assert.equal(testRedirect('?event=E000368').searchParams.get('event'),'E000368');
 console.log(JSON.stringify({pages,assets,legacyRoutes:Object.keys(aliases).length,reviewNoindexPreserved:true,publicArtifactPrepared:!check},null,2));
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ray-public-'));
try{
 build(tmp);
 if(!check){
  const out=path.join(source,'public-release');
  // Generated output only; fail rather than deleting an existing directory.
  if(fs.existsSync(out))throw Error('public-release already exists; use a fresh CI checkout');
  fs.cpSync(tmp,out,{recursive:true,errorOnExist:true,force:false});
 }
}finally{fs.rmSync(tmp,{recursive:true,force:true});}
