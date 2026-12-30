"""1.7.0: diyagram sayılarının ham veriyle karşılaştırılması, Diyagramlar sekmesinin arayüzü ve çok bağlı ağda akıcı görüntü."""
import _panel
from playwright.sync_api import sync_playwright
import pathlib,re,json
K=pathlib.Path(__file__).resolve().parent.parent;ok=[]
def k(ad,s,ek=''):ok.append(bool(s));print('TAMAM' if s else 'HATA ',ad,str(ek)[:300] if not s else '')
KUR="""([n,m])=>{let s=1;const R=()=>(s=(s*16807)%2147483647)/2147483647;const p=ornekGemi(),x=p.iliskiler[0];p.iliskiler=[x,{id:'kucuk',ad:'küçük',kenarlar:[['d0','d1',3],['d1','d2',2]]}];p.aktif=x.id;p.ozellikler=[];p.dugumler=Array.from({length:n},(_,i)=>({id:'d'+i,ad:'D'+i,oz:{}}));const g=new Set(),E=[];while(E.length<m){const a=Math.floor(R()**1.6*n),c=Math.floor(R()**1.6*n);if(a===c||g.has(a*n+c))continue;g.add(a*n+c);E.push(['d'+a,'d'+c,1+Math.floor(R()*1000)])}x.kenarlar=E;Object.assign(p.gorsel,{yerlesim:'kuvvet',renk:'topluluk',bayrak:false,konumlar:[],konum:null});S.P=projeDuzelt(p);S.ver++;GORUNUM.konum=null;GORUNUM.donusum={k:1,x:0,y:0};GORUNUM.secili=null;GORUNUM.seciliKenar=null}"""
with sync_playwright() as p:
  b=p.chromium.launch();cx=b.new_context(viewport={'width':1440,'height':950},locale='tr-TR',color_scheme='light',accept_downloads=True);pg=cx.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text));pg.goto((K/'dist/ag-masasi.html').as_uri());pg.wait_for_timeout(1800);ev=pg.evaluate;w=pg.wait_for_timeout
  # ---- A. sayılar: ham bağ listesinden ayrıca hesaplanır
  ham=ev("(()=>{S.P=ornekGemi();S.ver++;P().gorsel.renk='oz:kita';const p=P();return {ad:Object.fromEntries(p.dugumler.map(d=>[d.id,d.ad])),kita:Object.fromEntries(p.dugumler.map(d=>[d.id,d.oz.kita||''])),il:p.iliskiler.map(r=>[r.id,r.kenarlar]),aktif:p.aktif}})()")
  E=[e for e in dict(ham['il'])[ham['aktif']] if e[0]!=e[1]];W=sum(e[2] for e in E);A=ham['ad'];gir={};cik={}
  for a,c,v in E:gir[c]=gir.get(c,0)+v;cik[a]=cik.get(a,0)+v
  yz=lambda v:'%'+(f'{v*100:.1f}'.rstrip('0').rstrip('.').replace('.',',') if 0<v<.0995 else str(int(v*100+.5)))
  sv=lambda **o:ev("o=>{P().diyagram=o;return dgCiz()}",o)
  T=lambda s:re.findall(r'<text[^>]*>(?:<title>[^<]*</title>)?([^<]*)</text>',s)
  t=T(sv(tur='sankey',renk='oz:kita',ust={'sankey':32})['svg']);bul=lambda L,m:[L[i-1] for i in range(1,len(L)) if L[i]==m]
  ys=sorted(cik,key=lambda i:-cik[i])[:20];ya=sorted(gir,key=lambda i:-gir[i])[:4];k('Sankey yüzdeleri ham veriyle aynı',all(yz(cik[i]/W) in bul(t,A[i]) for i in ys) and all(yz(gir[i]/W) in bul(t,A[i]) for i in ya),[(A[i],yz(cik[i]/W),bul(t,A[i])) for i in ys if yz(cik[i]/W) not in bul(t,A[i])])
  sr=[t.index(A[i]) for i in ys if cik[i]!=0];k('Sankey gönderenleri büyükten küçüğe (renk grubuna göre değil)',sr==sorted(sr) and len(set(cik[i] for i in ys))>5,sr)
  D=T(sv(tur='serit',pay='gir')['svg']);k('Ribbon yüzdeleri ham veriyle aynı',all(yz(gir[i]/W) in bul(D,A[i]) for i in ya),D[-12:])
  ck=ev("(()=>{const VL=karsAyar().sec.map(karsV);return karsCekirdek(VL).map(L=>[1,0,null].map(v=>L.filter(x=>x===v).length))})()");D=T(sv(tur='alluvial',mod='cekirdek')['svg']);herhangi=len({x for _,L in ham['il'] for e in L if e[0]!=e[1] for x in e[:2]});k('Alluvial kutuları çekirdek ve çevre sayısı',all(f'Çekirdek {a}' in D and f'Çevre {c}' in D and f'Ağda yok {herhangi-a-c}' in D for a,c,_ in ck),(ck,D[:20]))
  # donut: en büyük alıcının halkası
  hb=ya[0];pay={}
  for a,c,v in E:
    if hb in (a,c):q=ham['kita'][c if a==hb else a];pay[q]=pay.get(q,0)+v
  s=sv(tur='donut',renk='oz:kita',ust={'donut':25})['svg'];top=sum(pay.values());ds=re.findall(re.escape(A[hb])+r'\. ([^:<]+): ([^<]+)<',s);k('Donut dilimleri ham veriyle aynı',sorted(yz(v/top) for v in pay.values() if v/top>=.004)==sorted(x[1] for x in ds),(pay,ds))
  tr=[i for i in A if A[i]=='Türkiye'][0];ort={}
  for a,c,v in E:
    if tr in (a,c):ort[c if a==tr else a]=1
  r=sv(tur='ego',merkez=tr,ust={'ego':60});k('Ego network bütün ortakları gösteriyor',f'Bütün ortaklar gösterildi ({len(ort)})' in r['svg'],len(ort))
  y=ev("(()=>{const f=(a,b)=>[Math.round(dgUzak(a,b)),Math.round(((dgYon(a,b)*180/Math.PI)+360)%360)];return [f([32.86,39.93],[28.98,41.01]),f([0,0],[0,90]),f([0,0],[90,0]),f([-74.006,40.7128],[-0.1276,51.5074])]})()")
  k('Pusula uzaklık ve yön bilinen değerlerde',abs(y[0][0]-350)<6 and 285<y[0][1]<305 and y[1]==[10008,0] and y[2]==[10008,90] and abs(y[3][0]-5570)<6 and y[3][1]==51,y)
  # ---- B. arayüz
  ev("delete P().diyagram;sekmeAc('diyagram')");w(300);k('On bir kart',pg.locator('[data-dg]').count()==11);k('Adlar: asıl ad ve ayraçta Türkçesi',pg.inner_text('[data-dg=sankey] b')=='Sankey (akış diyagramı)' and pg.inner_text('[data-dg=chord] b').startswith('Chord diagram (') and pg.inner_text('[data-dg=pusula] b').startswith('Pusula'))
  bos=[]
  for d in ev("Object.keys(DG_TUR)"):
    pg.click(f'[data-dg={d}]');w(250)
    if ev("P().diyagram.tur")!=d or not pg.locator('#dgSekil svg').count() or pg.locator(f'[data-dg={d}][aria-pressed=true]').count()!=1:bos.append(d);continue
    for q in ('dgR','dgU','dgP','dgO','dgA','dgB'):
      for v in ev(f"[...($('#{q}')?.options||[])].map(o=>o.value)"):
        pg.select_option('#'+q,v);w(30)
        if ev(f"$('#{q}').value")!=v or not pg.locator('#dgSekil svg').count():bos.append(d+' '+q+' '+v)
  k('Her kart ve her ayar çiziyor',not bos,bos[:6]);k('Bütün ipuçlarının metni var',ev("$$('#s-diyagram .ipucu-btn').every(b=>tAlt('ipucu',b.dataset.ipk))"))
  pg.click('[data-dg=pusula]');w(200);pg.fill('#dgM','almanya');pg.press('#dgM','Tab');w(300);k('Merkez düğüm yazarak seçiliyor',ev("P().dugumler.find(d=>d.id===P().diyagram.merkez)?.ad")=='Almanya');pg.fill('#dgM','olmayan ad');pg.press('#dgM','Tab');w(300);k('Olmayan ad eskisini bozmuyor',pg.input_value('#dgM')=='Almanya')
  with pg.expect_download() as dl:pg.click('#dgSvg')
  sm=pathlib.Path(dl.value.path()).read_text();k('SVG iniyor',sm.startswith('<svg') and 'Almanya' in sm and dl.value.suggested_filename.endswith('pusula.svg'))
  with pg.expect_download(timeout=60000) as dl:pg.click('#dgPng')
  from PIL import Image;im=Image.open(dl.value.path());k('PNG 600 dpi ve dolu',im.size[0]==4000 and round(im.info.get('dpi',(0,))[0])==600 and len(im.convert('L').resize((200,140)).getcolors())>20,(im.size,im.info.get('dpi')))
  pg.locator('#s-diyagram [data-git=yardim]').click();w(500);k('Yardım bağlantısı konuya götürüyor','Pusula' in pg.inner_text('#yIcerik h2') and pg.locator('#yIcerik svg').count()>0)
  yk=ev("(()=>{const o=[];for(const x of yardimKonulari().filter(x=>/^dg/.test(x.k))){YARDIM.konu=x.k;cizYardim();const m=$('#yIcerik').innerText;if(m.length<400||/undefined|\\{\\d\\}/.test(m)||(x.k!=='dgSecY'&&!$('#yIcerik svg'))||!/Diyagramlar sekmesine/.test(m))o.push(x.k)}return o})()");k('On iki yardım konusu dolu',not yk,yk);ev("YARDIM.konu='dgSecY';cizYardim()");k('Alan listesi 11 satır',pg.locator('#yIcerik ul').nth(1).locator('li').count()==11 and 'Halkla ilişkiler' in pg.inner_text('#yIcerik'));pg.screenshot(path='/tmp/t15yardim.png')
  j=ev("(()=>{P().diyagram={tur:'cift',ust:{cift:40},a:'yok',b:5,merkez:{},renk:'oz:silinen'};const q=projeDuzelt(JSON.parse(JSON.stringify(P())));S.P=q;S.ver++;const r=dgCiz();return [q.diyagram,!!r.svg]})()");k('Bozuk ayar kaydı zararsız',j[1] and j[0]=={'tur':'cift','renk':'oz:silinen','a':'yok','ust':{'cift':40}},j)
  ev("P().diyagram='bozuk';S.P=projeDuzelt(P())");k('Geçersiz kayıt siliniyor',ev("!('diyagram' in P())"))
  ev("S.P=bosProje();S.ver++;sekmeAc('diyagram')");w(200);k('Boş projede yönlendirme','hata' not in pg.inner_text('#s-diyagram').lower() and pg.locator('#s-diyagram [data-arac]').count()>=1)
  ev("dilDegis('en');S.P=ornekGemi();S.ver++;sekmeAc('diyagram')");w(500);k('İngilizcede yalnız asıl ad',pg.inner_text('[data-dg=sankey] b')=='Sankey diagram' and pg.inner_text('[data-dg=bundle] b')=='Hierarchical edge bundling');ev("dilDegis('tr')")
  pg.set_viewport_size({'width':390,'height':844});ev("S.P=ornekGemi();S.ver++;sekmeAc('diyagram')");w(400);k('Dar ekranda taşma yok',ev("$('#ana').scrollWidth<=$('#ana').clientWidth+1"));pg.set_viewport_size({'width':1440,'height':950})
  ev("document.documentElement.dataset.theme='ag-gece';ciz()");w(200);pg.screenshot(path='/tmp/t15koyu.png');ev("document.documentElement.dataset.theme='ag'")
  # ---- C. çok bağlı ağ
  ev(KUR,[300,6000]);ev("sekmeAc('ag')");w(3500);k('Bağlar resimde, öğe sayısı az',ev("BR.acik&&!!$('#tuval .bi image')&&$('#tuval').querySelectorAll('*').length<1500"),ev("$('#tuval').querySelectorAll('*').length"))
  nk=lambda i:ev(f"(()=>{{const m=$('#tuval .sah').getScreenCTM(),Y=GORUNUM.konum;return [Y.x[{i}]*m.a+m.e,Y.y[{i}]*m.d+m.f]}})()")
  i=ev("agG().U.map((u,i)=>[i,u.length]).sort((a,b)=>a[1]-b[1]).filter(x=>x[1]>3)[0][0]");d=ev(f"AGSVG.E.filter(e=>e.s==={i}||e.t==={i}).length");q=nk(i);pg.mouse.move(5,5);pg.mouse.move(*q);w(30);k('Üzerinden geçerken vurgu yok',ev("!$('#tuval svg').classList.contains('vurgu')"));w(300);k('Durunca yalnız kendi bağları vurgulu',ev("$('#tuval svg').classList.contains('vurgu')&&new Set([...$$('#tuval .bu .e.on')].map(e=>e.dataset.k)).size")==d,d);pg.mouse.move(8,300);w(300);k('Çekilince vurgu kalkıyor',ev("!$('#tuval svg').classList.contains('vurgu')&&!$('#tuval .bu .e')"))
  # bağa tıklama: bir bağın orta noktası
  e=ev("""(()=>{const m=$('#tuval .sah').getScreenCTM();for(const h of BR.B[0].hit.slice().reverse()){const x=.25*h[1]+.5*h[3]+.25*h[5],y=.25*h[2]+.5*h[4]+.25*h[6],X=x*m.a+m.e,Y=y*m.d+m.f,o=document.elementFromPoint(X,Y);if(o&&o.closest('#tuval')&&!o.closest('.d,.ga,.et,[data-kt]'))return [X,Y,h[0]]}})()""");pg.mouse.click(e[0],e[1]);w(300);k('Bağ tıklanınca seçiliyor',ev("seciliKenarNo()")==e[2] and ev("$$('#tuval .bu .e.secili').length")>0 and pg.locator('#kSil').count()==1);pg.keyboard.press('Escape');w(200);k('Esc bağ seçimini kaldırıyor',ev("!$('#tuval .bu .e')"))
  # taşıma
  a0=ev(f"[GORUNUM.konum.x[{i}],GORUNUM.konum.y[{i}]]");q=nk(i);pg.mouse.move(*q);pg.mouse.down();
  for z in range(12):pg.mouse.move(q[0]+6*z,q[1]+3*z);w(40)
  w(600);k('Taşırken yalnız o düğümün bağları çizili',ev("new Set([...$$('#tuval .bu .e')].map(e=>e.dataset.k)).size")==d and ev("BR.haric.length")==d);pg.mouse.up();w(1800);a1=ev(f"[GORUNUM.konum.x[{i}],GORUNUM.konum.y[{i}]]");pg.mouse.move(8,300);w(400);k('Bırakınca yerinde, bağları resme katılıyor',a1[0]-a0[0]>40 and ev("BR.haric===null&&BR.gecici===null&&!$('#tuval .bu .e')&&$$('#tuval .bi image').length>=1"),(a0,a1,ev("[BR.haric,BR.gecici,BR.vur,BR.surukle,GORUNUM.secili,$$('#tuval .bu .e').length,BR.mesgul,BR.bekle,BR.z]")))
  F=lambda:pg.locator('#tuval').screenshot();import io,numpy as np;f=lambda x:np.asarray(Image.open(io.BytesIO(x)).convert('RGB')).astype(int)
  s1=f(F());ev("(()=>{const e=BR.D;bagYerlestir(null);agCiz()})()");w(2500);s2=f(F());k('Taşımadan sonraki görüntü baştan çizilenle aynı',abs(s1-s2).max()==0,abs(s1-s2).max())
  pg.mouse.move(600,500);[pg.mouse.wheel(0,-300) for _ in range(5)];son=lambda js:any(ev(js) or w(200) for _ in range(75));k('Yakınlaşınca resim yenileniyor',son("GORUNUM.donusum.k>3&&BR.D[0].kutu[2]<900&&!!BR.D[0].tb&&!BR.mesgul&&!BR.z"));[pg.mouse.wheel(0,400) for _ in range(6)];w(20);k('Hızlı uzaklaşınca boşluk yok (taban resmi)',ev("BR.D[0].tb.style.display===''||BR.D[0].im.style.display===''"));k('Durunca asıl resim',son("BR.D[0].im.style.display===''&&!BR.mesgul&&!BR.z"))
  ev("P().aktif='kucuk';S.ver++;GORUNUM.konum=null;GORUNUM.donusum={k:1,x:0,y:0};ciz()");w(500);k('Küçük ilişkiye geçince bilinen SVG',ev("!BR.acik&&$$('#tuval .e').length>0&&!$('#tuval .bi')&&$$('#tuval .eh').length===2"));ev("P().aktif=P().iliskiler[0].id;S.ver++;GORUNUM.konum=null;ciz()");w(3000);k('Dışa aktarma tam SVG',ev("(()=>{const s=agDisaSvg();return !s.includes('class=\"bi\"')&&(s.match(/class=\"e\"/g)||[]).length>=6000})()"));k('Geri dönünce yine resim',ev("BR.acik&&!!$('#tuval .bi image')"))
  ev("sekmeAc('olcu')");w(300);ev("sekmeAc('ag')");w(2500);k('Sekme değişince resim duruyor',ev("!!$('#tuval .bi image')"))
  ev("P().gorsel.esik=990;ciz()");w(600);k('Eşikle bağ azalınca bilinen çizim',ev("!BR.acik&&$$('#tuval .e').length>0"))
  k('Sayfa hatası yok',not err,err[:4]);b.close()
print(sum(ok),'/',len(ok))
