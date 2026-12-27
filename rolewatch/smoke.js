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
  document.body.dataset.smoke='passed'
 }catch(e){document.body.dataset.smoke=String(e)}
})
