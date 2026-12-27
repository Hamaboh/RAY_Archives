'use strict';
const rows=RAY_GOODS_DATA,params=new URLSearchParams(location.search),view=params.get('view'),key=params.get('key')??'',list=document.querySelector('#record-list'),page='goods-preview.html';
const releaseDate=row=>[row[0],row[1]].filter(Boolean).sort((a,b)=>dateKey(a).localeCompare(dateKey(b)))[0]??'';
if(!view){
 list.innerHTML='<div class="directory-list">'+directoryLink(page,'all','','すべてのグッズ')+'</div>'+renderDirectorySection('アーティスト別に見る',groupOptions(rows,3).map(a=>directoryLink(page,'artist',a,a)));
}else{
 const accept=view==='all'?()=>true:view==='artist'?row=>listTokens(row[3]).includes(key):()=>false;
 const records=rows.map((row,index)=>({row,index})).filter(({row})=>accept(row));
 document.querySelector('#page-title').textContent=view==='all'?'すべてのグッズ':key+'のグッズ';
 const back='<p><a class="archive-return" href="goods-preview.html">グッズのメニューへ戻る</a></p>';
 list.innerHTML=back+timelineSections(records,releaseDate,({row,index})=>'<button class="data-row" type="button" data-record="'+index+'" aria-haspopup="dialog" aria-controls="record-dialog"><time>'+esc(dateText(releaseDate(row)))+'</time><span class="song-name">'+esc(row[2])+'</span><span><span class="mobile-label">価格</span>'+esc(present(row[5]))+'</span></button>',['発売日','グッズ名','価格'])+back;
 attachRecordDetails(rows,([physical,online,name,artist,distribution,price,url,collab,eventDate])=>'<h2 id="record-title">'+esc(name)+'</h2><dl class="info">'+field('発売日（物販・店舗）',dateText(physical))+field('発売日（オンライン）',dateText(online))+field('アーティスト名',namesText(artist))+field('展開',distribution)+field('価格',price)+field('コラボアーティスト',namesText(collab))+field('発売開始イベント',eventDate)+'</dl><div class="account-links">'+linkGroup(url,'グッズ情報')+'</div>');
}
