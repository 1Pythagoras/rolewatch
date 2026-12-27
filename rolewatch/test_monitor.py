import monitor as m, json, unittest
class Scanner(unittest.TestCase):
 def test_scan(self):
  src='MyJobMag engineering'
  link='https://www.myjobmag.com/job/graduate-design'
  self.assertEqual(list(m.candidates(src,m.sources[src],'<a href="/job/graduate-design">Mechanical Design Intern</a>'))[0][0],link)
  post={'@type':'JobPosting','hiringOrganization':{'name':'Example'},'title':'Mechanical Design Intern','description':'Mechanical Engineering, Solidworks, fabrication and engineering drawing'}
  def run():return m.parse(src,link,'Test','<script type="application/ld+json">'+json.dumps(post)+'</script>Expires: Jan 10, 2099')
  v=run()[0]
  self.assertEqual((v['cv'],v['deadline']),('Design','2099-01-10'))
  post['description']+=' Must have completed NYSC.'
  self.assertIsNone(run())
 def test_public_feed(self):
  from pathlib import Path
  data=json.loads(Path('public/jobs.json').read_text())
  assert data.get('checked')
  for k,v in data.items():
   if k in ['checked','sources','fields']: continue
   self.assertEqual(k,'j:'+v['id'])
   self.assertTrue(v['url'].startswith('https://'))
 def test_general(self):
  sample="""<li class="job-info"><h2><a href="/job/head-of-legal">Head of Legal at Example</a></h2><li class="job-desc">Remote</li><li class="job-item"><li id="job-date">"""+m.today.strftime('%d %B')+"""<a href='/jobs-location/abuja'>Abuja</a></li></ul>"""
  j=list(m.mjm(sample,'Legal'))[0]
  self.assertEqual((j['fields'],j['level'],j['place'],j['mode']),(['Legal'],'Senior / lead','Abuja','Remote'))
 def test_nationwide(self):
  self.assertEqual(len(m.fields),49)
  self.assertEqual(len(set(m.fields.values())),49)
 def test_state_sources(self):
  self.assertEqual(len(set(m.states)),37)
  self.assertIn('Abuja',m.states)
  self.assertEqual(m.classify('Primary School Teacher'),'Education')
  self.assertEqual(m.classify('Senior Accountant'),'Finance & accounting')
  self.assertEqual(m.classify('Staff Nurse'),'Healthcare')
