#!/usr/bin/env python3
"""Import an exported spreadsheet workbook. Uses only the Python standard library."""
import sys, json, re, zipfile, xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path

root = Path(__file__).resolve().parent.parent
z = zipfile.ZipFile(sys.argv[1]); ns={'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
w=ET.fromstring(z.read('xl/workbook.xml')); rel=ET.fromstring(z.read('xl/_rels/workbook.xml.rels')); rels={r.get('Id'):r.get('Target').lstrip('/') for r in rel}
shared=[]
if 'xl/sharedStrings.xml' in z.namelist():
 for si in ET.fromstring(z.read('xl/sharedStrings.xml')): shared.append(''.join(t.text or '' for t in si.iter('{%s}t'%ns['x'])))
def read(name):
 sheet=next(s for s in w.find('x:sheets',ns) if s.get('name')==name); path=rels[sheet.get('{%s}id'%ns['r'])]; path=path if path.startswith('xl/') else 'xl/'+path
 rows=[]
 for row in ET.fromstring(z.read(path)).findall('.//x:sheetData/x:row',ns):
  vals={}
  for c in row.findall('x:c',ns):
   col=re.match('[A-Z]+',c.get('r')).group(); idx=0
   for ch in col: idx=idx*26+ord(ch)-64
   v=c.find('x:v',ns); value=v.text if v is not None and v.text else ''
   if c.get('t')=='s' and value: value=shared[int(value)]
   elif c.get('t')=='b': value='TRUE' if value=='1' else 'FALSE'
   elif c.get('t')=='inlineStr': value=''.join(t.text or '' for t in c.iter('{%s}t'%ns['x']))
   if value: vals[idx-1]=value
  if vals:
   arr=['']*(max(vals)+1)
   for i,v in vals.items(): arr[i]=v
   rows.append(arr)
 header=rows[0]
 return [dict(zip(header,row)) for row in rows[1:] if any(row)]
def date(v, timed=False):
 if not v:return ''
 try:
  d=datetime(1899,12,30)+timedelta(days=float(v)); return d.strftime('%Y-%m-%dT%H:%M' if timed and (d.hour or d.minute) else '%Y-%m-%d')
 except (ValueError,OverflowError):
  m=re.search(r'(\d{4})[年/.-](\d{1,2})[月/.-](\d{1,2})(?:日?\s*(\d{1,2})[時:](\d{1,2}))?',str(v))
  if not m:return str(v)
  y,mo,da,h,mi=m.groups(); return f'{int(y):04}-{int(mo):02}-{int(da):02}'+(f'T{int(h):02}:{int(mi):02}' if timed and h else '')
def clean(v): return re.sub(r'(?<=\d)\.0$', '', re.sub(r'\s+',' ',str(v or '')).strip()).replace('紬実氏','紬実詩')
def fields(d):
 dt=date(d,True); day=dt[:10]; parts=day.split('-')
 return {'date':dt,'year':parts[0] if len(parts)==3 else '', 'month':int(parts[1]) if len(parts)==3 and parts[1].isdigit() else 0,'day':int(parts[2]) if len(parts)==3 and parts[2].isdigit() else 0,'time':dt[11:16]}
def write(name,data): (root/'data'/name).write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
now=datetime.now(timezone.utc).isoformat(); old=json.loads((root/'data/events.json').read_text()); oldmap={(e['date'],e['title']):e for e in old['events']}; flags=['travel','hosted','oneMan','twoMan','threeMan','collaboration','birthdayOrProduced','specialSet','acousticSet','predawn','neighbor','relationship','atmosphere','tieInReaction','noMyWay','bandSet','feedbackSet','percussionSet','chanzwerkSet','experimentalVjSet','grooveSet','moshSet','rayphexTwin','uchiyamaSolo','uchiyamaAcousticSet','djUchiyama','kaiBirthdayBand','kotoyamaSolo','kottrianBand','djKotoyama','kotoyamaTechnoSet','hypermoshkotto','tsukiumiSolo','djTsukiumi','tsukiumiNoiseSet','tsumugiAcousticSet','djTsumugi','extrome','totalFeedback']
events=[]
for r in read('イベント出演情報'):
 base=fields(r.get('開演日時')); title=clean(r.get('公演名'))
 if not base['year'] or not title: continue
 prev=oldmap.get((base['date'],title),{}); e={**base,'title':title,'venue':clean(r.get('会場')),'benefit':clean(r.get('予約特典')),'price':clean(r.get('料金')),'drink':clean(r.get('D代')),'performers':clean(r.get('出演者')),'outfit':clean(r.get('衣装')),'guests':clean(r.get('共演者')),'url':clean(r.get('イベント情報URL')),'notes':r.get('備考','')}
 e.update({k:prev[k] for k in flags if k in prev}); e['classificationKnown']=prev.get('classificationKnown', bool(prev)); e['postponed']=r.get('延期')=='TRUE';e['cancelled']=r.get('中止')=='TRUE';e['status']='cancelled' if e['cancelled'] else 'postponed' if e['postponed'] else '';events.append(e)
events.sort(key=lambda x:(x['date'],x['title'])); sets={}; stats=[]
alias={'Fading Lights（English ver.）':'Fading Lights','サテライト（Doom ver.）':'サテライト','フロンティア サインREMIX':'フロンティア','See ya! サインREMIX':'See ya!','17 サインREMIX':'17','See ya!（RAYCHANZWERK SET）':'See ya!','See ya!（RAYCHANZWERK SET REMIX）':'See ya!','サイン（RAYCHANZWERK SET）':'サイン','サイン（RAYCHANZWERK SET REMIX）':'サイン','フロンティア（RAYCHANZWERK SET）':'フロンティア','フロンティア（RAYCHANZWERK SET REMIX）':'フロンティア','See ya!（Born Slippy Remix）':'See ya!','See ya!（RAYPHEX TWIN Remix）':'See ya!','See ya! - SKUMSCAMSCUM Remix':'See ya!'}
for r in read('セットリスト'):
 dt=date(r.get('開演日時'),True); song=clean(r.get('楽曲名'))
 if not dt or not song or song=='-':continue
 item={'artist':clean(r.get('出演者')),'form':clean(r.get('形態')),'type':clean(r.get('種別')),'order':clean(r.get('曲順')).removesuffix('.0'),'song':song}; sets.setdefault(dt,[]).append(item)
 if r.get('統計対象')=='TRUE':stats.append({'date':dt,**item,'form':item['form'] or '未記載','statisticSong':alias.get(song,song)})
for e in events: e['setlists']=sets.get(e['date'],[])
write('events.json',{'source':'Google スプレッドシート「イベント出演情報」','sourceSyncedAt':now,'sourceFlagKeys':old.get('sourceFlagKeys',[]),'setlistsSource':'Google スプレッドシート「セットリスト」','setlistsSyncedAt':now,'events':events})
write('setlist-statistics.json',{'source':'Google スプレッドシート「セットリスト」','sourceSyncedAt':now,'scope':'「統計対象」が TRUE のレコード','entries':sorted(stats,key=lambda x:(x['date'],x['statisticSong']))})
for sheet,filename,day,artist,form in [('オリジナル楽曲','songs.json','初披露日','アーティスト名','披露形態'),('限定披露','limited-performances.json','開演日時','出演者','形態')]:
 songs=[]
 for r in read(sheet):
  title=clean(r.get('楽曲名'))
  if not title: continue
  songs.append({**fields(r.get(day)),'title':title,'artist':clean(r.get(artist)),'form':clean(r.get(form)),'type':clean(r.get('種別')),'originalArtist':clean(r.get('原曲アーティスト')),'lyrics':clean(r.get('作詞')),'composition':clean(r.get('作曲')),'arrangement':clean(r.get('編曲')),'choreography':clean(r.get('振付')),'alternateVersion':clean(r.get('アレンジver.'))})
 songs.sort(key=lambda x:(x['date'] or '9999',x['title']));write(filename,{'source':'Google スプレッドシート「'+sheet+'」','sourceSyncedAt':now,'songs':songs})
media=[]
for r in read('メディア情報'):
 if r.get('開演日時'): r['開演日時']=date(r['開演日時'],True)
 title=clean(r.get('タイトル')); d=date(r.get('発信日')); mediums=[clean(x) for x in (r.get('媒体') or '').split(',')]; urls=[clean(x) for x in (r.get('URL') or '').split(',')]; links=[{'medium':mediums[i] if i<len(mediums) else mediums[0], 'url':u} for i,u in enumerate(urls) if u]; parts=d.split('-'); artists=[clean(x) for x in (r.get('アーティスト名') or '').split(',') if clean(x)];
 if not any([title,d,links,artists]):continue
 media.append({'date':d,'year':parts[0] if len(parts)==3 else '', 'month':int(parts[1]) if len(parts)==3 and parts[1].isdigit() else 0,'day':int(parts[2]) if len(parts)==3 and parts[2].isdigit() else 0,'dateLabel':d.replace('-','年',1).replace('-','月',1)+'日' if len(parts)==3 else d,'title':title,'medium':mediums[0] if mediums else '', 'artists':artists,'url':urls[0] if urls else '', 'links':links,'fields':r})
write('media.json',{'source':'Google スプレッドシート「メディア情報」','sourceSyncedAt':now,'media':media})
for name,filename,datecols in [('プロフィール','profile.json',['活動開始日','活動終了日','生年月日']),('アカウント','accounts.json',[]),('体制','lineups.json',['活動開始日','活動終了日']),('衣装','outfits.json',['衣装披露日']),('活動形態','forms.json',['初演日']),('ディスコグラフィー','discography.json',['リリース日']),('グッズ情報','goods.json',['発売日（物販・店舗）','発売日（オンライン）','発売開始イベント']),('collections','collections.json',['募集開始日','募集終了日','関連イベント（開始日時）'])]:
 data=read(name)
 for r in data:
  for key in datecols:
   if key in r:r[key]=date(r[key],True)
 write(filename,{'records':data})
 print(name,len(data))
print('events',len(events),'setlist',sum(map(len,sets.values())),'statistics',len(stats),'media',len(media),'matched old flags',sum((e['date'],e['title']) in oldmap for e in events),'unmatched setlist dates',len(set(sets)-{e['date'] for e in events}))
