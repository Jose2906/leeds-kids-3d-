# Arma la lista de prendas de la página (catdata.js) a partir de: la tienda (lista base + lista N de GoHighLevel),
# los enlaces al inventario de tienda/stock_core.js y una copia del inventario (para cuando no responde).
import re,json,sys,unicodedata
p='/tmp/claude-0/s/165325991321/scratchpad/'
def norm(s): return re.sub(r'\s+',' ',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if unicodedata.category(c)!='Mn')).strip()
core=open('/home/user/leeds-kids-3d-/tienda/stock_core.js',encoding='utf8').read()
MAPA=dict(re.findall(r"'([^']+)': '(pm[a-z0-9]+)'",core))
home=open(p+'live/home_hoy.html',encoding='utf8',errors='ignore').read().replace('\\\\\\"','"').replace('\\u002F','/').replace("\\'","'").replace("\\\\'","'")
i=home.index('var N=[[');N=eval(home[i+6:home.index(']];',i)+2])
k=home.find("[['everyday','1lUy");FB={r[0]:r for r in eval(home[k:home.index(']]',k)+2])}
LC='https://files.leadconnectorhq.com/file/'
HD={'minecraft':(LC+'6b20145373a8d4c6decc59c8/Minecraft-frente_1.jpg',LC+'6b20145373a8d4c6decc59d5/Minecraft-espalda_1.jpg'),'nyc':(LC+'6b20145273a8d4c6decc59bd/NYC-frente_1.jpg',LC+'6b201452f900b61a041be77d/NYC-espalda_1.jpg')}
base=[json.loads(l.rstrip(',')) for l in open(p+'live/tienda_doc.html',encoding='utf8').read().split('\n') if re.match(r'^\["[a-z]+","Conjunto',l)]
rows=[]
for n in N: rows.append([n[0],n[1],n[2],n[3],n[4],n[5] if len(n)>5 else '',MAPA.get(norm(n[1]),'')])
for b in base:
    f=HD.get(b[0]) or (FB[b[0]][1],FB[b[0]][2])
    rows.append([b[0],b[1],b[2],b[3],f[0],f[1],MAPA.get(norm(b[1]),'')])
d=json.load(open(p+'cat/feed.json'))['p'];S={x['id']:x for x in d};nom={};nomw={}
for x in d:
    n=norm(x.get('modelo',''));nom[n]='' if n in nom else x['id']
    if x.get('enWeb') and x.get('nombreWeb'): q=norm(x['nombreWeb']);nomw[q]='' if q in nomw else x['id']
snap={};seen=set()
for r in rows:
    seen.add(norm(r[1]));i=r[6] or nomw.get(norm(r[1])) or nom.get(norm(r[1])) or ''
    if i in S:
        st={t:int(v) for t,v in S[i]['stock'].items() if int(v or 0)>0}
        if st: snap[r[0]]=st
extra=[]
for x in d:
    if x.get('enWeb') is True and x.get('nombreWeb') and norm(x['nombreWeb']) not in seen and x.get('fotoWeb'):
        cat='Conjuntos' if re.search('conjunto',x.get('tipo',''),re.I) else 'Camisetas' if re.search('camiseta',x.get('tipo',''),re.I) else ''
        st={t:int(v) for t,v in x['stock'].items() if int(v or 0)>0}
        if cat and st: extra.append(['inv-'+x['id'],x['nombreWeb'],cat,x.get('descWeb',''),x['fotoWeb'],x.get('fotoWeb2',''),x['id']]);snap['inv-'+x['id']]=st
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'))
out='/* Prendas de la página: id, nombre, categoría, descripción, foto, foto espalda, id en el inventario */\nconst WEBCAT='+J(rows)+';\n/* Copia del inventario del día en que se armó la ciudad: solo se usa si el inventario no responde */\nconst WEBX='+J(extra)+',SNAP='+J(snap)+';\n'
open(p+'ciu/catdata.js','w',encoding='utf8').write(out)
print(len(rows),'de la página,',len(extra),'de la app,',len(snap),'con unidades;',len(out),'bytes')
