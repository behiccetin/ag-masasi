"""1.4.0: yürüyüş profili, yönlü topluluk testi ve sürüklenebilen grup adları (tarayıcıda)."""
import _panel
from playwright.sync_api import sync_playwright
import pathlib,zipfile,openpyxl
u='file://'+str(pathlib.Path('dist/ag-masasi.html').resolve());G=pathlib.Path('test/ekran');G.mkdir(exist_ok=True);I=pathlib.Path('test/indir');I.mkdir(exist_ok=True);ok=[]
def k(ad,x,ek=''):print(('TAMAM ' if x else 'HATA  ')+ad+(' '+str(ek)[:300] if ek!='' else ''));ok.append(bool(x))
TAM="document.querySelector('.h-screen').style.height='auto';document.querySelector('#ana').style.overflow='visible'"
GERI="document.querySelector('.h-screen').style.height='';document.querySelector('#ana').style.overflow=''"
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':1440,'height':900},locale='tr-TR',accept_downloads=True);pg=c.new_page();err=[]
  pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
  pg.goto(u);pg.wait_for_timeout(1800);ev=pg.evaluate
  def son():
    for _ in range(600):
      pg.wait_for_timeout(200)
      if not ev("QAP_CALISIYOR"):return
  def bekle(ms=500):pg.wait_for_timeout(ms)
  def cek(ad):ev(TAM);pg.screenshot(path=str(G/ad),full_page=True);ev(GERI)
  # --- grup adı sürükleme
  ev("S.P=ornekProje();P().gorsel.renk='topluluk';S.ver++;GORUNUM.konum=null;kaydet();sekmeAc('ag')");bekle(1200)
  n=ev("document.querySelectorAll('#tuval .ga[data-g]').length");k('Grup adları var',n>=2,n)
  yer=lambda g:ev(f"(()=>{{const e=document.querySelector('#tuval .ga[data-g=\"{g}\"]');return e&&[+e.getAttribute('x'),+e.getAttribute('y')]}})()")
  def tasi(g,dx,dy):
    q=pg.locator(f'#tuval .ga[data-g="{g}"]').bounding_box();x,y=q['x']+q['width']/2,q['y']+q['height']/2;pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+dx,y+dy,steps=6);pg.mouse.up();bekle(300)
  g=ev("document.querySelector('#tuval .ga[data-g]').dataset.g");a0=yer(g);dug=ev("JSON.stringify(GORUNUM.konum.x)");tasi(g,90,50);a1=yer(g);olc=ev("$('#tuval svg').getScreenCTM().a")
  k('Ad fareyle birlikte taşındı',abs((a1[0]-a0[0])*olc-90)<3 and abs((a1[1]-a0[1])*olc-50)<3,(a0,a1));k('Düğümler yerinde kaldı',ev("JSON.stringify(GORUNUM.konum.x)")==dug)
  pg.screenshot(path=str(G/'40-grupad.png'))
  ev("GORUNUM.donusum={k:2,x:-300,y:-200};agCiz()");bekle();a=yer(g);tasi(g,40,30);a2=yer(g);k('Yakınlaştırılmışken de doğru taşınıyor',abs((a2[0]-a[0])*olc*2-40)<3,(a,a2));ev("GORUNUM.donusum={k:1,x:0,y:0};agCiz()")
  ev("(()=>{GORUNUM.konum.x=GORUNUM.konum.x.map(v=>v+20);agCiz()})()");k('Ad grubuyla birlikte kayıyor',abs(yer(g)[0]-a2[0]-20)<.5);ev("(()=>{GORUNUM.konum.x=GORUNUM.konum.x.map(v=>v-20);agCiz()})()")
  k('SVG çıktısında aynı yer',ev(f"agDisaSvg().includes('x=\"{a2[0]:.1f}\" y=\"{a2[1]:.1f}\" text-anchor=\"middle\"')"))
  k('Oturum dosyasından geri geliyor',ev("(()=>{const m=JSON.stringify(oturumVerisi());S.P=bosProje();S.ver++;GORUNUM.konum=null;return oturumYukle(m)})()"));bekle(800);z=yer(g);k('Yer korunmuş',z and abs(z[0]-a2[0])<.6 and abs(z[1]-a2[1])<.6,(a2,z))
  ev("P().gorsel.sb=true;agCiz()");k('Siyah beyazda da korunuyor',abs(yer(g)[0]-a2[0])<.6);ev("P().gorsel.sb=false;agCiz()")
  pg.click('#gGaS');bekle();k('Yerine al düğmesi',abs(yer(g)[0]-a0[0])<.6 and not ev("!!P().gorsel.grupKonum") and not ev("!!$('#gGaS')"),(a0,yer(g)))
  q=pg.locator(f'#tuval .ga[data-g="{g}"]').bounding_box();pg.mouse.click(q['x']+5,q['y']+5);bekle(200);k('Sürüklemeden tıklama bir şey bozmuyor',not ev("!!P().gorsel.grupKonum"))
  tasi(g,-60,10);pg.click('#gYeni');bekle(1500);k('Yeniden yerleştirince adlar sıfırlanıyor',not ev("!!P().gorsel.grupKonum"))
  # --- çekirdek-çevre
  ev("S.P=ornekGemi();S.ver++;GORUNUM.konum=null;kaydet();sekmeAc('yapi')");bekle(1500);k('Varsayılan kesikli model',ev("agCp().uyum")is not None and not ev("!!agCp().yontem"))
  pg.select_option('#yCpY','yuruyus');bekle(1200);r=ev("(()=>{const C=agCp();return {C:C.C,nc:C.nc,N:C.N,g:C.guclu,k:C.kapsam,ar:C.Caralik,core:C.sira.slice().reverse().slice(0,8).map(i=>agG().ad[i]+' '+C.deger[i].toFixed(2)),yog:C.yogunluk,pay:C.pay}})()");k('Yürüyüş profili (gemi, yönlü ve ağırlıklı)',0<r['C']<=1 and r['k']=='hepsi',r);cek('41-yapi.png')
  ev("(()=>{const e=$('#yCpA');e.value='0.3';e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))})()");bekle(900);k('Eşik değişti',ev("agCp().esik")==0.3 and ev("agCp().nc")>=r['nc'],ev("agCp().nc"))
  pg.select_option('#yCpK','guclu');bekle(900);k('Güçlü parça',ev("P().cekirdek.kapsam")=='guclu',ev("[agCp().kapsam,agCp().N]"));cek('41b-yapi-guclu.png')
  ev("P().gorsel.renk='cekirdek';sekmeAc('ag')");bekle(1200);k('Ağ çekirdek-çevreye göre renklendi',ev("document.querySelectorAll('#tuval .d').length")>0);pg.screenshot(path=str(G/'42-ag-cekirdek.png'));ev("P().gorsel.renk='topluluk'");ev("islem(()=>{P().cekirdek.kapsam='hepsi';P().cekirdek.alfa=.5})")
  # --- yönlü topluluk testi
  ev("S.testSec='mod';sekmeAc('test')");bekle(600);k('Varsayılan Gruplar sekmesiyle aynı',ev("$('#tmY').value")=='grup' and ev('modSecim().yontem')=='louvain')
  ev("islem(()=>{P().topluluk.yontem='leiden';P().topluluk.cozunurluk=1.2})");bekle();k('Gruplardaki yöntem ve çözünürlük teste geçiyor',ev('modSecim().yontem')=='leiden' and ev('modSecim().gamma')==1.2 and 'Leiden' in ev("$('#tmY').selectedOptions[0].textContent"),ev("$('#tmY').selectedOptions[0].textContent"))
  ev("islem(()=>{P().topluluk.yontem='infomap'})");bekle();k('Infomap uyarısı',ev('modSecim().infomap') and 'Infomap' in ev("$('#s-test').textContent"));pg.screenshot(path=str(G/'43b-infomap.png'))
  ev("islem(()=>{P().topluluk.yontem='louvain';P().topluluk.cozunurluk=1})");bekle()
  pg.select_option('#tmP','50');pg.click('#tCalis2');son();bekle();v0=ev("agir('t:mod')");k('Yönsüz hesap',v0 and v0['yontem']=='louvain' and v0['agirlik'] and not v0['yon'],(v0['gozlenen'],v0['ort'],v0['pUst']))
  pg.select_option('#tmY','dlouvain');bekle();pg.check('#tmA');bekle();pg.click('#tCalis2');son();bekle();v=ev("agir('t:mod')");k('Yönlü ve ağırlıklı',v['yontem']=='dlouvain' and v['agirlik'],(v['gozlenen'],v['ort'],v['z'],v['pUst']));cek('43-test.png')
  # --- rapor
  ev("sekmeAc('rapor')");bekle(800);m=ev("$('#s-rapor').textContent");k('Yöntem metni',all(x in m for x in ['Della Rossa','yönlü modülerlikle','srep01467','10.1103/PhysRevLett.100.118703']))
  print(ev("yontemMetni().par.filter(x=>/yürüyüş|anlamlılığı/.test(x)).join('\\n')"))
  with pg.expect_download() as d:pg.click('#rWord')
  d.value.save_as(str(I/'y.docx'));doc=zipfile.ZipFile(I/'y.docx').read('word/document.xml').decode();k('Word',all(x in doc for x in ['Çekirdek-çevre profili','Çekirdeklik','Della Rossa']) and 'undefined' not in doc and 'NaN' not in doc)
  with pg.expect_download() as d:pg.click('#rXlsx')
  d.value.save_as(str(I/'y.xlsx'));wb=openpyxl.load_workbook(I/'y.xlsx');k('Excel',any('Çekirdek' in s for s in wb.sheetnames),wb.sheetnames)
  # --- eski proje, yönsüz ağ, İngilizce, koyu tema
  ev("(()=>{const q=ornekProje();delete q.cekirdek;q.gorsel.grupKonum={topluluk:[{g:5},{g:'c0',x:'a',y:1}]};S.P=projeDuzelt(q);S.ver++;GORUNUM.konum=null;sekmeAc('yapi')})()");bekle(900);k('Eski ve bozuk proje açılıyor',ev("P().cekirdek.yontem")=='kesikli' and not ev("!!P().gorsel.grupKonum"))
  pg.select_option('#yCpY','yuruyus');bekle(900);k('Yönsüz ağda yürüyüş',ev("agCp().guclu")is True and ev("!$('#yCpK')"),ev("[agCp().C,agCp().nc,agCp().N]"))
  ev("sekmeAc('test')");bekle();k('Yönsüz ağda yönlü seçenek yok',ev("![...$('#tmY').options].some(o=>o.value==='dlouvain')"));ev("islem(()=>{P().topluluk.yontem='leiden'})");bekle();pg.click('#tCalis2');son();bekle();v=ev("agir('t:mod')");k('Yönsüz Leiden',v['yontem']=='leiden' and v['yon'] is False and 'Yönsüz (Leiden)' in ev("$('#s-test').textContent"),(v['gozlenen'],v['pUst']))
  ev("P().gorsel.renk='topluluk';P().gorsel.grupAd=true;P().gorsel.yerlesim='harita';P().gorsel.konum=null;S.ver++;GORUNUM.konum=null;sekmeAc('ag')");bekle(1000);k('Haritada sıkışık adlar çakışmıyor',ev("(()=>{const B=[...document.querySelectorAll('#tuval .ga')].map(e=>e.getBBox());return B.length>2&&B.every((a,i)=>B.every((b,j)=>i>=j||a.x+a.width<=b.x||b.x+b.width<=a.x||a.y+a.height*.8<=b.y||b.y+b.height*.8<=a.y))})()"));pg.screenshot(path=str(G/'46-harita.png'));ev("sekmeAc('test')");pg.select_option('#dilSec','en');bekle(600);ev("sekmeAc('yapi')");bekle(600);pg.click('#temaBtn');bekle(600);cek('44-en-koyu.png')
  e=ev("$('#s-yapi').textContent");k('İngilizce',all(x in e for x in ['Core-periphery profile','Coreness','Threshold']) and 'undefined' not in e)
  ev("YARDIM.konu='cekirdekYuruyusY';sekmeAc('yardim')");bekle(600);k('Yardım konusu',ev("$('#s-yardim').textContent.includes('Directed and weighted core-periphery')"));pg.screenshot(path=str(G/'45-yardim.png'))
  # --- p değerleri: eski sürümle kaydedilmiş sonuçlar yeni kurala çevrilir
  ev('''(()=>{S.P=ornekGemi();S.ver++;const j=JSON.parse(JSON.stringify(oturumVerisi()));j.surum='1.4.1';j.sonuclar={'t:mod':{gozlenen:.5,ort:.3,sd:.01,z:20,pUst:0,pAlt:1,R:100,perm:100,yontem:'leiden',agirlik:true,gamma:1,yon:true},
    't:cug':{model:'um',perm:500,n:9,m:9,satir:[{k:'gecislilik',gozlenen:1,ort:.5,sd:.1,z:5,pUst:0.004,pAlt:1,R:500}]},qap:{bagimli:'a',adlar:['b'],perm:1000,tek:[{ad:'b',r:{r:.5,pUst:0,pAlt:1,p:0,perm:1000,hucre:90}}],mr:{b:[1,2],beta:[.4],p:agmKodla(Float64Array.from([0])),R2:.2,N:90,perm:1000}}};window._e=JSON.stringify(j);j.surum=SURUM;window._y=JSON.stringify(j)})()''')
  oku="[agir('t:mod').pUst,agir('t:mod').pAlt,agir('t:cug').satir[0].pUst,agir('qap').tek[0].r.p,agir('qap').mr.p[0]]"
  ev("oturumYukle(_e)");v=ev(oku);k('Eski sonuçlar çevrildi',all(abs(x-y)<1e-12 for x,y in zip(v,[1/101,1,3/501,1/1001,1/1001])),v)
  m=ev("yontemMetni().par.join(' ')");k('Yöntem metninde p kuralı ve değer','(b + 1) / (R + 1)' in m and '0.010' in m or '0,010' in m);k('Kaynakçada Phipson ve Smyth',ev("kaynakcaListesi(yontemMetni().kay).some(x=>x.includes('Phipson'))"))
  ev("oturumYukle(_y)");v=ev(oku);k('Yeni sürümün sonuçları değişmiyor',v==[0,1,0.004,0,0],v)
  k('Hata yok',not err,err[:5]);b.close()
print(sum(ok),'/',len(ok))
