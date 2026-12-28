'use strict';
const members=RAY_PROFILE_DATA.profiles.filter(row=>row[2]==='メンバー').map(row=>row[0]);
const lineupDate=value=>String(value??'').replace(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/,(_,y,m,d)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'));
const lineups=RAY_PROFILE_DATA.lineups.map(([start,end,,,members])=>({start:lineupDate(start),end:lineupDate(end),members}));
const categories = ["すべての主催イベント","RAY大塚主催イベント","単独出演イベント","ワンマンライブ","2マンライブ","3マンライブ","生誕イベント","特殊セットでの出演イベント","リリースイベント","オフ会イベント","配信イベント","トークイベント","遠征イベント","延期／中止／出演キャンセルのイベント"];
const series = ["PREDAWN","Total Feedback","RAYの夏祭り","エクストロメ","ギュウ農フェス","Hearts+ presents「YOIMACHI」シリーズ","SOVA presents「Owl Nest」","内山結愛のB2BtoU","RAY presents「Neighbor?」","RAY/代代代/クロスノエシス 3WAY SPLIT『ATMOSPHERE』ALMOST TRANSPARENT","イケシブ×RAY企画","RAY presents「Relationship」","内山結愛 presents「tie in reaction」","RAY presents「Destroy the Wall」","RAY presents「RAY ◯◯ vs RAY ◯◯」","RAY × situasion presents「Past + New = Now」","RAY ASIA TOUR 2024","RAY×BELLRING少女ハート SPLIT TOUR NO MY WAY","琴山しずく presents「コットパーティー」","その他重要イベント","RAY presents「GLOWING UP!!」"];

const pendingCategories=new Set(['オフ会イベント','配信イベント','トークイベント']);
const tokens = value => String(value ?? '').split(/[,，、｜\n]+/).map(v=>v.trim()).filter(Boolean);
const isCategoryPending=name=>pendingCategories.has(name)&&!RAY_EVENT_DATA.some(e=>tokens(e.category).includes(name));
const eventArtists = event => new Set([...tokens(event.performers),...event.tracks.flatMap(track=>tokens(track.artist))]);
function categoryValues(event) {
  const values=new Set(tokens(event.category));
  if(values.has('RAY大塚主催')||values.has('生誕イベント')||values.has('オフ会イベント')) values.add('主催');
  if(values.has('ワンマンライブ')) values.add('単独出演イベント');
  return values;
}
function getCollection(key) {
  const active=e=>!e.postponed&&!e.cancelled;
  const ray=e=>eventArtists(e).has('RAY');
  if(key==='all') return {title:'すべての出演イベント',accept:active};
  if(key==='ray') return {title:'RAYのすべての出演イベント',accept:e=>active(e)&&ray(e)};
  if(key==='status') return {title:categories[13],accept:e=>!active(e)};
  // Compatibility for historical /events/?datetime=YYYY-MM-DDTHH:mm links.
  const legacy=key.match(/^date-(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})$/);
  if(legacy){
    const date=legacy[1],label=date.replaceAll('-','/').replace('T',' ');
    const matches=e=>String(e.date).replaceAll('/','-').replace(/ (\d):/,' 0$1:').replace(' ','T').slice(0,16)===date;
    return {title:label+'開演の出演イベント',accept:e=>active(e)&&matches(e),empty:'該当する開催イベントはありません。'};
  }
  let match=key.match(/^year-(\d{4})$/);
  if(match) return {title:match[1]+'年のRAYの出演イベント',accept:e=>active(e)&&ray(e)&&e.date.startsWith(match[1]+'/')};
  match=key.match(/^lineup-(\d+)$/);
  if(match && lineups[Number(match[1])]){
    const i=Number(match[1]), item=lineups[i];
    const boundaryAssignments={'E000368':[0,1],'E000430':[1,2]}; // 公演中に体制が切り替わったため両方に掲載。
    return {
      title:item.start.replaceAll('-','/')+' 〜 '+(item.end?item.end.replaceAll('-','/'):'現在')+'の出演イベント',
      subtitle:tokens(item.members).join('｜'),
      accept:e=>{
        if(!active(e)||!ray(e))return false;
        if(Object.hasOwn(boundaryAssignments,e.id))return boundaryAssignments[e.id].includes(i);
        const date=e.date.slice(0,10).replaceAll('/','-');
        const candidates=lineups.map((l,j)=>({l,j})).filter(({l})=>date>=l.start&&(!l.end||date<=l.end));
        return candidates.length===1&&candidates[0].j===i;
      },
    };
  }
  match=key.match(/^(member|category|series)-(\d+)$/);
  if(!match) return null;
  const i=Number(match[2]);
  if(match[1]==='member'&&members[i]) return {title:members[i]+'の出演イベント',accept:e=>active(e)&&eventArtists(e).has(members[i])};
  if(match[1]==='category'&&i<13) {
    const label=i===0?'主催':i===1?'RAY大塚主催':categories[i];
    const pending=isCategoryPending(categories[i]);
    return {title:categories[i],accept:e=>active(e)&&categoryValues(e).has(label),empty:pending?'準備中':'このカテゴリーのイベントはまだ登録されていません。'};
  }
  if(match[1]==='series'&&series[i]) return {title:series[i],accept:e=>active(e)&&tokens(e.series).includes(series[i]),empty:'この企画のイベントはまだ登録されていません。'};
  return null;
}

// Only explicit special-set markers are public. Unrelated notes never leave the source adapter.
const specialSetArtistOrder=['RAY','内山結愛','甲斐莉乃','シャワーズ','月日','琴山しずく','愛海','月海まお','紬実詩','春音友希'];
function normalizeSpecialSetNames(value){
 let text=String(value??'').replace(/Noise\s*\(BoB\)\./gi,'月海まお NOISE SET');
 // Strip nested explanatory parentheses before splitting multi-form entries.
 let prior;
 do{prior=text;text=text.replace(/（[^（）()]*）|\([^（）()]*\)/g,'');}while(text!==prior);
 return [...new Set(text.split(/[,，、｜／]+|\s+\/\s+/).map(v=>v.trim()).filter(Boolean).map(name=>{
  if(name==='RAYPHEX TWIN')return 'RAYPHEX TWIN（RAY IDM SET）';
  if(name==='月海まお NOISE SET')return '月海まお NOISE SET／Noise(BoB).';
  if(name==='DJ紬実詩'||name==='DJ酸辣湯麺')return 'DJ紬実詩／DJ酸辣湯麺';
  return name;
 }))];
}
function parseSpecialSetNotes(value){
 const names=[...String(value??'').matchAll(/【特殊セット】([^【\r\n]*)/g)].flatMap(match=>normalizeSpecialSetNames(match[1]));
 return [...new Set(names)];
}
function specialSetOwner(name,event,forms=RAY_PROFILE_DATA.forms||[]){
 const owners=new Set(forms.filter(([,artist,form])=>specialSetArtistOrder.includes(artist)&&normalizeSpecialSetNames(form).includes(name)).map(([,artist])=>artist));
 if(owners.size===1)return [...owners][0];
 const named=specialSetArtistOrder.filter(artist=>name.includes(artist));
 if(named.length===1)return named[0];
 if(/^RAY/i.test(name)||name==='EXPERIMENTAL VJ SET')return 'RAY';
 if(name==='hypermoshkotto')return '琴山しずく';
 const trackOwners=new Set((event.tracks||[]).filter(track=>normalizeSpecialSetNames(track.form).includes(name)&&specialSetArtistOrder.includes(track.artist)).map(track=>track.artist));
 if(trackOwners.size===1)return [...trackOwners][0];
 const performers=tokens(event.performers).filter(artist=>specialSetArtistOrder.includes(artist));
 return performers.length===1?performers[0]:'分類確認待ち';
}
function specialSetGroups(rows){
 const artists=new Map();
 for(const event of rows){
  const names=[...new Set(event.specialSets||[])];
  for(const name of names.length?names:['形態確認待ち']){
   const artist=specialSetOwner(name,event);
   if(!artists.has(artist))artists.set(artist,new Map());
   const forms=artists.get(artist);
   if(!forms.has(name))forms.set(name,{label:name,rows:[]});
   forms.get(name).rows.push(event);
  }
 }
 return [...specialSetArtistOrder,'分類確認待ち'].filter(artist=>artists.has(artist)).map(artist=>({artist,groups:[...artists.get(artist).values()]}));
}

// Extract only explicitly designated public markers, not the underlying notes.
function parseReleaseNotes(value){
 return [...new Set([...String(value??'').matchAll(/【リリース音源】([^【\r\n]*)/g)].map(m=>m[1].trim().replace(/[,，、]+\s*$/,'').trim()).filter(Boolean))];
}
function parseFeedbackNotes(value){
 return [...new Set([...String(value??'').matchAll(/【Total Feedback】(ライブ|トーク)(?=\s|[,，、]|【|$)/g)].map(m=>m[1]))];
}
function groupedByLabels(rows,labels,order=[]){
 const groups=new Map();
 for(const event of rows)for(const label of new Set(labels(event))){
  if(!groups.has(label))groups.set(label,[]);
  groups.get(label).push(event);
 }
 return [...groups].sort(([a],[b])=>(order.indexOf(a)<0?Infinity:order.indexOf(a))-(order.indexOf(b)<0?Infinity:order.indexOf(b))).map(([label,rows])=>({label,rows}));
}
const ikeshibuLabels=['イケシブ×RAY presents「アイドル楽曲クリエイターの足元」','イケシブ presents「シューゲイズ・ギターサウンド・ガイドライン」','イケシブ×琴山しずく「Re:テクノガール」','都商会×イケシブ presents「ROCK酒 ポップアップストア」','その他'];
function ikeshibuGroup(e){
 if(e.title.includes('アイドル楽曲クリエイターの足元'))return ikeshibuLabels[0];
 if(/シューゲイズ・ギターサウ(?:ン)?ド・ガイドライン/.test(e.title))return ikeshibuLabels[1];
 if(e.title.includes('Re:テクノガール'))return ikeshibuLabels[2];
 if(e.title.includes('ROCK酒')||e.title.includes('SHOEGAZE BEER'))return ikeshibuLabels[3];
 return ikeshibuLabels[4];
}
const noMyWayLabels=['RAY×BELLRING少女ハート SPLIT TOUR NO MY WAY','RAY×BELLRING少女ハート主催対バン NO MY WAY //Another Axis','ベルRAYセッション／ベルRAYラジオ'];
function noMyWayGroup(e){
 if(/Another Axis/i.test(e.title))return noMyWayLabels[1];
 if(/SPLIT TOUR.*NO MY WAY/i.test(e.title))return noMyWayLabels[0];
 return noMyWayLabels[2];
}
