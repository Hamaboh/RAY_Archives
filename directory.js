const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]);
const safeUrl = value => { try { const u = new URL(value); return ['http:', 'https:'].includes(u.protocol) ? u.href : ''; } catch { return ''; } };
const text = value => String(value ?? '').trim();
const display = value => escapeHtml(text(value).replace(/^(\d+)\.0$/, '$1'));
const valid = value => text(value) && text(value) !== '-';
const json = async path => { const response = await fetch(path, {cache:'no-cache'}); if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); };
const link = (url, label, showArrow = true) => { const href = safeUrl(text(url)); return href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}${showArrow ? ' ↗' : ''}</a>` : ''; };
function valueMarkup(key, value) {
 const valueText = text(value);
 if (/URL|AppleMusic|Spotify|OTOTOY/i.test(key)) {
  const links = valueText.split(/,\s*(?=https?:\/\/)|\n/).map(x => link(x.trim(), key === 'URL' ? 'リンクを開く' : key)).filter(Boolean);
  if (links.length) return links.join('　');
 }
 return display(valueText);
}
function detailFields(record, omitted=[]) {
 const entries = Object.entries(record).filter(([key,value]) => key && !omitted.includes(key) && valid(value));
 return entries.length ? `<dl class="directory-fields">${entries.map(([key,value]) => `<div><dt>${escapeHtml(key)}</dt><dd>${valueMarkup(key,value)}</dd></div>`).join('')}</dl>` : '';
}
function accountGroups(accounts, showArrow = true, groupExternal = false) {
 const groups = new Map();
 const externalLinks = [];
 for (const row of accounts) {
  const name = text(row['名前']);
  const medium = text(row['媒体']) || 'リンク';
  const external = groupExternal && (name === 'Oaiko' || name === 'OTOTOY');
  const label = external && name === 'Oaiko' && medium === 'note' ? 'Oaiko（note）' : medium;
  const anchor = link(row['URL'], label, showArrow);
  if (!name || !anchor) continue;
  if (external) { externalLinks.push({ name, anchor }); continue; }
  if (!groups.has(name)) groups.set(name, []);
  groups.get(name).push(anchor);
 }
 if (externalLinks.length) groups.set('外部リンク', externalLinks.sort((a, b) => Number(a.name !== 'OTOTOY') - Number(b.name !== 'OTOTOY')).map(item => item.anchor));
 return [...groups].map(([name,links]) => `<section><h3>${escapeHtml(name)}</h3><div class="account-links">${links.join('')}</div></section>`).join('');
}
async function renderAccounts() {
 const target=document.querySelector('#account-list'); if (!target) return;
 try { const data=await json('data/accounts.json'); target.innerHTML=accountGroups(data.records, false, true) || '<p>アカウント情報はありません。</p>'; }
 catch(error) { console.error(error); target.textContent='アカウント情報を読み込めませんでした。'; }
}
async function renderProfile() {
 const target=document.querySelector('#profile-content'); if (!target) return;
 try {
  const [profiles,accounts,lineups,outfits,forms]=await Promise.all(['profile','accounts','lineups','outfits','forms'].map(name => json(`../data/${name}.json`)));
  const people = profiles.records.map(row => {
   const name=text(row['名前']); const owned=accounts.records.filter(account => text(account['名前']) === name);
   return `<article class="directory-record"><h3>${escapeHtml(name)}</h3>${detailFields(row,['名前'])}${owned.length ? `<div class="account-links">${owned.map(a=>link(a['URL'],text(a['媒体']))).join('')}</div>` : ''}</article>`;
  }).join('');
  const records=(rows,title) => rows.map(row => `<article class="directory-record"><h3>${display(row[title] || '未記載')}</h3>${detailFields(row,[title])}</article>`).join('');
  target.innerHTML=`<section id="people" class="directory-section"><h2>プロフィール</h2>${people}</section><section id="accounts" class="directory-section"><h2>アカウント</h2>${accountGroups(accounts.records)}</section><section id="lineups" class="directory-section"><h2>体制</h2>${records(lineups.records,'体制（非公式）')}</section><section id="outfits" class="directory-section"><h2>衣装</h2>${records(outfits.records,'衣装名')}</section><section id="forms" class="directory-section"><h2>活動形態</h2>${records(forms.records,'活動形態名')}</section>`;
 } catch(error) { console.error(error); target.textContent='プロフィール情報を読み込めませんでした。'; }
}
async function renderDirectory() {
 const target=document.querySelector('#directory-list'); if (!target) return;
 const kind=target.dataset.kind; const config={discography:{file:'discography',title:'アルバム名',date:'リリース日'},goods:{file:'goods',title:'グッズ名',date:'発売日（物販・店舗）'},collections:{file:'collections',title:'プロジェクト名',date:'募集開始日'}}[kind];
 const query=document.querySelector('#directory-query'), count=document.querySelector('#directory-count');
 try {
  const data=await json(`../data/${config.file}.json`); const records=data.records.filter(row => valid(row[config.title]));
  function render() {
   const q=text(query.value).toLocaleLowerCase('ja'); const visible=records.filter(row => !q || Object.values(row).some(value => text(value).toLocaleLowerCase('ja').includes(q)));
   count.textContent=`${visible.length.toLocaleString('ja-JP')}件`;
   target.innerHTML=visible.map(row => `<article class="directory-record"><h3>${display(row[config.title])}</h3>${valid(row[config.date]) ? `<time>${display(row[config.date].replace('T',' '))}</time>` : ''}<details><summary>情報を見る</summary>${detailFields(row,[config.title,config.date])}</details></article>`).join('') || '<p>該当する情報はありません。</p>';
  }
  query.addEventListener('input',render);render();
 } catch(error) { console.error(error); target.textContent='情報を読み込めませんでした。'; }
}
renderAccounts(); renderProfile(); renderDirectory();
