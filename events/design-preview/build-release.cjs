#!/usr/bin/env node
'use strict';
// Assemble the approved preview into a standalone static release candidate.
// This does not change the existing website, deploy anywhere, or remove noindex.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const source=__dirname,output=path.join(source,'release-preview');
const {pages,css,data,scripts}=require('./release-manifest.cjs');
const re=new RegExp(Object.keys(pages).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
const rewrite=text=>text.replace(re,name=>pages[name]);
const files=new Map();
for(const [oldName,newName] of Object.entries(pages)){
 let html=rewrite(fs.readFileSync(path.join(source,oldName),'utf8'));
 html=html.replace(/ — トップページ試作/g,'').replace(/ デザイン試作/g,'');
 assert.ok(html.includes('noindex,nofollow'),oldName+' must remain non-indexable for review');
 html=html.replace('</body>','<script src="external-embeds.js" defer></script>\n</body>');
 files.set(newName,html);
}
for(const name of [...css,...data])files.set(name,fs.readFileSync(path.join(source,name),'utf8'));
// Also scrub at artifact assembly, so even a stale data baseline cannot expose unapproved records.
const {filterPublicMediaRows}=require('./sync-preview.cjs');
const mediaRows=vm.runInNewContext(files.get('media-data.js')+'\nRAY_MEDIA_DATA;');
files.set('media-data.js','const RAY_MEDIA_DATA = '+JSON.stringify(filterPublicMediaRows(mediaRows))+';\n');

for(const name of scripts)files.set(name,rewrite(fs.readFileSync(path.join(source,name),'utf8')));
// Stable content-versioned asset URLs prevent stale CSS/JS and generated data after an update.
const versions=new Map([...files].filter(([name])=>/\.(?:js|css)$/.test(name)).map(([name,value])=>[name,crypto.createHash('sha256').update(value).digest('hex').slice(0,16)]));
for(const [name,value] of files)if(name.endsWith('.html'))files.set(name,value.replace(/(src|href)="([^"?#]+\.(?:js|css))"/g,(match,attr,asset)=>versions.has(asset)?attr+'="'+asset+'?v='+versions.get(asset)+'"':match));
let verified=0;
for(const [name,value] of files){
 if(name.endsWith('.js'))new vm.Script(value,{filename:name});
 if(!name.endsWith('.html'))continue;
 for(const match of value.matchAll(/(?:href|src)="([^"#?]+)(?:[^"\n]*)"/g)){
  const target=match[1];if(/^(https?:|mailto:|data:|javascript:)/.test(target)||target.includes('${')||target.includes("'"))continue;
  assert.ok(files.has(target),name+': missing '+target);verified++;
 }
 for(const match of value.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(match[1],{filename:name});
}
// Replace only generated files. Never delete unrelated files or modify the existing website.
fs.mkdirSync(output,{recursive:true});for(const [name,value] of files)fs.writeFileSync(path.join(output,name),value,'utf8');
fs.writeFileSync(path.join(output,'README.txt'),'RAY_Archives 公開候補（確認用）\nindex.html が入口です。既存サイトへの上書きや公開は未実施。noindex を保持しています。\nGoogle Sheets の認証情報、原本、同期処理は含みません。\n','utf8');
console.log(JSON.stringify({output,pages:Object.keys(pages).length,assets:files.size-Object.keys(pages).length,verifiedLinks:verified},null,2));
