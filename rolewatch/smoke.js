// Run against a disposable local copy of the published files, with a fresh browser profile.
addEventListener('load',async()=>{
 function check(test,label){if(!test)throw new Error(label)}
 try{
  for(let i=0;i<80&&!document.querySelector('article');i++)await new Promise(r=>setTimeout(r,50))
  check(list.length>20,'empty feed')
  check($('field').options.length===50&&$('state').options.length===38,'selectors')
  for(let k of ['Healthcare','Finance & accounting','Engineering','Technology','Education']){
   $('field').value=k;render()
   check(document.querySelector('article'),k)
  }
  clearAll();render()
  const j=list.find(j=>inTab(j))
  setStage(j,'Saved');switchTo('Saved');check($('count').textContent==='1 result','save')
  profile();$('person').value='Test User';$('profession').value='Healthcare';$('skills').value='nursing';$('pf').requestSubmit()
  detail(j);$('make').click()
  check($('letter').value.includes(j.company)&&$('email').value.includes('Test User'),'drafts')
  $('letter').value='Saved example';$('save').click();closeModal()
  check(JSON.parse(localStorage.getItem(key))['d:'+j.id].letter==='Saved example','persistence')
  setStage(j,'Applied');switchTo('Applications');check(document.querySelector('article'),'applications')
  check(document.documentElement.scrollWidth<=innerWidth+1,'overflow')
  switchTo('Outreach')
  for(let sector of ['Finance & accounting','Healthcare']){
   $('field').value=sector;render()
   check(document.querySelector('[data-action="company"]'),sector+' outreach')
  }
  document.querySelector('[data-action="company"]').click()
  $('enquire').click()
  check($('omail').value.includes('Test User'),'enquiry')
  closeModal()
  switchTo('Jobs');p.profile=null;profile();$('pasteCV').click()
  $('cvPaste').value='Jane Example\nRegistered Nurse\nLagos, Nigeria\nSkills: Nursing, Patient care, BLS\nProvided patient care to patients in an outpatient clinic.'
  $('useText').click()
  check($('person').value==='Jane Example'&&$('profession').value==='Healthcare','CV profile')
  $('pf').requestSubmit()
  check($('matchOnly').checked&&document.querySelector('article'),'matches')
  check(document.documentElement.scrollWidth<=innerWidth+1,'mobile matches')
  document.body.dataset.smoke='passed'
 }catch(e){document.body.dataset.smoke=String(e)}
})
