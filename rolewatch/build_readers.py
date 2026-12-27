"""Bundle pinned parsers with the site. CVs never enter this build."""
import base64,hashlib,tarfile,io,urllib.request,time
from pathlib import Path
out=Path('public/readers')
out.mkdir(exist_ok=True)
def install(pkg,ver,checksum,parts):
 for attempt in range(3):
  try:
   with urllib.request.urlopen(f'https://registry.npmjs.org/{pkg}/-/{pkg}-{ver}.tgz',timeout=45) as h: data=h.read()
   break
  except OSError:
   if attempt==2: raise
   time.sleep(3)
 if hashlib.sha512(data).digest()!=base64.b64decode(checksum):raise ValueError('Package integrity mismatch')
 with tarfile.open(fileobj=io.BytesIO(data),mode='r:gz') as archive:
  for part,target in {**parts,'LICENSE':pkg+'-LICENSE.txt'}.items():
   (out/target).write_bytes(archive.extractfile('package/'+part).read())
install('pdfjs-dist','4.10.38','/Y3fcFrXEAsMjJXeL9J8+ZG9U01LbuWaYypvDW2ycW1jL269L3js3DVBjDJ0Up9Np1uqDXsDrRihHANhZOlwdQ==',{'legacy/build/pdf.min.mjs':'pdf.mjs','legacy/build/pdf.worker.min.mjs':'pdf.worker.mjs'})
install('fflate','0.8.2','cPJU47OaAoCbg0pBvzsgpTPhmhqI5eJjh/JIu8tPj5q+T7iLvW/JAYUqmE7KOB4R1ZyEhzBaIQpQpardBF5z8A==',{'esm/browser.js':'zip.mjs'})
