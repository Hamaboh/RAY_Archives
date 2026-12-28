'use strict';
const q=new URLSearchParams(location.search),view=q.get('view')||'',artist=q.get('artist')||'',year=q.get('year')||'',lineup=q.get('lineup')??'',root=document.querySelector('#statistics-content');
const entries=RAY_EVENT_DATA.flatMap(event=>event.tracks.filter(track=>statEligible(event,track)).map(track=>({event,track,artist:statArtist(track.artist),song:statSong(track.song)})));
const artists=[...new Set(entries.map(x=>x.artist))].sort((a,b)=>(a==='RAY'?-1:b==='RAY'?1:a.localeCompare(b,'ja')));
const statUrl=(v,a='',y='',l='')=>{const p=new URLSearchParams({view:v});if(a)p.set('artist',a);if(y)p.set('year',y);if(l!=='')p.set('lineup',l);return 'statistics-preview.html?'+p.toString()};
const link=(href,label)=>'<a class="directory-card" href="'+esc(href)+'">'+esc(label)+'</a>';
const section=(heading,links)=>'<section class="content-section"><h2>'+esc(heading)+'</h2><div class="directory-list">'+links.join('')+'</div></section>';
const back='<p><a class="archive-return" href="statistics-preview.html?view=setlist">セットリスト統計のメニューへ戻る</a></p>';
const note='<p class="reading">登録済みセットリストから集計。同一公演内の複数回披露も各1回。共同名義は独立集計。Overtureは集計対象。DJ・SE・MC・曲名／出演名義が空欄の記録・延期／中止公演は対象外。表記違い・別アレンジは自動統合していません。</p>';
const statisticsBack='<p><a class="archive-return" href="statistics-preview.html">統計へ戻る</a></p>';
if(view){
 document.querySelector('#statistics-breadcrumb').innerHTML='<a href="home-preview.html">トップ</a><span>／</span><a href="statistics-preview.html">統計</a><span>／</span><span>セットリスト統計</span>';
 document.querySelector('#page-title').textContent='セットリスト統計';
 document.title='セットリスト統計 — RAY_Archives';
}
if(!view){
 root.innerHTML='<p class="intro-description">RAYおよびメンバーの活動記録に基づく統計情報を掲載しています。</p><div class="directory-list">'+link(statUrl('setlist'),'セットリスト統計')+'</div>';
}else if(view==='setlist'){
 const years=[...new Set(entries.map(x=>x.event.date.slice(0,4)))].sort();
 root.innerHTML=statisticsBack+note+section('全期間の楽曲別披露回数',artists.map(a=>link(statUrl('count',a),a)))+section('年別の楽曲別披露回数',years.map(y=>link(statUrl('year','',y),y+'年')))+section('体制別の楽曲別披露回数（RAY）',lineups.map((l,i)=>link(statUrl('count','RAY','',String(i)),l.start.replaceAll('-','/')+' 〜 '+(l.end?l.end.replaceAll('-','/'):'現在')+'｜'+statArtist(l.members))))+section('楽曲別の披露イベント一覧・最終披露日',artists.map(a=>link(statUrl('last',a),a)))+statisticsBack;
}else if(view==='year'&&/^\d{4}$/.test(year)){
 document.querySelector('#page-title').textContent=year+'年の楽曲別披露回数';
 root.innerHTML=back+section('アーティスト別に見る',artists.filter(a=>entries.some(x=>x.artist===a&&x.event.date.startsWith(year+'/'))).map(a=>link(statUrl('count',a,year),a)))+back;
}else if(['count','last'].includes(view)&&artists.includes(artist)&&(!year||/^\d{4}$/.test(year))&&(lineup===''||lineups[Number(lineup)]&&artist==='RAY')){
 const list=entries.filter(x=>statMatches(x.event,x.track,artist,'',year,lineup));
 const grouped=new Map();for(const {event,song} of list){let x=grouped.get(song);if(!x){x={song,count:0,last:''};grouped.set(song,x)}x.count++;if(event.date>x.last)x.last=event.date;}
 const rows=[...grouped.values()].sort((a,b)=>(view==='last'?b.last.localeCompare(a.last):b.count-a.count)||a.song.localeCompare(b.song,'ja'));
 const period=lineup!==''?lineups[Number(lineup)].start.replaceAll('-','/')+' 〜 '+(lineups[Number(lineup)].end.replaceAll('-','/')||'現在'):year?year+'年':'全期間';
 document.querySelector('#page-title').textContent=artist+'｜'+period+'｜'+(view==='last'?'最終披露日':'楽曲別披露回数');
 root.innerHTML=back+note+'<p class="reading">'+rows.length+'曲・延べ'+list.length+'回</p><div class="stat-head"><span>楽曲名</span><span>披露回数</span><span>最終披露日</span></div><div class="list-rows">'+rows.map(x=>'<a class="stat-row" href="'+esc(songEventsUrl(artist,x.song,year,lineup))+'"><span class="song-name">'+esc(x.song)+'</span><span class="stat-number">'+x.count+'回</span><time>'+esc(dateText(x.last))+'</time></a>').join('')+'</div>'+(!rows.length?'<p class="reading">登録済みの披露記録はありません。</p>':'')+back;
}else root.innerHTML=back+'<p>該当する一覧がありません。</p>';
