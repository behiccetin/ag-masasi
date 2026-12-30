# 2.0.2: küresel hurda demir örneği, gemi söküm örneğinde Bilinmeyen düğümü yok
import _panel
from playwright.sync_api import sync_playwright
import pathlib,json
u='file://'+str(pathlib.Path('dist/ag-masasi.html').resolve());ok=[]
def k(ad,x,ek=''):print(('TAMAM ' if x else 'HATA  ')+ad+(' '+str(ek)[:300] if ek else ''));ok.append(bool(x))
A=json.load(open('ucboyut/comtrade/akis.json'));V=json.load(open('ucboyut/veri.json',encoding='utf-8'))
with sync_playwright() as p:
  b=p.chromium.launch()
  for dil in ('tr-TR','en-US'):
    c=b.new_context(viewport={'width':1440,'height':900},locale=dil);pg=c.new_page();err=[]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
    pg.goto(u);pg.wait_for_timeout(2000);ev=pg.evaluate
    pg.click('[data-garac="ornek"] >> nth=0');pg.wait_for_timeout(300);k(dil+' dört örnek düğmesi',pg.locator('[data-orn]').count()>=4 and pg.locator('#pencere [data-orn="hurda"]').count()==1)
    pg.click('#pencere [data-orn="hurda"]');pg.wait_for_timeout(1800)
    r=ev("({n:P().dugumler.length,il:P().iliskiler.map(r=>[r.id,r.kenarlar.length]),akt:P().aktif,m:agG().m,eksik:GORUNUM.konum.eksik.length,adsiz:P().dugumler.filter(d=>!d.oz.iso||!d.oz.kita||d.ad===d.oz.iso).map(d=>d.ad),kendi:P().iliskiler.some(r=>r.kenarlar.some(e=>e[0]===e[1]||e[2]<100)),bayrak:document.querySelectorAll('#tuval image').length})")
    k(dil+' hurda: dört yıl, etkin 2023',[x[0] for x in r['il']]==['h2014','h2017','h2020','h2023'] and r['akt']=='h2023' and r['m']==r['il'][3][1],r)
    k(dil+' hurda: bütün ülkeler haritada, adı ve kıtası var',r['eksik']==0 and not r['adsiz'] and r['bayrak']>=30,r)
    k(dil+' hurda: eşik 100 milyon, kendine bağ yok',not r['kendi'])
    # ham veriyle bağımsız karşılaştırma
    iso={int(a):b for a,b in A['iso'].items()};iso[490]='TWN'
    for y in ('2014','2017','2020','2023'):
        H=A['akis']['7204_'+y];T={}
        for a,b_,v in H['X']:T[(iso.get(a),iso.get(b_))]=T.get((iso.get(a),iso.get(b_)),0)+v
        for a,b_,v in H['M']:T[(iso.get(b_),iso.get(a))]=T.get((iso.get(b_),iso.get(a)),0)+v
        U=V['ulke'];bek={(a,b_):round(v/1e6,2) for (a,b_),v in T.items() if a in U and b_ in U and a!=b_ and v>=100e6}
        var={(e[0][1:],e[1][1:]):e[2] for e in ev("y=>P().iliskiler.find(r=>r.id==='h'+y).kenarlar",y)}
        k(dil+' hurda '+y+': ham veriyle aynı',var==bek and len(var)>60,(len(var),len(bek)))
    pg.evaluate("sekmeAc('veri')");pg.wait_for_timeout(500);m=pg.inner_text('#s-veri');k(dil+' veri kaynağı kutusu',('UN Comtrade' in m) and ('10.30798/makuiibf.1097376' in m) and ('Tablo 1' not in m and 'Table 1' not in m))
    y=ev("(()=>{const r=yontemMetni();return [r.par.join(' '),[...r.kay]]})()");k(dil+' yöntem metni Comtrade ve makaleye atıf yapar','comtrade' in y[1] and 'cetin2023' in y[1] and 'HS 7204' in y[0],y[1])
    v=ev("(()=>{const v=ucVeri();return [v.dugumler.length,v.dugumler.filter(d=>d.yer).length,v.katmanlar.length]})()");k(dil+' 3B sayfaya: hepsi yerli',v[0]==r['n'] and v[1]==v[0],v)
    for s in ('ag','olcu','yapi','kars','diyagram','rapor'):
        try:pg.evaluate("s=>sekmeAc(s)",s);pg.wait_for_timeout(900)
        except Exception as e:err.append(s+' '+str(e)[:100])
    # gemi: Bilinmeyen yok, karşılaştırma tablosu makaledeki gibi
    pg.evaluate("S.P=ornekGemi();S.ver++;GORUNUM.konum=null;sekmeAc('ag')");pg.wait_for_timeout(1500)
    g=ev("({ad:P().dugumler.map(d=>d.ad),iso:P().dugumler.every(d=>d.oz.iso),eksik:GORUNUM.konum.eksik.length,xxx:P().iliskiler.some(r=>r.kenarlar.some(e=>e[0]==='uXXX'||e[1]==='uXXX')),o:gemiOlc('2014'),o7:gemiOlc('2017'),n:P().dugumler.length})")
    k(dil+' gemi: Bilinmeyen düğümü yok',g['iso'] and g['eksik']==0 and not g['xxx'] and 'Bilinmeyen' not in g['ad'] and 'Unknown' not in g['ad'] and g['n']==111,g['n'])
    k(dil+' gemi: karşılaştırma tablosu makaledeki gibi (2014: 82 düğüm 214 bağ, 2017: 82 ve 201)',g['o']['n']==82 and g['o']['m']==214 and g['o7']['n']==82 and g['o7']['m']==201,(g['o']['n'],g['o']['m']))
    k(dil+' sayfa hatası yok',not err,err[:3]);c.close()
print(sum(ok),'/',len(ok))
