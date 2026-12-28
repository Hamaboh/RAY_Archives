'use strict';
const isRepertoireException=row=>{
 const title=String(row[3]??'').normalize('NFKC').trim();
 return /T\s*\.\s*M\s*\.\s*P\s*\.?\s*Remix/i.test(title)||title==='maboroshi(ピューパ!! cover Produced by RAY)';
};
const rows=RAY_LIMITED_DATA.filter(row=>!isRepertoireException(row));
document.querySelector('#record-list').innerHTML=groupedRecords(rows,1,3).map(([artist,records])=>'<section class="content-section">'+(artist?'<h2 class="artist-group">'+esc(artist)+'</h2>':'')+'<div class="data-head four-column" aria-hidden="true"><span>披露日</span><span>披露形態</span><span>楽曲名</span><span>原曲アーティスト</span></div><div class="list-rows">'+records.map(({row,i})=>'<button class="data-row four-column" type="button" data-record="'+i+'" aria-haspopup="dialog" aria-controls="record-dialog">'+listDate(dateText(row[0]))+''+listField('披露形態',row[2],'')+'<span class="song-name">'+esc(row[3])+'</span>'+listField('原曲アーティスト',row[4],'composer')+'</button>').join('')+'</div></section>').join('');
attachRecordDetails(rows,([date,artist,form,song,original])=>'<h2 id="record-title">'+esc(song)+'</h2><dl class="info">'+field('披露日時',date)+field('出演者',namesText(artist))+field('披露形態',form)+field('原曲アーティスト',original)+'</dl>');
