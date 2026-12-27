'use strict';
const rows=RAY_MEDIA_DATA,params=new URLSearchParams(location.search),view=params.get('view'),key=params.get('key')??'',list=document.querySelector('#record-list');
const page='media-preview.html';
// Classification uses the existing medium column, never guesses the content of a post.
const mediumGroups=[
 ['social','SNS',['Twitter/X','Instagram']],
 ['blog','ブログ・note',['note','LINE BLOG','ameblo']],
 ['video','動画・ライブ配信',['YouTube','ツイキャス','ZAIKO','ニコニコ動画','PIA LIVE STREAM','MixChannel','SpatialChat','.yell Live','DOMMUNE','nepostream','新宿ALTA']],
 ['audio','音声・ラジオ',['Spotify','Sporify','AppleMusic','Spotify Music + Talk','stand.fm','YBSラジオ','ABSラジオ','鳥越アズーリFM','渋谷クロスFM','podcast（AppleMusic）','podcast（Spotify）','RCC 広島家族。','J-WAVE81.3FM']],
 ['press','Web記事・雑誌・新聞',['音楽ナタリー','OTOTOY','JUNGLE☆LIFE','OTOTSU','Skream!','musit','MUSIC MAGAZINE','Sleep like a pillow','IDOL FILE','AVYSS',"Pop 'n' Roll",'TopYellNEO','TOKION','ARBAN','GirlsNews','RollingStone','Real Sound','JaME','Mikiki','BRODY','シューゲイザー・ディスク・ガイド','KOMPASS','BUBKA','週刊朝日','SFG','memeon','B.L.T','Witchenkare','新潟日報','音楽と人','BRUTUS','VDC','PR TIMES']],
 ['tv','テレビ',['NHK総合','KTV関西テレビ方法','#あしたのSHOW']],
 ['other','その他の媒体',[]]
];
const known=new Set(mediumGroups.flatMap(g=>g[2]));
const mediaGroup=(token,group)=>group[0]==='other'?!known.has(token):group[2].includes(token);
const matchesMedium=(row,group)=>listTokens(row[2]).some(t=>mediaGroup(t,group));
const allMedia=groupOptions(rows,2);
const years=[...new Set(rows.map(r=>dateKey(r[0]).slice(0,4)).filter(y=>y!=='9999'))].sort();
const groupsById=new Map(mediumGroups.map(g=>[g[0],g]));
if(!view){
 const groupNav=renderDirectorySection('媒体の種類別に見る',mediumGroups.filter(g=>rows.some(r=>matchesMedium(r,g))).map(g=>directoryLink(page,'medium-group',g[0],g[1])));
 const yearNav=renderDirectorySection('発信年別に見る',years.map(y=>directoryLink(page,'year',y,y+'年のメディア情報')));
 const mediumNav='<section class="content-section"><h2>媒体別に見る</h2>'+mediumGroups.map(g=>{const media=allMedia.filter(t=>mediaGroup(t,g));return media.length?'<section class="form-group"><h3>'+esc(g[1])+'</h3><div class="directory-list">'+media.map(m=>directoryLink(page,'medium',m,m)).join('')+'</div></section>':''}).join('')+'</section>';
 list.innerHTML='<div class="directory-list">'+directoryLink(page,'all','','すべてのメディア情報')+'</div>'+yearNav+groupNav+mediumNav;
}else{
 // Old artist links remain functional for bookmarks; the navigation no longer exposes them.
 const group=groupsById.get(key);
 const accept=view==='all'?()=>true:view==='artist'?row=>listTokens(row[4]).includes(key):view==='medium'?row=>listTokens(row[2]).includes(key):view==='year'?row=>dateKey(row[0]).startsWith(key+'/'):view==='medium-group'&&group?row=>matchesMedium(row,group):()=>false;
 const records=rows.map((row,index)=>({row,index})).filter(({row})=>accept(row));
 document.querySelector('#page-title').textContent=view==='all'?'すべてのメディア情報':view==='year'?key+'年のメディア情報':(group?.[1]||key)+'のメディア情報';
 const back='<p><a class="archive-return" href="media-preview.html">メディアのメニューへ戻る</a></p>';
 list.innerHTML=back+timelineSections(records,row=>row[0],({row,index})=>'<button class="data-row" type="button" data-record="'+index+'" aria-haspopup="dialog" aria-controls="record-dialog">'+listDate(dateText(row[0]))+'<span class="song-name">'+esc(row[1])+'</span>'+listField('媒体',namesText(row[2]),'composer')+'</button>',['発信日','タイトル','媒体'])+back;
 attachRecordDetails(rows,([date,title,medium,account,artist,url])=>'<h2 id="record-title">'+esc(title)+'</h2><dl class="info">'+field('発信日',dateText(date))+field('媒体',namesText(medium))+field('アカウント名',namesText(account))+field('アーティスト名',namesText(artist))+'</dl><div class="account-links">'+linkGroup(url,'メディアを開く')+'</div>');
}
