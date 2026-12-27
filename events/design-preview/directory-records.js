'use strict';
// The sheet uses comma/newline-separated artist and medium names.
const listTokens=value=>String(value??'').split(/[,，、｜\n]+/).map(v=>v.trim()).filter(v=>present(v));
const splitUrls=value=>String(value??'').split(/[,\n]\s*(?=https?:\/\/)/).map(v=>v.trim()).filter(Boolean);
const linkGroup=(value,label='原資料')=>splitUrls(value).map((u,i,a)=>safeLink(u,label+(a.length>1?' '+(i+1):''))).join('');
const dateKey=value=>{const d=dateText(value);return /^\d{4}\/\d{2}\/\d{2}$/.test(d)?d:'9999/99/99'};
function groupOptions(rows,index){return [...new Set(rows.flatMap(row=>listTokens(row[index])))].sort((a,b)=>{const rank=name=>artistNames.includes(name)?artistNames.indexOf(name):artistNames.length;return rank(a)-rank(b)||a.localeCompare(b,'ja')})}
function directoryLink(page,view,key,label){
 return '<a class="directory-card" href="'+page+'?view='+encodeURIComponent(view)+(key?'&amp;key='+encodeURIComponent(key):'')+'">'+esc(label)+'</a>';
}
function renderDirectorySection(title,links){return '<section class="content-section"><h2>'+esc(title)+'</h2><div class="directory-list">'+links.join('')+'</div></section>'}
function timelineSections(records,getDate,rowMarkup,headers){
 const groups=new Map();
 const sorted=records.slice().sort((a,b)=>dateKey(getDate(a.row)).localeCompare(dateKey(getDate(b.row)))||a.index-b.index);
 for(const item of sorted){const date=dateKey(getDate(item.row)),key=date==='9999/99/99'?'':date.slice(0,4)+'年';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item)}
 const years=[...groups.keys()].filter(y=>/^\d{4}年$/.test(y));
 const jump=years.length>2?'<nav class="year-jump" aria-label="年別目次">'+years.map(y=>'<a href="#record-year-'+esc(y.slice(0,4))+'">'+esc(y)+'</a>').join('')+'</nav>':'';
 return jump+([...groups].map(([year,items])=>'<section class="content-section"'+(/^\d{4}年$/.test(year)?' id="record-year-'+esc(year.slice(0,4))+'"':'')+'>'+(year?'<h2>'+esc(year)+'</h2>':'')+'<div class="data-head" aria-hidden="true">'+headers.map(h=>'<span>'+esc(h)+'</span>').join('')+'</div><div class="list-rows">'+items.map(rowMarkup).join('')+'</div></section>').join('')||'<p class="reading">該当する登録情報はありません。</p>');
}
