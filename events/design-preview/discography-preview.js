'use strict';
const rows=RAY_DISCOGRAPHY_DATA;
document.querySelector('#record-list').innerHTML=groupedRecords(rows,2,1).map(([artist,records])=>'<section class="content-section"><h2 class="artist-group'+(artist.length>100?' long-artist':'')+'">'+esc(artist)+'</h2><div class="data-head" aria-hidden="true"><span>リリース日</span><span>作品名</span><span>種別</span></div><div class="list-rows">'+records.map(({row,i})=>'<button type="button" class="data-row" data-record="'+i+'" aria-haspopup="dialog" aria-controls="record-dialog"><time>'+esc(dateText(row[0]))+'</time><span class="song-name">'+esc(row[1])+'</span><span><span class="mobile-label">種別</span>'+esc(present(row[3]))+'</span></button>').join('')+'</div></section>').join('');
function releaseDetail([date,title,artist,type,label,distribution,price,tracks,apple,spotify,ototoy,url,benefits,notes]){
 const links=[[apple,'Apple Music'],[spotify,'Spotify'],[ototoy,'OTOTOY'],[url,'作品情報']].map(([href,label])=>safeLink(href,label)).join('');
 const tracksList=String(tracks??'').trim().split(/,\s*\n/).filter(Boolean);
 return '<h2 id="record-title">'+esc(title)+'</h2><dl class="info">'+field('リリース日',dateText(date))+field('アーティスト',namesText(artist))+field('種別',type)+field('レーベル',label)+field('展開',distribution)+field('価格',price)+'</dl><section class="content-section detail-track-section"><h3>収録楽曲</h3>'+(tracksList.length?'<ul class="release-track-list">'+tracksList.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'<p class="reading">未登録</p>')+'</section>'+(links?'<section class="content-section"><h3>配信・作品情報</h3><div class="account-links">'+links+'</div></section>':'')+'<section class="content-section"><h3>その他情報</h3><dl class="info">'+field('購入特典',benefits)+field('備考',notes)+'</dl></section>';
}
attachRecordDetails(rows,releaseDetail);
