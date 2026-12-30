"""1.6.0 tarayıcı sınaması: ortak yerler, ad temizleme, karşılaştırma, sağlamlık, şablon, yardım, ana sayfa, iki dil, dar ekran."""
import _panel
from playwright.sync_api import sync_playwright
import pathlib,re,io,zipfile,json
u='file://'+str(pathlib.Path('dist/ag-masasi.html').resolve());G=pathlib.Path('test/ekran');G.mkdir(exist_ok=True);ok=[]
def k(ad,x,ek=''):print(('TAMAM ' if x else 'HATA  ')+ad+(' '+str(ek)[:400] if ek!='' and not x else ''));ok.append(bool(x))
with sync_playwright() as p:
  b=p.chromium.launch();cx=b.new_context(viewport={'width':1440,'height':900},locale='tr-TR',color_scheme='light',accept_downloads=True);pg=cx.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
  pg.goto(u);pg.wait_for_timeout(2500);ev=pg.evaluate;bekle=pg.wait_for_timeout
  ek=lambda x,y:ev(f"(()=>{{document.querySelector('#tuval').scrollTop=0;const m=document.querySelector('#tuval .sah').getScreenCTM();return [{x}*m.a+m.e,{y}*m.d+m.f]}})()")
  def sur(i,dx,dy):
    a=yer(i);A=ek(*a);B=ek(a[0]+dx,a[1]+dy);pg.mouse.move(*A);pg.mouse.down();pg.mouse.move((A[0]+B[0])/2,(A[1]+B[1])/2,steps=4);pg.mouse.move(*B,steps=4);bekle(80);pg.mouse.up();bekle(250);return yer(i)
  ix=lambda ad:ev(f"agG().ad.indexOf('{ad}')");yer=lambda i:ev(f"[GORUNUM.konum.x[{i}],GORUNUM.konum.y[{i}]]");hep=lambda:ev("[...GORUNUM.konum.x.map((x,i)=>[x,GORUNUM.konum.y[i]])]")
  yak=lambda a,c,t=1.5:abs(a[0]-c[0])<t and abs(a[1]-c[1])<t
  def git(y):ev(f"(()=>{{const s=document.querySelector('#iliskiSec');s.value='{y}';s.onchange({{target:s}})}})()");bekle(500)
  def ornek(y='harita',s='ag'):ev(f"S.P=ornekGemi();P().gorsel.yerlesim='{y}';S.ver++;GORUNUM.konum=null;GECMIS.geri=[];GECMIS.ileri=[];kaydet();sekmeAc('{s}')");bekle(900)
  # ---- ana sayfa
  o=ev("[...document.querySelectorAll('#s-giris section:nth-of-type(2) .sekil button.buyut')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]})");k('Atlasta 13 şekil, hepsi aynı boyda',len(o)==13 and len({tuple(x) for x in o})==1,o)
  k('Atlas şekilleri boş değil',ev("[...document.querySelectorAll('#s-giris .sekil button.buyut')].every(e=>e.querySelector('svg')&&e.innerHTML.length>800)"))
  pg.locator('[data-buyut=buyutme]').first.click();bekle(500);k('Büyütme şekli tıklayınca açılıyor',ev("!document.querySelector('#buyutme').classList.contains('hidden')"));pg.keyboard.press('Escape');bekle(500)
  # ---- A. haritada ortak yerler
  ornek();T=ix('Türkiye');I=ix('İtalya');g0=hep();t1=sur(T,-60,60);k('Haritada taşındı',not yak(g0[T],t1,20));h=hep();k('Ötekiler kıpırdamadı',all(yak(a,c,.2) for i,(a,c) in enumerate(zip(g0,h)) if i!=T))
  git('g2014');k('Taşınan yer başka yılda da geçerli',yak(yer(T),t1),(yer(T),t1));i1=sur(I,-40,30);git('g2023');k('Öteki yılda taşınan da geldi, ilki bozulmadı',yak(yer(I),i1) and yak(yer(T),t1))
  ev("document.querySelector('#gAc').click()");bekle(500);r=ev("(()=>{const [o,x,y]=GORUNUM.konum.olc,E=haritaElleAl()[agG().ids["+str(T)+"]];return [E[0]*o+x,E[1]*o+y]})()");k('Açıklama kapanıp harita büyüyünce aynı coğrafi yer',yak(yer(T),r) and not yak(r,t1,5));ev("document.querySelector('#gAc').click()");bekle(500)
  ev("(()=>{const e=document.querySelector('#gB');e.value='pagerank';e.onchange({target:e})})()");bekle(500);k('Boyut ölçüsü değişince taşınan yerinde',yak(yer(T),t1));ev("(()=>{const e=document.querySelector('#gBo');e.value=20;e.oninput()})()");bekle(500);k('Düğüm arası boşluk değişince taşınan yerinde',yak(yer(T),t1));ev("(()=>{const e=document.querySelector('#gBo');e.value=0;e.oninput()})()");bekle(400)
  ev("sekmeAc('kars')");bekle(1500);q=ev("(()=>{const a=karsAyar(),VL=a.sec.map(karsV),Y=karsYer(a,VL,VL.map(V=>V.R.D[a.olcu]));const [o,x,y]=Y.olc,E=haritaElleAl()[VL[0].G.ids["+str(T)+"]];return [Y.x["+str(T)+"]-E[0]*o-x,Y.y["+str(T)+"]-E[1]*o-y]})()");k('Karşılaştırma şekli taşınan yeri kullanıyor',abs(q[0])<.1 and abs(q[1])<.1,q);ev("sekmeAc('ag')");bekle(500)
  pg.click('#gAyir');bekle(500);k('Üst üste binenleri ayır haritada çalışıyor',ev("GORUNUM.konum.tasi.size")==2);t2=yer(T);git('g2014');git('g2023');k('Ayırma sonucu yıl değişince korunuyor',yak(yer(T),t2))
  s=ev("JSON.stringify(oturumVerisi())");ev("S.P=bosProje();S.ver++;GORUNUM.konum=null");ev("m=>oturumYukle(m)",s);bekle(900);k('Dosyadan açınca yerler aynı',yak(yer(T),t2) and ev("Object.keys(haritaElleAl()).length")==2)
  ornek();t0=yer(T);t1=sur(T,-60,60);pg.click('#geriAl');bekle(400);k('Taşıma geri alınıyor',yak(yer(T),t0),(yer(T),t0));pg.click('#yinele');bekle(400);k('Taşıma yineleniyor',yak(yer(T),t1));pg.click('#gSifir');bekle(400);k('Sıfırlama',yak(yer(T),t0) and not ev("!!document.querySelector('#gSifir')"));pg.click('#geriAl');bekle(400);k('Sıfırlama geri alınıyor',yak(yer(T),t1))
  ev("P().gorsel.harita.tur='kita';P().gorsel.harita.kita='Europe';GORUNUM.konum=null;agCiz();agAyarCiz()");bekle(500);k('Başka haritada dünya yerleri kullanılmıyor',ev("!haritaElleAl()"))
  # öteki yerleşimler
  for y in ('kuvvet','daire','halka','grup'):
    ornek(y);a=sur(3,50,-40);git('g2014');c=sur(3,-45,35);git('g2023');x=yer(3);git('g2014');k(y+': her yılın düzeni ayrı korunuyor',yak(x,a) and yak(yer(3),c),(x,a,yer(3),c));git('g2023')
  ornek('kuvvet');a=sur(3,50,-40);ev("(()=>{const e=document.querySelector('#gY');e.value='daire';e.onchange({target:e})})()");bekle(400);ev("(()=>{const e=document.querySelector('#gY');e.value='kuvvet';e.onchange({target:e})})()");bekle(600);k('Yerleşim değişip dönünce düzen duruyor',yak(yer(3),a))
  ev("document.querySelector('[data-stil=sunum]').click()");bekle(400);k('Biçem değişince elle düzen kaymıyor',yak(yer(3),a));pg.click('#gYeni');bekle(900);k('Yeniden yerleştir siliyor',ev("!P().gorsel.konum"));pg.click('#geriAl');bekle(900);k('Yeniden yerleştir geri alınıyor',yak(yer(3),a),(yer(3),a))
  ev("(()=>{const r=P().iliskiler.find(x=>x.id==='g2023');P().iliskiler=P().iliskiler.filter(x=>x!==r);})()");ev("S.P=projeDuzelt(P());S.ver++;GORUNUM.konum=null;sekmeAc('ag')");bekle(500);k('Silinen ilişkinin kaydı temizleniyor',ev("!konumHepsi(P().gorsel).some(x=>x.anahtar.startsWith('g2023|'))"))
  # ---- B. ad temizleme
  ev("""(()=>{const p=bosProje();p.yonlu=true;const A=['Türkiye','Turkey','Behiç Çetin','Çetin Behiç','Niger','Nigeria','Almanya','Fransa','İtalya'];p.dugumler=A.map((ad,i)=>({id:'d'+i,ad,oz:{}}));p.ozellikler=[{k:'x',ad:'Bölge',tur:'kat'}];p.dugumler[0].oz.x='Asya';p.dugumler[1].oz.x='Avrupa';
   p.iliskiler=[{id:'a',ad:'2014',kenarlar:[['d0','d4',2],['d1','d4',3],['d2','d6',1],['d0','d1',4],['d7','d8',1],['d5','d7',2],['d3','d8',1]]},{id:'b',ad:'2015',kenarlar:[['d1','d7',1],['d3','d2',1],['d6','d7',5]]}];p.aktif='a';p.gorsel.yerlesim='kuvvet';S.P=projeDuzelt(p);S.ver++;GORUNUM.konum=null;GECMIS.geri=[];sekmeAc('ag')})()""");bekle(700);a=sur(6,40,40);ev("sekmeAc('veri')");bekle(300)
  k('Sarı sayı',pg.inner_text('#vAdTemiz .badge')=='1');pg.click('#vAdTemiz');bekle(300);k('Yalnız güçlü aday işaretli',ev("$$('[data-adb]').map(e=>e.checked)")==[True,False]);k('Aynı ilişkide geçme uyarısı',ev("document.querySelector('[data-adk=\"0\"]').innerText.includes('2014')"))
  pg.click('[data-ada="1"]');bekle(200);k('Bunlar farklı: kart kalkıyor',ev("$$('[data-adk]').length")==1);pg.fill('[data-adn="0"]','Fransa');pg.click('#adUygula');bekle(200);k('Var olan ada izin verilmiyor',ev("P().dugumler.length")==9 and ev("$('#pencere').open"));pg.fill('[data-adn="0"]','Türkiye');pg.click('#adUygula');bekle(500)
  k('Birleşti, ağırlık toplandı, iç bağ silindi',ev("P().dugumler.length")==8 and ev("JSON.stringify(P().iliskiler[0].kenarlar.slice(0,2))")=='[["d0","d4",5],["d2","d6",1]]',ev("JSON.stringify(P().iliskiler[0].kenarlar)"));k('Özellik çelişkisi listelendi',ev("$('#pIcerik').innerText.includes('Avrupa')"));pg.screenshot(path=str(G/'80-birlesti.png'));ev("$('#pencere').close()")
  ev("sekmeAc('ag')");bekle(400);k('Birleştirince elle düzen korunuyor',yak(yer(ix('Almanya')),a),(yer(ix('Almanya')),a));ev("adTemizlePencere()");bekle(200);k('Farklı denilen yeniden sorulmuyor',ev("!$('#adUygula')"));ev("$('#pencere').close()");pg.click('#geriAl');bekle(400);k('Birleştirme geri alınıyor',ev("P().dugumler.length")==9)
  # ---- C. karşılaştırma
  ev("S.P=ornekProje();P().iliskiler=P().iliskiler.slice(0,1);S.ver++;GORUNUM.konum=null;sekmeAc('kars')");bekle(400);k('Tek ilişkide açıklama ve örnek düğmesi',ev("!!$('#s-kars [data-orn]')"));pg.click('#s-kars [data-orn]');bekle(300);
  if ev("$('#pencere').open"):ev("[...$('#pDugmeler').children].pop().click()")
  bekle(1500);k('Örnek açılıyor',ev("P().iliskiler.length")==4)
  ornek('harita','kars');bekle(1200);k('Etkin yılın değerleri Ölçüler sekmesiyle aynı',ev("(()=>{const V=karsV(P().aktif),R=agOlc();return JSON.stringify(V.R.D.pagerank)===JSON.stringify(R.D.pagerank)&&V.T.Q===agTop().Q&&V.C.nc===agCp().nc})()"))
  k('Başka yıl etkin yapılınca karşılaştırma sayıları değişmiyor',ev("(()=>{const f=()=>{const a=karsAyar(),VL=a.sec.map(karsV);return JSON.stringify(VL.map((V,z)=>karsGosterge(V,z?VL[z-1]:null)))};const x=f();P().aktif='g2014';S.ver++;const y=f();P().aktif='g2023';S.ver++;return x===y})()"))
  sm=0
  for y in ('harita','kuvvet','daire','halka','grup','katman'):
    for rk in ev("karsRenkler(P()).map(x=>x[0])"):
      for ye in ('ortak','etkin'):
        s=ev(f"(()=>{{P().gorsel.yerlesim='{y}';P().kars={{...karsAyar(),renk:'{rk}',yer:'{ye}'}};GORUNUM.konum=null;const s=karsSekil();return [/NaN|undefined|Infinity/.test(s.svg),(s.svg.match(/class=\"kp\"/g)||[]).length,s.H]}})()");sm+=(not s[0]) and s[1]==4 and 300<s[2]<1600
  k('Şekil bütün yerleşim, renk ve yer seçeneklerinde',sm==6*2*len(ev("karsRenkler(P())")),sm)
  for sb,bay,stil in ((True,False,'dergi'),(False,True,'koyu'),(False,False,'poster')):k(f'Şekil {stil} sb={sb} bayrak={bay}',ev(f"(()=>{{const g=P().gorsel;g.yerlesim='harita';g.sb={str(sb).lower()};g.bayrak={str(bay).lower()};g.stil='{stil}';const s=karsSekil().svg;return !/NaN|undefined/.test(s)&&s.length>5000}})()"))
  ornek('harita','kars');bekle(800)
  k('Ölçek bütün panellerde aynı',ev("(()=>{const a=karsAyar(),VL=a.sec.map(karsV);const f=(z,i)=>{const s=document.querySelectorAll('#kSek .kp')[z],ids=VL[z].var_.map((v,i)=>i).filter(i=>VL[z].var_[i]);const c=s.querySelector(`.d[data-i=\"${ids.indexOf(i)}\"]`);return +(c.getAttribute('r')||c.querySelector('circle').getAttribute('r'))};const H=VL[0].G.ad.map((_,i)=>i);let kotu=0;for(let z=0;z<4;z++)for(let w=z+1;w<4;w++)for(const i of H)for(const j of H)if(VL[z].var_[i]&&VL[w].var_[j]&&VL[z].R.D[a.olcu][i]===VL[w].R.D[a.olcu][j]&&Math.abs(f(z,i)-f(w,j))>.011)kotu++;return kotu})()")==0)
  k('Düğümler her panelde aynı yerde',ev("(()=>{const a=karsAyar(),VL=a.sec.map(karsV),n=VL[0].G.n,L=[];for(let i=0;i<n;i++){const s=new Set();VL.forEach((V,z)=>{if(!V.var_[i])return;const k=V.var_.slice(0,i).filter(Boolean).length,c=document.querySelectorAll('#kSek .kp')[z].querySelector(`.d[data-i=\"${k}\"]`),d=c.querySelector('circle')||c;s.add(d.getAttribute('cx')+','+d.getAttribute('cy'))});if(s.size>1)L.push(i)}return L.length})()")==0)
  pg.uncheck('[data-ksec=g2017]');bekle(700);k('Seçim azalınca üç panel',ev("$$('#kSek .kp').length")==3);pg.uncheck('[data-ksec=g2014]');bekle(500);pg.click('[data-ksec=g2020]');bekle(300);k('En az iki ilişki kalıyor',ev("karsAyar().sec.length")==2 and pg.is_checked('[data-ksec=g2020]'));pg.check('[data-ksec=g2017]');pg.check('[data-ksec=g2014]');bekle(700);k('Sıra veri sırasıyla aynı',ev("karsAyar().sec.join()")=='g2014,g2017,g2020,g2023')
  for o_ in ev("olcuListesi(karsG('g2014')).map(o=>o.k)"):
    ev(f"karsYaz({{olcu:'{o_}'}})");bekle(60)
    if ev("/NaN|undefined|Infinity/.test($('#s-kars').innerHTML)"):k('Ölçü '+o_,False)
  k('Bütün ölçülerle tablo ve grafikler temiz',True);ev("karsYaz({olcu:'dereceGiris'})");bekle(300)
  pg.click('[data-ksr="0"]');bekle(300);k('Başlığa tıklayınca o yıla göre sıralanıyor',ev("$('#s-kars table tbody tr td:nth-child(2) b').textContent")=='1.')
  def ind(sec):
    with pg.expect_download(timeout=60000) as d:pg.click(sec)
    return pathlib.Path(d.value.path()).read_bytes()
  x=ind('[data-kpng]');k('PNG',x[:4]==b'\x89PNG' and int.from_bytes(x[16:20],'big')>=4100,int.from_bytes(x[16:20],'big'));x=ind('#kSvg').decode();import xml.dom.minidom as md;md.parseString(x);k('SVG geçerli',x.count('class="kp"')==4);(G/'81-kars.svg').write_text(x)
  import openpyxl;w=openpyxl.load_workbook(io.BytesIO(ind('#kXls')));k('Excel dört sayfa',len(w.sheetnames)==4,w.sheetnames)
  h=ind('#kHtml');(G/'82-yillar.html').write_bytes(h);q=cx.new_page();e2=[];q.on('pageerror',lambda e:e2.append(str(e)));q.goto('file://'+str((G/'82-yillar.html').resolve()));q.wait_for_timeout(300);q.click('#o');q.wait_for_timeout(2000);z=q.inner_text('#a');q.wait_for_timeout(4500);k('HTML oynuyor ve sonda duruyor',z.endswith('2017') and q.inner_text('#a').endswith('2023') and q.inner_text('#o')=='Oynat' and not e2,(z,e2,len(h)));q.screenshot(path=str(G/'82-yillar.png'));q.close();print('HTML boyu KB',len(h)//1024)
  pg.select_option('#kHiz','700');pg.click('#kOyna');bekle(1100);k('Araçta oynatma',ev("KRS.i")>=1 and pg.inner_text('#kOyna')=='Durdur');bekle(2600);k('Sonda duruyor',ev("KRS.i")==3 and not ev("!!KRS.z") and ev("$$('#kSahne .kare').length")==1);pg.click('#kOyna');bekle(300);ev("sekmeAc('olcu')");bekle(1500);k('Sekme değişince zamanlayıcı kapanıyor',not ev("!!KRS.z"));ev("sekmeAc('kars')");bekle(500)
  pg.check('#kRap');bekle(400);k('Rapor ayarı oturum dosyasında',ev("projeDuzelt(JSON.parse(JSON.stringify(P()))).kars.rapor")==True)
  # ---- D. sağlamlık
  def saglam(perm=20):
    ev("S.testSec='saglam';TA.saglam.perm=%d;sekmeAc('test')"%perm);bekle(200);pg.click('#tCalis2')
    for _ in range(600):
      bekle(100)
      if not ev("QAP_CALISIYOR"):break
    bekle(200);return ev("agir('t:saglam')")
  V=saglam();k('Gemi ağı: 3 oran, 3 eşik',len(V['rastgele'])==3 and len(V['esik'])==3);k('Temel çekirdek Yapı sekmesiyle aynı',ev("JSON.stringify(agir('t:saglam').cekirdek)===JSON.stringify(agCp().cekirdek)"));pg.screenshot(path=str(G/'83-saglam.png'))
  k('Oturumla saklanıyor',ev("(()=>{const m=JSON.stringify(oturumVerisi());const a=JSON.stringify(agir('t:saglam'));oturumYukle(m);return JSON.stringify(agir('t:saglam'))===a})()"));bekle(500)
  ev("P().kars={...karsAyar(),rapor:true};sekmeAc('rapor')");bekle(700);d=ev("(async()=>{const x=await wordRapor();const b=x instanceof Blob?new Uint8Array(await x.arrayBuffer()):x;let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)})()");import base64;D=base64.b64decode(d);(G/'84-rapor.docx').write_bytes(D);z=zipfile.ZipFile(io.BytesIO(D));t=re.sub('<[^>]+>',' ',z.read('word/document.xml').decode());k('Word: karşılaştırma ve sağlamlık bölümleri',all(q in t for q in ('Karşılaştırma','Sonuçların sağlamlığı','Costenbader','Borgatti, S. P., Carley','Çekirdeğe girenler')) and not re.search('undefined|NaN|\\{[a-zA-Z0-9]+\\}',t),re.findall('.{30}(?:undefined|NaN|\\{[a-zA-Z0-9]+\\}).{20}',t))
  for ad,kod in (('yürüyüş ve Infomap',"P().cekirdek.yontem='yuruyus';P().topluluk.yontem='infomap'"),('yönsüz ağırlıksız',"S.P=ornekProje();P().agirlikli=false"),('makarna',"S.P=ornekMakarna()"),('yol ağırlıklı',"S.P=ornekProje();P().yolAgirlik=true")):
    ev(kod+";S.ver++;GORUNUM.konum=null");V=saglam();k('Sağlamlık: '+ad,V and not ev("/NaN|undefined/.test($('#s-test').innerHTML)") and (len(V['esik'])==0 or ev("agG().agirlikli")))
  ev("(()=>{const p=bosProje();p.dugumler=['a','b','c'].map(x=>({id:x,ad:x,oz:{}}));p.iliskiler=[{id:'r',ad:'r',kenarlar:[['a','b',1]]}];p.aktif='r';S.P=p;S.ver++;GORUNUM.konum=null;sekmeAc('test')})()");bekle(200);k('Çok küçük ağda düğme kapalı',pg.is_disabled('#tCalis2'))
  # ---- karşılaştırma: uç durumlar
  ev("(()=>{const p=bosProje();p.yonlu=false;p.dugumler=['a','b','c','d'].map(x=>({id:x,ad:x,oz:{}}));p.iliskiler=[{id:'r',ad:'x y',kenarlar:[['a','b',1]]},{id:'s',ad:'x z',kenarlar:[['c','d',1]]},{id:'bos',ad:'boş',kenarlar:[]}];p.aktif='r';S.P=p;S.ver++;GORUNUM.konum=null;sekmeAc('kars')})()");bekle(500);k('İki bağlı ağ ve boş ilişki',ev("$$('[data-ksec]').length")==2 and ev("!/NaN|undefined|Infinity/.test($('#s-kars').innerHTML)") and ev("!!$('#kSek svg')"),ev("($('#s-kars').innerHTML.match(/.{60}(NaN|undefined|Infinity).{40}/)||[])[0]"))
  ev("(()=>{const r=prng(3),p=bosProje();p.yonlu=true;p.dugumler=Array.from({length:900},(_,i)=>({id:'n'+i,ad:'Düğüm '+i,oz:{}}));p.iliskiler=['2020','2021'].map((y,z)=>({id:'y'+z,ad:y,kenarlar:Array.from({length:3500},()=>['n'+Math.floor(r()*900),'n'+Math.floor(r()*r()*900),1+Math.floor(r()*9)])}));p.aktif='y0';S.P=p;S.ver++;GORUNUM.konum=null;sekmeAc('kars')})()");bekle(500);k('Büyük ağda önce düğme',ev("!!$('#kHesap')"));import time;t=time.time();pg.click('#kHesap')
  for _ in range(900):
    bekle(200)
    if ev("!!$('#kSek svg')"):break
  k('Büyük ağ hesaplandı',ev("!!$('#kSek svg')"));print('900 düğüm, 2 yıl: %.0f sn'%(time.time()-t))
  # ---- E. şablon
  ornek();ev("P().gorsel.stil='poster';P().gorsel.etiket=5;P().gorsel.dugumAralik=[6,30];P().gorsel.okBicim='acik';agCiz();agAyarCiz()");pg.click('#gSabK');pg.fill('#sabAd','Dergi A');ev("[...$('#pDugmeler').children].pop().click()");bekle(300)
  ev("S.P=ornekProje();S.ver++;GORUNUM.konum=null;GECMIS.geri=[];sekmeAc('ag')");bekle(600);pg.select_option('#gSab','Dergi A');bekle(700);k('Şablon başka projede uygulandı',ev("[P().gorsel.stil,P().gorsel.etiket,P().gorsel.dugumAralik.join(),P().gorsel.okBicim,P().gorsel.yerlesim].join('|')")=='poster|5|6,30|acik|kuvvet',ev("JSON.stringify(P().gorsel)"));pg.click('#geriAl');bekle(500);k('Şablon geri alınıyor',ev("P().gorsel.stil")!='poster')
  pg.reload();bekle(2000);ev("sekmeAc('ag')");bekle(500);k('Şablon sayfa yenilenince duruyor',ev("sablonListe().length")==1);pg.select_option('#gSab','Dergi A');bekle(400);pg.click('#gSabS');bekle(200);ev("[...$('#pDugmeler').children].pop().click()");bekle(300);k('Şablon silindi',ev("sablonListe().length")==0);ev("localStorage.setItem(KAYIT+'.sablon','{bozuk')");k('Bozuk kayıt sorun çıkarmıyor',ev("sablonListe().length")==0)
  # ---- F. yardım ve iki dilde bütün sekmeler
  for dil in ('tr','en'):
    ev(f"dilDegis('{dil}')");ev("S.P=ornekGemi();P().gorsel.yerlesim='harita';S.ver++;GORUNUM.konum=null");kt=[]
    for s in ('giris','veri','ag','olcu','grup','yapi','kars','test','rapor','yardim'):
      ev(f"sekmeAc('{s}')");bekle(700);m=ev(f"$('#s-{s}').innerText");x=re.findall(r'undefined|NaN|\{\d\}|\[object|\b(?:cmp|rob|clean|tpl)[A-Z_]\w+',m)
      if x:kt.append((s,x[:3]))
    k(dil+': sekmelerde bozuk metin yok',not kt,kt);yk=ev("(()=>{const L=yardimKonulari(),o=[];for(const x of L){YARDIM.konu=x.k;cizYardim();const e=$('#yIcerik');if(!e||e.innerText.length<150||(x.s&&!e.querySelector('svg'))||/undefined|\\{\\d\\}/.test(e.innerText))o.push(x.k)}return [L.length,o]})()");k(f'{dil}: {yk[0]} yardım konusunun hepsi açılıyor',not yk[1],yk)
    yn=ev("['karsY','saglamY','adTemizY','sablonY','elleYerY','dogrulamaY'].every(k=>yardimKonulari().some(x=>x.k===k))");k(dil+': yeni konular listede',yn)
  ev("dilDegis('tr');sekmeAc('ag')");bekle(400);b_=ev("(()=>{const o=[];for(const s of ['veri','ag','kars','test'])  {sekmeAc(s);$$('#s-'+s+' .ipucu-btn').forEach(b=>{if(!tAlt('ipucu',b.dataset.ipk))o.push(b.dataset.ipk)})}return o})()");k('Bilgi düğmelerinin hepsinin metni var',not b_,b_)
  ev("sekmeAc('kars')");bekle(500);n=ev("$$('#s-kars .ipucu-btn').length");k('Karşılaştırmada bilgi düğmeleri',n>=15,n);pg.locator('#s-kars .ipucu-btn').nth(2).click();bekle(150);k('Bilgi kutusu açılıyor',ev("!$('#ipucuKutu').classList.contains('hidden')&&$('#ipucuKutu').innerText.length>30"));pg.keyboard.press('Escape')
  # ---- G. koyu tema ve dar ekran
  ev("document.documentElement.dataset.theme='ag-gece';ciz()");bekle(500);pg.screenshot(path=str(G/'85-koyu.png'));ev("document.documentElement.dataset.theme='ag'")
  pg.set_viewport_size({'width':390,'height':844});tas=[]
  for s in ('giris','veri','kars','test'):
    ev(f"sekmeAc('{s}')");bekle(600);w=ev("[$('#ana').scrollWidth,$('#ana').clientWidth]")
    if w[0]>w[1]+1:tas.append((s,w))
  k('Dar ekranda yana taşma yok',not tas,tas);ev("sekmeAc('kars')");bekle(400);pg.screenshot(path=str(G/'86-dar.png'))
  k('Sayfa hatası yok',not err,err[:4]);b.close()
print(sum(ok),'/',len(ok))
