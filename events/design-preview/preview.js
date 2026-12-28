'use strict';
const destinations = new Map([
  ['all', { title: 'すべての出演イベント', description: 'RAYと各メンバーの出演を掲載。個人活動は加入前・卒業後も含みます。古い公演から順に表示します。' }],
  ['ray', { title: 'RAYのすべての出演イベント', description: 'RAYとしての出演を、古い公演から順に表示します。' }],
]);
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function link(key, title, description, pending=false) {
  destinations.set(key, { title, description });
  return '<a class="directory-link" href="modal-preview.html?view=' + encodeURIComponent(key) + '" data-collection="' + escapeHtml(key) + '"><span>' + escapeHtml(title) + '</span>'+(pending?'<span class="directory-status">準備中</span>':'')+'</a>';
}
document.querySelector('#years').innerHTML = Array.from({length:Math.max(1,...RAY_EVENT_DATA.map(e=>Number(e.date.slice(0,4))-2019+1))}, (_,i) => {
  const year=2019+i;
  return link('year-'+year, year+'年の出演イベント', year+'年のRAYとしての出演を、古い公演から順に表示します。');
}).join('');
document.querySelector('#members').innerHTML = members.map((name,i) => link('member-'+i,name+'の出演イベント','個人・別名義などでの出演プログラムがあるイベントを掲載。加入前・卒業後も含みます。RAYとしての出演しかないイベントは含みません。')).join('');
document.querySelector('#lineup-links').innerHTML = lineups.map((item,i) => {
  const period=item.start.replaceAll('-','/')+' 〜 '+(item.end ? item.end.replaceAll('-','/') : '現在');
  const memberNames=item.members.split(/,\s*/).join('｜');
  destinations.set('lineup-'+i,{title:period,description:memberNames+'\nこの体制のRAYとしての出演を掲載。切り替え当日の所属体制は、公演ごとに確認します。'});
  return '<a class="lineup-link" href="modal-preview.html?view=lineup-'+i+'" data-collection="lineup-'+i+'"><span class="lineup-copy"><span class="lineup-period">'+escapeHtml(period)+'</span><span class="lineup-members">'+escapeHtml(memberNames)+'</span></span></a>';
}).join('');
document.querySelector('#category-links').innerHTML = categories.map((name,i) => link(i===13?'status':'category-'+i,name,i===1?'RAY主催のうち、東京都・大塚で開催されたイベントを掲載します。':i===13?'延期・中止・出演キャンセルのイベントをまとめて掲載します。出演キャンセルは中止と同じ扱いにします。':'このカテゴリーに分類されたイベントを、古い公演から順に表示します。',isCategoryPending(name))).join('');
document.querySelector('#series-links').innerHTML = series.map((name,i)=>({name,i})).sort((a,b)=>Number(a.name==='その他重要イベント')-Number(b.name==='その他重要イベント')).map(({name,i}) => link('series-'+i,name,name==='その他重要イベント'?'leave them all behind、COALTER OF THE DEEPERS × ASTROBRITE、KEEP AND WALK FEST、くさのねアイドルフェスティバルなど、ピックアップした重要イベントを1つの一覧にまとめます。':'この企画のイベントを、古い公演から順に表示します。')).join('');
