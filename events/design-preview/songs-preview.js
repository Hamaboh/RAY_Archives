'use strict';
const songRows=RAY_SONG_DATA;
const groups=new Map();
songRows.forEach((row,i)=>{const artist=present(row[2]);if(!groups.has(artist))groups.set(artist,[]);groups.get(artist).push({row,i})});
const artists=['RAY','内山結愛','甲斐莉乃','白川さやか','月日','琴山しずく','愛海','月海まお','紬実詩','春音友希'];
const rank=name=>artists.includes(name)?artists.indexOf(name):artists.length;
const songCredit=row=>['カバー','アレンジ'].includes(String(row[4]??'').trim())?listField('原曲アーティスト',row[5],'composer original-artist'):listField('作曲者',row[7],'composer');
const sortDate=value=>String(value??'').replace(/ (\d):/,' 0$1:');
document.querySelector('#song-list').innerHTML=[...groups.entries()].sort(([a],[b])=>rank(a)-rank(b)).map(([artist,songs])=>'<section class="content-section">'+(artist?'<h2>'+esc(artist)+' <span class="song-count">'+songs.length+'曲</span></h2>':'')+'<div class="data-head" aria-hidden="true"><span>No.</span><span>初披露日</span><span>楽曲名</span><span>作曲者／原曲アーティスト</span></div><div class="list-rows">'+songs.sort((a,b)=>sortDate(a.row[0]).localeCompare(sortDate(b.row[0]))||a.i-b.i).map(({row,i},index)=>'<button class="data-row" type="button" data-song="'+i+'" aria-haspopup="dialog" aria-controls="song-dialog"><span class="song-number">'+(index+1)+'</span>'+listDate(dateText(row[0]))+'<span class="song-name">'+esc(row[1])+'</span>'+songCredit(row)+'</button>').join('')+'</div></section>').join('');
const dialog=document.querySelector('#song-dialog'),detail=document.querySelector('#song-detail');
let opener=null,scrollState=null,startedOutside=false;
function openSong(row,trigger){
 const [date,name,artist,form,type,originalArtist,lyrics,composer,arrangement,choreography,version]=row;
 detail.innerHTML='<h2 id="song-dialog-title">'+esc(name)+'</h2><dl class="info">'+field('初披露日',dateText(date))+field('アーティスト名',namesText(artist))+field('披露形態',form)+field('種別',type)+field('原曲アーティスト',originalArtist)+field('作詞',lyrics)+field('作曲',composer)+field('編曲',arrangement)+field('振付',choreography)+field('アレンジver.',version)+'</dl><p><a class="account-link" href="'+esc(songEventsUrl(artist,name))+'">この楽曲の披露イベント一覧</a></p>';
 opener=trigger;scrollState={x:window.scrollX,y:window.scrollY,style:document.body.getAttribute('style')};
 const gutter=window.innerWidth-document.documentElement.clientWidth;
 Object.assign(document.body.style,{position:'fixed',top:'-'+scrollState.y+'px',left:'-'+scrollState.x+'px',width:'100%',overflow:'hidden',paddingRight:gutter+'px'});
 dialog.showModal();detail.scrollTop=0;
}
document.querySelector('#song-list').addEventListener('click',e=>{const trigger=e.target.closest('[data-song]');if(trigger&&songRows[Number(trigger.dataset.song)])openSong(songRows[Number(trigger.dataset.song)],trigger)});
document.querySelector('#song-close').addEventListener('click',()=>dialog.close());
function outside(e){const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
dialog.addEventListener('pointerdown',e=>{startedOutside=outside(e)});
dialog.addEventListener('click',e=>{if(startedOutside&&outside(e))dialog.close();startedOutside=false});
dialog.addEventListener('close',()=>{if(!scrollState)return;const s=scrollState;scrollState=null;if(s.style===null)document.body.removeAttribute('style');else document.body.setAttribute('style',s.style);window.scrollTo(s.x,s.y);opener?.focus({preventScroll:true})});
