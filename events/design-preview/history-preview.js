'use strict';
const params=new URLSearchParams(location.search),view=params.get('view'),content=document.querySelector('#history-content');
const back='<p><a class="archive-return" href="history-preview.html">沿革のメニューへ戻る</a></p>';
if(view==='timeline'){
 document.querySelector('#page-title').textContent='体制の変遷';
 content.innerHTML=back+'<div class="compact-list">'+RAY_PROFILE_DATA.lineups.map(([start,end,,phase,members,detail])=>'<article class="compact-card"><h3>'+esc(dateText(start))+' 〜 '+esc(end?dateText(end):'現在')+'</h3><p>'+esc(detail)+'</p><p class="small">'+esc(phase+'｜'+namesText(members))+'</p></article>').join('')+'</div>'+back;
}else if(view==='notices'){
 document.querySelector('#page-title').textContent='お知らせ一覧';
 const groups=new Map();
 for(const row of RAY_NOTICE_DATA){const year=dateText(row[0]).slice(0,4);if(!groups.has(year))groups.set(year,[]);groups.get(year).push(row)}
 content.innerHTML=back+[...groups].map(([year,rows])=>'<section class="content-section"><h2>'+esc(year)+'年</h2><div class="compact-list">'+rows.map(([date,title,url])=>'<article class="compact-card"><p class="small">'+esc(dateText(date))+'</p><h3>'+esc(title)+'</h3><div class="account-links">'+safeLink(url,'原資料')+'</div></article>').join('')+'</div></section>').join('')+back;
 }else{
 // 編集済みの本文。根拠：プロフィール・体制、公演、ディスコグラフィー、お知らせの各シート。
 // 本文は事実を確認して追記する（未来の公演や自動生成した推測は含めない）。
 const chapters=[
 ['2019','結成とデビュー、最初の作品',[
 '5月1日、内山結愛、甲斐莉乃、白川さやか、月日の4人で活動を開始した。渋谷CHELSEA HOTELで、昼に「RAY001 the beginning of the world」、夜に「RAY002」を開催。初公演では「ネモフィラ」「Blue Monday」「バタフライエフェクト」などを披露し、ソロパートも組み込まれた。',
 '5月20日には渋谷Milkywayで「PREDAWN vol.1」を開催し、主催企画を始動させる。夏には大阪での企画も行われ、8月18日には「RAYとTHE・大阪ツアー」を実施した。グループのライブと並行して、メンバー個人としての出演も重ねていった。',
 '10月6日に自主レーベル「DISTORTED RECORDS」の設立が発表され、10月30日にシングル『Blue』をリリース。11月23日には大黒メロンちゃんをギターに迎えたRAY Acoustic Setの初演が記録されている。年末には白川が高校受験のため活動を休止する期間もあった。'
 ]],
 ['2020','初アルバムと初ワンマン、活動環境の変化',[
 '1月29日、吉祥寺CLUB SEATAで行われたRINGO DEATHSTARR来日ツアー東京公演に出演。新型コロナウイルスの流行が始まると、2月には感染症対策や参加予定イベントに関する対応を発表し、4月11日には公式通販「BOOTH」を開設した。',
 '5月23日、初のアルバム『Pink』を発売。8月23日にはギター、ベース、ドラムの演奏者を迎えたRAY BAND SETの初演が記録され、翌24日には初ワンマンライブ「birth」の公演記録がある。アーカイブにはこの公演の会場がPIA LIVE STREAMとして登録されている。9月22日にはオガワコウイチ（おやすみホログラム）をギターに迎えたAcoustic Setも披露された。',
 '11月19日に所属事務所を合同会社SOVAへ移籍することが発表された。12月13日には白川さやかの卒業が告知され、デビュー時の4人体制は翌年に転機を迎えることになる。'
 ]],
 ['2021','初めてのメンバー交代と2周年',[
 '1月21日、渋谷club asiaで単独公演「40 minutes poetry vol.1」を開催。2月23日には新宿BLAZEで白川さやか卒業公演「-ひかり-」が行われ、公演中に4人から内山結愛、甲斐莉乃、月日の3人体制へと移行した。3月12日に追加メンバーオーディションの開催を発表した。',
 '4月30日に『Pink』のカセット版が発売され、5月22日に渋谷TSUTAYA O-Crestで2周年単独公演「RAY003 the character of the dream」を開催。6月23日には2ndシングル『Yellow』をリリースした。',
 '7月3日、白金高輪SELENE b2での2周年ワンマンライブ「moment」で琴山しずくが加入し、再び4人体制となった。同日、新ロゴも発表されている。8月には『Yellow』のカセット版が発売され、9月17日には楽曲のカラオケ配信が開始された。',
 '秋には『Yellow』リリース記念ツアーを展開し、10月10日に町田CLASSIXでまちだガールズクワイアとの「Route 68 in MACHIDA」を開催。11月には『Yellow』のイエローヴァイナルが発売され、12月12日には大阪MUSEで「RAY 大阪ワンマン-リクエストアワード2021-」を開催した。'
 ]],
 ['2022','3周年、現体制終了と5人体制での再始動',[
 '年初には月日の活動休止と部分出演に関する告知があり、4人体制での活動を続ける中で、5月8日に白金高輪SELENE b2で3周年ワンマンライブ「works」を開催。5月25日に2ndアルバム『Green』を発売した。リリース記念の「パラレルフレルツアー」では、5月15日の沖縄Output、5月28日の渋谷WOMB LIVE、7月3日の札幌SPiCEなどで公演が行われた。',
 '5月27日には現体制終了・活動休止を発表し、29日に新体制メンバーオーディションの開催を告知。7月14日にシングル『moment』を発売した。7月23日の新宿BLAZEでの現体制ラストワンマンライブをもって、甲斐莉乃と月日が卒業。7月24日から内山結愛、琴山しずくの2人が残る活動休止期間に入った。',
 '9月19日、渋谷club asiaで新体制お披露目単独公演「story00」「story01」を開催。愛海、月海まお、紬実詩が加入し、内山結愛、琴山しずくと合わせた5人体制で活動を再開した。結成以来初となる5人での活動がここから始まった。'
 ]],
 ['2023','新体制の定着と新たな主催企画',[
 '2月6日、渋谷WWWで新体制初ワンマン「#RAY_Bud」を開催した。2月10日には月海まおがギターを担当するAcoustic Setの初演が記録されている。2月19日に『読書日記』、3月25日に『秘密がいたいよ』、4月16日にEP『#RAY_Bud』、4月23日に『ため息をさがして』をリリース。',
 '5月3日、渋谷Spotify O-WESTで4周年ワンマン「#RAY_Bloom」を開催。その後も5月の『フロンティア』、6月の『ディス・イズ・ノット・ア・ラブソング』、7月の『Bloom』と新作の発表が続いた。6月11日には大塚Hearts+で主催企画「Relationship vol.1」を開催した。',
 '9月17日、大塚Hearts+で「Destroy the Wall vol.1」を開催し、9月24日には渋谷WWWで新体制1周年ワンマン「#NOISE_DANCE_FRENZY」を開催。10月18日にアルバム『Camellia』を発売し、11月15日にはシングル『津軽よされ節』をリリースした。'
 ]],
 ['2024','5周年とアジアツアー、表現形式の広がり',[
 '1月30日にRAY FEEDBACK SETの初演が記録され、2月12日にアメリカ村BEYONDで新体制初の大阪ワンマン「魅・楽・可・踊・狂」を開催した。2月に『冬の手紙』、4月にEP『vase』とシングル『春なんてずっと来なけりゃいいのに』をリリース。5月3日には渋谷WWWXで5周年ワンマン「The Most Cutting Edge Alternative Idol」を開催した。',
 '7月には「RAY ASIA TOUR 2024」を展開。韓国では7月12日から14日までソウルのSTUDIO MONGHYANG、SPACE BRICK、LIVEHALL PRISMで、中国では26日から28日まで上海・広州・深圳の3都市で公演を行った。愛海については活動休止および両国のツアー欠席が告知されており、10月2日に復帰が発表された。',
 '9月21日に渋谷Veats SHIBUYAで現体制2周年ワンマン「Perennial」を開催。10月30日に『KEEP IDOL & SHOEGAZE』、11月11日に『初恋サイダー（Cover）』を発売した。12月30日は渋谷WWWで「全部、花　花と唄い、死ぬ」を開催し、同日にRAY Percussion Setの初演と「#FeelFreeToRemix」プロジェクトの始動も記録されている。12月31日には『See ya!』をリリースした。'
 ]],
 ['2025','6周年、新たな作品とメンバー加入',[
 '2月4日に愛海の卒業を発表。2月10日に『初恋サイダー』、3月1日に『呼吸と面影』、3月5日にEP『Seasons』を発売した。同年3月には追加メンバーオーディションを開催することが告知されている。DJ RAYちゃんず（3月1日）やRAYCHANZWERK SET（3月27日）など新たな活動形態も登場した。',
 '5月4日、渋谷CLUB QUATTROで「Preserved Flowers」を開催し、愛海が卒業。翌日から内山結愛、琴山しずく、月海まお、紬実詩の4人体制となった。5月16日にはライブ・特典会の動画撮影に関するレギュレーションの変更を発表。6月21日には渋谷Milkywayで全編RAY BAND SETの単独公演を開催した。',
 '7月16日に『おとぎ』、8月6日に『天体』、9月3日に『Bittersweet』を発売。8月31日にはEXPERIMENTAL VJ SET、9月21日には恵比寿LIQUIDROOMでのワンマン「GROOVE! GROOVE! GROOVE!」でRAY GROOVE SETが初演されている。10月1日にはアルバム『White』をリリースした。',
 '12月28日に『sagittarius』、30日に『ムーンパレス』をリリース。12月30日、渋谷WWWで「RAY NEW ORDER 90 min ONE-MAN「#MOD_0」」を開催し、春音友希が加入。再び5人体制となり、次の活動期へ移った。'
 ]],
 ['2026','多様なセットと大規模ワンマン、4人体制へ',[
 '2月12日にEP『MOSH』を発売し、翌13日に梅田BANGBOOで90分ワンマン「Frenzy!」を開催した。2月22日にはドラムとパーカッションを迎えたRAY GROOVE SET、28日にはEP『ambience』をリリース。3月5日にRAY MOSH SET、31日にRAYPHEX TWIN（RAY IDM SET）の初演が記録されている。',
 '4月25日に『MOD』、30日に『夢の中へ』をリリース。5月2日、渋谷Spotify O-EASTでワンマン「#MOD_GROOVE」- SOUND VISUALIZATION - を開催した。3月5日に当初の公演名「#MOD_SHIBUYA」からの変更が告知されており、活動形態の広がりとともに大型公演に取り組んだ。',
 '7月11日には大塚Hearts+で伝統音楽プロジェクト第二弾の阿波踊りとアイドルソングを組み合わせた企画の完成記念イベントを開催。翌12日に『ぞめき』をリリースし、7月20日には心斎橋ANIMAでRAY BAND SETのワンマン「IDOL BAND SET」を開催した。',
 '4月28日に琴山しずくの卒業が発表され、9月19日には渋谷duo MUSIC EXCHANGEで「#MOD_GROOVE改」を開催、20日に『ゴースト』を発売した。9月23日、渋谷Veats SHIBUYAで行われた「#MOD_moment」をもって琴山しずくが卒業。9月24日から内山結愛、月海まお、紬実詩、春音友希の4人体制で活動している。',
 '秋以降も主催企画を続け、10月14日に下北沢Shangri-Laで「GLOWING UP!!」、16日に渋谷club asiaで「熱狂打楽器集団」を開催。11月18日には下北沢Shangri-Laで「SPLIT/PAIR」を開催し、同月22日・23日にはいわきと水戸で行われた「Thank You club SONIC tour」に出演した。12月4日には大塚Hearts+で新衣装お披露目公演を開催した。'
 ]]
 ];
 const jump='<nav class="history-years" aria-label="年別目次">'+chapters.map(([year])=>'<a class="account-link" href="#year-'+esc(year)+'">'+esc(year)+'年</a>').join('')+'</nav>';
 content.innerHTML='<p class="reading">RAYの結成から現在までの歩みを、メンバーの変遷、主な公演、作品の発表を中心に振り返ります。</p>'+jump+chapters.map(([year,title,paragraphs])=>'<section class="content-section history-year" id="year-'+esc(year)+'"><h2>'+esc(year)+'年</h2><div class="history-overview">'+esc(title)+'</div><div class="history-prose">'+paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')+'</div></section>').join('');
}
