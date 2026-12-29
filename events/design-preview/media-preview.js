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
const groupsById=new Map(mediumGroups.map(g=>[g[0],g]));
// Source categories are manual. Parse Google's quoted multi-select values without splitting embedded commas.
function mediaCategories(value){
 const input=String(value??'').trim(),tokens=[];let text='',quoted=false;
 for(let i=0;i<input.length;i++){
  const ch=input[i];
  if(ch==='"'&&(quoted||!text.trim())){
   if(quoted&&input[i+1]==='"'){text+='"';i++;}else quoted=!quoted;
  }else if(!quoted&&(ch===','||ch==='\n')){if(present(text))tokens.push(text.trim());text='';}
  else text+=ch;
 }
 if(present(text))tokens.push(text.trim());
 return [...new Set(tokens.length?tokens:['その他'])];
}
const mediaArtists=['RAY','内山結愛','甲斐莉乃','白川さやか','月日','琴山しずく','愛海','月海まお','紬実詩','春音友希','大黒メロンちゃん','ねりね','のうまらいず'];
const otherArtist='__other_artists__';
const mediaArtistLabel=artist=>artist===otherArtist?'その他のアーティスト':artist;
const rowArtists=row=>{
 const names=listTokens(row[4]),matched=names.filter(name=>mediaArtists.includes(name));
 if(!names.length||names.some(name=>!mediaArtists.includes(name)))matched.push(otherArtist);
 return [...new Set(matched)];
};
const rayProjects=new Set(['RAY3周年ワンマンライブ「works」Special Interview','Total Feedback - 配信番組 [SOME CANDY TALKING]']);
const categoryArtists=(row,category)=>{if(rayProjects.has(category))return ['RAY'];if(category==='日記（RAY）'&&!listTokens(row[4]).length&&row[3]==='RAYのわちゃわちゃ交換日記'&&/^【2020\/12\/24 甲斐莉乃】/.test(row[1]))return ['甲斐莉乃'];return rowArtists(row);};
const idolCategory='#内山結愛一日一アイドル';
// Stable period keys preserve deep links, and future years are not silently excluded.
const idolPeriod=row=>{const year=dateKey(row[0]).slice(0,4);return year==='2023'||year==='2024'?'2023-2024':/^\d{4}$/.test(year)?year:'undated';};
const idolPeriodLabel=period=>period==='2023-2024'?'2023〜2024年':period==='undated'?'発信日未登録':period+'年';
const categoryPriority=['Official Music Video, 音源 など','ライブ動画','名盤ディスクレビューnote','#内山結愛一日一アルバム','#内山結愛一日中ノイズ','#内山結愛一日一EMO','#内山結愛一日一邦EMO','#内山結愛一日一アイドル','#内山結愛一日一ブルーアルバム','#内山結愛一日一RAY','日記（内山結愛）','日記（RAY）'];
const categoryOrder=(a,b)=>{const rank=v=>categoryPriority.includes(v)?categoryPriority.indexOf(v):v==='その他'?100:50;return rank(a)-rank(b)||a.localeCompare(b,'ja')};
const artistCategories=new Map([...mediaArtists,otherArtist].map(artist=>[artist,new Set()]));
for(const row of rows)for(const category of mediaCategories(row[6]))for(const artist of categoryArtists(row,category))artistCategories.get(artist).add(category);
const artistParam=params.get('artist')??'';
const categoryLink=(artist,category,period='')=>'<a class="directory-card" href="'+page+'?view=category&amp;artist='+encodeURIComponent(artist)+'&amp;key='+encodeURIComponent(category)+(period?'&amp;period='+encodeURIComponent(period):'')+'">'+esc(category+(period?'（'+idolPeriodLabel(period)+'）':''))+'</a>';
const categoryLinks=(artist,category)=>category===idolCategory?[...new Set(rows.filter(row=>categoryArtists(row,category).includes(artist)&&mediaCategories(row[6]).includes(category)).map(idolPeriod))].sort().map(period=>categoryLink(artist,category,period)):[categoryLink(artist,category)];
const songMediaKeys=new Set(['Official Music Video, 音源 など','ライブ動画']);
const mediaDateSort=(a,b)=>dateKey(a.row[0]).localeCompare(dateKey(b.row[0]))||a.index-b.index;
const mediaSongNames=row=>{
 // Sheets' related-song dropdown is authoritative, including multiple values.
 const explicit=[...new Set(String(row[7]??'').split(/[,\n]+/).map(v=>v.trim()).filter(present))];
 if(explicit.length)return explicit;
 // Only use clearly marked single-song live titles when the source field is empty.
 const title=String(row[1]??''), m=title.match(/^ライブ動画((?:「[^」]+」)+)/);
 const names=m?[...m[1].matchAll(/「([^」]+)」/g)].map(x=>x[1]).filter(v=>!/プロデュースパート|ノイズ生演奏/.test(v)):[];
 return [...new Set(names)];
};
function mediaSongGroups(records){
 const groups=new Map(),other=[];
 for(const item of records.slice().sort(mediaDateSort)){const songs=mediaSongNames(item.row);if(!songs.length){other.push(item);continue;}for(const song of songs){if(!groups.has(song))groups.set(song,[]);groups.get(song).push(item);}}
 if(other.length)groups.set('その他',other);
 return [...groups];
}
const mediaAvailability=row=>/非公開/.test(String(row[1]??''))?'非公開':String(row[8]??'');
const mediaRow=({row,index})=>'<button class="data-row" type="button" data-record="'+index+'" aria-haspopup="dialog" aria-controls="record-dialog">'+listDate(dateText(row[0]))+'<span class="song-name">'+esc(row[1])+(mediaAvailability(row)?' <small class="status-badge">'+esc(mediaAvailability(row))+'</small>':'')+'</span>'+listField('媒体',namesText(row[2]),'composer')+'</button>';
const mediaEventRow=item=>'<div class="media-linked-row">'+mediaRow(item)+'<div class="media-event-link">'+(/^E\d+$/.test(item.row[9]||'')?'<a href="modal-preview.html?event='+esc(item.row[9])+'">公演詳細</a>':'')+'</div></div>';
const mediaSection=(title,items,linked=false)=>'<section class="content-section">'+(title?'<h2>'+esc(title)+'</h2>':'')+'<div class="data-head" aria-hidden="true"><span>発信日</span><span>タイトル</span><span>媒体</span></div><div class="list-rows">'+items.map(linked?mediaEventRow:mediaRow).join('')+'</div></section>';
function renderMediaRecords(records,category){
 if(!records.length)return '<p class="reading">該当する登録情報はありません。</p>';
 if(songMediaKeys.has(category))return mediaSongGroups(records).map(([title,items])=>mediaSection(title,items,category==='ライブ動画')).join('');
 if(category==='ワンマンライブ解説')return mediaSection('',records.slice().sort(mediaDateSort));
 return timelineSections(records,row=>row[0],mediaRow,['発信日','タイトル','媒体']);
}

const searchCategories=new Set(['#内山結愛一日一アイドル','#ライヴコット']);
const normalizeMediaSearch=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ja');
const searchMedia=(records,query)=>{const needle=normalizeMediaSearch(query).trim();return records.filter(({row})=>!needle||row.slice(0,8).some((value,i)=>i!==5&&normalizeMediaSearch(value).includes(needle)));};
if(!rows.length){
 list.innerHTML='<p class="reading">メディア情報は公開準備中です。</p>';
}else if(!view){
 list.innerHTML=[...artistCategories].filter(([,categories])=>categories.size).map(([artist,categories])=>renderDirectorySection(mediaArtistLabel(artist),[...categories].sort(categoryOrder).flatMap(category=>categoryLinks(artist,category)))).join('');
}else{
 // Preserve existing deep links while exposing only artist/category directories in the menu.
 const group=groupsById.get(key);
 const period=params.get('period')??'';
 const accept=view==='category'?row=>categoryArtists(row,key).includes(artistParam)&&mediaCategories(row[6]).includes(key)&&(!period||key===idolCategory&&idolPeriod(row)===period):view==='all'?()=>true:view==='artist'?row=>listTokens(row[4]).includes(key):view==='medium'?row=>listTokens(row[2]).includes(key):view==='year'?row=>dateKey(row[0]).startsWith(key+'/'):view==='medium-group'&&group?row=>matchesMedium(row,group):()=>false;
 const records=rows.map((row,index)=>({row,index})).filter(({row})=>accept(row));
 document.querySelector('#page-title').textContent=view==='category'?mediaArtistLabel(artistParam)+'｜'+key+(key===idolCategory&&period?'（'+idolPeriodLabel(period)+'）':''):view==='all'?'すべてのメディア情報':view==='year'?key+'年のメディア情報':(group?.[1]||key)+'のメディア情報';
 const back='<p><a class="archive-return" href="media-preview.html">メディアのメニューへ戻る</a></p>';
 const category=view==='category'?key:'';
 if(searchCategories.has(category)){
  list.innerHTML=back+'<div class="media-search"><label for="media-search">一覧内検索</label><input id="media-search" type="search" autocomplete="off" placeholder="タイトル・発信日などを検索"><p id="media-search-count" aria-live="polite">'+records.length+'件</p></div><div id="media-search-results">'+renderMediaRecords(records,category)+'</div>'+back;
  const input=document.querySelector('#media-search'),results=document.querySelector('#media-search-results'),count=document.querySelector('#media-search-count');
  input.addEventListener('input',()=>{const found=searchMedia(records,input.value);results.innerHTML=renderMediaRecords(found,category);count.textContent=found.length+'件';});
 }else list.innerHTML=back+renderMediaRecords(records,category)+back;
 attachRecordDetails(rows,([date,title,medium,account,artist,url])=>'<h2 id="record-title">'+esc(title)+'</h2><dl class="info">'+field('発信日',dateText(date))+field('媒体',namesText(medium))+field('アカウント名',namesText(account))+field('アーティスト名',namesText(artist))+'</dl><div class="account-links">'+linkGroup(url,'メディアを開く')+'</div>');
}
