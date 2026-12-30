# 2.0.0: 3B sayfada odak, yılları oynatma, PowerPoint çıktısı, örnek ağlar; ana araçta yardım, uyarı ve sürüm
import os,sys,json,shutil,tempfile,zipfile,io,struct,re
import xml.dom.minidom as dom
import _panel
from playwright.sync_api import sync_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));T=tempfile.mkdtemp();T2=tempfile.mkdtemp();IND=tempfile.mkdtemp()
shutil.copy(os.path.join(KOK,'dist','ag-masasi.html'),os.path.join(T,'index.html'));shutil.copy(os.path.join(KOK,'ag-masasi-3b.html'),T)
shutil.copy(os.path.join(KOK,'dist','ag-masasi.html'),os.path.join(T2,'index.html'))  # yanında 3B dosyası olmayan kopya
gec=0;kal=[]
def k(ad,ok,ek=''):
    global gec
    if ok:gec+=1
    else:kal.append(ad+' '+str(ek)[:300])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    cx=b.new_context(viewport={'width':1400,'height':860},locale='tr-TR',accept_downloads=True);er=[]
    q=cx.new_page();q.on('pageerror',lambda e:er.append('3b '+e.stack[:400]));q.on('console',lambda m:m.type=='error' and er.append('3b konsol '+m.text[:200]))
    q.goto('file://'+T+'/ag-masasi-3b.html');q.wait_for_function('window.__uc&&__uc.hazir');q.wait_for_timeout(1500);q.evaluate("__uc.A.don=false")
    ids=q.evaluate("__uc.V.setler.map(s=>s.id)");k('ornek aglar',ids==['ticaret','gemi','hurda','bugday','mermer','zeytin','kurgu'],ids)
    k('surum panelde',q.inner_text('#panel h1').strip().endswith('2.1.0'),q.inner_text('#panel h1'))
    sec=lambda s,g:(q.click(f'[data-set="{ids.index(s)}"]'),q.select_option('#gor',g),q.wait_for_timeout(450),q.evaluate("__uc.adim(0.01)"))
    # ---- ornek aglar: yil sayilari ve kaynak yazisi
    yil=q.evaluate("Object.fromEntries(__uc.V.setler.map(s=>[s.id,(s.yil||s.tum).map(y=>y.ad)]))")
    k('ornek yillari',yil['hurda']==['2014','2017','2020','2023'] and yil['bugday']==['2021','2022','2023'] and yil['mermer']==['2000','2021'] and yil['zeytin']==['2018','2019','2020','2021','2022'],yil)
    for s,ad in (('hurda','Çetin ve Filiz (2023)'),('bugday','Filiz ve Topuz (2026)'),('mermer','Topuz ve Filiz (2026)'),('zeytin','Sezer, Çetin ve Önder (2025)')):
        sec(s,'kure');k('kaynak yazisi '+s,ad in q.inner_text('#kaynak') and 'UN Comtrade' in q.inner_text('#kaynak'),q.inner_text('#kaynak')[:120])
    k('bugday 2022: Rusya ayna veriyle var',q.evaluate("__uc.V.setler.find(s=>s.id==='bugday').yil[1].k.some(e=>e[0]==='RUS')"))
    k('ornek: esik',q.evaluate("__uc.V.setler.find(s=>s.id==='hurda').yil.every(y=>y.k.every(e=>e[2]>=100&&e[0]!==e[1]))"))
    # ---- odak: her gorunumde, kart sayilari bagimsiz hesapla ayni
    for s,g in (('ticaret','kure'),('ticaret','kuvvet'),('gemi','katman'),('gemi','yukseklik'),('hurda','kabuk'),('zeytin','balon')):
        sec(s,g);H=q.evaluate("__uc.hedef().map(h=>h.k)");k(f'odak hedefleri {s} {g}',len(H)>5,len(H))
        kk=H[1];q.evaluate("k=>__uc.odakSec(k)",kk);q.wait_for_timeout(150);q.evaluate("for(let i=0;i<50;i++)__uc.adim(0.02)")
        r=q.evaluate("""k=>{const S=__uc.V.setler[__uc.A.set],L=(S.tum||S.yil)[__uc.A.yil];let g=0,a=0,gn=0,an=0;for(const e of L.k){if(String(e[0])===k){g+=e[2];gn++}else if(String(e[1])===k){a+=e[2];an++}}
          const y=x=>Math.abs(x)>=100||Number.isInteger(x)?Math.round(x).toLocaleString('tr-TR'):x.toLocaleString('tr-TR',{maximumSignificantDigits:3});
          const st=[...document.querySelectorAll('#kart .st')].map(p=>[p.querySelector('b').textContent,p.querySelector('small').textContent]);
          return {st,bek:[[y(g),gn+' bağ'],[y(a),an+' bağ']],odak:__uc.A.odak,yazi:document.getElementById('aciklama').textContent.includes('Odak:'),gizli:document.getElementById('kart').hidden}}""",kk)
        k(f'odak karti {s} {g}',r['st']==r['bek'] and r['odak']==kk and r['yazi'] and not r['gizli'],r)
        if g!='kure':
            cz=q.evaluate("(()=>{const h=__uc.hedef();return [h.length,h.filter(x=>x.r<0.01).length]})()");k(f'odak: otekiler soluk nokta {s} {g}',cz[1]>0 or g=='katman',cz)
        if g=='kuvvet':
            dogru=q.evaluate("(()=>{let d=0,n=0;for(const h of __uc.hedef().filter(x=>x.r>0.01)){const xy=__uc.ekran(h),b=__uc.bul(xy[0],xy[1]);n++;if(b&&b.k===h.k)d++}return [d,n]})()");k('isinla secim dogru dugumu bulur',dogru[0]>=dogru[1]*0.9 and dogru[1]>3,dogru)
        q.evaluate("__uc.odakSec(null)");k(f'odaktan cikis {s} {g}',q.evaluate("[__uc.A.odak,document.getElementById('kart').hidden]")==[None,True])
    # gercek fare: tikla, ayni dugume tikla (kapat), bos yere tikla, Esc
    sec('ticaret','kuvvet');h=q.evaluate("(()=>{const h=__uc.hedef()[3];return {k:h.k,xy:__uc.ekran(h)}})()")
    q.mouse.click(*h['xy']);q.wait_for_timeout(200);k('fare ile odak',q.evaluate("__uc.A.odak")==h['k'])
    h2=q.evaluate("k=>{const h=__uc.hedef().find(x=>x.k===k);return __uc.ekran(h)}",h['k']);q.mouse.click(*h2);q.wait_for_timeout(200);k('ayni dugume tiklayinca odak kapanir',q.evaluate("__uc.A.odak") is None)
    q.mouse.click(*h['xy']);q.wait_for_timeout(150);q.mouse.click(620,835);q.wait_for_timeout(150);k('bos yere tiklayinca odak kapanir',q.evaluate("__uc.A.odak") is None)
    q.mouse.click(*h['xy']);q.wait_for_timeout(150);q.keyboard.press('Escape');k('Esc odaktan cikarir',q.evaluate("__uc.A.odak") is None)
    q.mouse.move(*h['xy']);q.wait_for_timeout(200);q.mouse.move(h['xy'][0]+1,h['xy'][1]);q.wait_for_timeout(200);k('uzerine gelince ad ve el imleci',q.evaluate("[document.getElementById('tuval').style.cursor,!!document.getElementById('tuval').title]")==['pointer',True])
    q.mouse.move(h['xy'][0],h['xy'][1]);q.mouse.down();q.mouse.move(h['xy'][0]+90,h['xy'][1]+20,steps=5);q.mouse.up();q.wait_for_timeout(150);k('surukleme odak acmaz',q.evaluate("__uc.A.odak") is None)
    # odak yil degisince korunur, o yilda yoksa kart bunu yazar
    sec('gemi','kuvvet');q.evaluate("__uc.yilGec(3)");kk=q.evaluate("(()=>{const S=__uc.V.setler[__uc.A.set];const v=new Set(S.yil[0].k.flatMap(e=>[e[0],e[1]]));return S.yil[3].k.flatMap(e=>[e[0],e[1]]).find(x=>!v.has(x))})()")
    if kk:
        q.evaluate("k=>__uc.odakSec(k)",kk);q.evaluate("__uc.yilGec(0)");q.wait_for_timeout(100);k('odak: o yilda bagi yoksa yazar',q.evaluate("__uc.A.odak")==kk and 'Bu yılda bağı yok' in q.inner_text('#kart'),q.inner_text('#kart')[:80]);q.evaluate("__uc.odakSec(null)")
    q.evaluate("__uc.A.odak='yok-boyle-dugum';__uc.agCiz();__uc.adim(0.01)");k('olmayan odak sayfayi bozmaz',q.evaluate("__uc.say()[0]")>3);q.evaluate("__uc.odakSec(null)")
    # ---- yillari oynatma
    sec('zeytin','kuvvet');q.evaluate("__uc.yilGec(0)");q.click('#bOynat');L=[]
    for _ in range(6):
        q.evaluate("for(let i=0;i<26;i++)__uc.adim(0.1)");L.append(q.evaluate("[__uc.A.yil,document.querySelector('[data-yil].sec').textContent,document.getElementById('baslik').textContent.slice(-4)]"))
    k('oynat: yillar sirayla ve basa doner',[x[0] for x in L]==[1,2,3,4,0,1] and all(x[1]==x[2] for x in L),L);k('oynat dugmesi Durdur olur',q.inner_text('#bOynat')=='Durdur')
    q.click('#bOynat');y=q.evaluate("__uc.A.yil");q.evaluate("for(let i=0;i<40;i++)__uc.adim(0.1)");k('durdurunca yil degismez',q.evaluate("__uc.A.yil")==y and q.inner_text('#bOynat')=='Oynat')
    yer=lambda:q.evaluate("Object.fromEntries(__uc.hedef().map(h=>[h.k,[h.a.x,h.a.y,h.a.z].map(v=>+v.toFixed(4))]))")
    for g in ('kuvvet','yukseklik','kabuk','balon'):
        q.select_option('#gor',g);q.wait_for_timeout(300);q.evaluate("__uc.yilGec(0)");a=yer();q.evaluate("__uc.yilGec(4)");c=yer();o=[x for x in a if x in c];k('dugumler her yilda ayni yerde: '+g,len(o)>20 and (all(a[x]==c[x] for x in o) if g!='kabuk' else sum(a[x]==c[x] for x in o)>0),(len(o),sum(a[x]==c[x] for x in o)))
    q.select_option('#gor','kuvvet');q.uncheck('#sabit');q.wait_for_timeout(200);q.evaluate("__uc.yilGec(0)");a=yer();q.evaluate("__uc.yilGec(4)");c=yer();o=[x for x in a if x in c];k('secenek kapaliyken her yil ayri yerlesir',sum(a[x]==c[x] for x in o)<len(o)/4);q.check('#sabit')
    q.mouse.click(40,430);q.keyboard.press('Space');q.wait_for_timeout(100);k('bosluk tusu oynatir',q.evaluate("__uc.A.oynat") is True);q.keyboard.press('Space');k('bosluk tusu durdurur',q.evaluate("__uc.A.oynat") is False)
    q.select_option('#gor','katman');q.wait_for_timeout(300);k('katmanli gorunumde oynat yok',q.evaluate("!document.getElementById('bOynat')"))
    sec('ticaret','kure');k('tek yilli agda oynat yok',q.evaluate("!document.getElementById('bOynat')"))
    # ---- PowerPoint
    def pptx(s,g):
        sec(s,g)
        with q.expect_download(timeout=120000) as d:q.click('#bPptx')
        f=os.path.join(IND,d.value.suggested_filename);d.value.save_as(f);return f
    for s,g in (('ticaret','kure'),('gemi','katman'),('kurgu','ikikat'),('hurda','balon')):
        f=pptx(s,g);z=zipfile.ZipFile(f);ad=z.namelist();k(f'pptx zip saglam {g}',z.testzip() is None and ad[0]=='[Content_Types].xml',ad[:2])
        gerek={'ppt/presentation.xml','ppt/slides/slide1.xml','ppt/slides/_rels/slide1.xml.rels','ppt/media/model3d1.glb','ppt/media/image1.png','ppt/slideMasters/slideMaster1.xml','ppt/slideLayouts/slideLayout1.xml','ppt/theme/theme1.xml','docProps/core.xml','docProps/app.xml','_rels/.rels'};k(f'pptx parcalari {g}',gerek<=set(ad),gerek-set(ad))
        xmlok=True
        for n in ad:
            if n.endswith(('.xml','.rels')):
                try:dom.parseString(z.read(n))
                except Exception as e:xmlok=False;kal.append(f'xml {n} {e}')
        k(f'pptx xml gecerli {g}',xmlok)
        sl=z.read('ppt/slides/slide1.xml').decode();bas=q.inner_text('#baslik')
        k(f'pptx slayt: model, doner tabla, baslik {g}','am3d:model3d' in sl and 'presetID="37"' in sl and '3d.view.rotation.y' in sl and 'repeatCount="9999000"' in sl and bas.replace('&','&amp;') in sl,bas)
        glb=z.read('ppt/media/model3d1.glb');k(f'pptx glb {g}',glb[:4]==b'glTF' and struct.unpack('<I',glb[8:12])[0]==len(glb))
        jl=struct.unpack('<I',glb[12:16])[0];J=json.loads(glb[20:20+jl]);cer=[n for n in J['nodes'] if n.get('name')=='Cerceve'];ro=max(abs(x) for n in cer for x in (n['translation'] if 'translation' in n else n['matrix'][12:15]))
        mpu=int(re.search(r'meterPerModelUnit n="(\d+)"',sl).group(1));k(f'pptx olcek kutuyla uyumlu {g}',len(cer)==6 and abs(mpu-0.9e6/(2*ro))<mpu*0.002,(mpu,ro))
        from PIL import Image
        im=Image.open(io.BytesIO(z.read('ppt/media/image1.png')));al=im.getchannel('A').getextrema() if im.mode=='RGBA' else None;k(f'pptx on resim saydam zeminli {g}',im.size==(2000,2000) and al==(0,255),(im.size,im.mode,al))
        kisisel=[n for n in ad if n.endswith(('.xml','.rels')) and (b'lastModifiedBy>Ag Masasi 3B<' not in z.read(n) if n=='docProps/core.xml' else False)];k(f'pptx kimlik bilgisi tasimaz {g}',not kisisel and b'Behi' not in z.read('docProps/core.xml'))
    q.click('#bDil');q.wait_for_timeout(300);f=pptx('ticaret','kuvvet');sl=zipfile.ZipFile(f).read('ppt/slides/slide1.xml').decode();k('pptx ingilizce',('lang="en-US"' in sl) and 'Goods exports' in sl);q.click('#bDil');q.wait_for_timeout(300)
    # ---- her denetimde fare ustu aciklama, iki dilde, yardim penceresi
    for dil in ('tr','en'):
        sec('zeytin','yukseklik');bos=q.evaluate("[...document.querySelectorAll('#panel button,#panel label,#panel select')].filter(e=>!(e.title||e.closest('[title]'))).map(e=>e.id||e.textContent.slice(0,20))");k('fare ustu aciklama eksiksiz '+dil,not bos,bos)
        q.click('#bYrd');q.wait_for_timeout(150);n=q.evaluate("document.querySelectorAll('#yrd li').length");k('yardim penceresi '+dil,n==8 and not q.evaluate("document.getElementById('yrd').hidden"));q.keyboard.press('Escape');k('yardim Esc ile kapanir '+dil,q.evaluate("document.getElementById('yrd').hidden"))
        q.click('#bDil');q.wait_for_timeout(300)
    # ---- HTML kopyasi odak ve yili tasir
    sec('zeytin','kuvvet');q.evaluate("__uc.yilGec(2)");kk=q.evaluate("__uc.hedef()[2].k");q.evaluate("k=>__uc.odakSec(k)",kk)
    with q.expect_download(timeout=60000) as d:q.click('#bHtml')
    f=os.path.join(IND,'kopya.html');d.value.save_as(f);q2=cx.new_page();q2.on('pageerror',lambda e:er.append('kopya '+str(e)[:300]));q2.goto('file://'+f);q2.wait_for_function('window.__uc&&__uc.hazir');q2.wait_for_timeout(1200)
    k('html kopyasi odak, yil ve gorunumu tasir',q2.evaluate("[__uc.A.odak,__uc.A.yil,__uc.A.gor,!document.getElementById('kart').hidden]")==[kk,2,'kuvvet',True],q2.evaluate("[__uc.A.odak,__uc.A.yil,__uc.A.gor]"));q2.close();q.evaluate("__uc.odakSec(null)")
    # ---- video: oynat acikken yillari gosterir, sonra eski yila doner
    sec('mermer','kure');q.evaluate("__uc.yilGec(1)");q.evaluate("__uc.A.sure=99");q.click('#bOynat')
    with q.expect_download(timeout=90000) as d:
        q.click('#bVideo');gor=set()
        for _ in range(30):q.wait_for_timeout(500);gor.add(q.evaluate("__uc.A.yil"))
    f=os.path.join(IND,d.value.suggested_filename);d.value.save_as(f);k('video: yillar gosterildi, dosya indi',gor=={0,1} and os.path.getsize(f)>100000,(gor,os.path.getsize(f)));k('video sonrasi yil eski yerinde',q.evaluate("__uc.A.yil")==1);q.click('#bOynat');q.close()
    # ---- ana arac: surum, yardim, ana sayfa karti, uyari
    pg=cx.new_page();pg.on('pageerror',lambda e:er.append('ana '+str(e)[:300]));pg.goto('file://'+T+'/index.html');pg.wait_for_timeout(1500);ev=pg.evaluate
    k('surum 2.1.0',ev("SURUM")=='2.1.0')
    for dil in ('tr','en'):
        ev("d=>{S.dil=d;sekmeAc('yardim')}",dil);pg.wait_for_timeout(300)
        for konu in ('ucBoyutY','ucGorunumY','ucSunumY','ucOrnekY'):
            ev("k=>{YARDIM.konu=k;cizYardim()}",konu);pg.wait_for_timeout(120);r=ev("[document.querySelector('#yIcerik h2').textContent.length,document.querySelector('#yIcerik .yardim-metin').textContent.length,document.querySelectorAll('#yIcerik figure image').length]")
            k(f'yardim konusu {konu} {dil}',r[0]>10 and r[1]>900 and (r[2]==1 if konu in('ucBoyutY','ucGorunumY') else True),r)
        ev("YARDIM.konu='yeniliklerY';cizYardim()");m=pg.inner_text('#yIcerik .yardim-metin');i2=m.index('\n2.0\n');k('yenilikler 2.0.1, ardindan 2.0 '+dil,m.index('\n2.1\n')<m.index('2.0.2')<m.index('2.0.1')<i2<m.index('1.7') and ('.agm' in m[i2:i2+200]) and 'Sankey' in m[:i2],m[:400])
        ev("sekmeAc('giris')") if ev("typeof SEKME_AD.giris") !='undefined' else ev("(()=>{S.sekme='giris';ciz&&ciz()})()")
    ev("S.dil='tr'");ev("(()=>{S.P=ornekGemi();S.ver++;sekmeAc('ag')})()");pg.wait_for_timeout(900)
    k('ipucu guncel',('PowerPoint' in ev("tAlt('ipucu','ucBoyut')")))
    with cx.expect_page() as y:pg.click('#g3b')
    w=y.value;w.wait_for_timeout(3000);k('dosya yanindayken uyari cikmaz',ev("document.getElementById('g3bNot').hidden") and w.evaluate("__uc.V.setler[0].gelen===true"));w.close()
    pg.close();pg=cx.new_page();pg.goto('file://'+T2+'/index.html');pg.wait_for_timeout(1500);pg.evaluate("(()=>{S.P=ornekGemi();S.ver++;sekmeAc('ag')})()");pg.wait_for_timeout(900)
    with cx.expect_page() as y:pg.click('#g3b')
    k('dosya yokken hemen uyari cikmaz',pg.evaluate("document.getElementById('g3bNot').hidden"));pg.wait_for_timeout(8600)
    k('dosya yokken uyari ve cevrimici secenek',pg.evaluate("(()=>{const e=document.getElementById('g3bNot');return !e.hidden&&e.textContent.includes('ag-masasi-3b.html')&&!!document.getElementById('g3bCanli')})()"));y.value.close()
    k('sayfa hatasi yok',not er,er[:4]);b.close()
print(f't17: {gec} gecti, {len(kal)} kaldi');[print(' -',x) for x in kal]
sys.exit(1 if kal else 0)
