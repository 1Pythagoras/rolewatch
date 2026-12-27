"""Read public Nigerian listing indexes. Publish factual metadata and links only."""
import datetime as dt, hashlib, json, re, time, os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from engineering import clean, get, sources, candidates, parse
today=dt.datetime.now(dt.timezone(dt.timedelta(hours=1))).date()
fields=json.loads(Path('fields.json').read_text())
skills='Excel|SQL|Python|Power BI|JavaScript|React|AutoCAD|SOLIDWORKS|CAD|Figma|Canva|Photoshop|CRM|SAP|QuickBooks|accounting|audit|payroll|teaching|nursing|sales|communication|customer service|project management|marketing|recruitment|procurement|logistics|data analysis|research|maintenance|fabrication|inventory|writing|design|legal|social media|driving|safety|agriculture|training|banking|finance|operations|engineering|WordPress|AWS|Linux|NYSC'.split('|')
def tags(s):
 return [x for x in skills if re.search(r'\b'+re.escape(x)+r'\b',s,re.I)]
def make(title,company,place,url,field,posted,body,source):
 text=title+' '+body
 def label(p):
  m=re.search(p,text,re.I)
  return m[0].title().replace('-',' ') if m else ''
 level=next((v for p,v in [(r'\b(interns?|internship|trainee|graduate|nysc|apprentice)\b','Graduate / intern'),(r'\b(senior|lead|chief|head|director|manager|principal|supervisor|sr)\b','Senior / lead'),(r'\b(junior|assistant|entry.level|fresh)\b','Entry level'),('mid.level','Mid level')] if re.search(p,title,re.I)),'')
 mode=label(r'\b(hybrid|remote|on[- ]site)\b')
 kind=label(r'\b(full[- ]time|part[- ]time|freelance|contract|internship|temporary|volunteer)\b')
 return dict(id='ng-'+hashlib.sha256(url.encode()).hexdigest()[:16],title=title[:145],company=company[:115],place=place or 'Location unlisted',url=url,fields=[field],posted=posted,added=str(today),status='Advertised',deadline='',source=source,level=level,mode=mode,kind=kind,skills=tags(text))
def mjm(s,field):
 for chunk in re.split(r'<li class="job-info">',s)[1:]:
  h=re.search(r'<h2>\s*<a href="(/job/[a-z0-9_-]+)"[^>]*>(.*?)</a>',chunk,re.S|re.I)
  d=re.search(r'id="job-date">\s*(\d+ \w+)',chunk)
  if not h or not d:continue
  title,sep,company=clean(h[2]).rpartition(' at ')
  if not sep:continue
  try:
   date=dt.datetime.strptime(d[1]+' '+str(today.year),'%d %B %Y').date()
   if date>today:date=date.replace(year=date.year-1)
  except ValueError:continue
  if (today-date).days>30:continue
  loc=', '.join(dict.fromkeys(clean(v) for v in re.findall(r"""href=['"]/jobs-location/[^'"]+['"][^>]*>([^<]+)""",chunk.split('</ul>')[0])))
  body=clean(chunk[h.end():].split('class="job-item"')[0])
  row=make(title,company,loc,'https://www.myjobmag.com'+h[1],field,str(date),body,'MyJobMag')
  if re.search(r'and [0-9]+ other location',chunk.split('</ul>')[0]):row['multi']=True
  yield row
def jb(s):
 for x in re.split(r'<a\s+href="https://www.jobberman.com/listings/',s)[1:]:
  if 'listing-title-link' not in x[:600]:continue
  slug=x.split('"')[0]
  if not re.fullmatch('[a-z0-9-]+',slug):continue
  name=clean(x.split('>',1)[1].split('</a>')[0])
  co=clean(x.split('</a>',1)[1]).split(' Posted ')[0].removesuffix(' Featured').strip()[:100]
  vals=[clean(i) for i in re.findall(r'</svg>\s*([^<]+)',x[:11000]) if clean(i)]
  cat=re.search(r'/jobs/[^"]+"[^>]*>([^<]+)</a>',x[:4200])
  fld=clean(cat[1]).lower() if cat else ''
  fld=next((v for p,v in [('finance|account','Finance & accounting'),('marketing','Marketing'),('sales','Sales'),('creative|design','Design & architecture'),('technology|software','Technology'),('admin','Administration'),('customer','Customer service'),('engineering','Engineering'),('legal','Legal'),('health','Healthcare'),('education','Education'),('human resources','Human resources'),('management','Management')] if re.search(p,fld)), 'General')
  days=re.search(r'Posted\s+(\d+)\s+(day|week|hour|minute|month)',clean(x[:4500]),re.I)
  age=int(days[1])*dict(day=1,week=7,month=30,hour=0,minute=0)[days[2].lower()] if days else 0
  if age>30:continue
  yield make(name,co or 'Employer unlisted',vals[0] if vals else '','https://www.jobberman.com/listings/'+slug,fld,str(today-dt.timedelta(days=age)) if days else '',clean(x[:9700]),'Jobberman')
states='Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,Abuja,Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara'.split(',')
def classify(title):
 for label,words in {
  'Education':'teacher|lecturer|education|tutor|instructor|principal|professor',
  'Technology':'software|programmer|developer|IT support|technology|devops|cyber|web designer',
  'Healthcare':'doctor|nurse|health|medical|surgeon|dental|midwi|clinical|laboratory',
  'Pharmacy':'pharma','Banking':'bank|credit officer|loan officer',
  'Finance & accounting':'account|financ|audit|cashier|tax|bookkeep',
  'Sales':'sales|business development|merchandis|commercial officer',
  'Engineering':'engineer|technician|mechanic|electrical|maintenance',
  'Marketing':'market|brand|communications|social media',
  'Administration':'admin|secretary|receptionist|personal assistant|executive assistant',
  'Data & AI':'data|artificial intelligence','Agriculture':'farm|agric|agronom',
  'Driving':'driver|rider','Media & entertainment':'video|media|photograph',
  'Legal':'legal|lawyer|counsel','Design & architecture':'design|architect',
  'Customer service':'customer|client service','Logistics':'logistics|warehouse|dispatch',
  'Procurement':'supply chain|procurement|storekeeper','Human resources':'recruiter|human resources|hr officer',
  'Construction':'surveyor|construction|builder','Security':'security|guard',
  'Hospitality':'hotel|chef|waiter|restaurant|bartender','Internships':'internship|intern$|nysc',
  'Graduate programmes':'graduate|trainee','Project management':'project manager|project officer',
  'Management':'director|manager','Research':'research','Cleaning':'cleaner|janitor'
 }.items():
  if re.search(words,title,re.I):return label
 return 'General'
def scan_state(place):
 slug=place.lower().replace(' ','-')
 try:
  if os.getenv('FIXTURES'):page=Path('/tmp/states',slug).read_text(errors='replace')
  else:
   time.sleep(1)
   page=get('https://www.myjobmag.com/jobs-location/'+slug)
  return list(mjm(page,'General'))
 except Exception:return None
def scan(key):
 try:
  if os.getenv('FIXTURES'):s=Path('/tmp/feeds',key).read_text(errors='replace')
  else:
   time.sleep(1)
   s=get('https://www.jobberman.com/jobs' if key=='jobberman' else 'https://www.myjobmag.com/jobs-by-field/'+key)
  return list(jb(s) if key=='jobberman' else mjm(s,fields[key]))
 except Exception as e:
  print(key,type(e).__name__);return None
def run():
 file=Path('public/jobs.json');a=json.loads(file.read_text())
 meta={'fields':sorted(fields.values()),'sources':{}}
 jobs={k:j for k,j in a.items() if k.startswith('j:')}
 health=meta['sources']
 known={j['url']:j for j in jobs.values()}
 for j in jobs.values():
  if 'fields' not in j:
   j['fields']=['Engineering'];j['source']='Employer' if 'myjobmag' not in j['url'] and 'hotnigerianjobs' not in j['url'] else 'Job board'
   j['skills']=tags(j['title']+' '+j.get('note',''));j['level']='Graduate / intern' if re.search('intern|trainee|training',j['title'],re.I) else ''
   if j['place']=='Ibadan':j['place']='Ibadan, Oyo'
 seen={};keys=list(fields)+['jobberman']
 with ThreadPoolExecutor(max_workers=3) as pool:
  for k,rows in zip(keys,pool.map(scan,keys)):
   health[fields.get(k,'Jobberman')]=len(rows) if rows!=None else 'Unavailable'
   for j in rows or []:
    sig=tuple(re.sub(r'\W+','',j[x].lower()) for x in ('title','company','place'))
    old=known.get(j['url']) or seen.get(sig)
    if old:
     old['fields']=list(dict.fromkeys(old['fields']+j['fields']))
     if old.get('source')=='Jobberman' and old.get('posted') and j['posted']:old['posted']=min(j['posted'],old['posted'])
     seen[sig]=old;continue
    jobs['j:'+j['id']]=known[j['url']]=seen[sig]=j
 with ThreadPoolExecutor(max_workers=3) as pool:
  for place,rows in zip(states,pool.map(scan_state,states)):
   health['State · '+place]=len(rows) if rows!=None else 'Unavailable'
   for j in rows or []:
    sig=tuple(re.sub(r'\W+','',j[x].lower()) for x in ('title','company','place'))
    old=known.get(j['url']) or seen.get(sig)
    if not old:
     j['fields']=[classify(j['title'])]
     jobs['j:'+j['id']]=j
     old=j
    known[j['url']]=seen[sig]=old
    if j.get('multi'):old['multi']=True
    if old['place']=='Location unlisted':old['place']=place
    if place!=old['place'] and (old.get('multi') or j['place']==place):
     old['locations']=sorted(set(old.get('locations',[])+[place]))
 if not seen:raise RuntimeError('No fresh listing data from any index. Previous feed preserved.')
 if not os.getenv('FIXTURES'):
  for org,url in list(sources.items())[3:]:
   try:
    links=dict(candidates(org,url,get(url)))
    health[org]=len(links)
    for link,title in list(links.items())[:6]:
     if link in known:
      known[link]['lastListed']=str(today);continue
     result=parse(org,link,title,get(link))
     if result:
      j=result[0];j.update(fields=['Engineering'],source='Employer',skills=tags(title));jobs['j:'+j['id']]=j
   except Exception:health[org]='Unavailable'
 for key,j in list(jobs.items()):
  if j.get('deadline') and j['deadline']<str(today):j['status']='Closed'
  elif key.startswith('j:ng-'):
   if (today-dt.date.fromisoformat(j.get('posted') or j['added'])).days>30:del jobs[key]
  elif not j.get('deadline') and (today-dt.date.fromisoformat(j.get('lastListed',j['added']))).days>14:j['status']='Enquire'
 if os.getenv('SEMANTIC')=='1':
  try:
   from fastembed import TextEmbedding
   labels={'Design':'SOLIDWORKS mechanical design CAD engineering drawings product prototypes','Aerospace':'Aerodynamics UAV aircraft drone robotics mechatronics','Manufacturing':'Industrial production maintenance plant equipment fabrication machinery','Energy':'Power systems solar renewable energy pumps thermal'}
   pending=[j for j in jobs.values() if 'Engineering' in j['fields'] and not j.get('cv')]
   if pending:
    vec=list(TextEmbedding('BAAI/bge-small-en-v1.5',threads=2).embed(list(labels.values())+[j['title'] for j in pending]))
    for i,j in enumerate(pending):j['cv']=max(enumerate(labels),key=lambda x:float(vec[x[0]]@vec[i+4]))[1];j['semantic']=True
  except Exception:print('Optional model unavailable')
 meta['checked']=dt.datetime.now(dt.timezone.utc).isoformat()
 print(len(jobs),'records',len(seen),'indexed',health)
 file.write_text(json.dumps({**meta,**jobs},ensure_ascii=False,separators=(',',':')))
if __name__=='__main__':run()
