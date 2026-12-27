'use strict';
const formsByArtist=new Map();
for(const row of RAY_PROFILE_DATA.forms){
 const artist=row[1]||'未登録';
 if(!formsByArtist.has(artist))formsByArtist.set(artist,[]);
 formsByArtist.get(artist).push(row);
}
const order=RAY_PROFILE_DATA.profiles.map(r=>r[0]);
const rank=name=>order.includes(name)?order.indexOf(name):order.length;
document.querySelector('#forms-list').innerHTML=[...formsByArtist.entries()].sort(([a],[b])=>rank(a)-rank(b)).map(([artist,forms])=>'<section class="content-section"><h2>'+esc(artist)+'</h2><div class="compact-list">'+forms.map(([date,_,name,members])=>'<article class="compact-card"><h3>'+esc(name)+'</h3><p class="small">初演日：'+esc(dateText(date)||'未登録')+'</p><p>'+esc(members)+'</p></article>').join('')+'</div></section>').join('');
