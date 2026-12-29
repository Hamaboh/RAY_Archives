'use strict';
// 集計の仮条件：曲名・出演名義は原記録の完全一致。共同名義を個人へ重複配賦しない。
const statArtist=value=>String(value??'').trim().split(/[,，、｜\n]+/).map(x=>x.trim()).filter(Boolean).join('｜');
const statSong=value=>String(value??'').trim();
function statEligible(event,track){
 const artist=statArtist(track.artist),song=statSong(track.song);
 return !event.cancelled&&!event.postponed&&artist&&artist!=='-'&&song&&!/^(?:-|SE|MC)$/i.test(song)&&!/^DJ/i.test(String(track.form??'').trim());
}
function statLineup(event,track){
 if(statArtist(track.artist)!=='RAY')return -1;
 if(event.id==='E000368')return /4人体制/.test(track.type)?0:/3人体制/.test(track.type)?1:-1;
 if(event.id==='E000430')return /3人体制/.test(track.type)?1:/4人体制|Encore/.test(track.type)?2:-1;
 const date=event.date.slice(0,10).replaceAll('/','-');
 const indices=lineups.map((l,i)=>({l,i})).filter(({l})=>date>=l.start&&(!l.end||date<=l.end));
 return indices.length===1?indices[0].i:-1;
}
function statMatches(event,track,artist,song,year='',lineup='',includeJoint=false){
 const credit=statArtist(track.artist);
 return statEligible(event,track)&&(includeJoint?credit.split('｜').includes(artist):credit===artist)&&(!song||statSong(track.song)===song)&&(!year||event.date.startsWith(year+'/'))&&(lineup===''||statLineup(event,track)===Number(lineup));
}
function songEventsUrl(artist,song,year='',lineup='',source=''){
 const q=new URLSearchParams({view:'song',artist:statArtist(artist),song:statSong(song)});
 if(year)q.set('year',year);if(lineup!=='')q.set('lineup',lineup);if(source==='statistics')q.set('source',source);
 return 'modal-preview.html?'+q.toString();
}
