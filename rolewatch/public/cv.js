'use strict'
const vocab={
'Finance & accounting':'accountant|accounting|finance officer|financial analyst|bookkeeper|auditor|audit|ICAN|ACCA|QuickBooks|financial reporting|taxation',
'Administration':'secretary|office manager|office assistant|administrative|administration|executive assistant|personal assistant',
'Agriculture':'agriculture|agronomist|agricultural|agronomy|farming|livestock',
'Arts & languages':'translator|linguist|artist|interpreter|translation',
'Aviation':'pilot|aircraft|aerospace|flight attendant|aviation',
'Banking':'banking|banker|credit analyst|loan officer|microfinance|teller|credit risk',
'Construction':'quantity surveyor|construction|site engineer|building technology|civil engineer',
'Care & social work':'caregiver|social worker|social work|nanny|home care',
'Catering':'catering|baker|pastry|chef',
'Consulting':'consultant|consulting|consultancy',
'Writing & journalism':'journalist|journalism|editor|content writer|copywriting|copywriter|proofreading',
'Customer service':'customer service|customer care|customer support|call centre|contact centre|customer success|Zendesk',
'Education':'teacher|teaching|education|lecturer|tutor|principal|classroom management|lesson planning|curriculum development',
'Engineering':'engineer|engineering|SOLIDWORKS|AutoCAD|CAD|mechanical design|mechanical engineer|mechatronics|electrical engineer|CSWP|robotics|aerodynamics|CNC|technical drawing',
'General':'',
'Graduate programmes':'graduate trainee',
'Hospitality':'hotel|hospitality|front desk|housekeeping|waiter|restaurant',
'Human resources':'human resources|human resource management|HR officer|HR manager|human capital|HR business partner|talent acquisition|HRIS|recruitment|payroll|employee relations|onboarding',
'Technology':'software engineer|software developer|computer science|cybersecurity|web developer|IT support|information technology|frontend|backend|full stack|network engineer|cloud engineer|JavaScript|React|Node.js|DevOps|TypeScript|Java|Linux|AWS|PHP|CSS|HTML|Flutter',
'Insurance':'insurance|actuarial|underwriting',
'Internships':'internship',
'Cleaning':'cleaner|janitor|cleaning',
'Legal':'lawyer|legal|barrister|solicitor|paralegal|LLB|litigation|law|legal counsel',
'Logistics':'logistics|warehouse|dispatch|fleet management|transportation',
'Manufacturing':'manufacturing|production manager|production supervisor|quality control|plant maintenance|fabrication|machining|welding',
'Maritime':'maritime|marine|seafarer|shipping',
'Marketing':'marketing|brand manager|brand management|digital marketing|SEO|market research|social media manager|social media management|advertising|Google Ads',
'Media & entertainment':'video editor|videography|photographer|photography|video editing|media production|presenter|broadcasting',
'Healthcare':'nurse|nursing|midwife|midwifery|doctor|medical officer|medicine|medical laboratory|medical doctor|public health|patient care|physiotherapy|physiotherapist|dentist|paediatrics|optometry|registered nurse|healthcare|clinical care',
'Nonprofit':'humanitarian|NGO|nonprofit|community mobilisation|monitoring and evaluation',
'Energy & mining':'solar|photovoltaic|renewable energy|petroleum|oil and gas|mining|power systems',
'Pharmacy':'pharmacist|pharmaceutical|pharmacy|pharmacology',
'Procurement':'procurement|sourcing|supply chain|storekeeper|purchasing',
'Product management':'product management|product manager|product owner',
'Project management':'project manager|project management|project coordinator|PMP|programme manager',
'Real estate':'real estate|estate management|property manager|realtor',
'Research':'researcher|research assistant|research fellow',
'Data & AI':'data analyst|data analysis|data analytics|business analyst|data scientist|data science|business intelligence|artificial intelligence|machine learning|Power BI|Tableau|SQL|statistics',
'Risk & compliance':'risk manager|compliance|AML|KYC|risk management',
'Health & safety':'HSE|environmental health|occupational safety|NEBOSH',
'Sales':'sales|business development|sales representative|sales executive|sales manager|account executive|merchandiser|lead generation|retail sales',
'Science':'biochemistry|chemistry|microbiology|biology|physics|laboratory scientist',
'Security':'security officer|security guard|security supervisor|security manager',
'Sports & wellness':'fitness|sports|personal trainer|wellness|beautician',
'Management':'general manager|chief executive|managing director|operations manager',
'Driving':'driver|dispatch rider|chauffeur|driving',
'Travel':'travel agent|tourism|ticketing|travel consultant',
'Design & architecture':'designer|architecture|architect|graphic design|product design|UI/UX|UX design|Figma|Photoshop|Illustrator|Revit',
'Volunteering':'volunteer'
}
const tokenize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9+#]+/g,' ').trim()
function hasPhrase(haystack,needle){return !!needle&&(' '+haystack+' ').includes(' '+tokenize(needle)+' ')}
const additional='Excel|Microsoft Office|Word|PowerPoint|Google Sheets|Canva|CRM|Salesforce|SAP|Python|report writing|data entry|financial modelling|3D printing|Fusion 360|simulation|prototyping|presentation|inventory|communication|time management|teamwork|leadership|problem solving|first aid|BLS|CPR|B2B|social media|management|analysis|maintenance|reporting|coding|scheduling|research|planning|testing|operations|design|training'
function infer(text){
 const lines=text.normalize('NFKC').replace(/\r/g,'\n').split('\n').map(l=>l.replace(/\s+/g,' ').replace(/^[•●\s]+/,'').trim()).filter(Boolean)
 const clean=lines.join('\n'),all=tokenize(clean),head=tokenize(lines.slice(0,6).join(' '))
 if(all.length<45)throw Error('Too little readable text. Use a text-based PDF or Word document, or paste your CV below.')
 const name=lines.slice(0,7).map(l=>l.split(/[|·•]/)[0].replace(/^(full name|name|curriculum vitae of)\s*:?\s*/i,'').trim()).find(l=>/^[\p{L}.'’\- ]{4,65}$/u.test(l)&&l.split(' ').length>=2&&l.split(' ').length<=6&&!/curriculum vitae|resume|professional|summary|engineer|developer|profile|manager|nurse|teacher|officer|graduate|design|experience|education|analyst|accountant|university|address|nigeria/i.test(l))||''
 const score=Object.entries(vocab).map(([field,words])=>[field,words.split('|').reduce((n,w)=>n+(!w||!hasPhrase(all,w)?0:(hasPhrase(head,w)?6:1)*(w.includes(' ')?2:1)),0)]).sort((a,b)=>b[1]-a[1])
 const field=score[0][1]?score[0][0]:''
 let skills=[...new Set([...(vocab[field]||'').split('|'),...additional.split('|'),...Object.values(vocab).join('|').split('|')])].filter(w=>hasPhrase(all,w)&&!/\b(nurse|engineer|developer|teacher|officer|analyst|manager|executive|consultant|internship|accountant|director|doctor|assistant|representative|designer|pharmacist|specialist|supervisor|scientist|graduate trainee|driver|lawyer|researcher)$/i.test(w))
 const skillHeading=lines.findIndex(l=>/^(?:core |key |technical |professional )?(skills|competenc(?:y|ies))\b/i.test(l))
 if(skillHeading!==-1){
  const entries=lines.slice(skillHeading,skillHeading+4).join(';').split(/[,;•|·]/).map(x=>x.split(':').pop().trim()).filter(x=>x.length>1&&x.length<=27&&x.split(' ').length<=4&&!/@|https|education|skill|experience|certif|^\d|reference|project|profile|summary|employment|language/i.test(x))
  skills.push(...entries.slice(0,10))
 }
 skills=[...new Map(skills.map(s=>[s.toLowerCase(),s])).values()].slice(0,24)
 const qualification=lines.find(l=>/\b(?:B\.?\s?Sc|B\.?Eng|B\.?Tech|B\.?A\b|Bachelor|HND|OND|SSCE|M\.?Sc|Master of|Ph\.?D|LL\.?B|MBBS|BNSC|NCE|B\.?Ed)\b/i.test(l)&&!/@/.test(l))||''
 const heading=lines.findIndex(l=>/^(?:professional |career |personal )?(profile|summary|objective|about me)\s*:?$/i.test(l))
 const intro=heading>=0?lines.slice(heading+1,heading+5).join(' ').split(/\s+(?=EDUCATION|EXPERIENCE|SKILLS|CERTIFICATIONS|WORK HISTORY|EMPLOYMENT)/)[0].slice(0,600):''
 const example=lines.find(l=>/^(?:developed|designed|delivered|managed|led|created|analysed|analyzed|improved|built|taught|coordinated|reduced|increased|supported|implemented|maintained|assisted|provided|administered|prepared)\b/i.test(l)&&l.length>34)||''
 const titles=lines.slice(1,45).filter(l=>l.length<145&&!/[@]|http|referee|university|bachelor|honours|taught|^I |^my /i.test(l)).map(l=>l.split(/[,|·•]| (?:at|–|—|-) | \d{4}/)[0].trim()).filter(l=>l.length<65&&l.split(' ').length<=7&&/\b(engineer|developer|graduate|specialist|assistant|director|technician|supervisor|nurse|teacher|manager|analyst|designer|officer|accountant|executive|scientist|pharmacist|consultant|associate|intern|administrator|instructor|driver|representative|lawyer|clerk|coordinator)\b/i.test(l))
 const address=lines.slice(0,6).filter(l=>!/university|college|limited|school|internship/i.test(l)).join(' ')
 const location=states.find(s=>locationMatch({place:address},s))||''
 const level=/\b(engineering graduate|recent graduate|fresh graduate|entry level|graduate trainee|nysc in 20\d\d|available for nysc)\b/.test(head)?'Graduate / intern':/\b(senior|director|head of|principal)\b/.test(head)?'Senior / lead':''
 const years=clean.match(/\b\d{1,2}\+?\s+years?(?: of)? (?:relevant |professional |work )?experience/i)?.[0]||''
 return {name,field,location,skills:skills.join(', '),intro:/@|https/.test(intro)?'':intro,example,qualification:qualification.slice(0,200),targets:[...new Set(titles)].slice(0,3).join(', '),level,years}
}
async function cvText(file){
 if(!file||file.size>10*1024*1024)throw Error('Choose a CV under 10 MB.')
 if(/\.txt$/i.test(file.name))return (await file.text()).slice(0,120000)
 const bytes=new Uint8Array(await file.arrayBuffer())
 if(/\.docx$/i.test(file.name)){
  const {unzipSync,strFromU8}=await import('./readers/zip.mjs')
  let size=0
  const parts=unzipSync(bytes,{filter:f=>{
   if(!/^word\/(document|header\d+)\.xml$/.test(f.name))return false
   size+=f.originalSize
   if(size>12000000)throw Error('Document is too large to process.')
   return true
  }})
  return Object.keys(parts).sort().reverse().map(key=>{
   const src=strFromU8(parts[key]);if(src.includes('<!DOCTYPE'))throw Error('Unsupported document.')
   const xml=new DOMParser().parseFromString(src,'application/xml')
   return Array.from(xml.getElementsByTagNameNS('*','p'),para=>Array.from(para.getElementsByTagNameNS('*','t'),n=>n.textContent).join('')).join('\n')
  }).join('\n')
 }
 if(!/\.pdf$/i.test(file.name))throw Error('Please choose PDF, DOCX or TXT.')
 const pdf=await import('./readers/pdf.mjs')
 pdf.GlobalWorkerOptions.workerSrc=new URL('./readers/pdf.worker.mjs',document.baseURI).href
 const task=pdf.getDocument({data:bytes,isEvalSupported:false,disableFontFace:true,useSystemFonts:false})
 try{
  const doc=await task.promise;let text=''
  for(let n=1;n<=Math.min(doc.numPages,12);n++){
   const page=await doc.getPage(n),content=await page.getTextContent()
   let y=0
   for(const it of content.items){
    if(!it.str)continue
    if(Math.abs(y-it.transform[5])>3)text+='\n'
    text+=it.str+(it.hasEOL?'\n':' ');y=it.transform[5]
   }
   page.cleanup();text+='\n'
  }
  return text
 }finally{await task.destroy()}
}
function fit(j){
 const pr=p.profile||{},old=p['a:'+j.id]
 if(!pr.revised&&old?.score)return {score:Number(old.score),why:old.why,cv:old.cv}
 const hits=terms(pr.skills).filter(s=>hasPhrase(j.tokens,s)),titles=terms(pr.targets)
 let earned=0,possible=0,why=[]
 if(pr.field){possible+=4;if(j.fields.includes(pr.field)){earned+=4;why.push('Your profession')}else why.push('Outside your preferred field')}
 if(titles.length){
  const keyWords=s=>tokenize(s).split(' ').filter(x=>x.length>2&&!['the','and','for','senior','junior','lead','graduate','intern','assistant','manager','officer','specialist'].includes(x)).map(x=>x.replace(/^engineering$/,'engineer'))
  const words=keyWords(j.title)
  let best=0
  for(let t of titles){
   let keys=keyWords(t),n=keys.filter(k=>words.includes(k)).length
   best=Math.max(best,hasPhrase(tokenize(j.title),t)?1:n/Math.max(1,keys.length))
  }
  possible+=3;earned+=3*best
  if(best>0)why.push('Related job title')
 }
 if(pr.location){possible+=2;if(locationMatch(j,pr.location)){earned+=2;why.push('Preferred location')}else if(j.mode==='Remote'){earned++;why.push('Remote role')}else why.push('Check location')}
 if(terms(pr.skills).length){
  possible+=3
  earned+=3*Math.min(1,hits.length/Math.min(3,terms(pr.skills).length))
  why.push(hits.length?'Skills in listing: '+hits.slice(0,5).join(', '):'Limited skill information')
 }
 if(pr.level&&j.level){
  possible+=3
  if(pr.level===j.level){earned+=3;why.push('Preferred level')}
  else if(['Entry level','Graduate / intern'].includes(pr.level)&&['Entry level','Graduate / intern'].includes(j.level)){earned+=2;why.push('Early career')}
  else why.push('Different career level')
 }
 if(pr.mode&&j.mode){possible+=2;if(pr.mode===j.mode){earned+=2;why.push(j.mode)}else why.push('Different work arrangement')}
 let score=possible?Math.round(10*earned/possible):null
 if(score!==null&&['Entry level','Graduate / intern'].includes(pr.level)&&j.level==='Senior / lead')score=Math.min(4,score)
 return {score,why:why.join(' · '),cv:pr.evidence&&j.cv?j.cv:j.fields[0]}
}
function hasPrefs(){let v=p.profile;return !!(v&&(v.field||v.skills||v.targets||v.level||v.location||v.mode))}
function cvControls(pr){
 $('pf').insertAdjacentHTML('beforebegin','<div class="reader"><strong>Build my profile from a CV</strong><p>PDF with selectable text (first 12 pages), DOCX or TXT, up to 10 MB. The file is read on this device. Review the extracted details before saving.</p><button class="fill" id="chooseCV">Choose CV</button> <button id="pasteCV" class="outline">Paste text</button><input id="cvFile" type="file" accept=".pdf,.docx,.txt" hidden><div id="pasteArea" hidden><textarea id="cvPaste" aria-label="CV text" placeholder="Paste your CV here" maxlength="120000"></textarea><button id="useText" class="soft">Read CV text</button></div><p role="status" id="cvInfo"></p></div>')
 $('skills').maxLength=650
 $('person').parentElement.insertAdjacentHTML('afterend','<label>Recent roles or target job titles<input maxlength="220" id="targets" placeholder="e.g. Accountant, Financial Analyst"></label><label>Qualification<input id="qualification" maxlength="200"></label><label>Experience<input id="years" maxlength="100" placeholder="e.g. 3 years in customer support"></label>')
 $('location').parentElement.insertAdjacentHTML('afterend','<label>Preferred level<select id="prefLevel">'+$('level').innerHTML+'</select></label><label>Preferred work arrangement<select id="prefMode">'+$('mode').innerHTML+'</select></label>')
 for(let k of ['qualification','targets','years'])$(k).value=pr[k]||''
 $('prefLevel').value=pr.level||'';$('prefMode').value=pr.mode||''
 $('chooseCV').onclick=()=>$('cvFile').click()
 $('pasteCV').onclick=()=>{$('pasteArea').hidden=!$('pasteArea').hidden}
 let el=$('cvInfo'),run=0
 async function fill(file){
  const n=++run
  try{
   el.textContent='Reading your CV…'
   const result=infer(file?await cvText(file):$('cvPaste').value)
   if(!el.isConnected||n!==run)return
   if((dirty||pr.name)&&!confirm('Replace the profile fields with this CV for review? Your current profile is unchanged until you save.')){el.textContent='Your profile was left unchanged.';return}
   for(let [k,v] of Object.entries({person:'name',profession:'field',prefLevel:'level',location:'location',intro:'intro',skills:'skills',example:'example',qualification:'qualification',years:'years',targets:'targets'})){
    $(k).value=result[v]||''
   }
   $('cvPaste').value='';$('pasteArea').hidden=true
   dirty=true;$('pf').dataset.cv='true'
   el.textContent='Review the details below. Check the profession, level and preferred location, then save to see matching jobs. Unclear fields were left blank.'
   $('pf').querySelector('button').textContent='Save & see matches'
   el.scrollIntoView({block:'center'})
  }catch(error){
   if(n===run)el.textContent=error.message?.startsWith('Too little')?error.message:'Could not read this file. Try an unlocked PDF, DOCX or TXT under 10 MB, or paste the text.'
  }
 }
 $('cvFile').onchange=e=>{let f=e.target.files[0];e.target.value='';if(f)fill(f)}
 $('useText').onclick=()=>fill(null)
}
function matches(){
 if(!hasPrefs()){profile();return}
 switchTo('Jobs');$('sort').selectedIndex=1;$('matchOnly').checked=true;render()
}
function companyKey(j){return j.company.toLowerCase().replace(/\bltd\.?$/,'limited').replace(/[^a-z0-9]+/g,' ').trim()}
function named(j){return !/^(?:an? |the client|anonymous|confidential|reputable |undisclosed|not specified|employer unlisted|private employer|company confidential|unnamed|leading )/i.test(j.company)&&companyKey(j).length>1}
let directory=new Map()
function groupEmployers(rows){
 directory=new Map()
 for(let j of rows){
  let key=companyKey(j)
  if(!directory.has(key))directory.set(key,[])
  directory.get(key).push(j)
 }
 return [...directory.values()].map(v=>v[0])
}
function employerCard(j){
 const group=directory.get(companyKey(j)),roles=group.filter(x=>x.status!=='Enquire')
 const cats=[...new Set(group.flatMap(x=>x.fields))].slice(0,4)
 let contact=group.some(x=>/\S+@\S+/.test(x.note||''))
 return '<article data-id="'+j.id+'"><div class="identity">'+mark(j)+'<div><button class="name" data-action="company">'+esc(j.company)+'</button><div class="company">'+esc(j.place)+(group.some(x=>x.place!==j.place)||j.multi?' + more':'')+' · '+(roles.length?roles.length+' matching listing'+(roles.length===1?'':'s'):'Enquiries only')+'</div></div></div><div class="chips">'+cats.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div><div class="actions"><small>'+(followed(j)?'Following · ':'')+(contact?'Listed email':'Find a contact')+'</small><button data-action="company" class="soft">View company</button><button class="outline" data-action="enquire">Draft enquiry</button></div></article>'
}
function employer(j){
 const group=directory.get(companyKey(j))||[j]
 const emails=[...new Set(group.flatMap(x=>(x.note||'').match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi)||[]))]
 const search=encodeURIComponent('"'+j.company+'" Nigeria careers contact')
 show('Company outreach','<h2>'+esc(j.company)+'</h2><p>Use these listings to understand the company’s work. Check its official website before sharing a CV.</p><div class="actions"><button id="enquire" class="fill">Draft enquiry</button><button class="outline" id="follow">'+(followed(j)?'Unfollow company':'Follow company')+'</button></div><h3>Contact options</h3><p>'+(emails.length?'Listed contact · '+esc(emails.join(', '))+' · Verify before sending.':'No published email in these records.')+'</p><div class="actions"><a class="soft" href="https://www.google.com/search?q='+esc(search)+'" target="_blank" rel="noreferrer">Search for contact ↗</a><a class="outline" target="_blank" rel="noreferrer" href="https://www.linkedin.com/search/results/companies/?keywords='+esc(encodeURIComponent(j.company))+'">Find on LinkedIn ↗</a></div><h3>Related roles and sources</h3><div id="companyJobs">'+group.map(x=>'<button class="related" data-role="'+x.id+'">'+esc(x.title)+' · '+esc(x.place)+' →</button>').join('')+'</div>')
 $('companyJobs').onclick=e=>{const x=group.find(j=>j.id===e.target.dataset.role);if(x)detail(x)}
 $('enquire').onclick=()=>enquire(j)
 $('follow').onclick=()=>{const f=new Set(p.follows||[]);if(f.has(j.company))f.delete(j.company);else f.add(j.company);p.follows=[...f];persist();render();employer(j)}
}
function enquire(j){
 if(!p.profile)return profile(()=>enquire(j))
 const pr=p.profile,code='out:'+companyKey(j),prior=p[code]
 const roleName=pr.field&&j.fields.includes(pr.field)?pr.field:j.fields[0]
 const intro=pr.intro||'My name is '+pr.name+'.'
 const msg=[intro,'I came across '+j.company+' while looking for opportunities in '+roleName.toLowerCase()+'. I’d like to ask whether your team is considering applicants in this area.',pr.example||'', 'Could you point me towards the right person to speak with? I’d be happy to share my CV.','Thank you for your time.','Best regards,\n'+pr.name]
 show('Outreach draft','<h2>'+esc(j.company)+'</h2><p>Review your message and confirm who to contact. Nothing is sent automatically.</p><label>Subject<input id="osub"></label><label>Email<textarea id="omail" rows="12"></textarea></label><div class="actions"><button class="fill" id="osave">Save draft</button><button id="ocopy">Copy email</button><button id="ocontact">Find contact</button></div><p id="feedback" role="status"></p>')
 $('omail').value=prior?.email||['Dear '+j.company+' team,',...msg].filter(Boolean).join('\n\n')
 $('osub').value=prior?.subject||roleName+' opportunities at '+j.company
 $('omail').oninput=$('osub').oninput=()=>{dirty=true;$('feedback').textContent='Unsaved edits'}
 $('osave').onclick=()=>{p[code]={subject:$('osub').value,email:$('omail').value};dirty=!persist();$('feedback').textContent=dirty?'Storage unavailable. Copy your draft.':'Draft saved on this device.'}
 $('ocopy').onclick=async()=>{try{await navigator.clipboard.writeText($('omail').value);$('feedback').textContent='Copied'}catch{$('omail').select();$('feedback').textContent='Select Copy to copy the email.'}}
 $('ocontact').onclick=()=>{if(!dirty||confirm('Discard unsaved edits?'))employer(j)}
}
