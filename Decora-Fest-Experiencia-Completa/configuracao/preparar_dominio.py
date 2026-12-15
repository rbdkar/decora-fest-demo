"""Executar no diretório do site: python ../configuracao/preparar_dominio.py https://seu-dominio/"""
from pathlib import Path
from urllib.parse import urlparse
from xml.sax.saxutils import escape
import sys,re,html
if len(sys.argv)!=2: raise SystemExit('Informe a URL HTTPS final, inclusive subpasta se houver.')
base=sys.argv[1].rstrip('/')+'/'
u=urlparse(base)
if u.scheme!='https' or not u.hostname or u.query or u.fragment or u.username or u.password: raise SystemExit('Informe uma URL HTTPS pública válida.')
root=Path.cwd()
for name,suffix in [('index.html',''),('privacidade.html','privacidade.html')]:
 p=root/name;t=p.read_text();t=re.sub(r'<link rel="canonical"[^>]*>','',t);t=re.sub(r'<meta property="og:url"[^>]*>','',t)
 tags=f'<link rel="canonical" href="{html.escape(base+suffix,quote=True)}">'
 if name=='index.html':
  t=re.sub(r'<meta property="og:image"[^>]*>','',t)
  tags+=f'<meta property="og:url" content="{html.escape(base,quote=True)}"><meta property="og:image" content="{html.escape(base+"assets/compartilhar.jpg",quote=True)}">'
 p.write_text(t.replace('</head>',tags+'</head>'))
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join('<url><loc>'+escape(base+s)+'</loc></url>\n' for s in ['', 'privacidade.html'])+'</urlset>')
(root/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n')
print('Canonical, og:url e sitemap preparados. Em hospedagem por subpasta, robots.txt só vale na raiz do domínio.')
