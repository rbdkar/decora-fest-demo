"""Coloque os originais autorizados em fotos-originais/<ID>.<ext> e execute com Pillow instalado."""
from pathlib import Path
from PIL import Image, ImageOps
import json,re
root=Path.cwd()
page=root/'index.html'; text=page.read_text(encoding='utf-8')
match=re.search(r'window\.CATALOGO\s*=\s*(\[.*?\]);',text,re.S)
items=json.loads(match.group(1)); (root/'assets'/'photos').mkdir(parents=True,exist_ok=True)
for item in items:
    files=sorted(f for f in (root/'fotos-originais').glob(str(item['id'])+'.*') if f.suffix.lower() in {'.jpg','.jpeg','.png','.webp','.avif'})
    if not files: continue
    im=ImageOps.exif_transpose(Image.open(files[0])); im=im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
    variants=[]
    for size in [480,960,1600]:
        resized=im.copy();resized.thumbnail((size,size),Image.Resampling.LANCZOS); width=resized.width
        if any(w==width for _,w in variants):continue
        name=f'assets/photos/{item["id"]}-{size}.webp';resized.save(root/name,'WEBP',quality=84 if size==1600 else 80,method=6)
        variants.append((name,width))
    item['image']=variants[min(1,len(variants)-1)][0];item['fullImage']=variants[-1][0];item['variants']=', '.join(f'{url} {w}w' for url,w in variants);item['photoStatus']='authorized'
    print(item['name'],item['variants'])
text=text[:match.start(1)]+json.dumps(items,ensure_ascii=False,indent=2)+text[match.end(1):]
# First three hero images use the same catalogue entries as JS rotation.
for id in [4,1,2]:
    item=next(i for i in items if i['id']==id)
    pat=r'(<img\b[^>]*alt="'+re.escape(item['name'])+r'"[^>]*?\bsrc=")[^"]*(")'
    text=re.sub(pat,lambda m:m.group(1)+item['image']+m.group(2),text,count=1)
if all(i.get('photoStatus')=='authorized' for i in items):
    text=text.replace('Fotos em atualização','Fotos dos brinquedos').replace('FOTOS EM ATUALIZAÇÃO','FOTOS DOS BRINQUEDOS').replace('As fotografias autorizadas serão adicionadas em breve.','Conheça os equipamentos da Decora Fest.')
page.write_text(text,encoding='utf-8');(root/'catalogo.js').write_text('window.CATALOGO = '+json.dumps(items,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print('Concluído. Itens sem fotos autorizadas permanecem com imagem de espera.')
