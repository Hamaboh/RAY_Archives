#!/usr/bin/env node
'use strict';
// Read-only source adapter. No spreadsheet writes, no publishing, no tokens stored.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
// Use the exact same labels and delimiter rules as the public lists.
const classification=vm.createContext({RAY_PROFILE_DATA:{profiles:[],lineups:[]}});
vm.runInContext(fs.readFileSync(path.join(__dirname,'collections.js'),'utf8'),classification);
const validCategories=new Set(vm.runInContext("['主催','RAY大塚主催',...categories.slice(2,13),'ピックアップイベント']",classification));
const validSeries=new Set(vm.runInContext('series',classification));
const classificationTokens=vm.runInContext('tokens',classification);
const parseSpecialSetNotes=vm.runInContext('parseSpecialSetNotes',classification);
const parseReleaseNotes=vm.runInContext('parseReleaseNotes',classification);
const parseFeedbackNotes=vm.runInContext('parseFeedbackNotes',classification);
function validateFlags(value,allowed,where){
 for(const token of classificationTokens(value))if(!allowed.has(token))throw Error('Unknown classification label at '+where+': '+token);
}
const spreadsheet=process.env.RAY_ARCHIVES_SPREADSHEET_ID;
const schemas=[
 ['プロフィール','A:G',['名前','なまえ','種別','活動開始日','活動終了日','生年月日','出身地']],
 ['アカウント','A:C',['名前','媒体','URL']],['体制','A:F',['活動開始日','活動終了日','活動期間','体制（非公式）','メンバー（五十音順）','詳細']],['衣装','A:C',['衣装披露日','衣装名','URL']],['活動形態','A:D',['初演日','アーティスト名','活動形態名','メンバー']],['お知らせ','A:C',['発信日','お知らせ','URL']],
 ['イベント出演情報','A:O',['イベントID','延期','中止','開演日時','公演名','国・都道府県','会場','予約特典','料金','出演者','衣装','共演者','イベント情報URL','備考','カテゴリー']],['イベント出演情報','P:P',['企画']],['セットリスト','A:F',['イベントID','出演者','形態','種別','曲順','楽曲名']],
 ['オリジナル楽曲','A:K',['初披露日','楽曲名','アーティスト名','披露形態','種別','原曲アーティスト','作詞','作曲','編曲','振付','アレンジver.']],['限定披露','A:E',['開演日時','出演者','形態','楽曲名','原曲アーティスト']],['体制別披露楽曲（RAY）','A:Z',null],
 ['ディスコグラフィー','A:M',['リリース日','アルバム名','アーティスト','種別','レーベル','展開','価格','収録楽曲','OTOTOY','URL','購入特典','備考','ピックアップ']],['メディア情報','A:I',null],['グッズ情報','A:I',null],['グッズ情報','I:I',null],['collections','A:H',['募集開始日','募集終了日','プロジェクト名','出演者','目標金額','達成金額','関連イベント（開始日時）','URL']]
];
const text=v=>String(v??'');
// Public fields: date, title, medium, account, artist, URL, manual category, related songs. Never expose event-linkage column H.
// The source now consolidates streaming links in I (OTOTOY). Preserve existing public row positions and exclude notes.
const discographyPublicRow=r=>[...Array.from({length:8},(_,i)=>text(r[i])),'','',text(r[8]),text(r[9]),text(r[10]),bool(r[12],'ディスコグラフィー ピックアップ')];
const mediaPublicRow=r=>[r[0],r[1],r[2],r[4],r[5],r[6],r[3],r[8]].map(text);
// Fail closed: only categories explicitly approved by the site owner may be exported.
// Add exact spreadsheet category names here when the owner approves their publication.
const PUBLIC_MEDIA_CATEGORIES=Object.freeze(["#内山結愛一日一アルバム","#内山結愛一日一アイドル","#ライヴコット","ライブ動画","Official Music Video, 音源 など","ワンマンライブ解説","名盤ディスクレビューnote","RAY3周年ワンマンライブ「works」Special Interview","Total Feedback - 配信番組 [SOME CANDY TALKING]","#内山結愛一日中ノイズ","#内山結愛一日一EMO","#内山結愛一日一邦EMO","#内山結愛一日一ブルーアルバム","#内山結愛一日一RAY","日記（内山結愛）","OTOTOY","音楽ナタリー","日記（RAY）"]);
function approvedMediaCategories(value,allowed){
 const input=text(value).trim(),tokens=[];let token='',quoted=false;
 for(let i=0;i<input.length;i++){
  const ch=input[i];
  if(ch==='"'&&(quoted||!token.trim())){
   if(quoted&&input[i+1]==='"'){token+='"';i++;}else quoted=!quoted;
  }else if(!quoted&&(ch===','||ch==='\n')){if(token.trim())tokens.push(token.trim());token='';}
  else token+=ch;
 }
 if(quoted)return []; // malformed multi-select values are not published
 if(token.trim())tokens.push(token.trim());
 return [...new Set(tokens)].filter(category=>allowed.has(category));
}
function filterPublicMediaRows(rows,approved=PUBLIC_MEDIA_CATEGORIES){
 const allowed=new Set(approved),result=[];
 for(const row of rows){
  const categories=approvedMediaCategories(row[6],allowed);
  // These two outlets are explicitly approved; the source records use the manual category 記事.
  if(approvedMediaCategories(row[6],new Set(['記事'])).length){
   for(const medium of text(row[2]).split(/[,，、｜\n]+/).map(v=>v.trim()))if(['OTOTOY','音楽ナタリー'].includes(medium)&&allowed.has(medium)&&!categories.includes(medium))categories.push(medium);
  }
  if(!categories.length)continue;
  const encoded=categories.map(c=>/[,\n"]/.test(c)?'"'+c.replaceAll('"','""')+'"':c).join(', ');
  result.push([...row.slice(0,6),encoded,...row.slice(7,categories.includes("ライブ動画")?10:9)]);
 }
 return result;
}

const nonblank=r=>r.some(v=>text(v).trim()!=='');
const bool=(v,where)=>{if(v===true||String(v).toUpperCase()==='TRUE')return true;if(v===false||String(v).toUpperCase()==='FALSE'||v===''||v===undefined)return false;throw Error('Invalid checkbox: '+where);};
const day=v=>text(v).trim().replace(/^(\d{4})\/(\d{1,2})\/(\d{1,2})/,(_,y,m,d)=>y+'/'+m.padStart(2,'0')+'/'+d.padStart(2,'0'));
const eventDateKey=value=>{const m=text(value).trim().match(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);return m?[m[1],...m.slice(2,6).map(x=>x.padStart(2,'0')),m[6]||'00'].join('-'):'';};
function linkedMediaRow(row,eventsByDate){
 const out=mediaPublicRow(row),key=eventDateKey(row[7]);
 if(key&&approvedMediaCategories(row[3],new Set(['ライブ動画'])).length){
  const matches=eventsByDate.get(key)||[];
  if(matches.length===1)out.push('',matches[0].id);
 }
 return out;
}
function normalizeMediaSource(data){
 const old=['発信日','タイトル','媒体','カテゴリー','アカウント名','アーティスト名','URL','開演日時','関連楽曲'];
 const current=['発信日','タイトル','媒体','アカウント名','アーティスト','URL','開演日時','関連楽曲','カテゴリー'];
 const header=data[0];
 if(old.every((v,i)=>header[i]===v))return data.slice(1);
 if(current.every((v,i)=>header[i]===v))return data.slice(1).map(r=>[r[0],r[1],r[2],r[8],r[3],r[4],r[5],r[6],r[7]]);
 const reordered=[...current.slice(0,7),current[8],current[7]];
 if(reordered.every((v,i)=>header[i]===v))return data.slice(1).map(r=>[r[0],r[1],r[2],r[7],r[3],r[4],r[5],r[6],r[8]]);
 throw Error('Media headers changed — review mapping before updating');
}
function goodsPublicRows(data){
 const legacy=data[0][0]==='発売日（物販・店舗）'&&data[0][1]==='発売日（オンライン）';
 const offset=legacy?1:0,expected=['グッズ名','アーティスト名','展開','価格','URL','コラボアーティスト'];
 if((!legacy&&data[0][0]!=='発売日')||expected.some((name,i)=>data[0][i+1+offset]!==name)||data[0][8+offset]!=='発売開始イベント')throw Error('Goods headers changed — review mapping before updating');
 return data.slice(1).filter(r=>r[1+offset]).map(r=>{
  const dates=(legacy?[r[0],r[1]]:[r[0]]).filter(Boolean).sort((a,b)=>day(a).localeCompare(day(b)));
  return [text(dates[0]),'',...Array.from({length:6},(_,i)=>text(r[i+1+offset])),text(r[8+offset])];
 });
}
function build(payload){
 const source=payload.valueRanges;if(!Array.isArray(source)||source.length!==schemas.length)throw Error('Expected '+schemas.length+' ranges');
 const data=source.map((v,i)=>{
  const [tab,cols,header]=schemas[i],range=text(v.range),actualTab=range.split('!')[0].replace(/^'|'$/g,'');
  if(actualTab!==tab||range.split('!')[1]?.match(/^[A-Z]+/)?.[0]!==cols.split(':')[0])throw Error('Unexpected source range '+range+'; expected '+tab+' '+cols);
  const rows=v.values;if(!Array.isArray(rows)||!rows.length)throw Error('Empty range '+range);
  // Accept the two explicitly verified event column orders. Normalize to the existing internal order.
  if(i===6){
   const legacy=[...header.slice(0,5),header[14],...header.slice(5,14)];
   const matches=order=>order.every((h,j)=>rows[0][j]===h);
   if(matches(header))return rows.map(r=>[...r.slice(0,5),r[14],...Array.from({length:9},(_,j)=>r[j+5])].map(text));
   if(matches(legacy))return rows.map(r=>r.slice(0,15).map(text));
   throw Error('Header changed: '+range+' — review mapping before updating');
  }
  if(header&&header.some((h,j)=>rows[0][j]!==h))throw Error('Header changed: '+range+' — review mapping before updating');
  return rows.map(r=>(header?r.slice(0,header.length):r).map(text));
 });
 const body=(i,required)=>data[i].slice(1).filter(r=>required?required(r):nonblank(r));
 const profiles=body(0,r=>r[0]).map(r=>r.slice(0,7)),accounts=body(1,r=>r[0]),lineups=body(2,r=>r[0]),outfits=body(3,r=>r[1]),forms=body(4,r=>r[2]);
 const profile={profiles,accounts,lineups,outfits,forms};
 const events=[],ids=new Map();let pendingEvents=0,pendingTracks=0;
 for(let i=1;i<data[6].length;i++){
  const raw=data[6][i],r=[...raw.slice(0,5),...raw.slice(6)],c=[raw[5],data[7][i]?.[0]],id=text(r[0]),title=text(r[4]);
  // Rows without an assigned event ID are drafts; keep them out of all public datasets.
  if(!id.trim()){if(r.slice(3).some(v=>text(v).trim())||nonblank(c))pendingEvents++;continue;}
  if(!/^E\d+$/.test(id)||!title||ids.has(id))throw Error('Missing or duplicate event ID/title at row '+(i+1)+': '+id);
  validateFlags(c[0],validCategories,(source[6].values[0][5]==='カテゴリー'?'F':'O')+(i+1));validateFlags(c[1],validSeries,'P'+(i+1));
  const date=day(r[3]);if(!/^\d{4}\/\d{2}\/\d{2} \d{1,2}:\d{2}(?::\d{2})?$/.test(date))throw Error('Invalid event date: '+id);
  const e={id,postponed:bool(r[1],id),cancelled:bool(r[2],id),date,title,region:text(r[5]).trim(),venue:text(r[6]),benefit:text(r[7]),price:text(r[8]),performers:text(r[9]),outfit:text(r[10]),guests:text(r[11]),url:text(r[12]),category:text(c[0]),series:text(c[1]),tracks:[]};
  const specialSets=parseSpecialSetNotes(r[13]);if(specialSets.length)e.specialSets=Array.from(specialSets);
  const releaseTitles=Array.from(parseReleaseNotes(r[13])),totalFeedbackTypes=Array.from(parseFeedbackNotes(r[13]));if(releaseTitles.length)e.releaseTitles=releaseTitles;if(totalFeedbackTypes.length)e.totalFeedbackTypes=totalFeedbackTypes;
  events.push(e);ids.set(id,e);
 }
 for(let i=data[6].length;i<data[7].length;i++)if(nonblank(data[7][i]))pendingEvents++;
 let tracks=0;for(const r of body(8)){
  if(!text(r[0]).trim()){pendingTracks++;continue;}
  const e=ids.get(text(r[0]));if(!e)throw Error('Unmatched setlist event ID: '+text(r[0]));
  e.tracks.push({artist:text(r[1]),form:text(r[2]),type:text(r[3]),order:text(r[4]),song:text(r[5])});tracks++;
 }
 const matrix=data[11];if(matrix[0][0]!=='活動期間（開始）'||matrix[1][0]!=='活動期間（終了）'||matrix[2][0]!=='メンバー')throw Error('Matrix headers changed');
 for(let i=0;i<lineups.length;i++)if(day(matrix[0][i+1])!==day(lineups[i][0])||day(matrix[1][i+1])!==day(lineups[i][1]))throw Error('Lineup matrix and profile periods differ: '+(i+1));
 if(matrix[0].slice(lineups.length+1).some(Boolean))throw Error('Unmatched matrix lineup columns');
 const lineupSongs=matrix.slice(7).filter(r=>r[0]).map(r=>[r[0],...lineups.map((_,i)=>bool(r[i+1],r[0]))]);
 const goods=goodsPublicRows(data[14]);
 // Keep existing positions and append the manually registered related songs.
 const eventsByDate=new Map();for(const e of events){const k=eventDateKey(e.date);if(!eventsByDate.has(k))eventsByDate.set(k,[]);eventsByDate.get(k).push(e);}
 const media=filterPublicMediaRows(normalizeMediaSource(data[13]).filter(r=>r[1]).map(r=>linkedMediaRow(r,eventsByDate)));
 const files={
  'event-data.js':['RAY_EVENT_DATA',events], 'profile-data.js':['RAY_PROFILE_DATA',profile], 'notice-data.js':['RAY_NOTICE_DATA',body(5,r=>r[1])],
  'song-data.js':['RAY_SONG_DATA',body(9,r=>r[1])], 'limited-data.js':['RAY_LIMITED_DATA',body(10)], 'lineup-song-data.js':['RAY_LINEUP_SONG_DATA',lineupSongs],
  'discography-data.js':['RAY_DISCOGRAPHY_DATA',body(12,r=>r[1]).map(discographyPublicRow)], 'media-data.js':['RAY_MEDIA_DATA',media], 'goods-data.js':['RAY_GOODS_DATA',goods], 'collections-data.js':['RAY_COLLECTIONS_DATA',body(16,r=>r[2])]
 };
 for(const [name,[,rows]] of Object.entries(files))if(name!=='media-data.js'&&Array.isArray(rows)&&!rows.length)throw Error('Empty generated dataset: '+name);
 return {files,summary:{events:events.length,tracks,pendingEvents,pendingTracks,categoryEntered:events.filter(e=>classificationTokens(e.category).length).length,seriesEntered:events.filter(e=>classificationTokens(e.series).length).length,profiles:profiles.length,accounts:accounts.length,lineups:lineups.length,outfits:outfits.length,forms:forms.length,notices:files['notice-data.js'][1].length,songs:files['song-data.js'][1].length,limited:files['limited-data.js'][1].length,lineupSongs:lineupSongs.length,discography:files['discography-data.js'][1].length,media:files['media-data.js'][1].length,goods:goods.length,collections:files['collections-data.js'][1].length}};
}
// Only metadata requests: no audio/video downloads, and never infer private from transient errors.
function youtubeId(value){
 try{const u=new URL(value);if(u.hostname==='youtu.be')return /^[A-Za-z0-9_-]{11}$/.test(u.pathname.slice(1))?u.pathname.slice(1):'';
 if(!['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))return '';
 const id=u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{11})/)?.[1]||'';return /^[A-Za-z0-9_-]{11}$/.test(id)?id:'';}catch{return '';}
}
async function checkMediaAvailability(rows,fetcher=fetch){
 const targets=rows; // All already-approved public media categories, not just music videos.
 const ids=new Set(targets.flatMap(r=>text(r[5]).split(/[,\n]\s*(?=https?:)/).map(youtubeId).filter(Boolean)));
 const statuses=new Map(),queue=[...ids];
 await Promise.all(Array.from({length:Math.min(6,queue.length)},async()=>{while(queue.length){const id=queue.shift();try{
 const params=new URLSearchParams({url:'https://www.youtube.com/watch?v='+id,format:'json'});
 const res=await fetcher('https://www.youtube.com/oembed?'+params,{signal:AbortSignal.timeout(6000)});
 if(res.status===401||res.status===404)statuses.set(id,'閲覧制限・削除・非公開等');
 else if(res.ok)statuses.set(id,'');
 }catch{/* temporary upstream failure is not a private-video signal */}}}));
 for(const row of targets){const urls=text(row[5]).split(/[,\n]\s*(?=https?:)/).map(youtubeId).filter(Boolean);if(urls.some(id=>statuses.get(id)))row[8]='閲覧制限・削除・非公開等';}
}

async function main(){
 const args=process.argv.slice(2),dryRun=args.includes('--dry-run'),inputIndex=args.indexOf('--input');let payload;
 if(inputIndex!==-1){if(!args[inputIndex+1])throw Error('--input requires a JSON path');payload=JSON.parse(fs.readFileSync(args[inputIndex+1],'utf8'));}
 else{
  const token=process.env.GOOGLE_SHEETS_ACCESS_TOKEN;if(!token||!spreadsheet)throw Error('Set RAY_ARCHIVES_SPREADSHEET_ID and a read-only GOOGLE_SHEETS_ACCESS_TOKEN, or supply --input <JSON>');
  const params=new URLSearchParams({valueRenderOption:'FORMATTED_VALUE'});for(const [tab,cols] of schemas)params.append('ranges',"'"+tab.replaceAll("'","''")+"'!"+cols);
  const response=await fetch('https://sheets.googleapis.com/v4/spreadsheets/'+spreadsheet+'/values:batchGet?'+params,{headers:{Authorization:'Bearer '+token}});if(!response.ok)throw Error('Sheets read failed: HTTP '+response.status);payload=await response.json();
 }
 const {files,summary}=build(payload);console.log(JSON.stringify(summary,null,2));if(dryRun)return;
 if(inputIndex===-1)await checkMediaAvailability(files['media-data.js'][1]);
 // All source validation completes before any generated data is replaced.
 const tmp=[];try{for(const [name,[constant,value]] of Object.entries(files)){const dest=path.join(__dirname,name),temp=dest+'.sync-'+process.pid;const serialized=Array.isArray(value)?'[\n'+value.map(v=>JSON.stringify(v)).join(',\n')+'\n]':JSON.stringify(value);fs.writeFileSync(temp,'const '+constant+' = '+serialized+';\n',{flag:'wx'});tmp.push([temp,dest]);}for(const [temp,dest] of tmp)fs.renameSync(temp,dest);}finally{for(const [temp] of tmp)if(fs.existsSync(temp))fs.unlinkSync(temp);}
 console.log('Generated preview data; no source edits or publication.');
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1});
module.exports={build,schemas,mediaPublicRow,discographyPublicRow,filterPublicMediaRows,PUBLIC_MEDIA_CATEGORIES,checkMediaAvailability,youtubeId,eventDateKey,linkedMediaRow,goodsPublicRows,normalizeMediaSource};
