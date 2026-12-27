'use strict';
const rows=RAY_MEDIA_DATA,params=new URLSearchParams(location.search),view=params.get('view'),key=params.get('key')??'',list=document.querySelector('#record-list');
const page='media-preview.html';
if(!view){
 list.innerHTML='<div class="directory-list">'+directoryLink(page,'all','','すべてのメディア情報')+'</div>'+renderDirectorySection('アーティスト別に見る',groupOptions(rows,4).map(a=>directoryLink(page,'artist',a,a)))+renderDirectorySection('媒体別に見る',groupOptions(rows,2).map(m=>directoryLink(page,'medium',m,m)));
}else{
 const accept=view==='all'?()=>true:view==='artist'?row=>listTokens(row[4]).includes(key):view==='medium'?row=>listTokens(row[2]).includes(key):()=>false;
 const records=rows.map((row,index)=>({row,index})).filter(({row})=>accept(row));
 document.querySelector('#page-title').textContent=view==='all'?'すべてのメディア情報':key+'のメディア情報';
 const back='<p><a class="archive-return" href="media-preview.html">メディアのメニューへ戻る</a></p>';
 list.innerHTML=back+timelineSections(records,row=>row[0],({row,index})=>'<button class="data-row" type="button" data-record="'+index+'" aria-haspopup="dialog" aria-controls="record-dialog"><time>'+esc(dateText(row[0]))+'</time><span class="song-name">'+esc(row[1])+'</span><span class="composer"><span class="mobile-label">媒体</span>'+esc(namesText(row[2]))+'</span></button>',['発信日','タイトル','媒体'])+back;
 attachRecordDetails(rows,([date,title,medium,account,artist,url])=>'<h2 id="record-title">'+esc(title)+'</h2><dl class="info">'+field('発信日',dateText(date))+field('媒体',namesText(medium))+field('アカウント名',namesText(account))+field('アーティスト名',namesText(artist))+'</dl><div class="account-links">'+linkGroup(url,'メディアを開く')+'</div>');
}
