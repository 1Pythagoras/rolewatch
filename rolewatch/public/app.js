'use strict';
const $=id=>document.getElementById(id), esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const states='Abia,Adamawa,Akwa Ibom,Anambra,Bauchi,Bayelsa,Benue,Borno,Cross River,Delta,Ebonyi,Edo,Ekiti,Enugu,FCT (Abuja),Gombe,Imo,Jigawa,Kaduna,Kano,Katsina,Kebbi,Kogi,Kwara,Lagos,Nasarawa,Niger,Ogun,Ondo,Osun,Oyo,Plateau,Rivers,Sokoto,Taraba,Yobe,Zamfara'.split(',')
const key='rw-private-v1',cache='rw-feed',filterIds=['q','state','field','level','mode','kind','age','source','nysc','following','matchOnly']
const day=()=>new Date(Date.now()+3600000).toISOString().slice(0,10),days=s=>s?Math.floor((Date.parse(day())-Date.parse(s))/86400000):9999
const human=s=>s?new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):''
const options=(arr,sel)=>arr.map(x=>'<option '+(x===sel?'selected':'')+'>'+esc(x)+'</option>').join('')
const stages=['Track','Saved','Applied','Interview','Offer','Rejected','Hidden']
let db={},list=[],p={},tab='Jobs',limit=18,timer,current,dirty=false,editing=false
function toast(s){clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,3400)}
function persist(){try{localStorage.setItem(key,JSON.stringify(p));return true}catch{toast('Storage unavailable. Download a backup to keep your changes.');return false}}
function state(j){return p['s:'+j.id]||'Track'}
function closed(j){return j.status==='Closed'||j.deadline&&j.deadline<day()}
function followed(j){return (p.follows||[]).includes(j.company)}
function locationMatch(j,s){return !s||j.locations?.includes(s==='FCT (Abuja)'?'Abuja':s)||new RegExp('\\b'+(s==='FCT (Abuja)'?'(abuja|fct)':s)+'\\b','i').test(j.place)}
function terms(x){return (x||'').toLowerCase().split(',').map(t=>t.trim()).filter(Boolean)}
function normalize(j){
 j.fields=j.fields||['Engineering'];j.skills=j.skills||[]
 j.search=[j.company,j.title,j.place,(j.locations||[]).join(' '),j.fields.join(' '),j.skills.join(' '),j.kind,j.mode,j.level,j.focus].join(' ').toLowerCase()
 j.tokens=tokenize([j.title,j.skills.join(' '),j.focus].join(' '));return j
}
function show(title,html){
 $('heading').textContent=title;$('content').innerHTML=html
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0;dirty=false
}
function closeModal(){if(!dirty||confirm('Discard unsaved edits?')){$('modal').close();dirty=false}}
$('close').onclick=closeModal;$('modal').oncancel=e=>{e.preventDefault();closeModal()}
function download(name,text){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:name.endsWith('json')?'application/json':'text/plain'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function backup(){download('Rolewatch-Personal.json',JSON.stringify({...p,version:2}))}
function keep(j){
 if(state(j)!=='Track'||p['d:'+j.id]){let {search,...snapshot}=j;p['keep:'+j.id]=snapshot}
 else delete p['keep:'+j.id]
}
function setStage(j,s){
 p['s:'+j.id]=s;keep(j);persist();render()
}
function mark(j){
 const initials=j.company.split(/\s+/).filter(x=>/^[a-z0-9]/i.test(x)&&!/^a(n)?$/i.test(x)).slice(0,2).map(x=>x[0]).join('').toUpperCase()
 return '<span class="mark" style="background:'+['#f8eacf','#dfeee6','#e2ebf9','#ecdef6','#f8e2dd'][j.company.length%5]+'">'+esc(initials||'NG')+'</span>'
}
function chips(j){
 return '<div class="chips">'+[...new Set([...j.fields,j.mode,j.kind,j.level,...j.skills.filter(x=>x==='NYSC')].filter(Boolean))].slice(0,6).map(x=>'<span>'+esc(x)+'</span>').join('')+'</div>'
}
function when(j){
 if(closed(j))return 'Closed'
 if(j.deadline)return 'Closes '+human(j.deadline)
 if(j.status==='Enquire')return 'Check availability'
 if(j.status==='Rolling')return 'Rolling intake'
 if(j.posted)return (j.source==='Jobberman'?'Around ':'Posted ')+human(j.posted)
 return 'Added '+human(j.added)
}
function card(j){
 let s=state(j),f=fit(j)
 return '<article data-id="'+j.id+'"><div class="row"><div class="identity">'+mark(j)+'<div><button class="name" data-action="details">'+esc(j.title)+'</button><div class="company">'+esc(j.company)+' · '+esc(j.place)+(j.multi?' + more':'')+'</div></div></div><button class="bookmark" aria-label="'+(s==='Saved'?'Unsave':'Save')+' '+esc(j.title)+'" aria-pressed="'+(s==='Saved')+'" data-action="bookmark" '+(s==='Track'||s==='Saved'?'':'hidden')+'><svg viewBox="0 0 24 24"><path d="M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5z"/></svg></button></div>'+chips(j)+'<div class="status">'+[s==='Track'?'':s,f.score===null?'':f.score+'/10 fit',followed(j)?'Following':''].filter(Boolean).join(' · ')+'</div><div class="actions"><small>'+esc(when(j))+' · '+esc(j.source||'Listing')+'</small><button data-action="details" class="soft">View details</button><a href="'+esc(j.url)+'" rel="noopener noreferrer" class="outline" target="_blank">View source ↗</a></div></article>'
}
function inTab(j){
 let s=state(j)
 if(tab==='Outreach')return s!=='Hidden'&&!closed(j)&&named(j)
 if(tab==='Saved')return s==='Saved'
 if(tab==='Applications')return !['Track','Saved','Hidden'].includes(s)
 if(tab==='Hidden')return s==='Hidden'
 return ['Track','Saved'].includes(s)&&!closed(j)&&(tab==='Outreach'?j.status==='Enquire':j.status!=='Enquire')
}
function render(reset=true){
 if(reset)limit=18
 const v=id=>$(id).value,q=v('q').trim().toLowerCase().split(/\s+/)
 let rows=list.filter(j=>inTab(j)&&q.every(t=>j.search.includes(t))&&locationMatch(j,v('state'))&&(!v('field')||j.fields.includes(v('field')))&&['kind','mode','level','source'].every(k=>!v(k)||j[k]===v(k))&&(!v('age')||days(j.posted)<Number(v('age')))&&(!$('nysc').checked||j.search.includes('nysc'))&&(!$('following').checked||followed(j)))
 let sort=$('sort').selectedIndex
 if($('matchOnly').checked)rows=rows.filter(j=>fit(j).score>=5)
 $('recommend').textContent=hasPrefs()?'My matches':'Upload CV'
 $('matchOnly').disabled=!hasPrefs()
 $('matchOnly').parentElement.hidden=!hasPrefs()
 
 if(sort===1)rows.forEach(j=>j.rank=fit(j).score||0)
 rows.sort((a,b)=>(sort===1?b.rank-a.rank:sort===2?(a.deadline||'9999').localeCompare(b.deadline||'9999'):sort===3?a.company.localeCompare(b.company):0)||(b.posted||b.added).localeCompare(a.posted||a.added)||a.company.localeCompare(b.company))
 if(tab==='Outreach')rows=groupEmployers(rows)
 $('ns').textContent=list.filter(j=>state(j)==='Saved').length||''
 for(let b of $('nav').children)b.classList.toggle('active',tab===b.dataset.tab)
 $('title').textContent=({Jobs:'Find your next role.',Saved:'Your shortlist.',Applications:'Your applications.',Outreach:'Companies to contact.',Hidden:'Hidden listings.'})[tab]
 $('tagline').textContent=({Jobs:'Explore opportunities across Nigeria, from internships to leadership.',Saved:'Review saved jobs and prepare your next application.',Applications:'Track interviews, offers and decisions on this device.',Outreach:'Find employers by profession, explore their listings and draft an enquiry.',Hidden:'Change a listing’s status to bring it back.'})[tab]
 $('count').textContent=rows.length.toLocaleString()+' '+(tab==='Outreach'?(rows.length===1?'company':'companies'):tab==='Jobs'?'job'+(rows.length===1?'':'s'):rows.length===1?'result':'results')
 $('pills').innerHTML=filterIds.filter(k=>$(k).type==='checkbox'?$(k).checked:v(k)).map(k=>'<button data-reset="'+k+'">'+esc(k==='age'?v(k)+' day filter':k==='matchOnly'?'My matches':k==='following'?'Following':k==='nysc'?'NYSC':v(k))+' ×</button>').join('')
 $('cards').innerHTML=rows.slice(0,limit).map(tab==='Outreach'?employerCard:card).join('')||'<div class="empty"><h3>'+(!rows.length&&tab==='Saved'?'No saved matches':tab==='Applications'?'No applications here yet':'No matches here')+'</h3><p>'+(tab==='Applications'?'Open a job and change its status to Applied.':'Try another keyword or clear the filters.')+'</p><button id="again">Explore all jobs</button></div>'
 $('more').hidden=rows.length<=limit
}
function clearAll(){filterIds.forEach(k=>{$(k).checked=false;if($(k).type!=='checkbox')$(k).value='' });$('sort').selectedIndex=0}
function switchTo(t){tab=t;clearAll();render();window.scrollTo(0,0)}
$('nav').onclick=e=>{let t=e.target.closest('button')?.dataset.tab;if(t)switchTo(t)}
$('pills').onclick=e=>{let k=e.target.dataset.reset;if(k){if($(k).type==='checkbox')$(k).checked=false;else $(k).value='';render()}}
$('clear').onclick=()=>{clearAll();render()}
$('search').onsubmit=e=>{e.preventDefault();render();$('count').scrollIntoView({block:'start'})}
$('more').onclick=()=>{limit+=18;render(false)}
filterIds.forEach(k=>$(k).oninput=()=>render())
$('sort').onchange=()=>{if($('sort').selectedIndex===1&&!p.profile)profile();render()}
const toggle=document.querySelector('aside h3')
toggle.tabIndex=0;toggle.setAttribute('role','button')
toggle.onclick=()=>{let open=document.querySelector('aside').classList.toggle('open');toggle.setAttribute('aria-expanded',open)}
toggle.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle.click()}}
function valid(j){return j&&typeof j.id==='string'&&/^[a-z0-9-]{1,75}$/.test(j.id)&&typeof j.title==='string'&&typeof j.company==='string'&&/^https:\/\/[^\s]+$/.test(j.url)&&(!j.fields||Array.isArray(j.fields))&&(!j.skills||Array.isArray(j.skills))}
function populate(){
 const pool=new Map()
 for(const [k,j] of Object.entries(p))if(k.startsWith('keep:')&&valid(j))pool.set(j.id,normalize({...j,status:'Closed'}))
 for(const [k,j] of Object.entries(db))if(k.startsWith('j:')&&valid(j))pool.set(j.id,normalize(j))
 list=[...pool.values()]
 for(let [k,arr] of [['state',states],['field',db.fields||['Engineering']],['source',[...new Set(list.map(j=>j.source).filter(Boolean))].sort()]]){
 let prev=$(k).value;$(k).innerHTML=$(k).options[0].outerHTML+options(arr,prev)
 }
 $('profile').textContent=p.profile?.name?.split(' ')[0]?.slice(0,14)||'My profile'
 render()
}
async function read(){
 $('reload').disabled=true;let cached=false
 try{
 let r=await fetch('./jobs.json',{cache:'no-store'});if(!r.ok)throw Error()
 let a=await r.json();if(!a.checked)throw Error();db=a
 try{localStorage.setItem(cache,JSON.stringify(a))}catch{}
 }catch{cached=true;try{db=JSON.parse(localStorage.getItem(cache))||db}catch{}}
 $('reload').disabled=false
 $('latest').textContent=db.checked?(cached?'Cached · ':'Updated ')+new Date(db.checked).toLocaleString('en-GB',{timeZone:'Africa/Lagos',dateStyle:'medium',timeStyle:'short'})+' WAT':'Unable to load jobs. Retry refresh.'
 if(hasPrefs()&&tab==='Jobs')$('sort').selectedIndex=1
 populate()
}
function profile(after){
 const pr=p.profile||{}
 show('My profile','<h2>Personalise Rolewatch</h2><p>Optional and free. Your details and drafts stay in this browser. There is no account or automatic sync.</p><form id="pf"><label>Name<input maxlength="80" id="person" required autocomplete="name"></label><label>Preferred profession<select id="profession"><option value="">Any profession</option>'+options(db.fields||[],pr.field)+'</select></label><label>Preferred location<select id="location"><option value="">All Nigeria</option>'+options(states,pr.location)+'</select></label><label>Skills, separated by commas<input id="skills" maxlength="300" placeholder="Excel, accounting, payroll"></label><label>Introduce yourself<textarea id="intro" maxlength="600" placeholder="Write a sentence about your background and experience."></textarea></label><label>A project or achievement<textarea id="example" maxlength="850" placeholder="What did you do, and what changed as a result?"></textarea></label><div class="actions"><button class="fill">Save profile</button><button type="button" id="showHidden">Hidden jobs</button></div></form><h3>Companies you follow</h3><div id="companies"></div><p>Use the Companies I follow filter to see their listings.</p><h3>Data & backups</h3><p>Import a previous Rolewatch file or move a backup between devices. The file contains private information. Keep it off public websites.</p><div class="actions"><button id="importBtn" class="outline">Import backup (JSON)</button><input hidden type="file" id="importFile" accept=".json"><button class="outline" id="backup">Download backup</button><button id="erase">Clear local profile and activity</button></div><p id="feedback" role="status"></p>')
 for(const [k,v] of Object.entries({person:pr.name,skills:pr.skills,intro:pr.intro,example:pr.example}))$(k).value=v||''
 cvControls(pr)
 $('companies').textContent=(p.follows||[]).join(' · ')||'Select Follow company on a listing to start.'
 $('pf').oninput=()=>dirty=true
 $('pf').onsubmit=e=>{
 e.preventDefault()
 if(!$('person').value.trim())return
 p.profile={...pr,revised:true,targets:$('targets').value,qualification:$('qualification').value,years:$('years').value,level:$('prefLevel').value,mode:$('prefMode').value,name:$('person').value.trim(),field:$('profession').value,location:$('location').value,skills:$('skills').value,intro:$('intro').value,example:$('example').value}
 let ok=persist();dirty=false;closeModal();populate()
 if(typeof after==='function'){after();return}
 if(hasPrefs())matches()
 if(ok)toast(hasPrefs()?'Profile saved. Showing matching jobs.':'Profile saved on this device.')
 }
 $('showHidden').onclick=()=>{closeModal();if(!$('modal').open)switchTo('Hidden')}
 $('backup').onclick=backup
 $('importBtn').onclick=()=>$('importFile').click()
 $('importFile').onchange=async e=>{
 try{
 let file=e.target.files[0];if(!file)return
 if(file.size>10000000)throw Error()
 let from=JSON.parse(await file.text()),next={}
 if(!from?.profile?.name&&from?.version!==2)throw Error()
 if(from.profile){
  if(typeof from.profile.name!=='string'||(from.profile.skills&&typeof from.profile.skills!=='string'))throw Error()
  next.profile=from.profile
 }
 if(Array.isArray(from.follows))next.follows=from.follows.filter(x=>typeof x==='string')
 for(let [k,v] of Object.entries(from)){
  if(k.startsWith('out:')&&typeof v?.email==='string')next[k]=v
  if(/^s:[a-z0-9-]{1,75}$/.test(k)&&stages.includes(v))next[k]=v
  if(/^[ad]:[a-z0-9-]{1,75}$/.test(k)&&typeof v?.email==='string'&&typeof v.letter==='string')next[k]=v
  if(/^keep:[a-z0-9-]{1,75}$/.test(k)&&valid(v))next[k]=v
 }
 if(Object.keys(p).length&&!confirm('Replace this browser’s profile, saved jobs and drafts with this backup?'))return
 localStorage.setItem(key,JSON.stringify(next));p=next;dirty=false;closeModal();populate();toast('Backup imported on this device')
 }catch{$('feedback').textContent='Could not import. Choose a Rolewatch personal JSON file and allow browser storage.'}
 }
 $('erase').onclick=()=>{if(confirm('Delete your profile, drafts and saved jobs from this browser? Download a backup first if needed.')){localStorage.removeItem(key);p={};dirty=false;closeModal();populate();switchTo('Jobs')}}
}
$('profile').onclick=$('privacy').onclick=profile
function detail(j){
 current=j
 let f=fit(j),stage=state(j),signal=closed(j)?'Archived or closed. Check the source before applying.':j.status==='Enquire'?'Enquiry only. Hiring is unconfirmed.':'The source may change or close. Verify the deadline and requirements before applying.'
 show('Role details','<h2>'+esc(j.title)+'</h2><div class="company">'+esc(j.company)+' · '+esc([j.place,...(j.locations||[])].join(', '))+(j.multi?' · Check source for full list':'')+'</div>'+chips(j)+'<strong>'+esc(when(j))+'</strong><p>'+esc(j.note||'')+'</p>'+(j.skills.length?'<p>Listing mentions '+esc(j.skills.join(', '))+'.</p>':'')+'<p>'+signal+' Never pay a recruitment fee.</p><div class="actions"><a class="fill" target="_blank" rel="noopener noreferrer" href="'+esc(j.url)+'">Open '+esc(j.source||'source')+' ↗</a><button id="follow" class="outline">'+(followed(j)?'Unfollow company':'Follow company')+'</button></div><label>Application status<select id="stage">'+options(stages,stage)+'</select></label><h3>Application assistant</h3><p id="match"></p><p id="reason"></p><p>Fit is a guide based on available evidence. It does not predict a job offer.</p><div class="actions"><button id="make" class="soft">'+(p.profile?'Open email & cover letter':'Create a profile for drafts')+'</button></div><p id="feedback"></p>')
 $('match').textContent=(f.score===null?'':f.score+'/10 fit · ')+(p.profile?.evidence&&j.cv?'Recommended CV: '+f.cv:'Highlight relevant '+String(f.cv||'professional').toLowerCase()+' experience in your CV.')
 $('reason').textContent=f.why||'Add a profession, skills or location to your profile for a match rating.'
 $('follow').onclick=()=>{let names=new Set(p.follows||[]);if(names.has(j.company))names.delete(j.company);else names.add(j.company);p.follows=[...names];let ok=persist();render();detail(j);if(!ok)$('feedback').textContent='Browser storage unavailable.'}
 $('stage').onchange=()=>{setStage(j,$('stage').value);$('feedback').textContent='Status updated on this device.'}
 $('make').onclick=()=>p.profile?drafts(j):profile(()=>drafts(j))
}
function drafts(j){
 let pr=p.profile,a=pr.revised?null:p['a:'+j.id],custom=p['d:'+j.id],ev=pr.revised?null:pr.evidence?.[j.cv]
 let greeting='Dear '+j.company+' team,',sig='Best regards,\n'+pr.name
 let inquiry=j.status==='Enquire'
 let intro=inquiry?'I’m writing to ask whether you’re considering applicants for '+j.title+' at '+j.company+'.':'I’m applying for the '+j.title+' position at '+j.company+'.'
 const skills=terms(pr.skills).filter(x=>j.search.includes(x)).slice(0,3)
 let example=pr.example||ev?.[1]||'[Add a brief example of relevant work and its outcome.]'
 let d={subject:inquiry?'Enquiry about '+j.title:j.title,email:[greeting,intro,ev?.[0]||pr.intro||'',pr.timing,'I’ve attached my CV for your consideration. Thank you for your time.',sig].filter(Boolean).join('\n\n'),letter:[greeting,intro+' '+(pr.intro||''),example,skills.length?'I’d be glad to bring my experience with '+skills.join(', ')+' to the team.':'',pr.timing,'I’d welcome the chance to discuss how I could contribute at '+j.company+'.','Yours sincerely,\n'+pr.name].filter(Boolean).join('\n\n'),...a,...custom}
 show('Application assistant','<h2>'+esc(j.title)+'</h2><p>'+esc(j.company)+' · Review these editable drafts, replace bracketed text and attach your own CV. Nothing is submitted automatically.</p><label>Subject<input id="subject"></label><label>Application email<textarea id="email" rows="9"></textarea></label><button id="copyEmail">Copy email</button><label>Cover letter<textarea id="letter" rows="12"></textarea></label><button id="copyLetter">Copy letter</button><div class="actions"><button id="save" class="fill">Save edits</button><button id="txt" class="outline">Download text</button></div><p role="status" id="feedback"></p>')
 for(let k of ['subject','email','letter']){$(k).value=d[k];$(k).oninput=()=>{dirty=true;$('feedback').textContent='Unsaved edits'}}
 for(let k of ['Email','Letter'])$('copy'+k).onclick=async()=>{let t=$(k.toLowerCase());try{await navigator.clipboard.writeText(t.value);$('feedback').textContent='Copied'}catch{t.select();$('feedback').textContent='Select Copy to copy the text.'}}
 $('save').onclick=()=>{p['d:'+j.id]={subject:$('subject').value,email:$('email').value,letter:$('letter').value};keep(j);dirty=!persist();$('feedback').textContent=dirty?'Save failed. Download your text.':'Saved on this device.'}
 $('txt').onclick=()=>download(j.id+'.txt',['subject','email','letter'].map(k=>$(k).value).join('\n\n'))
}
$('cards').onclick=e=>{
 if(e.target.id==='again')return switchTo('Jobs')
 let action=e.target.closest('button')?.dataset.action,j=list.find(j=>j.id===e.target.closest('article')?.dataset.id)
 if(!j)return
 if(action==='company')return employer(j)
 if(action==='enquire')return enquire(j)
 if(action==='bookmark')setStage(j,state(j)==='Saved'?'Track':'Saved')
 if(action==='details')detail(j)
}
$('coverage').onclick=()=>show('Search coverage','<h2>Latest scan</h2><p>'+esc($('latest').textContent)+'</p><p>Searches are scheduled for 7 am and 5 pm Nigerian time. Refresh loads the latest published results. Counts show source matches before duplicates and eligibility checks. Zero means no matching links were parsed.</p><h3>Fields, sources & locations</h3><div id="coverageList">'+Object.entries(db.sources||{}).map(([k,v])=>'<div>'+esc(k)+' · '+esc(v)+'</div>').join('')+'</div>')
$('recommend').onclick=()=>matches()
$('reload').onclick=read
try{p=JSON.parse(localStorage.getItem(key))||{}}catch{}
read()
