'use strict';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const present=value=>{const s=String(value??'').trim();return /^(?:未登録|[-－—–])?$/.test(s)?'':s};
const dateText=value=>String(value??'').trim().split(' ')[0].replace(/^([0-9]{4})\/([0-9]{1,2})\/([0-9]{1,2})$/,(_,y,m,d)=>y+'/'+m.padStart(2,'0')+'/'+d.padStart(2,'0'));
const namesText=value=>String(value??'').replace(/,\s*/g,'｜');
const field=(label,value)=>present(value)?'<dt>'+esc(label)+'</dt><dd>'+esc(present(value))+'</dd>':'';
const listField=(label,value,cls='')=>'<span class="'+cls+(present(value)?'':' missing-cell')+'">'+(present(value)?'<span class="mobile-label">'+esc(label)+'</span>'+esc(present(value)):'')+'</span>';
const listDate=value=>'<time'+(present(value)?'':' class="missing-cell"')+'>'+esc(present(value))+'</time>';
const optionalSection=(title,body)=>body?'<section class="content-section"><h3>'+esc(title)+'</h3><dl class="info">'+body+'</dl></section>':'';
function safeLink(url,label){
 try{const u=new URL(url);if(!['https:','http:'].includes(u.protocol))return '';
 return '<a class="account-link" href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'}
 catch{return ''}
}
