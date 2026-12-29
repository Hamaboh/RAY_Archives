'use strict';
const q=new URLSearchParams(location.search),view=q.get('view')||'',artist=q.get('artist')||'',year=q.get('year')||'',lineup=q.get('lineup')??'',root=document.querySelector('#statistics-content');
const artists=['RAY','内山結愛','甲斐莉乃','白川さやか','月日','琴山しずく','愛海','月海まお','紬実詩','春音友希','のうまらいず'];
const statCredits=value=>[...new Set(statArtist(value).split('｜'))].filter(name=>artists.includes(name));
const repertoireTitles=new Set(RAY_SONG_DATA.map(row=>statSong(row[1])).filter(Boolean));
const statRepertoireEligible=(event,track)=>statEligible(event,track)&&repertoireTitles.has(statSong(track.song));
const collectStatEntries=events=>events.flatMap(event=>event.tracks.filter(track=>statRepertoireEligible(event,track)).flatMap(track=>statCredits(track.artist).map(artist=>({event,track,artist,song:statSong(track.song)}))));
const entries=collectStatEntries(RAY_EVENT_DATA);
const statUrl=(v,a='',y='',l='')=>{const p=new URLSearchParams({view:v});if(a)p.set('artist',a);if(y)p.set('year',y);if(l!=='')p.set('lineup',l);return 'statistics-preview.html?'+p.toString()};
const link=(href,label)=>'<a class="directory-card" href="'+esc(href)+'">'+esc(label)+'</a>';
const section=(heading,links)=>'<section class="content-section"><h2>'+esc(heading)+'</h2><div class="directory-list">'+links.join('')+'</div></section>';
const back='<p><a class="archive-return" href="statistics-preview.html?view=setlist">セットリスト統計のメニューへ戻る</a></p>';
const note='<p class="reading">持ち曲一覧に掲載されている楽曲のみ、登録済みセットリストから集計。同一公演内で複数回披露された場合も、披露回数分をカウントします。複数メンバー名義の披露は、該当する各メンバーに1回ずつ集計。RAY名義の披露は個人へ配分しません。持ち曲一覧に含まれるOvertureも集計対象。DJ・SE・MC・曲名／出演名義が空欄の記録・延期／中止公演は対象外。表記違い・別アレンジは自動統合していません。</p>';
const statisticsBack='<p><a class="archive-return" href="statistics-preview.html">統計へ戻る</a></p>';
const statTime=date=>{const m=String(date).match(/^(\d{4})\/(\d{1,2})\/(\d{1,2}) (\d{1,2}):(\d{2})(?::(\d{2}))?$/);return m?Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0)):NaN;};
const statTimeLabel=t=>new Date(t).toISOString().slice(0,16).replaceAll('-','/').replace('T',' ');
function statTimeline(list){
 const bySong=new Map();
 for(const {event,song} of list){const t=statTime(event.date);if(!Number.isFinite(t))continue;if(!bySong.has(song))bySong.set(song,new Map());const times=bySong.get(song);times.set(t,(times.get(t)||0)+1);}
 return [...bySong].sort(([a],[b])=>a.localeCompare(b,'ja')).map(([song,times],i)=>{let total=0;const points=[...times].sort((a,b)=>a[0]-b[0]).map(([time,n])=>[time,total+=n]);return {song,color:'hsl('+Math.round(i*137.508%360)+' 65% '+(34+i%3*9)+'%)',points,total};});
}
function statCountAt(points,t){let lo=0,hi=points.length;while(lo<hi){const m=(lo+hi)>>1;if(points[m][0]<=t)lo=m+1;else hi=m;}return lo?points[lo-1][1]:0;}
function chartModel(list){
 const series=statTimeline(list);if(!series.length)return null;
 const dates=[...new Set(series.flatMap(s=>s.points.map(p=>p[0])))].sort((a,b)=>a-b),positions=new Map(dates.map((t,i)=>[t,i+1])),rawMax=Math.max(...series.map(s=>s.total)),step=Math.max(1,Math.ceil(rawMax/5)),max=Math.ceil(rawMax/step)*step;
 // The x coordinate is the ordinal of the performance, not elapsed clock time.
 const x=i=>68+906*i/dates.length,y=n=>355-335*n/max;
 return {series,dates,positions,step,max,x,y};
}
function statLinePoints(s,m){
 // Omit only redundant collinear points. Each event still has an exact cumulative value.
 const points=[[0,0]];let previousIndex=0,previousCount=0;
 for(const [t,n] of s.points){const i=m.positions.get(t);if(i-1>previousIndex)points.push([i-1,previousCount]);points.push([i,n]);previousIndex=i;previousCount=n;}
 if(previousIndex<m.dates.length)points.push([m.dates.length,previousCount]);return points;
}
function renderStatChart(list){
 const m=chartModel(list);if(!m)return '';const {series,dates,step,max,x,y}=m;
 let grid='';for(let n=0;n<=max;n+=step)grid+='<line x1="68" x2="974" y1="'+y(n)+'" y2="'+y(n)+'"/><text x="59" y="'+(y(n)+4)+'" text-anchor="end">'+n+'</text>';
 grid+='<text x="59" y="381" text-anchor="end">起点</text>';
 const ticks=[...new Set(Array.from({length:5},(_,i)=>Math.round(1+(dates.length-1)*i/4)))];
 for(const i of ticks){const label=statTimeLabel(dates[i-1]).split(' '),anchor=i===dates.length?'end':i===1?'start':'middle';grid+='<line x1="'+x(i)+'" x2="'+x(i)+'" y1="355" y2="363"/><text x="'+x(i)+'" y="382" text-anchor="'+anchor+'">'+label[0]+'<tspan x="'+x(i)+'" dy="19">'+label[1]+'</tspan></text>';}
 const paths=series.map((s,i)=>'<path id="stat-line-'+i+'" d="'+statLinePoints(s,m).map(([index,n],j)=>(j?'L':'M')+x(index).toFixed(3)+','+y(n).toFixed(3)).join(' ')+'" stroke="'+s.color+'" fill="none" vector-effect="non-scaling-stroke"/>').join('');
 return '<section class="content-section stat-chart"><h2>楽曲別の累積披露回数</h2><p class="reading">公演の開演日時を等間隔に並べ、各公演時点の累積回数を直線で結んでいます。カーソルを合わせるかタップすると、最も近い公演日時の回数を確認できます。</p><label for="stat-song-select">楽曲を選択して強調表示</label><select id="stat-song-select"><option value="">すべての楽曲</option>'+series.map((s,i)=>'<option value="'+i+'">'+esc(s.song)+'</option>').join('')+'</select><div id="stat-chart-readout" class="stat-chart-readout" aria-live="polite">グラフを操作すると披露回数を表示します。</div><svg id="stat-chart-svg" viewBox="0 0 1000 440" role="img" aria-label="楽曲別の累積披露回数。横軸は開演日時の順番、縦軸は披露回数、起点は0回。"><g class="stat-chart-grid">'+grid+'</g><g class="stat-chart-lines">'+paths+'</g><line id="stat-chart-cursor" x1="68" x2="68" y1="20" y2="355" stroke="#777" stroke-dasharray="4 4" visibility="hidden"/><circle id="stat-chart-point" cx="68" cy="355" r="4" stroke="#fff" stroke-width="1.5" visibility="hidden"/><text x="520" y="432" text-anchor="middle">開演日時（公演順）</text><text x="15" y="188" text-anchor="middle" transform="rotate(-90 15 188)">披露回数</text></svg><label for="stat-date-slider">開演日時を選択</label><input id="stat-date-slider" type="range" min="0" max="'+dates.length+'" value="0" step="1"></section>';
}
function attachStatChart(list){
 const m=chartModel(list);if(!m)return;const {series,dates,max,x,y}=m;
 const svg=document.querySelector('#stat-chart-svg'),select=document.querySelector('#stat-song-select'),slider=document.querySelector('#stat-date-slider'),readout=document.querySelector('#stat-chart-readout'),cursor=document.querySelector('#stat-chart-cursor'),point=document.querySelector('#stat-chart-point'),lines=series.map((s,i)=>document.querySelector('#stat-line-'+i));
 let last=0,lastY=max;
 function show(index,level){last=index;lastY=level;const t=index?dates[index-1]:-Infinity,selected=select.value?Number(select.value):-1,values=series.map((s,i)=>({s,i,n:statCountAt(s.points,t)})),active=selected>=0?values[selected]:values.reduce((a,b)=>Math.abs(b.n-level)<Math.abs(a.n-level)?b:a);
  slider.value=String(index);cursor.setAttribute('x1',x(index));cursor.setAttribute('x2',x(index));cursor.setAttribute('visibility','visible');point.setAttribute('cx',x(index));point.setAttribute('cy',y(active.n));point.setAttribute('fill',active.s.color);point.setAttribute('visibility','visible');readout.textContent=(index?statTimeLabel(t):'起点（披露前）')+' ｜ '+active.s.song+'：'+active.n+'回';
  lines.forEach((line,i)=>{line.style.opacity=selected<0||selected===i?'0.85':'0.12';line.style.strokeWidth=active.i===i?'3':'1.3';});
 }
 function pointer(e){const r=svg.getBoundingClientRect(),scale=Math.min(r.width/1000,r.height/440),xx=(e.clientX-r.left-(r.width-1000*scale)/2)/scale,yy=(e.clientY-r.top-(r.height-440*scale)/2)/scale;if(!Number.isFinite(xx)||xx<68||xx>974||yy<20||yy>355)return;show(Math.round((xx-68)/906*dates.length),max*(355-yy)/335);}
 svg.addEventListener('pointermove',pointer);svg.addEventListener('pointerdown',pointer);
 select.addEventListener('change',()=>show(last,lastY));slider.addEventListener('input',()=>show(Number(slider.value),lastY));
}
if(view){
 document.querySelector('#statistics-breadcrumb').innerHTML='<a href="home-preview.html">トップ</a><span>／</span><a href="statistics-preview.html">統計</a><span>／</span><span>セットリスト統計</span>';
 document.querySelector('#page-title').textContent='セットリスト統計';
 document.title='セットリスト統計 — RAY_Archives';
}
if(!view){
 root.innerHTML='<p class="intro-description">RAYおよびメンバーの活動記録に基づく統計情報を掲載しています。</p><div class="directory-list">'+link(statUrl('setlist'),'セットリスト統計')+'</div>';
}else if(view==='setlist'){
 root.innerHTML=statisticsBack+note+section('全期間の楽曲別披露回数',artists.map(a=>link(statUrl('count',a),a)))+section('体制別の楽曲別披露回数（RAY）',lineups.map((l,i)=>link(statUrl('count','RAY','',String(i)),l.start.replaceAll('-','/')+' 〜 '+(l.end?l.end.replaceAll('-','/'):'現在')+'｜'+statArtist(l.members))))+section('楽曲別の最終披露日',artists.map(a=>link(statUrl('last',a),a)))+statisticsBack;
}else if(['count','last'].includes(view)&&artists.includes(artist)&&!year&&(lineup===''||view==='count'&&/^\d+$/.test(lineup)&&lineups[Number(lineup)]&&artist==='RAY')){
 const list=entries.filter(x=>x.artist===artist&&(lineup===''||statLineup(x.event,x.track)===Number(lineup)));
 const grouped=new Map();for(const {event,song} of list){let x=grouped.get(song);if(!x){x={song,count:0,last:''};grouped.set(song,x)}x.count++;if(event.date>x.last)x.last=event.date;}
 const rows=[...grouped.values()].sort((a,b)=>(view==='last'?b.last.localeCompare(a.last):b.count-a.count)||a.song.localeCompare(b.song,'ja'));
 const period=lineup!==''?lineups[Number(lineup)].start.replaceAll('-','/')+' 〜 '+(lineups[Number(lineup)].end.replaceAll('-','/')||'現在'):'全期間';
 document.querySelector('#page-title').textContent=artist+'｜'+period+'｜'+(view==='last'?'最終披露日':'楽曲別披露回数');
 root.innerHTML=back+note+'<p class="reading">'+rows.length+'曲・延べ'+list.length+'回</p>'+(view==='count'?renderStatChart(list):'')+'<div class="stat-head'+(view==='count'?' stat-head-linked':'')+'"><span>楽曲名</span><span>披露回数</span><span>最終披露日</span>'+(view==='count'?'<span>披露イベント</span>':'')+'</div><div class="list-rows">'+rows.map(x=>'<div class="stat-row'+(view==='count'?' stat-row-linked':'')+'"><span class="song-name">'+esc(x.song)+'</span><span class="stat-number">'+x.count+'回</span><time>'+esc(dateText(x.last))+'</time>'+(view==='count'?'<a class="stat-event-link" href="'+esc(songEventsUrl(artist,x.song,'',lineup,'statistics'))+'">披露されたイベント一覧を開く</a>':'')+'</div>').join('')+'</div>'+(!rows.length?'<p class="reading">登録済みの披露記録はありません。</p>':'')+back;
 if(view==='count')attachStatChart(list);
}else root.innerHTML=back+'<p>該当する一覧がありません。</p>';
