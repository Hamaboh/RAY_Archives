'use strict';
const rows=RAY_LINEUP_SONG_DATA,lineups=RAY_PROFILE_DATA.lineups;
const content=document.querySelector('#lineup-song-content'),view=new URLSearchParams(location.search).get('view');
const period=([start,end])=>dateText(start)+' 〜 '+(end?dateText(end):'現在');
const directory='<div class="directory-list"><a class="directory-card" href="lineup-songs-preview.html?view=periods">体制ごとのパフォーマンス楽曲一覧</a><a class="directory-card" href="lineup-songs-preview.html?view=matrix">体制ごとのパフォーマンス楽曲比較表</a></div>';
const back='<p><a class="archive-return" href="lineup-songs-preview.html">体制ごとのパフォーマンス楽曲メニューへ戻る</a></p>';
if(view==='periods'){
 content.innerHTML=back+lineups.map((lineup,i)=>{const songs=rows.filter(r=>r[i+1]);return '<section class="content-section"><h2>'+esc(period(lineup))+'</h2><p class="reading">'+esc(namesText(lineup[4]))+'｜'+songs.length+'曲</p>'+(songs.length?'<ul class="song-period-list">'+songs.map(r=>'<li>'+esc(r[0])+'</li>').join('')+'</ul>':'<p class="reading">登録されている披露楽曲はありません。</p>')+'</section>'}).join('')+back;
}else if(view==='matrix'){
 content.innerHTML=back+'<p class="reading">✓：披露あり　—：披露なし</p><div class="matrix-scroll" role="region" aria-label="体制ごとのパフォーマンス楽曲比較表（横スクロール）" tabindex="0"><table class="lineup-matrix"><thead><tr><th scope="col">楽曲名</th>'+lineups.map(l=>'<th scope="col">'+esc(dateText(l[0]))+'<br>〜 '+esc(l[1]?dateText(l[1]):'現在')+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr><th scope="row">'+esc(r[0])+'</th>'+r.slice(1).map(flag=>'<td class="'+(flag?'performed':'not-performed')+'" aria-label="'+(flag?'披露あり':'披露なし')+'">'+(flag?'✓':'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+back;
}else{content.innerHTML=directory}
