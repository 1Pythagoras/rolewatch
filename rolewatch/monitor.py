"""Public postings only. Never read a candidate backup or CV."""
import datetime as dt, html, re, json, urllib.request, urllib.parse, hashlib, time, os
from pathlib import Path
today=dt.datetime.now(dt.timezone(dt.timedelta(hours=1))).date().isoformat()
sources={
'MyJobMag engineering':'https://www.myjobmag.com/jobs-by-field/engineering',
'MyJobMag graduates':'https://www.myjobmag.com/jobs-by-field/graduate-jobs',
'MyJobMag internships':'https://www.myjobmag.com/jobs-by-field/internships',
'Diboruwa':'https://www.diboruwa.com/careers',
'Terra Industries':'https://www.terraindustries.co/careers',
'ZICS':'https://www.zics.ng/jobs',
'RapidForge':'https://rapidforge.now/careers',
'Digital Manufacturing Makerspace':'https://digitalmanufacturingmakerspace.com/careers',
'Tranos':'https://www.tranos.ng/careers',
'Nigerian Foundries':'https://nigerianfoundries.com/career/'}
def get(url):
 req=urllib.request.Request(url,headers={'User-Agent':'Rolewatch/1.0 (Nigerian engineering vacancy link monitor)'})
 with urllib.request.urlopen(req,timeout=12) as r:
  if urllib.parse.urlsplit(r.url).hostname!=urllib.parse.urlsplit(url).hostname:raise ValueError()
  return r.read(2500000).decode('utf8','replace')
def clean(s):return ' '.join(html.unescape(re.sub('<[^>]*>',' ',s)).split())
def match(p,s):return re.search(p,s,re.I)
def date(s):
 m=match(r'(?:Expires|Deadline|Closing Date)\s*:?\s*([a-z]{3,9} \d{1,2},? 20\d\d|\d{1,2}(?:st|th|nd|rd)? [a-z]+,? 20\d\d)',clean(s))
 if m:
  for fmt in ['%b %d %Y','%B %d %Y','%d %b %Y','%d %B %Y']:
   try:return dt.datetime.strptime(re.sub(r'(?<=\d)(st|th|rd|nd)|,','',m[1]),fmt).date().isoformat()
   except ValueError:pass
 return ''
def candidates(source,url,s):
 for path,text in re.findall(r'<a\b[^>]*?href=["\x27]([^"\x27]+)["\x27][^>]*>(.*?)</a>',s,re.I|re.S):
  link=urllib.parse.urljoin(url,path).split('#')[0].split('?')[0].rstrip('/')
  if not link.startswith('https://'+urllib.parse.urlsplit(url).hostname+'/') or link==url:continue
  title=clean(text).split(' at ')[0]+' '+link.split('/')[-1].replace('-',' ')
  if source.startswith('MyJobMag') and '/job/' not in link:continue
  if not match(r'engineer|mechanical|solidworks|\bcad\b|robotic|manufactur|fabrication|prototyp|solar|technica[l]|graduate trainee|internship',title):continue
  if match(r'\b(senior|lead|manager|head|chief|sales|software|civil|frontend|backend|network|staff|electrical|developer|account|finance|sales|director|commercial|marketing|hr)\b',title):continue
  if not source.startswith('MyJobMag') and not match(r'/jobs?/|/careers/|/vacanc|/internship',link):continue
  yield link,clean(text)[:120]
def parse(source,link,title,s):
 board=source.startswith('MyJobMag')
 meta={}
 for raw in re.findall(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>',s,re.S|re.I):
  try:
   b=json.loads(raw)
   if isinstance(b,dict) and b.get('@type')=='JobPosting':meta=b;break
  except ValueError:pass
 if board and not meta:return
 desc=clean(meta.get('description') or re.sub(r'<(style|script).*?</\1>','',s,flags=re.S))[:12000]
 title=clean(meta.get('title') or title or link.split('/')[-1].replace('-',' '))[:100]
 org=clean(meta.get('hiringOrganization',{}).get('name') or source)
 if not board:
  if match('view job|view role|apply now',title):title=link.split('/')[-1].replace('-',' ').title()
  if not match(r'intern|graduate|trainee|entry.level|junior|assistant|apprentice|nysc',title):return
 txt=title+' '+desc
 if not match(r'mechanical|solidworks|\bcad\b|mechatron|solar|manufactur|prototyp|industrial engineer|aerospace|robotic|drone engineer|fabrication',txt):return
 if match(r'(completed|completion of|post[- ]?|discharge).{0,14}nysc|nysc.{0,16}(certificate|discharge|completed|exemption)|applications? (?:are )?closed|no longer accepting|application fee',desc):return
 exp=match(r'Experience\s*(\d+)\b',clean(s)) if board else None
 if (exp and int(exp[1])>2) or match(r'(?<![\d–-])(?:[3-9]|1\d)\+?\s*years? (?:of )?(?:relevant |work |professional )?experience',desc) and not match(r'\b[012]\s*[-–]\s*[345]',desc):return
 end=date(s)
 if end and end<today:return
 if meta.get('datePosted','')[:10] and not end and meta['datePosted'][:10]<(dt.date.fromisoformat(today)-dt.timedelta(days=45)).isoformat():return
 loc=meta.get('jobLocation') or [{}]
 addr=(loc[0] if isinstance(loc,list) else loc).get('address') or {}
 if not isinstance(addr,dict):addr={}
 place=addr.get('addressRegion') or addr.get('addressLocality') or 'Nigeria · confirm location'
 if not board and match('London|Ghana|Accra',desc) and not match('Nigeria|Abuja|Lagos',desc):return
 cv=next((c for c,p in [('Aerospace','robot|drone|aerospace|uav'),('Energy','power plant|energy|solar|turbine'),('Design','solidworks|design engineer|\\bcad\\b|3d print') ] if match(p,txt)),'Manufacturing')
 junior=bool(match('trainee|intern|entry.level|graduate|nysc|junior|assistant',title))
 note=('Check NYSC timing. ' if match('nysc',desc) else 'NYSC requirements unconfirmed. ')+('Graduate or internship lead.' if junior else 'Check experience requirements.')+' Source: '+source
 focus=next((v for pat,v in [('solidworks|engineering drawing','preparing accurate drawings for fabrication'),('prototype','building and testing prototypes'),('maintenance','identifying faults before they interrupt production'),('solar','planning the installation of solar equipment'),('fabrication','turning drawings into working parts')] if match(pat,desc)),'')
 return dict(focus=focus,id='job-'+hashlib.sha256(link.encode()).hexdigest()[:15],company=org[:100],cv=cv,title=title,place=str(place)[:90],deadline=end,note=note,url=link,status='Advertised' if board else 'Enquire',added=today,junior=junior),title+' '+desc[:700]
def run():
 file=Path('public/jobs.json');data=json.loads(file.read_text())
 known={v['url'].rstrip('/'):v for k,v in data.items() if k.startswith('j:')}
 seen=set();health={};changed=[]
 for source,url in sources.items():
  try:page=get(url)
  except Exception:health[source]='Unavailable';continue
  found=dict(candidates(source,url,page))
  health[source]=str(len(found))+' possible links' if found else 'No matching links parsed'
  for link,title in list(found.items())[:12]:
   if link in seen:continue
   if link in known:
    if known[link]['status'] in ['Open','Rolling'] and not source.startswith('MyJobMag'):
     known[link]['lastListed']=today
    continue
   seen.add(link);time.sleep(1)
   try:parsed=parse(source,link,title,get(link))
   except Exception:health[source]='Partial scan';continue
   if parsed:changed.append(parsed)
 if changed and os.environ.get('SEMANTIC')=='1':
  try:
   from fastembed import TextEmbedding
   model=TextEmbedding('BAAI/bge-small-en-v1.5',threads=2)
   labels={'Design':'Mechanical CAD, SOLIDWORKS drawings, product design and 3D printed prototypes','Aerospace':'Aerodynamics, UAV, drone development, robotics, automation and experimental testing','Manufacturing':'Industrial production, mechanical equipment maintenance, mining, fabrication and machinery','Energy':'Power generation, solar panels, pumps, renewable energy installation and thermal systems'}
   vec=list(model.embed(list(labels.values())+[t for j,t in changed]))
   for i,(j,_) in enumerate(changed):
    j['cv']=max(enumerate(labels),key=lambda x:float(vec[x[0]]@vec[i+4]))[1]
    j['semantic']=True
  except Exception:print('Model unavailable. Using keyword matches.')
 for j,_ in changed:data['j:'+j['id']]=j
 data['sources']=health
 print(health,flush=True)
 if not any('possible links' in s or s=='Partial scan' for s in health.values()):raise RuntimeError('No candidate links across all sources. Retaining the prior feed.')
 if not (changed or any('possible links' in s for s in health.values())):raise RuntimeError('All candidate sources incomplete')
 for k,v in list(data.items()):
  if not k.startswith('j:'):continue
  if v['deadline'] and v['deadline']<today:v['status']='Closed'
  elif not v['deadline'] and (dt.date.fromisoformat(today)-dt.date.fromisoformat(v.get('lastListed',v['added']))).days>14:v['status']='Enquire'
 data['checked']=dt.datetime.now(dt.timezone.utc).isoformat()
 file.write_text(json.dumps(data,indent=2,ensure_ascii=False))
 print(health,len(changed))
if __name__=='__main__':run()
