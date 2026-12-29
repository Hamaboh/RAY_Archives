'use strict';
// Editorial overview; the supplementary records are derived from the owner's manual pickup flags.
const historyChapters=[
['2019','結成 ― アイドルの枠を越える音楽活動の出発点',[
'2019年5月1日、内山結愛、甲斐莉乃、白川さやか、月日の4人でRAYが始動した。ソロアイドルとして活動してきた4人が集まり、同年3月に活動を終えた「・・・・・・・・・」の運営チームのサポートを受けて結成されたグループである。渋谷CHELSEA HOTELで昼夜2公演「RAY001 the beginning of the world」「RAY002」を開催し、初日からグループ曲とメンバーの個性を生かしたパフォーマンスを展開した。米国のシューゲイザーバンドRingo Deathstarrからの楽曲提供も始動時に発表され、アイドルという活動形態にとどまらず、国内外の音楽家と作品を作る方向性が明確だった。',
'5月20日の「PREDAWN vol.1」を皮切りに自主企画を開催し、既存のアイドルイベントへの出演と並行して独自の公演を作る活動を重ねた。夏には大阪へも足を運び、グループと個人双方の活動を進めた。9月29日に白川さやかの高校受験に伴う活動休止が告知され、11月5日のライブを区切りに休止期間に入った。',
'10月6日には自主レーベルDISTORTED RECORDSの設立を発表し、10月30日に初シングル『Blue』を発売。11月23日には大黒メロンちゃんを迎えたRAY Acoustic Setの初演も記録されている。音源制作、自主企画、通常とは異なる編成を早い段階から並行して進めたことは、その後のRAYの活動を理解するうえで重要な出発点である。'
]],
['2020','初アルバムと初ワンマン ― コロナ禍で活動を模索',[
'年明けの1月29日にはRingo Deathstarrの来日公演に出演。結成当初に始まったシューゲイザーとのつながりが、ライブの場でも具体的な形となった。しかし春から新型コロナウイルスの流行により、多くのイベントが中止・延期となる。4月11日に公式通販BOOTHを開設するなど、ライブ会場だけに依存しない活動も進めた。',
'5月23日、初のフルアルバム『Pink』を発売。初期の活動で蓄積した楽曲を一つの作品としてまとめ、RAYの音楽をライブ以外からも知ることができるようになった。8月23日には「Daydream Feedback」で生演奏を取り入れたRAY BAND SETを初披露し、翌24日には延期を経た初ワンマンライブ「birth」を配信で実施した。制約が多い時期にも、配信や異なる演奏形態を試みた年だった。',
'10月21日のコンピレーション『Total Feedback 2020』への参加は、シューゲイザーの音楽シーンとの関係を示す出来事でもあった。11月19日にはSOVAへの所属移籍を発表し、12月13日には白川さやかの卒業を告知。初期4人体制は翌年に大きな節目を迎えることとなった。'
]],
['2021','最初のメンバー交代 ― 3人体制から新たな4人体制へ',[
'1月21日に単独公演「40 minutes poetry vol.1」を開催。2月23日の白川さやか卒業公演「-ひかり-」では、同じ公演の中で初期4人体制から内山結愛、甲斐莉乃、月日の3人体制へ移行した。3月12日には追加メンバーオーディションを告知し、5月22日の2周年単独公演「RAY003 the character of the dream」を経て、6月23日に2ndシングル『Yellow』を発売した。',
'7月3日の2周年ワンマンライブ「moment」は、3人体制の区切りであると同時に、琴山しずくが加入して4人体制へ移行した公演となった。新ロゴも同日に発表された。白川の卒業と琴山の加入がそれぞれ同一公演内で体制の切り替わる形で行われたことは、RAYの体制別の歴史を辿る際に重要である。',
'その後は『Yellow』のリリース記念企画や各地での公演を重ねた。10月10日の「Route 68 in MACHIDA」ではまちだガールズクワイアと共演し、12月12日には大阪でリクエストアワードを掲げたワンマンライブを開催。12月25日には成宮アイコとの『ひかりのファンファーレ』も発表された。グループの再編を進めながら、他の表現者との共同制作やライブ活動を継続した年である。'
]],
['2022','3周年・活動休止を経て、初の5人体制で再始動',[
'年初から月日の活動休止・部分出演に関する告知があり、5月8日には3周年ワンマンライブ「works」を開催。5月25日に2ndアルバム『Green』を発売し、沖縄・東京・北海道を含む「パラレルフレルツアー」も展開した。5月には甲斐莉乃の活動休止についても発表があり、作品発表と並行して体制の大きな転換が進んでいた。',
'5月27日、現体制の終了と活動休止が発表され、29日には新体制のオーディションを告知。7月20日にはFor Tracy Hydeとのスプリット作品『フランボワーズ・パルフェのために』を発売し、7月23日の新宿BLAZEでのラストワンマンをもって甲斐莉乃と月日が卒業した。翌日から内山結愛・琴山しずくの2人が残る活動休止期間となった。',
'9月19日、新体制お披露目単独公演「story00」「story01」で愛海、月海まお、紬実詩が加入。内山・琴山と合わせて初の5人体制で再始動した。翌20日にはCOALTER OF THE DEEPERSとASTROBRITEの公演にも出演し、再始動直後から従来の音楽的なつながりを継続した。「Neighbor?」などの企画も展開し、体制は大きく変わっても、ジャンルを横断する活動は新しいメンバーへ引き継がれていった。'
]],
['2023','新体制の作品と自主企画が広がる',[
'2月1日には代代代・クロスノエシスとの3組によるスプリット『ATMOSPHERE』を発売し、共同ツアーALMOST TRANSPARENTを展開。2月25・26日には台湾のEmerge Festにも出演した。2月の「#RAY_Bud」から5月の「#RAY_Bloom」へ進み、記念公演を軸に5人体制としての活動を積み重ねた。',
'音源面では『読書日記』『秘密がいたいよ』『ため息をさがして』『フロンティア』『ディス・イズ・ノット・ア・ラブソング』『Bloom』と作品発表が続き、10月18日にアルバム『Camellia』を発売した。10月9日にはNaNoMoRaLとのスプリット作品も発表しており、新体制の楽曲制作と他グループとの共同制作が同時に広がった。',
'ライブの企画も多彩になった。6月11日の「Relationship」、7月30日の内山結愛による「tie in reaction」、9月17日の「Destroy the Wall」、9月24日の「#NOISE_DANCE_FRENZY」など、対バンの組み合わせや音楽的なテーマに特色を持つ企画が増えていく。個人活動でも内山が5月24日に『I』、琴山が9月9日に『KOTTO HIKIGATARI 1』を発表。12月17日の表RAY・裏RAY企画では、定番だけではない楽曲にも光を当てた。新体制の一年間を通じて、RAYとしての作品・ライブとメンバー個人の活動がともに充実した。'
]],
['2024','5周年とアジア遠征 ― 表現・活動地域の拡大',[
'4月3日に『vase』を発売し、5月3日に5周年公演を開催した。7月にはRAY ASIA TOUR 2024で韓国・中国へ遠征。国内の企画やフェスへの出演に加え、海外でも作品とパフォーマンスを届ける機会が増えた。一方、3月9日や7月9日には愛海の活動休止に関する告知があり、8月7日にも休止期間について発表された。メンバーの出演状況が変動する中で活動が続けられた。',
'9月21日の「Perennial」などワンマン公演を重ねるかたわら、音源では9月11日のコンピレーション『シューティングスター』、10月30日の『KEEP IDOL & SHOEGAZE』、11月11日のカバー『初恋サイダー』、12月31日の『See ya!』と多様な発表が続いた。12月30日には「#FeelFreeToRemix」の始動も発表され、既存曲を別の表現へ展開する動きが一層明確になった。',
'琴山しずくは個人活動で「ホットココアの憂鬱」「ミルフィーユ」「いいかげん」「おかえし」のRemixを発表し、『TECHNO GIRL』『KOTTO HIKIGATARI 2』も制作した。年末にはBELLRING少女ハートとの共同企画「NO MY WAY」が始まり、翌年へ続くツアーにつながった。結成から5年を迎えたRAYは、グループ・個人、国内・海外、通常のライブ・異なる表現形態という複数の軸で活動を広げた。'
]],
['2025','卒業と新加入 ― Whiteへ至る作品と演奏の挑戦',[
'前年末からBELLRING少女ハートとの共同ツアー「NO MY WAY」が続き、4月5日に同名のスプリット作品を発売した。2月には『初恋サイダー』、3月には『Seasons』も発表。一方で2月4日に愛海の卒業が告知され、5月4日をもって卒業した。2022年9月に始まった5人体制はここで区切りを迎え、翌日から内山結愛、琴山しずく、月海まお、紬実詩の4人体制となった。',
'琴山が6月14日に活動へ復帰し、6月21日にはBAND SETの公演を開催。7月16日『おとぎ』、8月6日『天体』、9月3日『Bittersweet』と新曲の発表が続き、9月21日にはLIQUIDROOMで「GROOVE!」を開催。3台のドラムを用いる演奏編成も実現した。10月1日のアルバム『White』ではRIDEのMark Gardenerによる楽曲提供を受けるなど、結成当初から続く海外の音楽家との協働も新たな作品へ結実した。',
'個人活動では12月2日にWOZNIAKとの『Pulse of Ray feat. 内山結愛』、12月4日に琴山の「コットパーティー」第1回、翌5日に『hypermoshkotto』が発表・開催された。12月28日にはRAYの『sagittarius』を発売。そして12月30日の「#MOD_0」で春音友希が加入し、再び5人体制となった。体制の変化を経験する一方、ライブでの演奏と音源双方の可能性を拡張した一年であった。'
]],
['2026','MOD ― 変化する表現と再び4人へ',[
'春音友希を迎えた新体制は「MOD」を2026年のテーマに掲げ、2月12日『MOSH』、2月28日『ambience』、4月25日『MOD』、4月30日『夢の中へ』を発表。5月2日のSpotify O-EASTでの「#MOD_GROOVE - SOUND VISUALIZATION -」では、演奏だけでなく映像や照明も組み合わせる方向を示した。リミックス、BAND SET、通常のステージといった異なる演奏方法が、新体制でも活動の柱となっている。',
'6月6日には「のうまらいず」がデビューし、7月には阿波踊りとの企画や『ぞめき』、IDOL BAND SETの公演が続いた。8月にはkinoue64との台湾・香港公演、25日にはSITUASIONとのスプリット『KILL THEM ALL』を発売。9月19日の「#MOD_GROOVE改」、20日の『ゴースト』へと、共同制作やライブごとに異なる表現を展開した。',
'4月28日に琴山しずくの卒業が発表され、9月23日の「#MOD_moment」をもって卒業。2021年の「moment」で加入してから約5年を経た節目となった。翌日から内山結愛、月海まお、紬実詩、春音友希の4人体制で活動を継続し、秋以降は「GLOWING UP!!」などの企画やBAND SETでの遠征も重ねている。'
]]
];
const historyEscape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const historyDate=v=>String(v??'').replace(/^(\d{4})[/-](\d{1,2})[/-](\d{1,2}).*$/,(_,y,m,d)=>y+'/'+m.padStart(2,'0')+'/'+d.padStart(2,'0'));
const today=new Intl.DateTimeFormat('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).replace(/-/g,'/');
const historyEvents=RAY_EVENT_DATA.filter(e=>String(e.category).split(/[,，、｜\n]+/).some(c=>c.trim()==='ピックアップイベント')).sort((a,b)=>a.date.localeCompare(b.date));
const historyDiscs=RAY_DISCOGRAPHY_DATA.filter(row=>row[13]===true||String(row[13]).toUpperCase()==='TRUE').sort((a,b)=>historyDate(a[0]).localeCompare(historyDate(b[0])));
const historyStatus=e=>e.cancelled?'中止・出演キャンセル':e.postponed?'延期':historyDate(e.date)>today?'開催予定':'';
const historyShortDate=v=>{const [,m,d]=historyDate(v).split('/');return Number(m)+'月'+Number(d)+'日'};
const historyRecords=(events,discs)=>{
 const items=[...events.map(e=>({date:historyDate(e.date),label:historyEscape(e.title),status:historyStatus(e),id:e.id})),...discs.map(r=>({date:historyDate(r[0]),label:'音源『'+historyEscape(r[1])+'』',status:historyDate(r[0])>today?'発売予定':'',id:''}))].sort((a,b)=>a.date.localeCompare(b.date));
 const months=new Map();for(const item of items){const key=item.date.slice(0,7);if(!months.has(key))months.set(key,[]);months.get(key).push(item)}
 return [...months].map(([month,records])=>'<h3>'+Number(month.slice(5))+'月</h3><p>'+records.map(r=>'<span'+(r.id?' data-history-event="'+historyEscape(r.id)+'"':' data-history-release="true"')+'>'+historyShortDate(r.date)+' '+r.label+(r.status?'（'+r.status+'）':'')+'</span>').join('、')+'。</p>').join('');
};
const historyYears=[...new Set([...historyChapters.map(c=>c[0]),...historyEvents.map(e=>historyDate(e.date).slice(0,4)),...historyDiscs.map(r=>historyDate(r[0]).slice(0,4))])].sort();
const historySources={'2019':['1178101548905222144','1180785119407136768'],'2020':['1329378926943059970','1338091328849076227'],'2021':['1370328770209443849','1411321934428528644','1411323162281668616'],'2022':['1483423998444589057','1524728648607010820','1530021052231057409','1530756677481693184'],'2024':['1766418703913242945','1810599788871893381','1821169619727798475','1873752158899998769'],'2025':['1886761649115422903','1900743841508163923'],'2026':['2049111438904693057','2098336076184318385']};
const historyReports={'2019':[['結成時の報道（ぴあ）','https://lp.p.pia.jp/article/news/46424/index.html']],'2025':[['作品・演奏形態の紹介（TuneCore）','https://www.tunecore.co.jp/the-magazine/newreleases/638530']],'2026':[['新体制インタビュー（OTOTOY）','https://ototoy.jp/feature/2026011401']]};
const historyContent=document.querySelector('#history-content');
historyContent.innerHTML='<p class="history-prose">2019年の結成から現在まで、メンバーの変遷、重要な公演、作品、活動の広がりを年ごとに紹介します。本文を読むだけでRAYの歴史を辿ることができ、各年の詳しい記録もこのページ内で確認できます。</p><nav aria-label="年代別の目次" style="display:flex;flex-wrap:wrap;gap:8px;margin:24px 0">'+historyYears.map(y=>'<a class="account-link" href="#history-'+y+'">'+y+'年</a>').join('')+'</nav>'+historyYears.map(y=>{
 const chapter=historyChapters.find(c=>c[0]===y),pastEvents=historyEvents.filter(e=>historyDate(e.date).startsWith(y+'/')&&historyDate(e.date)<=today),pastDiscs=historyDiscs.filter(r=>historyDate(r[0]).startsWith(y+'/')&&historyDate(r[0])<=today),futureEvents=historyEvents.filter(e=>historyDate(e.date).startsWith(y+'/')&&historyDate(e.date)>today),futureDiscs=historyDiscs.filter(r=>historyDate(r[0]).startsWith(y+'/')&&historyDate(r[0])>today);
 const sources=(historySources[y]||[]).map(id=>'<a class="account-link" href="https://x.com/_RAY_world/status/'+id+'" target="_blank" rel="noopener noreferrer">'+historyEscape(RAY_NOTICE_DATA.find(r=>String(r[2]).includes(id))?.[1]||'公式告知')+'</a>').concat((historyReports[y]||[]).map(([label,url])=>'<a class="account-link" href="'+url+'" target="_blank" rel="noopener noreferrer">'+historyEscape(label)+'</a>'));
 return '<section class="content-section" id="history-'+y+'" style="scroll-margin-top:100px"><h2>'+y+'年'+(chapter?' ｜ '+historyEscape(chapter[1]):' ｜ 公開済みの記録・予定')+'</h2><div class="surface history-prose">'+(chapter?chapter[2].map(p=>'<p>'+historyEscape(p)+'</p>').join(''):'')+
 (pastEvents.length||pastDiscs.length?'<details><summary style="cursor:pointer;font-weight:600">この年の重要イベント・音源（公演'+pastEvents.length+'件・音源'+pastDiscs.length+'件）</summary>'+historyRecords(pastEvents,pastDiscs)+'</details>':'')+
 (futureEvents.length||futureDiscs.length?'<details><summary style="cursor:pointer;font-weight:600">今後の開催・発売予定</summary>'+historyRecords(futureEvents,futureDiscs)+'</details>':'')+
 (sources.length?'<details style="margin-top:12px"><summary style="cursor:pointer">参照資料</summary><div class="account-links">'+sources.join('')+'</div></details>':'')+'</div></section>';
}).join('');
