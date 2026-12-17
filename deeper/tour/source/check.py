"""Check every rendered page and local asset against a running copy of preview.py."""
import hashlib
from pathlib import Path
import subprocess, sys, urllib.request

site=Path(__file__).resolve().parent.parent/'site'
url=sys.argv[1].rstrip('/')+'/' if len(sys.argv)>1 else 'http://127.0.0.1:8376/'
files=sorted(p for p in site.rglob('*') if p.is_file())
for path in files:
    with urllib.request.urlopen(url+path.relative_to(site).as_posix(), timeout=30) as reply:
        assert hashlib.sha256(reply.read()).digest()==hashlib.sha256(path.read_bytes()).digest(), path
    if path.suffix=='.pdf':
        info=subprocess.check_output(['pdfinfo',path],text=True)
        count=int(next(x for x in info.splitlines() if x.startswith('Pages:')).split()[-1])
        for i in range(1,count+1):
            p=path.with_suffix('')/f'page-{i:02}.jpg'
            subprocess.run(['identify','-regard-warnings',p],stdout=subprocess.DEVNULL,check=True)
        print(path.stem, count, 'pages')
    if path.suffix in ('.mp3','.mp4'):
        subprocess.run(['ffmpeg','-xerror','-loglevel','error','-i',path,'-f','null','-'],check=True)
print(len(files),'files served with matching hashes')
