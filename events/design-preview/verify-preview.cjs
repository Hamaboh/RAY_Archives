#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
process.chdir(__dirname);
function run(page,search=''){
 const html=fs.readFileSync(page,'utf8'),nodes={},windowEvents={};let entries=[{url:'https://example.test/'+page+search,state:null}],at=0;
 const location={get href(){return entries[at].url},get search(){return new URL(this.href).search}};
 const history={get state(){return entries[at].state},pushState(state,_,url){entries.splice(at+1);entries.push({url:String(url),state});at++},replaceState(state,_,url){entries[at]={url:String(url),state}},back(){if(at>0){at--;windowEvents.popstate?.()}},forward(){if(at+1<entries.length){at++;windowEvents.popstate?.()}}};
 function node(selector){return nodes[selector]??={innerHTML:'',textContent:'',hidden:false,open:false,style:{},events:{},classList:{add(){},remove(){},toggle(){}},addEventListener(type,cb){this.events[type]=cb},showModal(){this.open=true},close(){this.open=false;this.events.close?.()},focus(){},scrollIntoView(){},attributes:{},getAttribute(name){return this.attributes[name]??null},removeAttribute(name){delete this.attributes[name]},setAttribute(name,value){this.attributes[name]=String(value)},append(){},select(){},getBoundingClientRect(){return {top:0,left:0,right:500,bottom:500}}};}
 const document={querySelector:node,querySelectorAll:()=>[],body:node('body'),documentElement:node('html'),createElement:node};document.documentElement.clientWidth=980;
 const window={scrollX:0,scrollY:200,innerWidth:1000,scrollTo(x,y){this.scrollX=x;this.scrollY=y},addEventListener(type,cb){windowEvents[type]=cb}};
 const ctx=vm.createContext({document,window,history,location,URL,URLSearchParams,getComputedStyle:()=>({paddingRight:'0'}),navigator:{clipboard:{async writeText(v){ctx.copied=v}}}});
 for(const m of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g))vm.runInContext(m[1]?fs.readFileSync(m[1],'utf8'):m[2],ctx,{filename:m[1]||page});
 return {nodes,ctx,location,history,window,eval:s=>vm.runInContext(s,ctx)};
}
const count=(str,regexp)=>[...str.matchAll(regexp)].length;
(async()=>{
 let files=0,links=0;for(const f of fs.readdirSync('.')){if(f.endsWith('.js')||f.endsWith('.cjs')){new vm.Script(fs.readFileSync(f,'utf8').replace(/^#!.*\n/,''),{filename:f});files++;}if(!f.endsWith('.html'))continue;const h=fs.readFileSync(f,'utf8');for(const [,dest] of h.matchAll(/(?:href|src)="([^"#?]+)(?:[^"\n]*)"/g)){if(/^(https?:|mailto:|data:|javascript:)/.test(dest)||dest.includes('${')||dest.includes("'"))continue;assert.ok(fs.existsSync(dest),f+': '+dest);links++;}}
 const stats=run('statistics-preview.html');const summary=stats.eval(`({events:RAY_EVENT_DATA.length,tracks:RAY_EVENT_DATA.reduce((s,e)=>s+e.tracks.length,0),total:entries.length,ray:entries.filter(x=>x.artist==='RAY').length,artists:artists.length,over:entries.filter(x=>x.song==='Overture').length,rayOver:entries.filter(x=>x.artist==='RAY'&&x.song==='Overture').length,unassigned:entries.filter(x=>x.artist==='RAY'&&statLineup(x.event,x.track)<0).length,lineupCounts:lineups.map((l,i)=>entries.filter(x=>statLineup(x.event,x.track)===i).length),excludedNonMusic:entries.filter(x=>/^(?:SE|MC)$/i.test(x.song)||/^DJ/i.test(x.track.form)).length,allIds:new Set(RAY_EVENT_DATA.map(e=>e.id)).size})`);
 assert.ok(stats.eval('entries.every(x=>repertoireTitles.has(x.song))'));
 assert.deepEqual(JSON.parse(stats.eval(`JSON.stringify((()=>{
  const song=RAY_SONG_DATA.find(r=>r[1]==='Overture')[1], track={artist:'RAY',song,form:'RAY'};
  return collectStatEntries([{tracks:[track,{...track},{...track,song:'__NOT_IN_REPERTOIRE__'}]}]).map(x=>x.song);
 })())`)),['Overture','Overture']);
 assert.equal(summary.excludedNonMusic,0);assert.ok(summary.over>0);assert.equal(summary.events,summary.allIds);assert.equal(summary.lineupCounts.reduce((a,b)=>a+b,0)+summary.unassigned,summary.ray);assert.equal(summary.unassigned,0);
 const overture=run('modal-preview.html','?view=song&artist=RAY&song=Overture');assert.ok(overture.eval('events.length')>0);assert.equal(overture.eval("events.reduce((n,e)=>n+e.tracks.filter(t=>statMatches(e,t,'RAY','Overture')).length,0)"),summary.rayOver);
 // Manual category/series entry: no title-based inference; only explicitly agreed display inclusions.
 const classification=run('modal-preview.html','?view=all');
 assert.ok(classification.eval('RAY_PROFILE_DATA.profiles.every(r=>r.length<=7)'), 'Unapproved profile notes must not enter client data');
 assert.ok(classification.eval('RAY_EVENT_DATA.every(e=>!Object.hasOwn(e,\'notes\')&&!Object.hasOwn(e,\'remarks\'))'), 'Unapproved event notes must not enter client data');
 const classificationResult=classification.eval(`(()=>{
  const base={id:'TEST',title:'PREDAWN ワンマン 生誕 オフ会',category:'',series:'',postponed:false,cancelled:false,tracks:[],performers:'RAY'};
  const cases=[['RAY大塚主催',[0,1]],['ワンマンライブ',[2,3]],['生誕イベント',[0,6]],['オフ会イベント',[0,9]],['2マンライブ, トークイベント',[4,11]],['',[]]];
  const cats=e=>categories.slice(0,13).map((_,i)=>i).filter(i=>getCollection('category-'+i).accept(e));
  const seriesIds=e=>series.map((_,i)=>i).filter(i=>getCollection('series-'+i).accept(e));
  return {cases:cases.map(([category,expected])=>({category,expected,actual:cats({...base,category})})),
  noInference:seriesIds(base),multiple:seriesIds({...base,series:'PREDAWN, Total Feedback'}),
  cancelled:cats({...base,cancelled:true,category:'主催, ワンマンライブ'}),postponed:seriesIds({...base,postponed:true,series:'PREDAWN'}),
  statuses:[getCollection('status').accept(base),getCollection('status').accept({...base,cancelled:true}),getCollection('status').accept({...base,postponed:true})]};
 })()`);
 const local=JSON.parse(JSON.stringify(classificationResult));
 for(const c of local.cases)assert.deepEqual(c.actual,c.expected,c.category);
 assert.deepEqual(local.noInference,[]);assert.deepEqual(local.multiple,[0,1]);assert.deepEqual(local.cancelled,[]);assert.deepEqual(local.postponed,[]);assert.deepEqual(local.statuses,[false,true,true]);
 // Category-specific layouts preserve every accepted event and do not change manual flags.
 for(const [id,mode] of [[1,'year'],[3,'flat'],[4,'collaboration'],[5,'collaboration'],[6,'year']]){
  const page=run('modal-preview.html','?view=category-'+id),html=page.nodes['#sample-list'].innerHTML;
  assert.equal(count(html,/data-event="/g),page.eval('events.length'));
  assert.equal(count(html,/class="month-heading"/g),0,'category '+id+' must have no month headings');
  assert.equal(count(html,/id="event-year-/g),mode==='year'?page.eval('new Set(events.map(e=>e.date.slice(0,4))).size'):0);
  if(mode==='flat')assert.equal(count(html,/class="year-heading"/g),0);
  if(mode==='collaboration'){
   assert.equal(count(html,/<details class="collaboration-group">/g),page.eval('collaborationGroups(events).length'));
   assert.equal(count(html,/<details class="collaboration-group" open/g),0);
   assert.equal(count(html,/class="collaboration-count"/g),page.eval('collaborationGroups(events).length'));
   assert.equal([...html.matchAll(/class="collaboration-count">(\d+)公演/g)].reduce((sum,m)=>sum+Number(m[1]),0),page.eval('events.length'));
   assert.ok(html.includes('id="expand-collaborations"')&&html.includes('id="collapse-collaborations"'));
   assert.ok(page.eval('collaborationGroups(events).every(g=>g.rows.every((e,i)=>i===0||dateKey(g.rows[i-1].date)<=dateKey(e.date)))'));
  }
 }
 assert.ok(classification.eval("collaborationGroups([{performers:'RAY',guests:'Mirror,Mirror, airattic'},{performers:'RAY',guests:'airattic, Mirror,Mirror'}]).length===1"));
 assert.ok(classification.eval("collaborationGroups([{performers:'RAY',guests:'Mirror,Mirror, airattic'}])[0].label==='RAY × Mirror,Mirror × airattic'"));
 // All approved aliases must merge with an already-canonical event, even with reversed guest order.
 for(const [category,expectedCount] of [['category-4',8],['category-5',15]]){
  const page=run('modal-preview.html','?view='+category);
  assert.equal(page.eval('collaborationHeadingOverrides[view].length'),expectedCount);
  assert.ok(page.eval(`collaborationHeadingOverrides[view].every(([source,target])=>{
   const make=(label,reverse=false)=>{const [performers,guests]=headingParts(label);return {performers:performers.join(', '),guests:(reverse?[...guests].reverse():guests).join(', ')}};
   const rows=[make(target,true),make(source),make(target)],groups=collaborationGroups(rows);
   return groups.length===1&&groups[0].label===target&&groups[0].rows.length===3&&groups[0].rows[1]===rows[1];
  })`));
  assert.ok(page.eval(`collaborationHeadingOverrides[view].every(([source])=>!collaborationGroups(events).some(g=>g.label===source))`));
 }
 // Special-set data is marker-only; multi-form entries appear independently, including aliases.
 const special=run('modal-preview.html','?view=category-7'),specialHtml=special.nodes['#sample-list'].innerHTML;
 assert.equal(count(specialHtml,/class="month-heading"/g),0);
 assert.equal(count(specialHtml,/id="event-year-/g),0);
 assert.ok(special.eval(`JSON.stringify(parseSpecialSetNotes('非公開の備考\\n【特殊セット】RAY Acoustic Set（RAY × 大黒メロンちゃん）\\n【特殊セット】RAY Acoustic Set, RAY BAND SET\\n【特殊セット】Noise(BoB).／月海まお NOISE SET\\n【特殊セット】DJ紬実詩 / DJ酸辣湯麺\\n【その他】非公開'))===JSON.stringify(['RAY Acoustic Set','RAY BAND SET','月海まお NOISE SET／Noise(BoB).','DJ紬実詩／DJ酸辣湯麺'])`));
 assert.ok(special.eval("JSON.stringify(normalizeSpecialSetNames('RAYPHEX TWIN（RAY IDM SET）, RAYPHEX TWIN, RAY Acoustic Set（RAY × 大黒メロンちゃん）'))===JSON.stringify(['RAYPHEX TWIN（RAY IDM SET）','RAY Acoustic Set'])"));
 assert.ok(special.eval(`(()=>{const e={id:'TEST',performers:'RAY, 月海まお',tracks:[],specialSets:['RAY Acoustic Set','月海まお NOISE SET／Noise(BoB).']};const g=specialSetGroups([e]);return g.length===2&&g[0].artist==='RAY'&&g[1].artist==='月海まお'&&g.every(a=>a.groups[0].rows[0]===e)})()`));
 assert.equal(count(specialHtml,/data-event="/g),special.eval('events.reduce((n,e)=>n+Math.max(1,new Set(e.specialSets||[]).size),0)'));
 assert.equal(count(specialHtml,/<details class="collaboration-group">/g),special.eval('specialSetGroups(events).reduce((n,a)=>n+a.groups.length,0)'));
 assert.ok(special.eval('specialSetGroups(events).flatMap(a=>a.groups).every(g=>g.rows.every((e,i)=>i===0||dateKey(g.rows[i-1].date)<=dateKey(e.date)))'));

 // Event-list view rules, public marker extraction, and preservation across grouping.
 for(let i=0;i<=20;i++){
  if(i===19||i===1)continue;
  const page=run('modal-preview.html','?view=series-'+i),html=page.nodes['#sample-list'].innerHTML;
  assert.equal(count(html,/data-event="/g),page.eval('events.length'),'series '+i);
  assert.equal(count(html,/class="month-heading"/g),0);
  if(i!==3)assert.equal(count(html,/id="event-year-/g),0);
 }
 for(const search of ['?view=category-12&mode=year','?view=category-12&mode=region','?view=series-1&mode=live','?view=series-1&mode=talk']){
  const page=run('modal-preview.html',search),html=page.nodes['#sample-list'].innerHTML;
  assert.ok(html.includes('class="event-view-switch"'));
  assert.equal(count(html,/aria-current="true"/g),1);
  assert.equal(count(html,/data-event="/g),page.eval('events.length'));
  assert.equal(count(html,/class="month-heading"/g),0);
 }
 assert.ok(classification.eval("JSON.stringify(parseReleaseNotes('【リリース音源】A（B）,\\n【リリース音源】C\\n【その他】private'))===JSON.stringify(['A（B）','C'])"));
 assert.ok(classification.eval("JSON.stringify(parseFeedbackNotes('【Total Feedback】ライブ,\\n【Total Feedback】トーク'))===JSON.stringify(['ライブ','トーク'])"));
 assert.ok(classification.eval("eventSubtitle({performers:'内山結愛',guests:'大坪ケムタ, 中村ソゼ（めろん畑a go go）'},'series-7')==='内山結愛 × 中村ソゼ（めろん畑a go go）'"));
 assert.ok(classification.eval("eventSubtitle({performers:'RAY, 内山結愛',guests:'airattic, A（airattic）'},'series-6')==='RAY × airattic'"));
 assert.ok(classification.eval("JSON.stringify(eventNames('A（B, C）, Mirror,Mirror, D,'))===JSON.stringify(['A（B, C）','Mirror,Mirror','D'])"));
 assert.ok(classification.eval("noMyWayGroup({title:'NO MY WAY //Another axis'})===noMyWayLabels[1]"));
 assert.ok(classification.eval("ikeshibuGroup({title:'シューゲイズ・ギターサウド・ガイドライン'})===ikeshibuLabels[1]"));
 assert.ok(classification.eval("ikeshibuGroup({title:'RAY×イケシブ presents「SHOEGAZE BEER」リリース記念スペシャル・インストアイベント'})===ikeshibuLabels[3]"));
 const formMarkup=classification.eval(`setlistMarkup([{artist:'RAY',form:'RAY',type:'本編',order:'1',song:'A'},{artist:'RAY',form:'RAY BAND SET',type:'本編',order:'2',song:'B'},{artist:'琴山しずく',form:'琴山しずく弾き語り',type:'本編',order:'3',song:'C'}])`);
 assert.equal(count(formMarkup,/class="track-artist"/g),3);
 assert.ok(formMarkup.includes('class="track-artist">RAY BAND SET</span>')&&formMarkup.includes('class="track-artist">琴山しずく弾き語り</span>'));
 assert.ok(classification.eval(`setlistMarkup([{artist:'RAY',form:'RAY',type:'本編',order:'1',song:'A'}])`).includes('class="track-artist">RAY</span>'));
 const releases=run('modal-preview.html','?view=category-8');
 assert.equal(count(releases.nodes['#sample-list'].innerHTML,/data-event="/g),releases.eval('events.reduce((n,e)=>n+Math.max(1,new Set(e.releaseTitles||[]).size),0)'));

 // Group setlists by the registered performance type, regardless of the artist or form.
 const moment=classification.eval(`RAY_EVENT_DATA.find(e=>e.title==='RAY2周年ワンマンライブ「moment」'&&e.date.startsWith('2021/07/03'))`);
 assert.ok(moment);
 const momentSetlist=classification.eval(`setlistMarkup(RAY_EVENT_DATA.find(e=>e.id===${JSON.stringify(moment.id)}).tracks)`);
 assert.equal(count(momentSetlist,/<h4>2\. 本編 - ソロパート<\/h4>/g),1);
 const solo=momentSetlist.split('<h4>2. 本編 - ソロパート</h4>')[1].split('</section>')[0];
 assert.equal(count(solo,/<li>/g),4);
 for(const artist of ['内山結愛','甲斐莉乃','月日','琴山しずく'])assert.ok(solo.includes('class="track-artist">'+artist+'</span>'));
 assert.equal(count(momentSetlist,/<li>/g),moment.tracks.length);
 assert.equal(count(momentSetlist,/class="track-artist"/g),moment.tracks.length);
 const legacy=classification.eval(`(()=>{
  const normalized=e=>String(e.date).replaceAll('/','-').replace(/ (\\d):/,' 0$1:').replace(' ','T').slice(0,16);
  const source=RAY_EVENT_DATA.find(e=>e.id==='E000368'),key='date-'+normalized(source);
  return {key,actual:RAY_EVENT_DATA.filter(getCollection(key).accept).map(e=>e.id),expected:RAY_EVENT_DATA.filter(e=>!e.postponed&&!e.cancelled&&normalized(e)===normalized(source)).map(e=>e.id)};
 })()`);
 const legacyLocal=JSON.parse(JSON.stringify(legacy));assert.deepEqual(legacyLocal.actual,legacyLocal.expected);assert.ok(legacyLocal.actual.includes('E000368'));
 const index=run('index.html');assert.ok(index.nodes['#years'].innerHTML.includes('year-2026'));assert.equal(count(index.nodes['#lineup-links'].innerHTML,/data-collection=/g),summary.lineupCounts.length);
 const pending=classification.eval('categories.filter(isCategoryPending).length');assert.equal(count(index.nodes['#category-links'].innerHTML,/class="directory-status"/g),pending);
 assert.ok(index.nodes['#series-links'].innerHTML.includes('GLOWING UP!!'));
 assert.ok(index.nodes['#series-links'].innerHTML.endsWith('<span>その他重要イベント</span></a>'));
 assert.ok(index.nodes['#series-links'].innerHTML.includes('view=series-19'));
 assert.ok(fs.readFileSync('index.html','utf8').includes('カテゴリー別や企画別のイベント一覧は今後も追加予定'));
 const shared=run('modal-preview.html','?view=event&id=E000368&event=E000368');assert.equal(shared.nodes['#event-dialog'].open,true);assert.ok(shared.nodes['#modal-content'].innerHTML.includes('白川さやか卒業公演'));await shared.nodes['#share-event'].events.click();assert.ok(shared.ctx.copied.includes('event=E000368'));shared.nodes['#close-modal'].events.click();assert.equal(shared.nodes['#event-dialog'].open,false);assert.ok(!new URL(shared.location.href).searchParams.has('event'));
 const listed=run('modal-preview.html','?view=year-2021');listed.eval("openEvent(eventsById.get('E000368'),document.querySelector('button[data-event=E000368]'))");assert.ok(listed.nodes['#event-dialog'].open);assert.equal(new URL(listed.location.href).searchParams.get('event'),'E000368');listed.history.back();assert.equal(listed.nodes['#event-dialog'].open,false);assert.equal(listed.window.scrollY,200);listed.history.forward();assert.equal(listed.nodes['#event-dialog'].open,true);listed.nodes['#close-modal'].events.click();assert.equal(listed.nodes['#event-dialog'].open,false);assert.equal(new URL(listed.location.href).searchParams.get('view'),'year-2021');assert.ok(!new URL(listed.location.href).searchParams.has('event'));
 assert.ok(!shared.nodes['#modal-content'].innerHTML.includes('未登録'));
 assert.ok(shared.nodes['#modal-content'].innerHTML.includes('該当イベントの告知投稿へ移動する'));
 const noTracks=classification.eval("events.find(e=>!e.tracks.length).id");
 classification.eval("openEvent(eventsById.get("+JSON.stringify(noTracks)+"),null)");
 assert.ok(!classification.nodes['#modal-content'].innerHTML.includes('id="setlist-title"'));
 assert.equal(classification.nodes['#event-dialog'].getAttribute('data-columns'),'one');
 classification.nodes['#event-dialog'].close();
 classification.eval("openEvent(events.find(e=>e.tracks.some(t=>hasValue(t.song))),null)");
 assert.equal(classification.nodes['#event-dialog'].getAttribute('data-columns'),'two');
 assert.ok(classification.nodes['#modal-content'].innerHTML.includes('id="setlist-title"'));
 classification.nodes['#event-dialog'].close();
 classification.eval("openEvent(eventsById.get("+JSON.stringify(noTracks)+"),null)");
 assert.equal(classification.nodes['#event-dialog'].getAttribute('data-columns'),'one');
 assert.ok(!classification.nodes['#modal-content'].innerHTML.includes('未登録'));
 const invalid=run('modal-preview.html','?view=all&event=NOT_FOUND');assert.equal(invalid.nodes['#event-dialog'].open,false);assert.ok(!new URL(invalid.location.href).searchParams.has('event'));
 const historyHtml=fs.readFileSync('history-preview.html','utf8');assert.ok(historyHtml.includes('history-preview.js'));const historyPage=run('history-preview.html');assert.equal(historyPage.eval('historyChapters.length'),8);assert.equal(count(historyPage.nodes['#history-content'].innerHTML,/data-history-event=/g),historyPage.eval('historyEvents.filter(e=>!Object.hasOwn(historyManualSummaries,historyDate(e.date).slice(0,4))).length'));assert.equal(count(historyPage.nodes['#history-content'].innerHTML,/data-history-release=/g),historyPage.eval('historyDiscs.filter(r=>!Object.hasOwn(historyManualSummaries,historyDate(r[0]).slice(0,4))).length'));assert.equal(count(historyPage.nodes['#history-content'].innerHTML,/data-history-notice=/g),historyPage.eval('historyNotices.filter(r=>!Object.hasOwn(historyManualSummaries,historyDate(r[0]).slice(0,4))).length'));assert.ok(!historyPage.nodes['#history-content'].innerHTML.includes('<details'));assert.ok(historyPage.nodes['#history-content'].innerHTML.includes('data-history-notice='));const manual2019=historyPage.nodes['#history-content'].innerHTML.split('id="history-2019"')[1].split('</section>')[0];assert.equal(count(manual2019,/<p>/g),historyPage.eval('historyChapters.find(c=>c[0]==="2019")[2].length'));assert.equal(count(manual2019,/<li>/g),historyPage.eval('historyManualSummaries["2019"].length'));assert.ok(manual2019.includes('2019年まとめ'));assert.ok(!manual2019.includes('data-history-event='));
 for(const [name,constant,selector,re] of [['media','RAY_MEDIA_DATA','#record-list',/data-record="/g],['goods','RAY_GOODS_DATA','#record-list',/data-record="/g],['projects','RAY_COLLECTIONS_DATA','#project-list',/class="surface project-card"/g]]){const p=run(name+'-preview.html','?view=all');assert.equal(count(p.nodes[selector].innerHTML,re),p.eval(constant+'.length'));}
 for(const name of ['profile','forms','songs','limited','lineup-songs','home','music']){
 const p=run(name+'-preview.html');for(const v of Object.values(p.nodes))assert.ok(!v.innerHTML.includes('未登録'),name);
 }
 const limited=run('limited-preview.html');
 assert.equal(count(limited.nodes['#record-list'].innerHTML,/data-record="/g),limited.eval('rows.filter(r=>String(r[3]??"").trim()).length'));
 assert.equal(limited.eval('rows.length'),limited.eval('RAY_LIMITED_DATA.filter(r=>!isRepertoireException(r)).length'));
 assert.ok(limited.eval("isRepertoireException(['','','','test（T.M.P Remix）'])"));
 assert.ok(limited.eval("isRepertoireException(['','','','maboroshi（ピューパ!! cover Produced by RAY）'])"));
 assert.ok(!limited.eval("isRepertoireException(['','','','test（other Remix）'])"));
 assert.ok(!limited.nodes['#record-list'].innerHTML.includes('T.M.P Remix'));
 const statMenu=run('statistics-preview.html'),setlistStats=run('statistics-preview.html','?view=setlist'),legacyStats=run('statistics-preview.html','?view=count&artist=RAY');
 assert.ok(statMenu.nodes['#statistics-content'].innerHTML.includes('statistics-preview.html?view=setlist'));
 assert.ok(!statMenu.nodes['#statistics-content'].innerHTML.includes('全期間の楽曲別披露回数'));
 assert.ok(setlistStats.nodes['#statistics-content'].innerHTML.includes('全期間の楽曲別披露回数'));
 assert.ok(legacyStats.nodes['#statistics-content'].innerHTML.includes('statistics-preview.html?view=setlist'));
 assert.ok(legacyStats.nodes['#statistics-content'].innerHTML.includes('stat-chart-svg'));
 assert.ok(legacyStats.eval("statTime('2026/01/04 9:30:00')===statTime('2026/01/04 09:30:00')"));
 assert.ok(legacyStats.eval("statTimeline(entries.filter(x=>x.artist==='RAY')).reduce((n,s)=>n+s.total,0)===entries.filter(x=>x.artist==='RAY').length"));
 assert.ok(legacyStats.eval(`(()=>{const m=chartModel([{event:{date:'2019/05/01 12:30:00'},song:'A'},{event:{date:'2019/05/01 18:30:00'},song:'B'},{event:{date:'2020/05/01 12:30:00'},song:'A'}]);return m.x(1)-m.x(0)===m.x(2)-m.x(1)&&m.x(2)-m.x(1)===m.x(3)-m.x(2)&&JSON.stringify(statLinePoints(m.series[0],m))==='[[0,0],[1,1],[2,1],[3,2]]';})()`));
 assert.ok(legacyStats.nodes['#statistics-content'].innerHTML.match(/id="stat-line-0" d="M[^"]+L/));
 assert.ok(legacyStats.eval('statCountAt([[100,2],[200,3]],99)===0&&statCountAt([[100,2],[200,3]],100)===2&&statCountAt([[100,2],[200,3]],200)===3'));
 assert.ok(count(legacyStats.nodes['#statistics-content'].innerHTML,/class="stat-row stat-row-linked"/g)>0);
 const desiredArtists=['RAY','内山結愛','甲斐莉乃','白川さやか','月日','琴山しずく','愛海','月海まお','紬実詩','春音友希','のうまらいず'];
 assert.deepEqual(JSON.parse(setlistStats.eval('JSON.stringify(artists)')),desiredArtists);
 const menuHtml=setlistStats.nodes['#statistics-content'].innerHTML;
 assert.ok(!menuHtml.includes('年別の楽曲別披露回数')&&!menuHtml.includes('披露イベント一覧'));
 assert.deepEqual([...menuHtml.matchAll(/href="statistics-preview\.html\?view=count&amp;artist=([^"&]+)"/g)].map(m=>decodeURIComponent(m[1])),desiredArtists);
 assert.deepEqual([...menuHtml.matchAll(/href="statistics-preview\.html\?view=last&amp;artist=([^"&]+)"/g)].map(m=>decodeURIComponent(m[1])),desiredArtists);
 assert.deepEqual(JSON.parse(stats.eval("JSON.stringify(statCredits('内山結愛,\\n琴山しずく｜内山結愛'))")),['内山結愛','琴山しずく']);
 assert.deepEqual(JSON.parse(stats.eval("JSON.stringify(statCredits('RAY'))")),['RAY']);
 assert.ok(stats.eval("RAY_EVENT_DATA.some(e=>e.tracks.some(t=>statEligible(e,t)&&statCredits(t.artist).length>1))"));
 for(const a of desiredArtists){
  const countPage=run('statistics-preview.html','?view=count&artist='+encodeURIComponent(a));
  const lastPage=run('statistics-preview.html','?view=last&artist='+encodeURIComponent(a));
  const expected=countPage.eval("RAY_EVENT_DATA.reduce((n,e)=>n+e.tracks.filter(t=>statEligible(e,t)&&RAY_SONG_DATA.some(r=>statSong(r[1])===statSong(t.song))&&statArtist(t.artist).split('｜').includes(artist)).length,0)");
  assert.equal(countPage.eval('entries.filter(x=>x.artist===artist).length'),expected);
  assert.equal(lastPage.eval('entries.filter(x=>x.artist===artist).length'),expected);
  assert.ok([...lastPage.nodes['#statistics-content'].innerHTML.matchAll(/<time>(.*?)<\/time>/g)].map(m=>m[1]).every((d,i,arr)=>i===0||arr[i-1]>=d));
  assert.ok([...countPage.nodes['#statistics-content'].innerHTML.matchAll(/class="stat-number">(\d+)回/g)].map(m=>Number(m[1])).every((n,i,arr)=>i===0||arr[i-1]>=n));
  assert.equal(count(countPage.nodes['#statistics-content'].innerHTML,/class="stat-event-link"/g),count(countPage.nodes['#statistics-content'].innerHTML,/class="stat-row stat-row-linked"/g));
  assert.ok(!lastPage.nodes['#statistics-content'].innerHTML.includes('view=song'));
 }
 // The existing song list route keeps exact-credit links; statistics links include joint credits and matching lineup.
 const samples=JSON.parse(stats.eval(`JSON.stringify([entries.find(x=>x.artist==='RAY'),entries.find(x=>x.artist!=='RAY'&&statCredits(x.track.artist).length>1)].map(x=>({artist:x.artist,song:x.song})))`));
 for(const item of [...samples,{...samples[0],lineup:'0'}]){
  const p=new URLSearchParams({view:'song',artist:item.artist,song:item.song,source:'statistics'});if(item.lineup!==undefined)p.set('lineup',item.lineup);
  const eventPage=run('modal-preview.html','?'+p.toString());
  const matches=JSON.parse(stats.eval(`JSON.stringify([...new Set(entries.filter(x=>x.artist===${JSON.stringify(item.artist)}&&x.song===${JSON.stringify(item.song)}&&(${JSON.stringify(item.lineup??'')}===''||statLineup(x.event,x.track)===Number(${JSON.stringify(item.lineup??'')}))).map(x=>x.event.id))].sort())`));
  assert.deepEqual(JSON.parse(eventPage.eval('JSON.stringify(events.map(e=>e.id).sort())')),matches);
  assert.ok(eventPage.nodes['.archive-return'].getAttribute('href').includes('statistics-preview.html?view=count'));
 }
 assert.ok(run('statistics-preview.html','?view=year&year=2026').nodes['#statistics-content'].innerHTML.includes('該当する一覧がありません'));

 for(const [file,phrase] of [['songs-preview.html','裏RAY企画（2023/12/17）'],['limited-preview.html','共演者とのコラボレーション'],['music-preview.html','初披露日'],['lineup-songs-preview.html','比較できる一覧表'],['index.html','個展開催']])assert.ok(fs.readFileSync(file,'utf8').includes(phrase));
 const repertoire=run('songs-preview.html');
 assert.equal(count(repertoire.nodes['#song-list'].innerHTML,/data-song="/g),repertoire.eval('songRows.length'));
 const songSections=repertoire.nodes['#song-list'].innerHTML.split('<section class="content-section">').slice(1);
 for(const section of songSections){
  const numbers=[...section.matchAll(/class="song-number">(\d+)<\/span>/g)].map(m=>Number(m[1]));
  assert.deepEqual(numbers,Array.from({length:count(section,/data-song="/g)},(_,i)=>i+1));
  assert.ok(section.includes('class="song-count">'+numbers.length+'曲'));
 }

 assert.ok(repertoire.eval("songCredit(['','A','','','カバー','原曲提供者','','作曲者名']).includes('原曲提供者')&&!songCredit(['','A','','','カバー','原曲提供者','','作曲者名']).includes('作曲者名')"));
 assert.ok(repertoire.eval("songCredit(['','A','','','アレンジ','原曲提供者','','作曲者名']).includes('原曲提供者')"));
 assert.ok(repertoire.eval("songCredit(['','A','','','オリジナル','原曲提供者','','作曲者名']).includes('作曲者名')&&!songCredit(['','A','','','オリジナル','原曲提供者','','作曲者名']).includes('原曲提供者')"));
 assert.ok(repertoire.nodes['#song-list'].innerHTML.includes('作曲者／原曲アーティスト'));
 for(const [file,label] of [['songs-preview.html','持ち曲一覧'],['limited-preview.html','当日限定パフォーマンス楽曲'],['lineup-songs-preview.html','体制別パフォーマンス楽曲（RAY）']]){
  assert.ok(fs.readFileSync('music-preview.html','utf8').includes(label));assert.ok(fs.readFileSync(file,'utf8').includes('<h1>'+label+'</h1>'));
 }
 assert.ok(fs.readFileSync('modal-preview.html','utf8').includes('.event-label-group+.event-label-group{margin-top:36px}'));
 const forms=run('forms-preview.html');assert.equal(count(forms.nodes['#forms-list'].innerHTML,/<h3>RAY BAND SET<\/h3>/g),1);
 const profile=run('profile-preview.html');assert.ok(profile.nodes['#profile-outfits'].innerHTML.includes('outfit-row'));assert.equal(profile.eval("field('TEST','')"),'');assert.equal(profile.eval("field('TEST','未登録')"),'');assert.ok(profile.eval("field('TEST',0)").includes('0'));
 for(const [base,alias] of [['ﾐﾔﾊﾗｸﾝ','ヒニチ'],['江頭','Henry D. Pool']]){
  const args=JSON.stringify([base,alias]);
  assert.ok(profile.eval(`(([base,alias])=>{const owner=staffNameByBase.get(nameKey(base));return !!owner&&accountOwner(base)===owner&&accountOwner(base+'／'+alias)===owner})(${args})`));
 }
 assert.ok(!profile.nodes['#other-account-list'].innerHTML.includes('ﾐﾔﾊﾗｸﾝ'));
 assert.ok(!profile.nodes['#other-account-list'].innerHTML.includes('江頭'));
 assert.ok(!profile.nodes['#other-account-list'].innerHTML.includes('のうまらいず'));
 assert.equal(profile.nodes['#noumaraizu-account-list'].innerHTML.includes('Twitter/X'),profile.eval('accountsByName.has("のうまらいず")'));
 assert.ok(profile.eval('data.accounts.filter(r=>staffNameByBase.has(nameKey(r[0]).split("/")[0].trim())).every(r=>accountsByName.get(accountOwner(r[0])).some(a=>a.medium===r[1]&&a.url===r[2]))'));
 const {discographyPublicRow}=require('./sync-preview.cjs');
 assert.deepEqual(discographyPublicRow(['date','title','artist','type','label','distribution','price','tracks','https://example.com/stream','https://example.com/info','bonus','private-note']),['date','title','artist','type','label','distribution','price','tracks','','','https://example.com/stream','https://example.com/info','bonus',false]);
 assert.deepEqual(discographyPublicRow(['date','title']),['date','title','','','','','','','','','','','',false]);
 const discography=run('discography-preview.html');assert.ok(discography.eval('RAY_DISCOGRAPHY_DATA.every(r=>r.length<=14)'));
 const {schemas,mediaPublicRow,filterPublicMediaRows,PUBLIC_MEDIA_CATEGORIES}=require('./sync-preview.cjs');
 assert.deepEqual(schemas.find(s=>s[0]==='メディア情報'),['メディア情報','A:I',null]);
 { // Draft events and their lists are withheld only while their ID is absent.
 const {build}=require('./sync-preview.cjs');
 const fixture=()=>({valueRanges:schemas.map(([tab,cols,header],i)=>{
  const rows=[
   [['RAY']], [['RAY','X','https://example.com']], [['2019/05/01','','','RAY','RAY']], [['2019/05/01','衣装']], [['2019/05/01','RAY','形態']], [['2019/05/01','お知らせ']],
   [['E000001','FALSE','FALSE','2019/05/01 12:30','公開公演','','会場','','','RAY','','','','',''],['','FALSE','FALSE','2019/05/02 12:30','未採番公演','','会場','','','RAY','','','','','不正な仮分類']],
   [[''],['不正な仮企画']], [['E000001','RAY','RAY','本編','1','曲'],['','RAY','RAY','本編','1','仮曲']],
   [['2019/05/01','曲']], [['2019/05/01','RAY','RAY','限定曲']],
   [['活動期間（開始）','2019/05/01'],['活動期間（終了）',''],['メンバー','RAY'],[],[],[],[],['曲','TRUE']],
   [['2019/05/01','音源']], [['発信日','タイトル','媒体','アカウント名','アーティスト','URL','開演日時','関連楽曲','カテゴリー'],['2019/05/02','映像','YouTube','RAY','RAY','https://example.com','2019/05/02 12:30','曲','ライブ動画']],
   [['発売日','グッズ名','アーティスト名','展開','価格','URL','コラボアーティスト','備考','発売開始イベント'],['2019/05/01','グッズ','RAY']],
   [['発売開始イベント']], [['2019/05/01','','プロジェクト']]
  ][i];
  return {range:"'"+tab+"'!"+cols,values:header?[header,...rows]:rows};
 })});
 const pending=fixture(),pendingResult=build(pending);
 assert.equal(pendingResult.summary.pendingEvents,1);
 assert.equal(pendingResult.summary.pendingTracks,1);
 assert.deepEqual(pendingResult.files['event-data.js'][1].map(e=>e.id),['E000001']);
 assert.equal(pendingResult.files['media-data.js'][1][0][9],undefined);
 const assigned=fixture();assigned.valueRanges[6].values[2][0]='E000002';assigned.valueRanges[6].values[2][14]='主催';assigned.valueRanges[7].values[2][0]='';assigned.valueRanges[8].values[2][0]='E000002';
 const assignedResult=build(assigned);
 assert.equal(assignedResult.summary.pendingEvents,0);assert.equal(assignedResult.summary.pendingTracks,0);
 assert.deepEqual(assignedResult.files['event-data.js'][1].map(e=>e.id),['E000001','E000002']);
 assert.equal(assignedResult.files['event-data.js'][1][1].tracks.length,1);
 assert.equal(assignedResult.files['media-data.js'][1][0][9],'E000002');
 const duplicate=fixture();duplicate.valueRanges[6].values[2][0]='E000001';assert.throws(()=>build(duplicate),/Missing or duplicate event ID/);
 const malformed=fixture();malformed.valueRanges[6].values[2][0]='invalid';assert.throws(()=>build(malformed),/Missing or duplicate event ID/);
 const orphan=fixture();orphan.valueRanges[8].values[2][0]='E999999';assert.throws(()=>build(orphan),/Unmatched setlist event ID/);
 }

 assert.deepEqual(mediaPublicRow(['date','title','medium','category','account','artist','url','not-public']),['date','title','medium','account','artist','url','category','']);
 assert.deepEqual(mediaPublicRow(['date','title','medium']),['date','title','medium','','','','','']);
 const {linkedMediaRow,eventDateKey,goodsPublicRows,normalizeMediaSource}=require('./sync-preview.cjs');
 assert.deepEqual(normalizeMediaSource([['発信日','タイトル','媒体','アカウント名','アーティスト','URL','開演日時','関連楽曲','カテゴリー'],['date','title','medium','account','artist','url','event','song','category']]),[['date','title','medium','category','account','artist','url','event','song']]);
 assert.deepEqual(normalizeMediaSource([['発信日','タイトル','媒体','アカウント名','アーティスト','URL','開演日時','カテゴリー','関連楽曲'],['date','title','medium','account','artist','url','event','category','song']]),[['date','title','medium','category','account','artist','url','event','song']]);
 const eventKey=eventDateKey('2026/1/2 9:30'),validLink=['2026/01/02','テスト','YouTube','ライブ動画','RAY','RAY','https://example.com','2026/01/02 09:30:00','曲'];
 assert.equal(linkedMediaRow(validLink,new Map([[eventKey,[{id:'E000001'}]]]))[9],'E000001');
 assert.equal(linkedMediaRow(validLink,new Map([[eventKey,[{id:'E000001'},{id:'E000002'}]]]))[9],undefined);
 const headers=['グッズ名','アーティスト名','展開','価格','URL','コラボアーティスト','備考','発売開始イベント'];
 assert.deepEqual(goodsPublicRows([['発売日（物販・店舗）','発売日（オンライン）',...headers],['2026/01/30','2026/01/02','商品','RAY','','','','','非公開','公演']]),[['2026/01/02','','商品','RAY','','','','','公演']]);
 assert.deepEqual(goodsPublicRows([['発売日',...headers],['2026/01/02','商品','RAY','','','','','非公開','公演']]),[['2026/01/02','','商品','RAY','','','','','公演']]);
 const {checkMediaAvailability}=require('./sync-preview.cjs');
 const sampleLinks=[['','','','','','https://www.youtube.com/watch?v=abcdefghijk','ライブ動画','曲'],['','','','','','https://youtu.be/abcdefghijl','"Official Music Video, 音源 など"','曲'],['','','','','','https://youtu.be/abcdefghijm','"Official Music Video, 音源 など"','曲']];
 await checkMediaAvailability(sampleLinks,async url=>({status:url.includes('abcdefghijk')?401:url.includes('abcdefghijl')?429:200,ok:url.includes('abcdefghijm')}));
 assert.equal(sampleLinks[0][8],'閲覧制限・削除・非公開等');assert.equal(sampleLinks[1][8],undefined);assert.equal(sampleLinks[2][8],undefined);
 const media=run('media-preview.html');assert.ok(media.eval('RAY_MEDIA_DATA.every(r=>r.length<=10)'));
 const menu=media.nodes['#record-list'].innerHTML;
 assert.ok(!menu.includes('すべてのメディア情報'));assert.ok(!menu.includes('アーティスト別に見る'));assert.ok(!menu.includes('発信年別に見る'));
 const sample=['date','title','medium','account','RAY','https://example.com','公開, 非公開, "Official Music Video, 音源 など"'];
 assert.deepEqual(filterPublicMediaRows([sample],[]),[]);
 assert.deepEqual(filterPublicMediaRows([sample],['公開','Official Music Video, 音源 など']),[[...sample.slice(0,6),'公開, "Official Music Video, 音源 など"']]);
 assert.deepEqual(filterPublicMediaRows([[...sample.slice(0,6),'']],['その他']),[]);
 assert.deepEqual(filterPublicMediaRows([[...sample.slice(0,6),'"公開']],['公開']),[]);
 assert.deepEqual(PUBLIC_MEDIA_CATEGORIES,['#内山結愛一日一アルバム','#内山結愛一日一アイドル','#ライヴコット','ライブ動画','Official Music Video, 音源 など','ワンマンライブ解説','名盤ディスクレビューnote','RAY3周年ワンマンライブ「works」Special Interview','Total Feedback - 配信番組 [SOME CANDY TALKING]','#内山結愛一日中ノイズ','#内山結愛一日一EMO','#内山結愛一日一邦EMO','#内山結愛一日一ブルーアルバム','#内山結愛一日一RAY','日記（内山結愛）','OTOTOY','音楽ナタリー','日記（RAY）']);
 assert.deepEqual(filterPublicMediaRows([[...sample.slice(0,6),'非公開, "#ライヴコット"']],PUBLIC_MEDIA_CATEGORIES),[[...sample.slice(0,6),'#ライヴコット']]);
 const article=['2026/01/01','記事タイトル','OTOTOY','OTOTOY','RAY, 内山結愛','https://example.com','記事'];
 assert.deepEqual(filterPublicMediaRows([article]),[[...article.slice(0,6),'OTOTOY']]);
 assert.deepEqual(filterPublicMediaRows([[...article.slice(0,2),'音楽ナタリー',...article.slice(3)]]),[[...article.slice(0,2),'音楽ナタリー',...article.slice(3,6),'音楽ナタリー']]);
 assert.deepEqual(filterPublicMediaRows([[...article.slice(0,2),'他の媒体',...article.slice(3)]]),[]);
 assert.equal(media.eval("idolPeriod(['2023/12/15'])"),'2023-2024');
 assert.equal(media.eval("idolPeriod(['2024/01/18'])"),'2023-2024');
 assert.equal(media.eval("idolPeriod(['2026/02/02'])"),'2026');
 assert.equal(media.eval("categoryArtists(['','','','','内山結愛'],'Total Feedback - 配信番組 [SOME CANDY TALKING]').join(',')"),'RAY');
 const publishedRows=JSON.parse(media.eval('JSON.stringify(rows)'));
 assert.deepEqual(filterPublicMediaRows(publishedRows,PUBLIC_MEDIA_CATEGORIES),publishedRows);
 if(!publishedRows.length){
  assert.ok(menu.includes('公開準備中'));
  for(const query of ['?view=all','?view=category&artist=RAY&key=その他','?view=artist&key=RAY','?view=year&key=2025']){
   const hidden=run('media-preview.html',query);assert.equal(count(hidden.nodes['#record-list'].innerHTML,/data-record="/g),0);assert.ok(hidden.nodes['#record-list'].innerHTML.includes('公開準備中'));
  }
 }
 const parsed=media.eval(`JSON.stringify([
 mediaCategories(''),mediaCategories('配信（ライブ）, 配信（トーク）'),
 mediaCategories('"Official Music Video, 音源 など"'),mediaCategories('その他'),mediaCategories('ライブ動画, ライブ動画'),
 rowArtists(['','','','','内山結愛, 琴山しずく']),rowArtists(['','','','','-']),
 rowArtists(['','','','','RAY, のうまらいず'])
 ])`);
 assert.deepEqual(JSON.parse(parsed),[['その他'],['配信（ライブ）','配信（トーク）'],['Official Music Video, 音源 など'],['その他'],['ライブ動画'],['内山結愛','琴山しずく'],['__other_artists__'],['RAY','のうまらいず']]);
 assert.ok(media.eval('rows.every(row=>mediaCategories(row[6]).every(category=>categoryArtists(row,category).every(artist=>artistCategories.get(artist).has(category))))'));
 const mediaGroups=JSON.parse(media.eval('JSON.stringify([...artistCategories].flatMap(([artist,categories])=>[...categories].map(category=>({artist,category,count:rows.filter(row=>categoryArtists(row,category).includes(artist)&&mediaCategories(row[6]).includes(category)).length}))))'));
 const mediaCategory=mediaGroups.find(g=>g.category!=='その他')||mediaGroups[0];
 if(mediaCategory){
  const selected=run('media-preview.html','?view=category&artist='+encodeURIComponent(mediaCategory.artist)+'&key='+encodeURIComponent(mediaCategory.category));
  assert.equal(count(selected.nodes['#record-list'].innerHTML,/data-record="/g),selected.eval('songMediaKeys.has(key)?mediaSongGroups(rows.map((row,index)=>({row,index})).filter(({row})=>categoryArtists(row,key).includes(artistParam)&&mediaCategories(row[6]).includes(key))).reduce((n,[,g])=>n+g.length,0):0')||mediaCategory.count);
  assert.ok(selected.nodes['#page-title'].textContent.includes(mediaCategory.category));
 }
 assert.deepEqual(JSON.parse(media.eval(`JSON.stringify(mediaSongGroups([{row:['2025/02/01','B','','','','','','曲A,\\n曲B'],index:1},{row:['2024/01/01','A','','','','','','曲A'],index:0},{row:['2025/01/01','不明'],index:2}]).map(([name,items])=>[name,items.map(i=>i.index)]))`)),[['曲A',[0,1]],['曲B',[1]],['その他',[2]]]);
 assert.ok(media.eval("renderMediaRecords([{row:['2025/01/01','解説'],index:0}],'ワンマンライブ解説').includes('data-record=')&&!renderMediaRecords([{row:['2025/01/01','解説'],index:0}],'ワンマンライブ解説').includes('2025年')"));
 assert.deepEqual(JSON.parse(media.eval(`JSON.stringify(['#内山結愛一日一アルバム','ライブ動画','ワンマンライブ解説','名盤ディスクレビューnote','Official Music Video, 音源 など','その他'].sort(categoryOrder))`)),['Official Music Video, 音源 など','ライブ動画','名盤ディスクレビューnote','#内山結愛一日一アルバム','ワンマンライブ解説','その他']);
 assert.ok(media.eval("mediaAvailability(['','動画（非公開）'])==='非公開'"));
 const mediaOther=run('media-preview.html','?view=category&artist=RAY&key='+encodeURIComponent('その他'));
 assert.equal(count(mediaOther.nodes['#record-list'].innerHTML,/data-record="/g),mediaOther.eval('rows.filter(row=>rowArtists(row).includes("RAY")&&mediaCategories(row[6]).includes("その他")).length'));
 const mediaYear=run('media-preview.html','?view=year&key=2025');assert.equal(count(mediaYear.nodes['#record-list'].innerHTML,/data-record="/g),mediaYear.eval('rows.filter(r=>dateKey(r[0]).startsWith("2025/")).length'));
 const mediaGroup=run('media-preview.html','?view=medium-group&key=video');assert.equal(count(mediaGroup.nodes['#record-list'].innerHTML,/data-record="/g),mediaGroup.eval('rows.filter(r=>matchesMedium(r,groupsById.get("video"))).length'));
 assert.equal(discography.eval("releaseLinkLabel('https://open.spotify.com/album/test','配信・音源')"),'サブスクリプション（Spotify）');
 assert.equal(discography.eval("releaseLinkLabel('https://linkco.re/example','配信・音源')"),'サブスクリプション（Tunecore）');
 assert.equal(discography.eval("releaseLinkLabel('https://tunecore.co.jp/example','配信・音源')"),'サブスクリプション（Tunecore）');
 assert.ok(fs.readFileSync('discography-preview.html','utf8').includes('音源購入特典'));
 assert.ok(fs.readFileSync('songs-preview.html','utf8').includes('裏RAY企画'));
 const releaseHtml=discography.nodes['#record-list'].innerHTML;
 assert.equal(count(releaseHtml,/data-record="/g),discography.eval('rows.length'));
 assert.equal(count(releaseHtml,/<span class="release-label"><span class="mobile-label">レーベル名<\/span>/g),discography.eval('rows.filter(r=>present(r[4])).length'));
 assert.ok(discography.eval("releaseRows([{row:['2026/01/01','テスト作品','RAY','Single','テストレーベル'],i:0}]).includes('テストレーベル')"));
 assert.ok(discography.eval("releaseRows([{row:['2026/01/01','テスト作品','RAY','Single',''],i:0}]).includes('class=\"release-label missing-cell\"')"));
 assert.ok(discography.nodes['#record-list'].innerHTML.includes('<h3>Single</h3>'));assert.ok(discography.nodes['#record-list'].innerHTML.includes('<h3>Album</h3>'));
 const goods=run('goods-preview.html');assert.ok(goods.eval('RAY_GOODS_DATA.every(r=>r.length<=9)'));
 console.log(JSON.stringify({syntaxFiles:files,staticLinks:links,...summary,historyChapters:count(historyHtml,/class="history-prose"/g),classification:'OK (manual flags, multiple values, approved display inclusions, cancellation)',modalSharing:'OK (mock browser history, clipboard and scroll)'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
