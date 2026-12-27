'use strict';
const dateJP=s=>String(s??'').replace(/^(\d{4})年(\d{1,2})月(\d{1,2})日$/,(_,y,m,d)=>y+'/'+m.padStart(2,'0')+'/'+d.padStart(2,'0'));
const money=s=>{const t=String(s??'').replace(/[¥￥,\s円]/g,'');return /^\d+$/.test(t)?Number(t):null};
document.querySelector('#project-list').innerHTML=RAY_COLLECTIONS_DATA.map(([start,end,title,artist,goal,achieved,eventDate,url])=>{
 const target=money(goal),actual=money(achieved),ratio=target>0&&actual!==null?actual/target*100:null;
 return '<article class="surface project-card"><p class="reading">'+esc(dateJP(start))+' 〜 '+esc(dateJP(end))+'</p><h2>'+esc(title)+'</h2><p class="reading">'+esc(namesText(artist))+'</p><dl class="info">'+field('目標金額',goal)+field('達成金額',achieved)+'</dl>'+(ratio===null?'':'<div class="project-progress"><div class="project-bar" aria-hidden="true"><div style="width:'+Math.max(0,Math.min(100,ratio)).toFixed(2)+'%"></div></div><span>達成率 '+ratio.toFixed(1)+'%</span></div>')+(eventDate?'<p class="reading">関連イベント：'+esc(eventDate)+'</p>':'')+'<div class="account-links">'+safeLink(url,'プロジェクト情報')+'</div></article>';
}).join('');
