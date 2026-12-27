'use strict';
const formsByArtist=new Map();
for(const row of RAY_PROFILE_DATA.forms){
 const artist=present(row[1]),name=present(row[2]);if(!name)continue;
 if(!formsByArtist.has(artist))formsByArtist.set(artist,new Map());
 const forms=formsByArtist.get(artist);
 if(!forms.has(name))forms.set(name,[]);
 forms.get(name).push(row);
}
const order=RAY_PROFILE_DATA.profiles.map(r=>r[0]);
const rank=name=>order.includes(name)?order.indexOf(name):order.length;
const formDate=row=>dateText(row[0])||'9999/99/99';
const formCard=([date,_,name,members])=>'<article class="compact-card">'+(present(date)?'<p class="small">初演日：'+esc(dateText(date))+'</p>':'')+(present(members)?'<p>'+esc(members)+'</p>':'')+'</article>';
document.querySelector('#forms-list').innerHTML=[...formsByArtist.entries()].sort(([a],[b])=>rank(a)-rank(b)).map(([artist,forms])=>'<section class="content-section">'+(artist?'<h2>'+esc(artist)+'</h2>':'')+[...forms.entries()].map(([name,rows])=>'<section class="form-group"><h3>'+esc(name)+'</h3><div class="compact-list">'+rows.slice().sort((a,b)=>formDate(a).localeCompare(formDate(b))).map(formCard).join('')+'</div></section>').join('')+'</section>').join('');
