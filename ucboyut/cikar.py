"""Dünya haritasını, ülke adlarını ve gemi söküm örneğini derlenmiş Ağ Masası'ndan (dist/ag-masasi.html) çıkarır, veri.json dosyasını yeniden kurar.
Ardından ornek.py çalıştırılır (ticaret örnekleri). Gereken: playwright."""
from playwright.sync_api import sync_playwright
import json,os
B=os.path.dirname(os.path.abspath(__file__));os.chdir(B)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page();pg.goto('file://'+os.path.join(os.path.dirname(B),'dist','ag-masasi.html'));pg.wait_for_timeout(1500)
  d=pg.evaluate("""()=>{ulkeDizini();const P=ornekGemi(),q=COG.d.q.d;
   const har=COG.d.dunya.map(u=>({a3:u.a3,h:u.g.map(L=>cozHalka(L,q))}));
   const iso=new Map(P.dugumler.map(n=>[n.id,n.oz&&n.oz.iso]));
   const ul={};for(const u of COG.d.dunya)if(!ul[u.a3])ul[u.a3]={tr:u.tr,en:u.en,k:u.k,x:u.x,y:u.y};
   return {har,ul,yok:P.dugumler.filter(n=>!(n.oz&&n.oz.iso&&COG.ulke.get(n.oz.iso))).map(n=>n.ad),yil:P.iliskiler.map(r=>({ad:r.ad.replace(/\\D/g,''),k:r.kenarlar.map(([a,b,w])=>[iso.get(a)||null,iso.get(b)||null,w])}))}}""")
  b.close()
print('yok',d['yok'])
# sadelestir: 0.05 derece
Q=0.05;H=[];nokta=0
for u in d['har']:
  for r in u['h']:
    o=[];
    for x,y in r:
      t=(round(x/Q),round(y/Q))
      if not o or o[-1]!=t:o.append(t)
    if len(o)>1 and o[0]==o[-1]:o.pop()
    if len(o)<3:continue
    xs=[a for a,_ in o];ys=[b for _,b in o]
    if (max(xs)-min(xs))*(max(ys)-min(ys))<4 and len(o)<6:continue
    e=[];px=py=0
    for a,b_ in o:e+= [a-px,b_-py];px,py=a,b_
    H.append(e);nokta+=len(o)
yil=[]
for y in d['yil']:
  K=[k for k in y['k'] if k[0] and k[1] and k[0]!=k[1] and k[0] in d['ul'] and k[1] in d['ul']]
  yil.append({'ad':y['ad'],'k':K,'kendi':sum(1 for k in y['k'] if k[0] and k[0]==k[1]),'bilinmeyen':sum(1 for k in y['k'] if not(k[0] and k[1]))})
  print(y['ad'],len(y['k']),len(K),yil[-1]['kendi'],yil[-1]['bilinmeyen'])
T=json.load(open('ticaret.json'))
eks=[k for k in T if k[0] not in d['ul'] or k[1] not in d['ul']];print('eslesmeyen',eks[:5])
gemi={'id':'gemi','ad':{'tr':'Gemi söküm','en':'Shipbreaking'},'baslik':{'tr':'Küresel gemi söküm ağı','en':'Global shipbreaking network'},'olcu':{'tr':'Kalınlık gros tonajdır.','en':'Width is gross tonnage.'},'kaynak':{'tr':'Veri: NGO Shipbreaking Platform. Kurgu: Filiz ve Çetin (2026).','en':'Data: NGO Shipbreaking Platform. Design: Filiz and Çetin (2026).'},'yil':yil}
tic={'id':'ticaret','ad':{'tr':'Mal ticareti','en':'Goods trade'},'baslik':{'tr':'Yirmi büyük ekonomi arasında mal ihracatı','en':'Goods exports among twenty large economies'},'olcu':{'tr':'Kalınlık ihracat değeridir (milyon ABD doları, FOB).','en':'Width is export value (million US dollars, FOB).'},'kaynak':{'tr':'Veri: UN Comtrade, ihracatçı ülkenin bildirdiği toplam mal ihracatı, 30 Aralık 2026 tarihinde alındı.','en':'Data: UN Comtrade, total goods exports as reported by the exporter, retrieved on 30 December 2026.'},'yil':[{'ad':'2023','k':T}]}
V={'q':Q,'harita':H,'ulke':d['ul'],'setler':[tic,gemi]}
s=json.dumps(V,ensure_ascii=False,separators=(',',':'));open('veri.json','w',encoding='utf-8').write(s);print(len(H),'halka',nokta,'nokta',len(s)//1024,'KB',len(d['ul']),'ulke')
print({k:(d['ul'][k]['tr'],d['ul'][k]['k'],d['ul'][k]['x'],d['ul'][k]['y']) for k in sorted({a for a,_,_ in T})})
