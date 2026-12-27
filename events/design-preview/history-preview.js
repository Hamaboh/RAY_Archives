'use strict';
const params=new URLSearchParams(location.search),view=params.get('view'),content=document.querySelector('#history-content');
const back='<p><a class="archive-return" href="history-preview.html">沿革のメニューへ戻る</a></p>';
if(view==='timeline'){
 document.querySelector('#page-title').textContent='体制の変遷';
 content.innerHTML=back+'<div class="compact-list">'+RAY_PROFILE_DATA.lineups.map(([start,end,,phase,members,detail])=>'<article class="compact-card"><h3>'+esc(dateText(start))+' 〜 '+esc(end?dateText(end):'現在')+'</h3><p>'+esc(detail)+'</p><p class="small">'+esc(phase+'｜'+namesText(members))+'</p></article>').join('')+'</div>'+back;
}else if(view==='notices'){
 document.querySelector('#page-title').textContent='お知らせ一覧';
 const groups=new Map();
 for(const row of RAY_NOTICE_DATA){const year=dateText(row[0]).slice(0,4);if(!groups.has(year))groups.set(year,[]);groups.get(year).push(row)}
 content.innerHTML=back+[...groups].map(([year,rows])=>'<section class="content-section"><h2>'+esc(year)+'年</h2><div class="compact-list">'+rows.map(([date,title,url])=>'<article class="compact-card"><p class="small">'+esc(dateText(date))+'</p><h3>'+esc(title)+'</h3><div class="account-links">'+safeLink(url,'原資料')+'</div></article>').join('')+'</div></section>').join('')+back;
 }else{
 // Editorial selections are intentionally explicit and easy to revise independently of the sheet.
 const highlights={
 '2019':'4人体制でデビュー。主催企画PREDAWNを開始し、自主レーベルを設立。シングル「Blue」を発売。',
 '2020':'1stアルバム「Pink」の発売、初ワンマンライブ、合同会社SOVAへの移籍。新型コロナウイルス流行下での活動。',
 '2021':'白川さやかの卒業と琴山しずくの加入。シングル「Yellow」の発売。',
 '2022':'3周年公演とアルバム「Green」。甲斐莉乃・月日の卒業、活動休止を経て、愛海・月海まお・紬実詩が加入し活動再開。',
 '2023':'新体制初ワンマンから4周年へ。EP「#RAY_Bud」、アルバム「Camellia」、新たな主催企画を展開。',
 '2024':'5周年公演、韓国・中国でのASIA TOUR、作品「KEEP IDOL & SHOEGAZE」の発売。',
 '2025':'愛海卒業。バンドセット単独公演、アルバム「White」の発売と春音友希加入。',
 '2026':'EP「MOSH」「ambience」、O-EASTワンマン、伝統音楽プロジェクト第二弾、琴山しずく卒業。'
 };
 const pickedEvents=['E000003','E000004','E000010','E000058','E000161','E000287','E000352','E000368','E000408','E000430','E000493','E000521','E000581','E000586','E000594','E000613','E000619','E000642','E000643','E000722','E000776','E000797','E000857','E000860','E000947','E000992','E001033','E001034','E001035','E001041','E001042','E001044','E001064','E001079','E001128','E001178','E001212','E001239','E001288','E001324','E001351','E001367','E001383','E001402','E001442','E001450','E001484','E001486'];
 const todayParts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
 const today=[todayParts.year,todayParts.month,todayParts.day].join('/');
 const rows=[];
 RAY_PROFILE_DATA.lineups.forEach(([start,end,duration,phase,members,detail])=>rows.push({date:dateText(start),type:'体制',title:detail,detail:phase+'｜'+namesText(members),url:'profile-preview.html'}));
 RAY_NOTICE_DATA.forEach(([date,title,url])=>rows.push({date:dateText(date),type:'お知らせ',title,external:url}));
 RAY_EVENT_DATA.filter(e=>pickedEvents.includes(e.id)&&!e.cancelled&&!e.postponed&&e.date.slice(0,10)<=today).forEach(e=>rows.push({date:dateText(e.date),type:'公演',title:e.title,detail:e.venue,url:'modal-preview.html?view=event&id='+encodeURIComponent(e.id)+'&event='+encodeURIComponent(e.id)}));
 RAY_DISCOGRAPHY_DATA.filter(r=>r[2]==='RAY'&&dateText(r[0])<=today).forEach(r=>rows.push({date:dateText(r[0]),type:'作品',title:'「'+r[1]+'」発売',detail:r[3],url:'discography-preview.html'}));
 rows.sort((a,b)=>a.date.localeCompare(b.date));
 const groups=new Map();for(const r of rows){const year=r.date.slice(0,4);if(!groups.has(year))groups.set(year,[]);groups.get(year).push(r);}
 const jump='<nav class="history-years" aria-label="年別目次">'+[...groups.keys()].map(y=>'<a class="account-link" href="#year-'+esc(y)+'">'+esc(y)+'年</a>').join('')+'</nav>';
 content.innerHTML='<p class="reading">RAYのデビューから現在まで。体制の変遷、主な公演、作品の発売、活動に関するお知らせを時系列でたどります。</p>'+jump+[...groups].map(([year,items])=>'<section class="content-section history-year" id="year-'+esc(year)+'"><h2>'+esc(year)+'年</h2><p class="history-overview">'+esc(highlights[year]||'')+'</p><div class="history-timeline">'+items.map(r=>'<article class="history-entry"><time>'+esc(r.date.slice(5))+'</time><div><span class="history-kind">'+esc(r.type)+'</span><h3>'+(r.url?'<a href="'+esc(r.url)+'">'+esc(r.title)+'</a>':esc(r.title))+'</h3>'+(r.detail?'<p>'+esc(r.detail)+'</p>':'')+(r.external?safeLink(r.external,'原資料'):'')+'</div></article>').join('')+'</div></section>').join('')+'<section class="content-section"><h2>関連情報</h2><div class="directory-list"><a class="directory-card" href="history-preview.html?view=timeline">体制の変遷</a><a class="directory-card" href="history-preview.html?view=notices">お知らせ一覧</a><a class="directory-card" href="index.html">イベント出演情報</a><a class="directory-card" href="discography-preview.html">ディスコグラフィー</a></div></section>';
}
