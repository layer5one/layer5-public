"""Publish the current tour at the existing website entry and retain old bookmarks."""
from pathlib import Path
tour=Path(__file__).resolve().parent.parent
root=tour.parent
index=(tour/'site/index.html').read_text()
(root/'index.html').write_text(index.replace('<head>','<head>\n<base href="./tour/site/">'))
for slug,dest,redirect in [
 ('alignment','alignment',{}), ('pretraining','pretraining',{}),('research','atrium',{'threshold':'cavern'}),
 ('development','cavern',{'threshold':'tower'}), ('emergence','tower',{}),('liminal','cell',{})]:
    (root/(slug+'.html')).write_text(f'''<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>DEEPER · Layer Five</title>
<a href="./#{dest}">Enter {slug}</a>
<script>
const hash=location.hash.slice(1)
const names={redirect!r}
location.replace('./#'+(Object.hasOwn(names,hash)?names[hash]:hash||'{dest}'))
</script>
</html>
''')
