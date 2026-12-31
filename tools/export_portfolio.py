from pathlib import Path
import base64,re,json,gzip
root=Path(__file__).resolve().parent.parent
a=root/'assets'
s=(root/'index.html').read_text(encoding='utf8')
s=re.sub(r"<script>if\(location.protocol==='file:'.*?</script>",'',s)
art={p.stem:base64.b64encode(p.read_bytes()).decode() for p in a.glob('*/*.webp')}
setup="""<script>window.WB64=Object.fromEntries(Object.entries("""+json.dumps(art)+""").map(([k,v])=>[k,URL.createObjectURL(new Blob([Uint8Array.from(atob(v),c=>c.charCodeAt(0))],{type:'image/webp'}))]));</script>"""
def embed(m):
 code=(root/m[1]).read_text(encoding='utf8')
 if m[1]=='data/works.js':
  code=re.sub('const F=.*?;',r'const F=(k,n)=>window.WB64[DIR[k]+"_"+pad(n)];',code)
 return '<script>'+code.replace('</script>',r'<\/script>')+'</script>'
s=re.sub('<script src="([^"]+)"></script>',embed,s)
for f in ['rain','spine']:
 s=s.replace(f'<link rel="stylesheet" href="assets/{f}.css">',(setup if f=='rain' else '')+'<style>'+(a/(f+'.css')).read_text(encoding='utf8')+'</style>')
for name in ['photo.webp','rain.png']:
 uri='data:image/'+name.split('.')[-1]+';base64,'+base64.b64encode((a/name).read_bytes()).decode()
 s=s.replace('assets/'+name,uri).replace('url('+name+')','url('+uri+')')
payload=base64.b64encode(gzip.compress(s.encode('utf8'),mtime=0)).decode()
pdf=base64.b64encode((root/'downloads'/'游戏ui设计师_刘天翼作品合集_2026.pdf').read_bytes()).decode()
s=s.replace('</head>','<script id="portfolio-source" type="application/octet-stream">'+payload+'</script><script id="portfolio-pdf" type="application/octet-stream">'+pdf+'</script></head>',1)
out=root/'downloads'/'Locxiro_Design.html'
out.parent.mkdir(exist_ok=True)
out.write_text(s,encoding='utf8')
print(out.stat().st_size,len(art))
