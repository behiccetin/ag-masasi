"""1.5.2: haritada elle taşınan ülke büyütme kutusunda da taşındığı yerde."""
import _panel
from playwright.sync_api import sync_playwright
import pathlib
u='file://'+str(pathlib.Path('dist/ag-masasi.html').resolve());G=pathlib.Path('test/ekran');ok=[]
def k(ad,x,ek=''):print(('TAMAM ' if x else 'HATA  ')+ad+(' '+str(ek)[:300] if ek!='' else ''));ok.append(bool(x))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':1440,'height':900},locale='tr-TR');err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
  pg.goto(u);pg.wait_for_timeout(1800);ev=pg.evaluate;bekle=pg.wait_for_timeout
  ek=lambda x,y:ev(f"(()=>{{document.querySelector('#tuval').scrollTop=0;const m=document.querySelector('#tuval .sah').getScreenCTM();return [{x}*m.a+m.e,{y}*m.d+m.f]}})()")
  def sur(a,b):
    pg.mouse.move(*a);pg.mouse.down();pg.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,steps=4);pg.mouse.move(*b,steps=4);bekle(80);pg.mouse.up();bekle(300)
  ev("S.P=ornekGemi();P().gorsel.yerlesim='harita';P().gorsel.bayrak=true;S.ver++;GORUNUM.konum=null;kaydet();sekmeAc('ag')");bekle(1300)
  ix=lambda ad:ev(f"agG().ad.indexOf('{ad}')");yer=lambda i:ev(f"[GORUNUM.konum.x[{i}],GORUNUM.konum.y[{i}]]")
  # paneldeki yerin ana çizim koordinatındaki karşılığı
  pan=lambda i:ev(f"(()=>{{const k=AGSVG.kutu.liste.find(k=>k.uye.has({i}));if(!k)return null;const z=AGSVG.kutu.liste.indexOf(k),d=document.querySelectorAll('#tuval .ic')[z].querySelector('.d[data-i=\"{i}\"]'),c=d.querySelector('circle[fill=none]')||d,py=+document.querySelectorAll('#tuval .ic')[z].nextElementSibling.getAttribute('y');return [(+c.getAttribute('cx')-k.p.x)/k.p.oran+k.r[0],(+c.getAttribute('cy')-py)/k.p.oran+k.r[1]]}})()")
  T=ix('Türkiye');I=ix('İspanya');t0=yer(T);h0=ev(f"[GORUNUM.konum.hx[{I}],GORUNUM.konum.hy[{I}]]");hd=[t0[0]-45,t0[1]+35]
  sur(ek(*t0),ek(*hd));ev("kutuEkle([440,245,570,350])");bekle(900);q=pan(T);k('Önce taşı, sonra kutu: taşınan yerde',q and abs(q[0]-hd[0])<4 and abs(q[1]-hd[1])<4,(t0,hd,q))
  k('Taşınmayan ülke coğrafi yerinde',ev(f"[GORUNUM.konum.hx[{I}],GORUNUM.konum.hy[{I}]]")==h0);k('Yalnız taşınan kaydedildi',ev("Object.keys(haritaElleAl()).length")==1)
  pg.screenshot(path=str(G/'70-tasinan.png'))
  a=yer(T);sur(ek(*a),ek(a[0]+30,a[1]-10));q=pan(T);k('Kutu varken taşıyınca panel de değişiyor',q and abs(q[0]-a[0]-30)<4 and abs(q[1]-a[1]+10)<4,(a,q))
  # dışarı ve dışarıdan içeri
  a=yer(T);sur(ek(*a),ek(a[0]+10,a[1]+110));k('Dışarı taşınan kutudan çıkıyor',pan(T) is None);H=ix('Hindistan');a=yer(H);sur(ek(*a),ek(505,335));q=pan(H);k('Dışarıdan taşınan kutuya giriyor',q and abs(q[0]-505)<6 and abs(q[1]-335)<6,q)
  once_=ev("[...AGSVG.kutu.liste[0].uye].sort()");ev("(()=>{const m=JSON.stringify(oturumVerisi());S.P=bosProje();S.ver++;GORUNUM.konum=null;oturumYukle(m);sekmeAc('ag')})()");bekle(900);k('Dosyadan açınca aynı',ev("[...AGSVG.kutu.liste[0].uye].sort()")==once_ and pan(H) and abs(pan(H)[0]-505)<6,pan(H))
  ev("(()=>{const g=P().gorsel,Y=GORUNUM.konum;g.konum=konumKaydi(yerlesimAnahtar(),agG(),Y,null);delete g.konum.elle;delete g.haritaElle;GORUNUM.konum=null;agCiz()})()");bekle(200);k('Eski dosyada (liste yok) taşınanlar bulunuyor',ev("GORUNUM.konum.tasi.size")==2 and pan(H) is not None,ev("GORUNUM.konum.tasi.size"))
  pg.click('#gAyir');bekle(400);k('Çakışanları ayır taşınanı koruyor',pan(H) is not None and ev("GORUNUM.konum.tasi.size")==2,(pan(H),yer(H),ev("[...(GORUNUM.konum.tasi||[])]"),ev("AGSVG.kutu.liste[0].r")))
  pg.click('#gSifir');bekle(500);k('Sıfırlayınca coğrafi yere dönüyor',pan(H) is None and pan(T) is not None and ev("!P().gorsel.konum&&!P().gorsel.haritaElle"))
  k('Sayfa hatası yok',not err,err);b.close()
print(sum(ok),'/',len(ok))
