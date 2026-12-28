'use strict';
// Only provider-owned embed endpoints; never download, copy or proxy post content.
(function(){
 const blocked=new Set();
 function knownBlocked(key){try{return blocked.has(key)||sessionStorage.getItem("ray-embed:"+key)==="blocked"}catch{return blocked.has(key)}}
 function markBlocked(key){blocked.add(key);try{sessionStorage.setItem("ray-embed:"+key,"blocked")}catch{}}
 const validId=/^[A-Za-z0-9_-]{11}$/;
 function classify(raw){
  let u;try{u=new URL(raw)}catch{return null}
  if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port)return null;
  const h=u.hostname.replace(/^www\./,''),p=u.pathname.split('/').filter(Boolean);
  let m,id;
  if(['x.com','twitter.com','mobile.twitter.com','mobile.x.com'].includes(h)){
   m=u.pathname.match(/^\/(?:[\w]+\/status|i\/web\/status)\/(\d+)\/?(?:\/(?:photo|video)\/\d+)?\/?$/);
   if(m)return {provider:'x',id:m[1],name:'X',label:'投稿'};
  }
  if(['youtube.com','m.youtube.com','youtu.be','youtube-nocookie.com'].includes(h)){
   id=h==='youtu.be'?p[0]:p[0]==='watch'?u.searchParams.get('v'):['shorts','live','embed'].includes(p[0])?p[1]:null;
   if(id&&validId.test(id))return {provider:'youtube',id,name:'YouTube',label:'動画'};
  }
  if(h==='twitcasting.tv'||h==='ja.twitcasting.tv'){
   m=u.pathname.match(/^\/([\w:.-]+)\/movie\/(\d+)\/?$/);
   if(m)return {provider:'twitcasting',id:m[1]+'/'+m[2],name:'ツイキャス',label:'録画',src:'https://twitcasting.tv/'+encodeURIComponent(m[1])+'/embeddedplayer/'+m[2],height:0};
  }
  if(h==='note.com'){
   m=u.pathname.match(/^\/[\w-]+\/n\/(n[0-9a-f]+)\/?$/);
   if(m)return {provider:'note',id:m[1],name:'note',label:'記事',src:'https://note.com/embed/notes/'+m[1],height:400};
  }
  if(h==='instagram.com'&&['p','reel','tv'].includes(p[0])&&/^[\w-]+$/.test(p[1]||''))
   return {provider:'instagram',id:p[0]+'/'+p[1],name:'Instagram',label:'投稿',src:'https://www.instagram.com/'+p[0]+'/'+p[1]+'/embed/',height:550};
  if(h==='open.spotify.com'&&['album','playlist','track','episode','show','artist'].includes(p[0])&&/^[A-Za-z0-9]+$/.test(p[1]||''))
   return {provider:'spotify',id:p[0]+'/'+p[1],name:'Spotify',label:'作品',src:'https://open.spotify.com/embed/'+p[0]+'/'+p[1],height:352};
  if(h==='music.apple.com'&&p.length>=4&&/^[a-z]{2}$/.test(p[0])&&['album','playlist','music-video'].includes(p[1])&&/^[\w.-]+$/.test(p.at(-1))){
   const track=u.searchParams.get('i');
   return {provider:'apple',id:p.join('/')+(track?'?i='+track:''),name:'Apple Music',label:'作品',src:'https://embed.music.apple.com'+u.pathname+(track&&/^\d+$/.test(track)?'?i='+track:''),height:450};
  }
  if(h==='stand.fm'&&p[0]==='episodes'&&/^[0-9a-f]{24}$/.test(p[1]||''))
   return {provider:'standfm',id:p[1],name:'stand.fm',label:'放送',src:'https://stand.fm/embed/episodes/'+p[1],height:230};
  if(h==='podcasts.apple.com'&&p[1]==='podcast'&&/^id\d+$/.test(p.at(-1))&&/^[a-z]{2}$/.test(p[0])){
   const episode=u.searchParams.get('i');
   return {provider:'podcasts',id:p.at(-1)+(episode?'?i='+episode:''),name:'Apple Podcasts',label:'放送',src:'https://embed.podcasts.apple.com'+u.pathname+(episode&&/^\d+$/.test(episode)?'?i='+episode:''),height:episode?175:450};
  }
  if(['www.nicovideo.jp','nicovideo.jp'].includes(u.hostname)&&p[0]==='watch'&&/^(?:sm|so|nm)\d+$/.test(p[1]||''))
   return {provider:'niconico',id:p[1],name:'ニコニコ動画',label:'動画',src:'https://embed.nicovideo.jp/watch/'+p[1],height:0};
  return null;
 }
 // The parser is shared with the dependency-free Node regression test.
 if(typeof module==='object'&&module.exports){module.exports={classify};return}
 let xReady,ytReady;
 function script(url,ready){
  return new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.async=true;s.src=url;
   const timer=setTimeout(()=>reject(Error('timeout')),12000);
   const done=v=>{clearTimeout(timer);resolve(v)};
   s.onerror=()=>{clearTimeout(timer);reject(Error('script'))};
   ready(done,s);document.head.append(s);
  });
 }
 function loadX(){
  if(window.twttr?.widgets?.createTweet)return Promise.resolve(window.twttr);
  return xReady??=script('https://platform.x.com/widgets.js',(done,s)=>{
   window.twttr=window.twttr||{_e:[],ready(fn){this._e.push(fn)}};
   window.twttr.ready(done);
  }).catch(e=>{xReady=null;throw e});
 }
 function loadYT(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  return ytReady??=script('https://www.youtube.com/iframe_api',(done,s)=>{
   const prev=window.onYouTubeIframeAPIReady;
   window.onYouTubeIframeAPIReady=()=>{prev?.();done(window.YT)};
  }).catch(e=>{ytReady=null;throw e});
 }
 const entries=new WeakMap(),activeByDialog=new WeakMap();
 function clear(box,entry){
  entry.generation++;clearTimeout(entry.timer);entry.player?.destroy?.();entry.player=null;
  entry.frame.replaceChildren();entry.frame.hidden=true;entry.started=false;entry.button.hidden=false;
 }
 function fallback(box,entry,permanent=false){
  clear(box,entry);if(permanent)markBlocked(entry.key);
  entry.button.hidden=true;entry.hide.hidden=true;entry.link.hidden=false;entry.link.textContent=entry.original;
  entry.status.textContent='サイト内では表示できません。';
  entry.status.hidden=false;
 }
 function frame(entry,src,title,height){
  const el=document.createElement('iframe');
  el.title=title;el.src=src;el.allowFullscreen=true;
  el.referrerPolicy='strict-origin-when-cross-origin';
  el.allow='encrypted-media; picture-in-picture; fullscreen';
  el.className='external-embed-iframe'+(height?'':' external-embed-video');
  if(height)el.height=String(height);
  entry.frame.append(el);return el;
 }
 async function start(box){
  const e=entries.get(box);if(!e||e.started||!box.isConnected)return;
  if(knownBlocked(e.key)){fallback(box,e,true);return}
  if(box.closest('dialog:not([open])'))return;
  e.started=true;e.button.hidden=true;e.status.hidden=false;e.status.textContent='読み込み中…';
  e.frame.hidden=false;e.hide.hidden=false;
  const gen=++e.generation,live=()=>box.isConnected&&gen===e.generation;
  const fail=(permanent=false)=>{if(live()){e.hide.hidden=true;fallback(box,e,permanent)}};
  const ready=()=>{if(live()){clearTimeout(e.timer);e.status.hidden=true}};
  e.timer=setTimeout(()=>fail(),17000);
  try{
   if(e.spec.provider==='x'){
    const api=await loadX();if(!live())return;
    const widget=await api.widgets.createTweet(e.spec.id,e.frame,{theme:'dark',lang:'ja',dnt:true,conversation:'none',align:'center'});
    if(!live())return;
    widget?ready():fail(true);
   }else if(e.spec.provider==='youtube'){
    try{
     const response=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+e.spec.id),{signal:AbortSignal.timeout(3500),credentials:'omit'});
     if([401,404,410].includes(response.status)){fail(true);return}
    }catch{/* Metadata access may be blocked by CORS; use the official player error instead. */}
    if(!live())return;
    const api=await loadYT();if(!live())return;
    const host=document.createElement('div');e.frame.append(host);
    e.player=new api.Player(host,{host:'https://www.youtube-nocookie.com',videoId:e.spec.id,playerVars:{autoplay:0,playsinline:1,rel:0,origin:location.origin},events:{
     onReady(event){if(!live())return;ready();},
     onError(event){fail([2,100,101,150].includes(event.data));}
    }});
   }else{
    const el=frame(e,e.spec.src,e.spec.name+'の'+e.spec.label,e.spec.height);
    el.addEventListener('load',ready,{once:true});
    el.addEventListener('error',()=>fail(),{once:true});
   }
  }catch{fail()}
 }
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(items=>{
  for(const item of items)if(item.isIntersecting){observer.unobserve(item.target);start(item.target)}
 },{rootMargin:'0px',threshold:0}):null;
 function upgrade(a){
  if(a.closest('.external-embed')||a.dataset.embedChecked||a.target!=='_blank')return;
  a.dataset.embedChecked='1';
  if(a.textContent.includes('原投稿'))a.textContent=a.textContent.replaceAll('原投稿','投稿');
  const spec=classify(a.href);if(!spec)return;
  const box=document.createElement('div');box.className='external-embed';box.dataset.provider=spec.provider;
  const original=a.textContent, key=spec.provider+':'+spec.id;
  const content=document.createElement('div');content.className='external-embed-content';content.hidden=true;
  const bar=document.createElement('div');bar.className='external-embed-actions';
  const button=document.createElement('button');button.type='button';button.className='account-link external-embed-button';button.textContent=spec.label+'を表示する';
  const hide=document.createElement('button');hide.type='button';hide.className='account-link external-embed-button';hide.textContent='埋め込みを閉じる';hide.hidden=true;
  const status=document.createElement('span');status.className='external-embed-status';status.setAttribute('role','status');status.hidden=true;
  a.before(box);box.append(content,bar);bar.append(button,hide,a,status);
  a.textContent=original.startsWith('サブスクリプション（')?original:spec.label+'を'+spec.name+'で開く';
  const entry={spec,key,original,frame:content,button,hide,link:a,status,started:false,generation:0,timer:null,player:null};
  entries.set(box,entry);
  button.addEventListener('click',()=>start(box));hide.addEventListener('click',()=>{clear(box,entry);hide.hidden=true;status.hidden=true;button.focus()});
  const dialog=box.closest('dialog');
  if(dialog){let boxes=activeByDialog.get(dialog);if(!boxes){boxes=new Set();activeByDialog.set(dialog,boxes);dialog.addEventListener('close',()=>{for(const b of boxes){const e=entries.get(b);if(e){observer?.unobserve(b);clear(b,e);e.hide.hidden=true;e.status.hidden=true}}boxes.clear()})}boxes.add(box)}
  if(knownBlocked(key)){fallback(box,entry,true);return}
  // Text announcements render automatically when visible; video and audio players
  // load only on request, avoiding third-party playback requests and heavy iframes.
  if(['x','note'].includes(spec.provider)&&!box.closest('.outfit-row')){
   if(observer)observer.observe(box);else if(!dialog||dialog.open)start(box);
  }
 }
 function scan(root){
  if(root.nodeType!==1)return;
  if(root.matches('a[target="_blank"]'))upgrade(root);
  root.querySelectorAll('a[target="_blank"]').forEach(upgrade);
 }
 const header=document.querySelector('.archive-header');
 if(header){const measure=()=>document.documentElement.style.setProperty('--archive-header-height',header.offsetHeight+'px');measure();if(typeof ResizeObserver==='function')new ResizeObserver(measure).observe(header);}
 scan(document.body);
 new MutationObserver(records=>{
  for(const record of records){
   if(record.type==='attributes'&&record.target.matches('dialog[open]')){
    record.target.querySelectorAll('.external-embed').forEach(box=>{
     const e=entries.get(box);if(e&&['x','note'].includes(e.spec.provider)&&!e.started){if(observer)observer.observe(box);else start(box)}
    });
   }
   for(const n of record.addedNodes)scan(n);
  }
 }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
})();
