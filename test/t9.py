"""1.5.1: yardım konuları ve bilgi düğmeleri."""
import _panel
from playwright.sync_api import sync_playwright
import pathlib
u='file://'+str(pathlib.Path('dist/ag-masasi.html').resolve());G=pathlib.Path('test/ekran');ok=[]
def k(ad,x,ek=''):print(('TAMAM ' if x else 'HATA  ')+ad+(' '+str(ek)[:300] if ek!='' else ''));ok.append(bool(x))
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':1440,'height':1000},locale='tr-TR');err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
  pg.goto(u);pg.wait_for_timeout(1800);ev=pg.evaluate;bekle=pg.wait_for_timeout
  for d in ('tr','en'):
    ev(f"S.dil='{d}';sekmeAc('yardim')");bekle(500)
    for x in ['yeniliklerY','buyutmeY','panelHarfY','grupAdY','cekirdekYuruyusY','modTestY','haritaY','etiketY','kaydetY','disaAktarY']:
      ev(f"YARDIM.konu='{x}';cizYardim()");bekle(150);m=ev("document.querySelector('.yardim-metin').textContent");k(d+' '+x,len(m)>200 and '<' not in m,len(m))
      if d=='tr' and x in('buyutmeY','panelHarfY','yeniliklerY'):pg.screenshot(path=str(G/f'60-{x}.png'))
  ev("S.dil='tr';YARDIM.konu='buyutmeY';cizYardim()");k('Şekil çizildi',ev("document.querySelectorAll('#s-yardim .sekil .ic').length")==2)
  pg.fill('#yAra','büyütme');bekle(500);k('Aramada bulunuyor',ev("YARDIM.konu")=='buyutmeY',ev("YARDIM.konu"))
  def ipler(sec,L):
    for i in L:
      e=pg.locator(f'{sec} [data-ipk="{i}"]').first;e.scroll_into_view_if_needed();e.click();bekle(120);k('Bilgi '+i,ev("!$('#ipucuKutu').classList.contains('hidden')&&$('#ipucuKutu').textContent.length>40"));pg.keyboard.press('Escape')
  ev("S.P=ornekGemi();P().gorsel.yerlesim='harita';P().gorsel.bayrak=true;S.ver++;GORUNUM.konum=null;sekmeAc('ag')");bekle(1200);ev("kutuEkle([454,250,570,328])");bekle(500);ev("(()=>{const g=document.querySelector('#tuval .ga[data-g]').dataset.g;grupKonumKoy(g,40,-30);agCiz();agAyarCiz()})()");bekle(200)
  ipler('#s-ag',['buyutme','kutuHarf','kutuAna','kutuBaslik','kutuBilgi','grupAd','grupAdSifir']);pg.screenshot(path=str(G/'61-panel.png'))
  ev("P().cekirdek.yontem='yuruyus';S.ver++;sekmeAc('yapi')");bekle(1200);ipler('#s-yapi',['cpYontem','cpProfil','cpMerkez','cpBuyukluk','cpEsik','cpKapsam','cpBlokYonlu','cpCekirdeklik'])
  k('Uyarıda bilgi düğmesi',ev("(()=>{const C=agCp();if(!C.suphe.length)return true;return !!document.querySelector('#s-yapi [data-ipk=cpDikkat]')})()"))
  ev("sekmeAc('giris')");bekle(1500);k('Ana sayfada örnek var',ev("!!document.querySelector('#s-giris [data-buyut=buyutme] .ic')"));e=pg.locator('#s-giris [data-buyut=buyutme]');e.scroll_into_view_if_needed();bekle(300);pg.screenshot(path=str(G/'62-atlas.png'));e.click();bekle(500);pg.screenshot(path=str(G/'63-atlas-buyuk.png'));pg.keyboard.press('Escape')
  pg.locator('#s-giris figure:has([data-buyut=buyutme]) [data-git]').click();bekle(500);k('Bağlantı çalışıyor',ev("getComputedStyle($('#s-giris')).display")=='none')
  k('Sayfa hatası yok',not err,err);b.close()
print(sum(ok),'/',len(ok))
