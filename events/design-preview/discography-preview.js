'use strict';
const rows=RAY_DISCOGRAPHY_DATA;
const typeOrder=['Single','Album','EP','Split Single','Split EP'];
const rankType=t=>typeOrder.includes(t)?typeOrder.indexOf(t):typeOrder.length+(t?0:1);
const releaseRows=records=>'<div class="data-head release-row" aria-hidden="true"><span>リリース日</span><span>作品名</span><span class="release-label">レーベル名</span></div><div class="list-rows">'+records.map(({row,i})=>'<button type="button" class="data-row release-row" data-record="'+i+'" aria-haspopup="dialog" aria-controls="record-dialog">'+listDate(dateText(row[0]))+'<span class="song-name">'+esc(row[1])+'</span>'+listField('レーベル名',row[4],'release-label')+'</button>').join('')+'</div>';
document.querySelector('#record-list').innerHTML=groupedRecords(rows,2,1).map(([artist,records])=>{
 const types=new Map();
 for(const r of records){const type=present(r.row[3]);if(!types.has(type))types.set(type,[]);types.get(type).push(r)}
 return '<section class="content-section">'+(artist?'<h2 class="artist-group'+(artist.length>100?' long-artist':'')+'">'+esc(artist)+'</h2>':'')+[...types.entries()].sort(([a],[b])=>rankType(a)-rankType(b)).map(([type,items])=>'<section class="form-group">'+(type?'<h3>'+esc(type)+'</h3>':'')+releaseRows(items)+'</section>').join('')+'</section>';
}).join('');
function releaseLinkLabel(href,fallback){
 try{
  const host=new URL(href).hostname.toLowerCase();
  const domain=d=>host===d||host.endsWith('.'+d);
  if(domain('spotify.com')||domain('spotify.link'))return 'サブスクリプション（Spotify）';
  if(domain('linkco.re')||domain('tunecore.co.jp')||domain('tunecore.com'))return 'サブスクリプション（Tunecore）';
 }catch{}
 return fallback;
}
function releaseDetail([date,title,artist,type,label,distribution,price,tracks,apple,spotify,ototoy,url,benefits,notes]){
 const links=[[apple,'Apple Music'],[spotify,'Spotify'],[ototoy,'配信・音源'],[url,'作品情報']].map(([href,label])=>safeLink(href,releaseLinkLabel(href,label))).join('');
 const tracksList=present(tracks).split(/,\s*\n/).filter(present);
 return '<h2 id="record-title">'+esc(title)+'</h2><dl class="info">'+field('リリース日',dateText(date))+field('アーティスト',namesText(artist))+field('種別',type)+field('レーベル',label)+field('展開',distribution)+field('価格',price)+'</dl>'+(tracksList.length?'<section class="content-section detail-track-section"><h3>収録楽曲</h3><ul class="release-track-list">'+tracksList.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></section>':'')+(links?'<section class="content-section"><h3>配信・作品情報</h3><div class="account-links">'+links+'</div></section>':'')+optionalSection('その他情報',field('購入特典',benefits)+field('備考',notes));
}
attachRecordDetails(rows,releaseDetail);
