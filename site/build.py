"""Build a self-contained index.html in a fresh output directory."""
import csv, json, pathlib, sys
here=pathlib.Path(__file__).resolve().parent
rows=[]
with (here.parent/'research/ayi/models.csv').open() as f:
    for r in csv.DictReader(f):
        rows.append(dict(name=r['file'],size=int(r['bytes']),vertices=int(r['vertices']),
            triangles=int(r['triangles']),peak=int(r['max_index']),saving=int(r['u16_payload_saving']),
            bytes=dict(zip(['attributes','indices','images','other'],[int(r[k+'_bytes']) for k in ['vertex','index','image','other']]))))
html=(here/'template.html').read_text().replace('__DATA__',json.dumps(rows).replace('<','\\u003c'))
for key,file in [('PARSER','inspect.js'),('APP','app.js')]:
    html=html.replace('__'+key+'__',(here/file).read_text())
out=pathlib.Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
(out/'index.html').write_text(html)
if len(sys.argv)>2:
    import shutil
    three=pathlib.Path(sys.argv[2])
    if json.loads((three/'package.json').read_text())['version']!='0.187.0':
        sys.exit('Expected three@0.187.0')
    lab=out/'lab'
    lab.mkdir(exist_ok=True)
    for filename in ('three.core.js','three.module.js'):
        shutil.copyfile(three/'build'/filename,lab/filename)
    shutil.copyfile(three/'LICENSE',lab/'LICENSE.txt')
    shutil.copyfile(here/'lab'/'index.html',lab/'index.html')
    legacy=out/'stars'
    legacy.mkdir(exist_ok=True)
    shutil.copyfile(here.parent/'examples/stars.html',legacy/'index.html')
    (out/'.nojekyll').touch()
    if len(sys.argv)>3:
        shutil.copyfile(sys.argv[3],out/'report.html')
