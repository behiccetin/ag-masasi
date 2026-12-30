"""1.6.2 tarayıcı sınaması: büyütme kutusunu seçmek ve silmek."""
import _panel
from playwright.sync_api import sync_playwright
import pathlib
K=pathlib.Path(__file__).resolve().parent.parent;ok=[]
def k(ad,s,ek=''):ok.append(bool(s));print('TAMAM' if s else 'HATA ',ad,ek)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':1500,'height':950},locale='tr-TR');err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto((K/'dist/ag-masasi.html').as_uri());pg.wait_for_timeout(1500);ev=pg.evaluate;w=pg.wait_for_timeout
  n=lambda:ev("kutuListe().length");sec=lambda:ev("GORUNUM.seciliKutu")
  for yer in ('grup','harita'):
    ev(f"S.P=ornekGemi();P().gorsel.yerlesim='{yer}';S.ver++;GORUNUM.konum=null;GORUNUM.seciliKutu=null;sekmeAc('ag')");w(900)
    ekle="(f=>{const Y=GORUNUM.konum,i=agG().ad.indexOf(f);return kutuEkle([Y.x[i]-70,Y.y[i]-45,Y.x[i]+70,Y.y[i]+45])})"
    ev(ekle+"('Hindistan')");w(500);ev(ekle+"('Danimarka')");w(700);ev("$('#tuval').scrollTop=0");k(yer+': iki kutu, iki yerde çarpı',n()==2 and ev("$$('#tuval [data-ksil]').length")==4,n())
    # kutunun içinde düğüm ya da harf olmayan nokta
    ic="(z=>{const L=[...document.querySelectorAll('#tuval .bk .bkc')],r=L[z].getBoundingClientRect();for(let a=.1;a<.95;a+=.04)for(let c=.12;c<.9;c+=.05){const x=r.left+r.width*a,y=r.top+r.height*c,e=document.elementFromPoint(x,y);if(e&&e.closest('#tuval')&&!e.closest('.d,[data-kt],[data-ksil],.ga')&&(ISTE?e.closest('.eh'):!e.closest('.eh')))return [x,y]}return null})"
    ks=ev("AGSVG.kutu.liste.map(x=>x.id)");q=ev(ic.replace('ISTE','true')+"(0)") or ev(ic.replace('ISTE','false')+"(0)");pg.mouse.click(*q);w(200);k(yer+': içine tıklayınca kutu seçiliyor, bağ değil',sec()==ks[0] and ev("!GORUNUM.seciliKenar&&!!$('#bkSil')&&$$('#tuval .bk.secili').length===1"));pg.screenshot(path=f'/tmp/t13{yer}.png')
    q=ev(ic.replace('ISTE','true')+"(0)")
    if q:pg.mouse.click(*q);w(200);k(yer+': ikinci tıklama bağı seçiyor',sec() is None and ev("!!GORUNUM.seciliKenar"));pg.mouse.click(*q);w(150);k(yer+': bağa yeniden tıklayınca seçim kalkıyor',ev("!GORUNUM.seciliKenar&&!GORUNUM.seciliKutu"))
    # kutunun dışındaki bir bağ seçiliyken kutuya dönmek
    ev("(()=>{const e=AGSVG.E[0],G=agG();GORUNUM.seciliKutu=null;GORUNUM.kutuIci=null;GORUNUM.seciliKenar={a:G.ids[e.s],b:G.ids[e.t]};agCiz()})()");q=ev(ic.replace('ISTE','true')+"(0)")
    if q:pg.mouse.click(*q);w(200);k(yer+': başka bağ seçiliyken kutuya dönünce kutu seçiliyor',sec()==ks[0] and ev("!GORUNUM.seciliKenar"))
    ev("kutuSec(null)");h=pg.locator('#tuval .bk text').nth(1).bounding_box();pg.mouse.click(h['x']+6,h['y']+h['height']/2);w(150);k(yer+': harfine tıklayınca seçiliyor',sec()==ks[1]);pg.keyboard.press('Escape');k(yer+': Esc seçimi kaldırıyor',sec() is None)
    pg.locator('#tuval .bk .bks').nth(1).click();w(250);k(yer+': çarpı siliyor',n()==1 and ev("kutuListe()[0].id")==ks[0]);pg.keyboard.press('Control+z');w(400);k(yer+': geri alınıyor',n()==2)
    ev("$('#tuval .ic').scrollIntoView({block:'center'})");r=pg.locator('#tuval rect[data-pk]').nth(0).bounding_box();pg.mouse.click(r['x']+r['width']-12,r['y']+r['height']-12);w(200);k(yer+': alttaki bölüme tıklayınca seçiliyor',sec()==ev("AGSVG.kutu.liste[0].id"),sec())
    pg.keyboard.press('Delete');w(250);k(yer+': Delete siliyor',n()==1);ev("$('#tuval').scrollTop=9999");w(100);pg.locator('#tuval .bks').last.click();w(250);k(yer+': alttaki çarpı siliyor, kutu kalmıyor',n()==0 and ev("!P().gorsel.kutu"))
    ev(ekle+"('Hindistan')");w(500);ev("$('#tuval').scrollTop=0;kutuSec(kutuListe()[0].id)");d=ev("P().dugumler.length");pg.keyboard.press('Delete');w(200);k(yer+': Delete yalnız kutuyu siliyor',n()==0 and ev("P().dugumler.length")==d)
    ev(ekle+"('Hindistan')");w(400);k(yer+': dışa aktarılan çizimde çarpı yok',ev("!/data-ksil|class=\"bkc/.test(agDisaSvg())"));ev("$('#tuval').scrollTop=0;kutuSec(kutuListe()[0].id)");pg.click('#bkSil');w(200);k(yer+': karttaki düğme siliyor',n()==0)
  k('Sayfa hatası yok',not err,err[:3]);b.close()
print(sum(ok),'/',len(ok))
