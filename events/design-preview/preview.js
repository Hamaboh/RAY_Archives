'use strict';
const members = ["内山結愛","甲斐莉乃","白川さやか","月日","琴山しずく","愛海","月海まお","紬実詩","春音友希"];
const lineups = [{"start":"2019-05-01","end":"2021-02-23","members":"内山結愛, 甲斐莉乃, 白川さやか, 月日"},{"start":"2021-02-23","end":"2021-07-03","members":"内山結愛, 甲斐莉乃, 月日"},{"start":"2021-07-03","end":"2022-07-23","members":"内山結愛, 甲斐莉乃, 琴山しずく, 月日"},{"start":"2022-07-24","end":"2022-09-18","members":"内山結愛, 琴山しずく"},{"start":"2022-09-19","end":"2025-05-04","members":"愛海, 内山結愛, 琴山しずく, 月海まお, 紬実詩"},{"start":"2025-05-05","end":"2025-12-29","members":"内山結愛, 琴山しずく, 月海まお, 紬実詩"},{"start":"2025-12-30","end":"2026-09-23","members":"内山結愛, 琴山しずく, 月海まお, 紬実詩, 春音友希"},{"start":"2026-09-24","end":"","members":"内山結愛, 月海まお, 紬実詩, 春音友希"}];
const categories = ["すべての主催イベント","RAY単独大塚主催イベント","単独出演イベント","ワンマンライブ","2マンライブ","3マンライブ","生誕イベント","特殊セットでの出演イベント","リリースイベント","オフ会イベント","配信イベント","トークイベント","遠征イベント","延期／中止／出演キャンセルのイベント"];
const series = ["PREDAWN","Total Feedback","RAYの夏祭り","エクストロメ","ギュウ農フェス","Hearts+ presents「YOIMACHI」シリーズ","SOVA presents「Owl Nest」","内山結愛のB2BtoU","RAY presents「Neighbor?」","RAY/代代代/クロスノエシス 3WAY SPLIT『ATMOSPHERE』ALMOST TRANSPARENT","イケシブ×RAY企画","RAY presents「Relationship」","内山結愛 presents「tie in reaction」","RAY presents「Destroy the Wall」","RAY presents「RAY ◯◯ vs RAY ◯◯」","RAY × situasion presents「Past + New = Now」","RAY ASIA TOUR 2024","RAY×BELLRING少女ハート SPLIT TOUR NO MY WAY","琴山しずく presents「コットパーティー」","その他重要イベント"];

const destinations = new Map([
  ['all', { title: 'すべての出演イベント', description: 'RAYと各メンバーの出演を掲載。個人活動は加入前・卒業後も含みます。古い公演から順に表示します。' }],
  ['ray', { title: 'RAYのすべての出演イベント', description: 'RAYとしての出演を、古い公演から順に表示します。' }],
]);
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function link(key, title, description) {
  destinations.set(key, { title, description });
  return '<a class="directory-link" href="?view=' + encodeURIComponent(key) + '" data-collection="' + escapeHtml(key) + '"><span>' + escapeHtml(title) + '</span><span class="arrow" aria-hidden="true">↗</span></a>';
}
document.querySelector('#years').innerHTML = Array.from({length:8}, (_,i) => {
  const year=2019+i;
  return link('year-'+year, year+'年の出演イベント', year+'年のRAYとしての出演を、古い公演から順に表示します。');
}).join('');
document.querySelector('#members').innerHTML = members.map((name,i) => link('member-'+i,name+'の出演イベント','個人・別名義などでの出演プログラムがあるイベントを掲載。加入前・卒業後も含みます。RAYとしての出演しかないイベントは含みません。')).join('');
document.querySelector('#lineup-links').innerHTML = lineups.map((item,i) => {
  const period=item.start.replaceAll('-','.')+' — '+(item.end ? item.end.replaceAll('-','.') : '現在');
  destinations.set('lineup-'+i,{title:period,description:item.members+'\nこの体制のRAYとしての出演を掲載。切り替え当日の所属体制は、公演ごとに確認します。'});
  return '<a class="lineup-link" href="?view=lineup-'+i+'" data-collection="lineup-'+i+'"><span class="lineup-copy"><span class="lineup-period">'+escapeHtml(period)+'</span><span class="lineup-members">'+escapeHtml(item.members)+'</span></span><span class="arrow" aria-hidden="true">↗</span></a>';
}).join('');
document.querySelector('#category-links').innerHTML = categories.map((name,i) => link(i===13?'status':'category-'+i,name,i===1?'RAY主催のうち、東京都・大塚で開催されたイベントを掲載します。':i===13?'延期・中止・出演キャンセルのイベントをまとめて掲載します。出演キャンセルは中止と同じ扱いにします。':'このカテゴリーに分類されたイベントを、古い公演から順に表示します。分類条件・フラグは今後設定します。')).join('');
document.querySelector('#series-links').innerHTML = series.map((name,i) => link('series-'+i,name,i===19?'leave them all behind、COALTER OF THE DEEPERS × ASTROBRITE、KEEP AND WALK FEST、くさのねアイドルフェスティバルなど、ピックアップした重要イベントを1つの一覧にまとめます。':'この企画のイベントを、古い公演から順に表示します。')).join('');
const params=new URLSearchParams(location.search);
function setLayout(layout) {
  document.body.dataset.layout=layout;
  document.querySelectorAll('[data-layout-choice]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.layoutChoice===layout)));
  const url=new URL(location.href);
  url.searchParams.set('layout',layout);
  // Local files and embedded previews may disallow History API updates.
  try { history.replaceState(null,'',url); } catch { /* The layout still switches. */ }
  document.querySelectorAll('[data-collection]').forEach(a=>{
    const target=new URL(a.href);target.searchParams.set('layout',layout);a.href=target.href;
  });
}
setLayout(params.get('layout')==='cards'?'cards':'lines');
document.querySelectorAll('[data-layout-choice]').forEach(button=>button.addEventListener('click',()=>setLayout(button.dataset.layoutChoice)));
const dialog=document.querySelector('#destination');
let source=null,scrollPosition=0,previousStyles=null;
function showDestination(key,trigger) {
  const destination=destinations.get(key);if(!destination)return;
  source=trigger || document.querySelector('[data-collection="'+CSS.escape(key)+'"]');
  document.querySelector('#destination-title').textContent=destination.title;
  document.querySelector('#destination-description').textContent=destination.description;
  scrollPosition=window.scrollY;
  previousStyles={position:document.body.style.position,top:document.body.style.top,width:document.body.style.width,overflow:document.body.style.overflow};
  const gutter=window.innerWidth-document.documentElement.clientWidth;
  document.body.style.position='fixed';document.body.style.top='-'+scrollPosition+'px';document.body.style.width='100%';document.body.style.overflow='hidden';
  document.body.style.paddingRight=gutter+'px';
  dialog.showModal();
}
document.addEventListener('click',event=>{
  const trigger=event.target.closest('a[data-collection]');
  if(!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  event.preventDefault();showDestination(trigger.dataset.collection,trigger);
});
document.querySelector('#close-destination').addEventListener('click',()=>dialog.close());
function outside(event){const r=dialog.getBoundingClientRect();return event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom;}
let startedOutside=false;
dialog.addEventListener('pointerdown',event=>{startedOutside=outside(event);});
dialog.addEventListener('click',event=>{if(startedOutside&&outside(event))dialog.close();startedOutside=false;});
dialog.addEventListener('close',()=>{
  if(!previousStyles)return;
  Object.assign(document.body.style,previousStyles);document.body.style.paddingRight='';
  const root=document.documentElement;const behavior=root.style.scrollBehavior;root.style.scrollBehavior='auto';window.scrollTo(0,scrollPosition);root.style.scrollBehavior=behavior;
  source?.focus({preventScroll:true});previousStyles=null;
});
if(params.has('view'))showDestination(params.get('view'));

