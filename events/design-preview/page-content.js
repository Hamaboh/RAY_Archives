'use strict';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const present=value=>String(value??'').trim()||'未登録';
const dateText=value=>String(value??'').trim().split(' ')[0].replace(/^([0-9]{4})\/([0-9]{1,2})\/([0-9]{1,2})$/,(_,y,m,d)=>y+'/'+m.padStart(2,'0')+'/'+d.padStart(2,'0'));
const namesText=value=>String(value??'').replace(/,\s*/g,'｜');
const field=(label,value)=>'<dt>'+esc(label)+'</dt><dd>'+esc(present(value))+'</dd>';
function safeLink(url,label){
 try{const u=new URL(url);if(!['https:','http:'].includes(u.protocol))return '';
 return '<a class="account-link" href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>'}
 catch{return ''}
}
