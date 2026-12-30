"""1.5.0: büyütme kutuları (tarayıcıda, gerçek fareyle)."""
import _panel
from playwright.sync_api import sync_playwright
import pathlib,zipfile
u='file://'+str(pathlib.Path('dist/ag-masasi.html').resolve());G=pathlib.Path('test/ekran');G.mkdir(exist_ok=True);I=pathlib.Path('test/indir');I.mkdir(exist_ok=True);ok=[]
def k(ad,x,ek=''):print(('TAMAM ' if x else 'HATA  ')+ad+(' '+str(ek)[:400] if ek!='' else ''));ok.append(bool(x))
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':1440,'height':900},locale='tr-TR',accept_downloads=True);pg=c.new_page();err=[]
  pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
  pg.goto(u);pg.wait_for_timeout(1800);ev=pg.evaluate;bekle=pg.wait_for_timeout
  # çizim koordinatından (sah içi) ekrana
  ek=lambda x,y:ev(f"(()=>{{const m=document.querySelector('#tuval .sah').getScreenCTM();return [{x}*m.a+m.e,{y}*m.d+m.f]}})()")
  def surukle(a,b):
    pg.mouse.move(*a);pg.mouse.down();pg.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,steps=4);pg.mouse.move(*b,steps=4);bekle(60);pg.mouse.up();bekle(350)
  def cizk(r):pg.click('#aKutu');surukle(ek(r[0],r[1]),ek(r[2],r[3]))
  L=lambda:ev("AGSVG.kutu?AGSVG.kutu.liste.map(k=>({id:k.id,r:k.r,n:k.uye.size,harf:k.harf,b:k.baslik,oran:k.p.oran,gizli:k.gizli})):[]")
  yazilar=lambda:ev("[...document.querySelectorAll('#tuval .bkb')].map(e=>e.textContent)")
  def cik(ad):
    r=ev("agDisaSvg()");q=c.new_page();q.set_viewport_size({'width':1200,'height':1300});q.set_content('<body style="margin:0">'+r);q.wait_for_timeout(300);q.locator('svg').first.screenshot(path=str(G/ad));q.close();return r
  ev("S.P=ornekGemi();P().gorsel.yerlesim='harita';P().gorsel.bayrak=true;S.ver++;GORUNUM.konum=null;kaydet();sekmeAc('ag')");bekle(1500)
  once=ev("agDisaSvg()");k('Kutu yokken panel yok','class="ic"' not in once and 'height="800"' in once)
  yer=lambda lo,la:ev(f"(()=>{{const [k,ox,oy]=GORUNUM.konum.olc,[x,y]=EE({lo},{la});return [x*k+ox,-y*k+oy]}})()")
  a=yer(-12,62);z=yer(42,33);cizk([a[0],a[1],z[0],z[1]]);l=L();k('Fareyle Avrupa kutusu eklendi',len(l)==1 and l[0]['n']>5,l);k('Otomatik başlık Avrupa ile başlıyor',l and l[0]['b'].startswith('Avrupa'),yazilar())
  a=yer(62,46);z=yer(140,-8);cizk([a[0],a[1],z[0],z[1]]);l=L();k('İkinci kutu',len(l)==2,l);k('Harfler (a) (b) (c)',[x[:3] for x in yazilar()]==['(a)','(b)','(c)'],yazilar());bekle(700);pg.screenshot(path=str(G/'50-harita.png'));cik('51-harita-cikti.png')
  k('Kutudaki adlar ana çizimde yinelenmiyor',ev("(()=>{const U=new Set(AGSVG.kutu.liste.flatMap(k=>[...k.uye]));return [...document.querySelectorAll('#tuval .sah .et')].every(e=>!U.has(+e.dataset.i))})()"))
  k('Panelde her üye bir kez çiziliyor',ev("AGSVG.kutu.liste.every((k,z)=>document.querySelectorAll('#tuval .ic')[z].querySelectorAll('.d').length===k.uye.size)"))
  k('Daire boyutu her yerde aynı',ev("(()=>{const i=[...AGSVG.kutu.liste[0].uye][0];const r=[...document.querySelectorAll(`#tuval .d[data-i=\"${i}\"]`)].map(e=>e.querySelector('circle[fill=none]')||e).map(e=>e.getAttribute('r'));return r.length===2&&r[0]===r[1]})()"))
  k('Paneldeki daireler üst üste binmiyor ve taşmıyor',ev("[...document.querySelectorAll('#tuval .ic')].every((g,z)=>{const p=AGSVG.kutu.liste[z].p,B=[...g.querySelectorAll('.d')].map(e=>{const c=e.querySelector('circle[fill=none]')||e;return [+c.getAttribute('cx'),+c.getAttribute('cy'),+c.getAttribute('r')]});return B.every((a,i)=>a[0]-a[2]>=p.x-.1&&a[0]+a[2]<=p.x+p.w+.1&&B.every((b,j)=>i>=j||Math.hypot(a[0]-b[0],a[1]-b[1])>=a[2]+b[2]-1))})"))
  # harf ve başlık düzenleme
  idler=[x['id'] for x in l]
  pg.fill(f'[data-bkh="{idler[0]}"]','Panel 1');pg.keyboard.press('Enter');bekle(250);k('Harf elle değişti',yazilar()[1].startswith('Panel 1 ') and yazilar()[2].startswith('(c)'),yazilar())
  k('Çerçevedeki işaret de değişti',ev("document.querySelector('#tuval .bk text').textContent")=='Panel 1')
  pg.fill('[data-bkh="ana"]','(A)');pg.keyboard.press('Enter');bekle(250);k('Ana çizimin harfi değişti',yazilar()[0].startswith('(A) '),yazilar())
  for v,b0 in [('A','A'),('1','1'),('a)','a)')]:
    pg.select_option('#gKutuB',v);bekle(250);k('Biçim '+v,yazilar()[0].split(' ')[0]==b0,yazilar())
  pg.select_option('#gKutuB','');bekle(250);k('İşaret yok seçeneği: çerçevede başlık yazar',yazilar()[0]=='Dünya' and ev("document.querySelector('#tuval .bk text').textContent").startswith('Avrupa'),yazilar());pg.select_option('#gKutuB','(a)');bekle(250)
  pg.select_option(f'[data-bks="{idler[1]}"]','elle');bekle(200);pg.keyboard.type('Asya: söküm <merkezi>');pg.keyboard.press('Enter');bekle(300);k('Başlık elle yazıldı',yazilar()[2]=='(c) Asya: söküm <merkezi>',yazilar())
  ev("document.querySelector('#tuval').scrollTop=9999");q=pg.locator(f'#tuval .bkb[data-kut="{idler[0]}"]').first.bounding_box();pg.mouse.click(q['x']+20,q['y']+8);bekle(150);k('Başlığa tıklayınca kutusu açılıyor',ev("document.activeElement.id")=='bkB_'+idler[0]);pg.keyboard.press('Escape')
  ev("document.querySelector('#tuval').scrollTop=0;document.activeElement.blur()")
  # taşıma ve boyutlandırma
  r0=L()[0]['r'];surukle(ek((r0[0]+r0[2])/2,r0[3]),ek((r0[0]+r0[2])/2+15,r0[3]+10));r1=L()[0]['r'];k('Kenarından taşındı',abs(r1[0]-r0[0]-15)<1 and abs(r1[1]-r0[1]-10)<1,(r0,r1))
  surukle(ek(r1[2],r1[3]),ek(r1[2]+20,r1[3]+14));r2=L()[0]['r'];k('Köşesinden boyutlandı',abs(r2[2]-r1[2]-20)<1 and abs(r2[0]-r1[0])<1,(r1,r2))
  ev("geriAl()");bekle(400);r3=L()[0]['r'];k('Geri al',abs(r3[2]-r1[2])<.6 and abs(r3[3]-r1[3])<.6,(r1,r3))
  # yıl değişimi
  t0=[x['r'] for x in L()];ev("islem(()=>{P().aktif=P().iliskiler[0].id===P().aktif?P().iliskiler[P().iliskiler.length-1].id:P().iliskiler[0].id})");bekle(900);t1=[x['r'] for x in L()];k('Yıl değişince aynı yer',len(t1)==2 and all(abs(a-b)<.6 for x,y in zip(t0,t1) for a,b in zip(x,y)),(ev("aktifIliski().ad"),t0,t1))
  ev("P().gorsel.aciklama=false;GORUNUM.konum=null;agCiz();agAyarCiz()");bekle(300);k('Açıklama kapanınca aynı ülkeler',[x['n'] for x in L()]==[len(ev(f"[...AGSVG.kutu.liste[{i}].uye]")) for i in (0,1)] and L()[0]['r'][2]-L()[0]['r'][0]>t1[0][2]-t1[0][0]);cik('52-aciklamasiz.png');ev("P().gorsel.aciklama=true;GORUNUM.konum=null;agCiz();agAyarCiz()")
  # düğüm sürükleme kayması
  ev("GORUNUM.konum&&0");i=ev("(()=>{const U=new Set(AGSVG.kutu.liste.flatMap(k=>[...k.uye]));return [...Array(agG().n).keys()].filter(i=>!U.has(i)&&GORUNUM.konum.hx[i]!=null).sort((a,b)=>GORUNUM.konum.y[a]-GORUNUM.konum.y[b])[0]})()");kon=ev(f"[GORUNUM.konum.x[{i}],GORUNUM.konum.y[{i}]]")
  surukle(ek(*kon),ek(kon[0]+30,kon[1]+40));k2=ev(f"[GORUNUM.konum.x[{i}],GORUNUM.konum.y[{i}]]");k('En üstteki düğüm imleci izliyor',abs(k2[0]-kon[0]-30)<1.5 and abs(k2[1]-kon[1]-40)<1.5,(kon,k2))
  # çok geniş, boş, dördüncü
  n=len(L());cizk([60,150,900,600]);k('Çok geniş dörtgen kabul edilmiyor',len(L())==n,ev("$('#tost').textContent"));pg.keyboard.press('Escape');k('Esc ile vazgeçiliyor',not ev("GORUNUM.kutuCiz"))
  a=yer(-60,8);z=yer(-30,-30);cizk([a[0],a[1],z[0],z[1]]);l=L();k('Üçüncü kutu',len(l)==3,l);pg.click('#aKutu');k('Dördüncüye izin yok',not ev("GORUNUM.kutuCiz"));cik('53-uc-kutu.png')
  # kayıt
  k('Oturumdan geri geliyor',ev("(()=>{const a=JSON.stringify(P().gorsel.kutu),m=JSON.stringify(oturumVerisi());S.P=bosProje();S.ver++;GORUNUM.konum=null;oturumYukle(m);return JSON.stringify(P().gorsel.kutu)===a})()"));bekle(800);k('Kutular çizildi',len(L())==3)
  k('Bozuk kayıt ayıklanıyor',ev("(()=>{const g={kutu:{bicim:'<x>',ana:{harf:5},liste:[null,{yer:'kuvvet',b:[1,2,0,4]},{yer:'kuvvet',id:'\"><img>',r:[0,0,5,5],uye:['yok'],baslik:7}]}};kutuDuzelt(g,new Set(['a']));return g.kutu.liste.length===1&&g.kutu.bicim==='(a)'&&!('harf' in g.kutu.ana)&&!/[<>]/.test(g.kutu.liste[0].id)&&!g.kutu.liste[0].uye.length&&!('baslik' in g.kutu.liste[0])})()"))
  ev("sekmeAc('ag')");bekle(500)
  for d,s in [('png','[data-png="2008"]'),('svg','#gSvg'),('html','#gHtml')]:
    with pg.expect_download() as f:pg.click(s)
    f.value.save_as(str(I/('kutu.'+d)))
  q=c.new_page();e2=[];q.on('pageerror',lambda e:e2.append(str(e)));q.goto('file://'+str((I/'kutu.html').resolve()));q.wait_for_timeout(400);k('Etkileşimli HTML açılıyor',q.evaluate("document.querySelectorAll('.ic').length")==3 and not e2,e2);q.close()
  # ağ yerleşimi
  ev("sekmeAc('ag');P().gorsel.yerlesim='kuvvet';P().gorsel.konum=null;GORUNUM.konum=null;agCiz();agAyarCiz()");bekle(1200);k('Harita kutuları öteki yerleşimde görünmüyor',not L())
  ev("S.P=ornekProje();P().gorsel.renk='topluluk';S.ver++;GORUNUM.konum=null;kaydet();sekmeAc('ag')");bekle(1300)
  m=ev("(()=>{const Y=GORUNUM.konum,T=agTop().c,i=T.map((c,i)=>i).filter(i=>T[i]===0);return [Math.min(...i.map(i=>Y.x[i]))-15,Math.min(...i.map(i=>Y.y[i]))-15,Math.max(...i.map(i=>Y.x[i]))+15,Math.max(...i.map(i=>Y.y[i]))+15]})()");cizk(m);l=L();k('Kuvvet yerleşiminde kutu, topluluk adıyla',len(l)==1 and ev("toplulukAd(0)") in l[0]['b'] and 'çevresi' not in l[0]['b'],l);bekle(600);pg.screenshot(path=str(G/'54-ag.png'));cik('55-ag-cikti.png')
  u0=set(ev("[...AGSVG.kutu.liste[0].uye]"));ev("P().gorsel.aciklama=false;agCiz();agAyarCiz()");bekle(1200);u1=set(ev("AGSVG.kutu.liste[0]?[...AGSVG.kutu.liste[0].uye]:[]"));k('Yeniden dizilince düğümleri izliyor',u0<=u1,(len(u0),len(u1)));ev("P().gorsel.aciklama=true;agCiz();agAyarCiz()");bekle(1000);k('Geri dönünce aynı dörtgen',all(abs(a-b)<.2 for a,b in zip(L()[0]['r'],l[0]['r'])))
  ev("GORUNUM.donusum={k:2,x:-300,y:-250};agCiz()");pg.screenshot(path=str(G/'56-yakin.png'));ev("GORUNUM.donusum={k:1,x:0,y:0};agCiz()")
  for s_ in ['sunum','koyu']:ev(f"P().gorsel.stil='{s_}';agCiz()");bekle(300);cik(f'57-{s_}.png')
  ev("P().gorsel.stil='dergi';P().gorsel.sb=true;agCiz()");cik('58-sb.png');ev("P().gorsel.sb=false;agCiz()")
  ev("sekmeAc('rapor')");bekle(1500)
  with pg.expect_download(timeout=90000) as f:pg.click('#rWord')
  f.value.save_as(str(I/'kutu.docx'));z=zipfile.ZipFile(I/'kutu.docx');k('Word raporunda not var','aynı ölçek' in z.read('word/document.xml').decode() or 'bağ ölçeği bütün bölümlerde aynıdır' in z.read('word/document.xml').decode())
  ev("sekmeAc('ag')");bekle(500);ev("S.dil='en';ciz()");bekle(500);k('İngilizce',yazilar()[0]=='(a) Whole network',yazilar());ev("S.dil='tr';ciz()");bekle(300)
  pg.click('[data-bksil]');bekle(300);k('Silince çizim eskiye dönüyor',not ev("!!P().gorsel.kutu") and 'height="800"' in ev("agDisaSvg()"))
  k('Sayfa hatası yok',not err,err);b.close()
print(sum(ok),'/',len(ok))
