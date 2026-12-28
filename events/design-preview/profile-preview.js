'use strict';
const data=RAY_PROFILE_DATA;
const accountsByName=new Map();
// The account sheet may use a staff member's combined name / alias.
const nameKey=name=>String(name??'').normalize('NFKC').trim();
const staffNameByKey=new Map(data.profiles.filter(r=>r[2]==='運営・スタッフ').map(r=>[nameKey(r[0]),r[0]]));
const staffNameByBase=new Map([...staffNameByKey].map(([key,name])=>[key.split('/')[0].trim(),name]));
function accountOwner(name){
 const normalized=nameKey(name);
 return staffNameByKey.get(normalized)||staffNameByBase.get(normalized.split('/')[0].trim())||name;
}
for(const [name,medium,url] of data.accounts){
 const owner=accountOwner(name);
 if(!accountsByName.has(owner))accountsByName.set(owner,[]);
 const links=accountsByName.get(owner);
 if(!links.some(link=>link.medium===medium&&link.url===url))links.push({medium,url});
}
const accountsMarkup=name=>(accountsByName.get(name)||[]).map(({medium,url})=>safeLink(url,medium)).join('');
function profileCard(row){
 const [name,reading,kind,start,sourceEnd,birthday,birthplace]=row;
 const end=sourceEnd;
 const isMember=kind==='メンバー',status=isMember?(end?'former':'current'):'';
 const accountLinks=accountsMarkup(name);
 return '<article class="profile-card '+status+'"><div class="profile-title"><h3>'+esc(name)+'</h3>'+(isMember?'<span class="profile-status '+status+'">'+(end?'卒業メンバー':'現メンバー')+'</span>':'')+'</div><p class="reading">'+esc(reading)+'</p><dl class="info">'+field(kind==='グループ'?'活動開始日':isMember?'加入日':'活動開始日',dateText(start))+(isMember?field('卒業日',end?dateText(end):'活動中'):'')+(isMember?field('生年月日',dateText(birthday))+field('出身地',birthplace):'')+'</dl>'+(accountLinks?'<div class="account-links">'+accountLinks+'</div>':'')+'</article>';
}
const profiles=data.profiles;
for(const [selector,kind] of [['#group-profile','グループ'],['#member-profiles','メンバー'],['#staff-profiles','運営・スタッフ']]){
 document.querySelector(selector).innerHTML=profiles.filter(r=>r[2]===kind).map(profileCard).join('');
}
const groupNames=new Set(profiles.map(r=>r[0]));
const noumaraizu='のうまらいず';
if(accountsByName.has(noumaraizu)){
 document.querySelector('#noumaraizu-accounts').hidden=false;
 document.querySelector('#noumaraizu-account-list').innerHTML='<section class="profile-card"><div class="account-links">'+accountsMarkup(noumaraizu)+'</div></section>';
}
const other=[...accountsByName.keys()].filter(name=>!groupNames.has(name)&&name!==noumaraizu);
if(other.length){document.querySelector('#other-accounts').hidden=false;document.querySelector('#other-account-list').innerHTML=other.map(name=>'<section class="profile-card"><h3>'+esc(name)+'</h3><div class="account-links">'+accountsMarkup(name)+'</div></section>').join('')}
document.querySelector('#profile-lineups').innerHTML=data.lineups.map(([start,end,duration,phase,members,details])=>'<article class="compact-card"><h3>'+esc(dateText(start))+' 〜 '+esc(end?dateText(end):'現在')+'</h3><p>'+esc(namesText(members))+'</p><p class="small">'+esc([phase,duration,details].filter(Boolean).join('｜'))+'</p></article>').join('');
document.querySelector('#profile-outfits').innerHTML=data.outfits.map(([date,name,url])=>'<article class="compact-card outfit-row">'+listDate(dateText(date))+'<h3>'+esc(name)+'</h3><div class="account-links">'+safeLink(url,'衣装披露の投稿')+'</div></article>').join('');
