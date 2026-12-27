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
   if k in ['checked','sources']: continue
   self.assertEqual(k,'j:'+v['id'])
   self.assertTrue(v['url'].startswith('https://'))
