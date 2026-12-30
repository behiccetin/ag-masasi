# 3B sayfa: Ağ Masası'ndan veri aktarımı, iki türlü ağın üyeliği, yedi görünüm, çıktılar, bozuk ve büyük veri
import os,sys,json,shutil,tempfile,random
import _panel
from playwright.sync_api import sync_playwright
KOK=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));T=tempfile.mkdtemp()
shutil.copy(os.path.join(KOK,'dist','ag-masasi.html'),os.path.join(T,'index.html'));shutil.copy(os.path.join(KOK,'ag-masasi-3b.html'),T)
gec=0;kal=[]
def k(ad,ok,ek=''):
    global gec
    if ok:gec+=1
    else:kal.append(ad+' '+str(ek)[:300])
IKI="aktor,olay\n"+"\n".join(f"Kisi {a},Firma {f}" for a,f in [(1,1),(1,2),(2,1),(3,2),(3,3),(4,3),(5,3),(5,1),(6,4),(7,4),(7,1),(8,2)])
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    cx=b.new_context(viewport={'width':1400,'height':860},locale='tr-TR',accept_downloads=True);pg=cx.new_page();er=[];pg.on('pageerror',lambda e:er.append('ana '+str(e)[:300]))
    pg.goto('file://'+T+'/index.html');pg.wait_for_timeout(1500);ev=pg.evaluate
    def ac():
        with cx.expect_page() as y:pg.click('#g3b')
        q=y.value;q.on('pageerror',lambda e:er.append('3b '+e.stack[:400]));q.wait_for_function("window.__uc&&__uc.V.setler[0].gelen",timeout=20000) if False else q.wait_for_timeout(3500);return q
    # 1 gemi: yerler, yillar, renkler, olcutler, cekirdek
    ev("(()=>{S.P=ornekGemi();S.ver++;P().gorsel.renk='oz:kita';sekmeAc('ag')})()");pg.wait_for_timeout(1200)
    v=ev("ucVeri()");G=ev("(()=>{const G=agG();return {n:G.n,E:G.E.filter(e=>e.s!==e.t).length,yonlu:G.yonlu}})()")
    k('veri: dugum sayisi',len(v['dugumler'])==G['n']);k('veri: dort katman',len(v['katmanlar'])==4);k('veri: aktif katman bag sayisi',len(v['katmanlar'][v['aktif']]['k'])==G['E'],(len(v['katmanlar'][v['aktif']]['k']),G['E']))
    k('veri: yerler',sum(1 for d in v['dugumler'] if d['yer'])==111==len(v['dugumler']));k('veri: alti grup',len(v['gruplar'])==6);k('veri: olcutler',{'derece','arasindalik','pagerank','dereceGiris'}<= {o['k'] for o in v['olcut']})
    k('veri: cekirdek',v['cekirdek'] and 0<sum(v['cekirdek'])<G['n']);k('veri: iki mod yok',v['ikiMod'] is None);k('veri: yonlu',v['yonlu'] is True)
    q=ac();s=q.evaluate("(()=>{const s=__uc.V.setler[0];return {id:s.id,gor:__uc.A.gor,n:s.dug.length,kat:s.tum.length,yil:__uc.A.yil,acik:[...document.querySelectorAll('#gor option')].filter(o=>!o.disabled).map(o=>o.value),dil:__uc.A.dil}})()")
    k('3b: ag geldi',s['id']=='ag' and s['n']==G['n'] and s['kat']==4 and s['yil']==3,s);k('3b: kure ile acildi',s['gor']=='kure');k('3b: iki kat pasif',s['acik']==['kure','katman','yukseklik','kabuk','balon','kuvvet'],s['acik']);k('3b: dil',s['dil']=='tr')
    k('ana sekme kilitlenmedi',ev("!S.kilit"))
    for g in s['acik']:
        q.select_option('#gor',g);q.wait_for_timeout(900);r=q.evaluate("[__uc.A.gor,__uc.say(),document.getElementById('baslik').textContent.length,document.getElementById('aciklama').textContent.length]")
        k('3b gemi '+g,r[0]==g and r[2]>3 and r[3]>10 and (g=='kure' or r[1][0]>10),r)
    q.select_option('#gor','yukseklik');q.wait_for_timeout(500);q.select_option('#olcut','arasindalik');q.wait_for_timeout(700);k('3b: olcut secimi',q.evaluate("__uc.A.olcut")=='arasindalik' and 'Arasındalık' in q.inner_text('#aciklama'))
    q.close()
    # 2 yersiz ag
    ev("(()=>{S.P=ornekProje();S.ver++;sekmeAc('ag')})()");pg.wait_for_timeout(1200);q=ac();s=q.evaluate("[__uc.A.gor,__uc.V.setler[0].yonlu,document.querySelector('#gor option[value=kure]').disabled,document.getElementById('akis').disabled,document.getElementById('gorNot').textContent.length>10]")
    k('yersiz ag: kuvvet, yonsuz, kure pasif',s==['kuvvet',False,True,True,True],s);q.close()
    # 3 iki turlu ag: ice aktar, sakla, gonder
    r=ev("""t=>{S.P=bosProje();S.ver++;const v=ikiModOku(csvSatirlar(t),{bicim:'uzun'});const s=veriUygula(v,{hedef:'yeni'});sekmeAc('ag');const I=P().ikiMod&&P().ikiMod[P().aktif];return {aktor:v.aktorSay,olay:v.olaySay,uye:I&&I.uye.length,ol:I&&I.olay,dug:P().dugumler.length}}""",IKI)
    k('iki mod: saklandi',r['aktor']==8 and r['olay']==4 and r['uye']==12 and r['ol']==['Firma 1','Firma 2','Firma 3','Firma 4'],r)
    v=ev("ucVeri().ikiMod");k('iki mod: gonderilen',v and len(v['ust'])==4 and len(v['alt'])==8 and len(v['bag'])==12 and v['ustAd']=='Olaylar',v)
    k('iki mod: .agm gidis donus',ev("(()=>{const p=projeDuzelt(JSON.parse(JSON.stringify(P())));return p.ikiMod&&p.ikiMod[p.aktif].uye.length})()")==12)
    k('iki mod: silinen dugum ayiklanir',ev("(()=>{const p=JSON.parse(JSON.stringify(P()));const id=p.dugumler.find(d=>d.ad==='Kisi 1').id;p.dugumler=p.dugumler.filter(d=>d.id!==id);const q=projeDuzelt(p);return q.ikiMod[q.aktif].uye.length})()")==10)
    k('iki mod: silinen iliski ayiklanir',ev("(()=>{const p=JSON.parse(JSON.stringify(P()));p.iliskiler=[];return projeDuzelt(p).ikiMod===undefined})()"))
    k('iki mod: bozuk kayit atilir',ev("(()=>{const p=JSON.parse(JSON.stringify(P()));p.ikiMod={[p.aktif]:{olay:'x',uye:5},yok:{olay:['a'],uye:[['z',0]]}};return projeDuzelt(p).ikiMod===undefined})()"))
    q=ac();s=q.evaluate("(()=>{const o=document.querySelector('#gor option[value=ikikat]');return [o.disabled,!!__uc.V.setler[0].ikiMod]})()");k('3b: iki kat acik',s==[False,True],s)
    q.select_option('#gor','ikikat');q.wait_for_timeout(900);k('3b: iki kat cizildi',q.evaluate("__uc.say()[0]")>5 and 'Olaylar' in q.inner_text('#lejant'),q.evaluate("__uc.say()"));q.close()
    k('ana arac hatasiz',not [e for e in er if e.startswith('ana')],er)
    # 4 dogrudan 3B sayfa: yerlesik veriler, butun gorunumler, iki dil, ciktilar
    q=cx.new_page();q.on('pageerror',lambda e:er.append('3b '+e.stack[:400]));q.goto('file://'+T+'/ag-masasi-3b.html');q.wait_for_timeout(2500);q.evaluate("__uc.A.don=false")
    ns=q.evaluate("__uc.V.setler.length");GL=['kure']+q.evaluate("__uc.GORUNUMLER.map(g=>g.id)");ciz=0
    for dil in ('tr','en'):
        for s_ in range(ns):
            q.click(f'[data-set="{s_}"]');q.wait_for_timeout(300)
            for g in GL:
                if q.evaluate("g=>document.querySelector(`#gor option[value=${g}]`).disabled",g):continue
                q.select_option('#gor',g);q.wait_for_timeout(450);ciz+=1
                for tema in (0,1):
                    q.click('#tema');q.wait_for_timeout(250)
        q.click('#bDil');q.wait_for_timeout(300)
    k('yerlesik veriler: 2 dil x 2 tema cizim',ciz>=2*16 and not [e for e in er if e.startswith('3b')],(ciz,er[:2]))
    q.click(f'[data-set="{q.evaluate("__uc.V.setler.findIndex(s=>s.id==='kurgu')")}"]');q.select_option('#gor','balon');q.wait_for_timeout(700)
    for sel,uz,enaz in (('#bPng','png',200000),('#bGlb','glb',20000),('#bHtml','html',500000)):
        with q.expect_download(timeout=90000) as d:q.click(sel)
        f=os.path.join(T,d.value.suggested_filename);d.value.save_as(f);k('cikti '+uz,f.endswith('.'+uz) and os.path.getsize(f)>enaz,(f,os.path.getsize(f)))
        if uz=='glb':
            h=open(f,'rb').read(12);k('glb basligi',h[:4]==b'glTF' and int.from_bytes(h[8:12],'little')==os.path.getsize(f))
        if uz=='html':
            q2=cx.new_page();q2.on('pageerror',lambda e:er.append('kopya '+str(e)[:300]));q2.goto('file://'+f);q2.wait_for_timeout(2500);k('html kopyasi ayni durumda acilir',q2.evaluate("[__uc.A.gor,__uc.V.setler[__uc.A.set].id]")==['balon','kurgu']);q2.close()
    # 5 bozuk ve dusmanca veri: sayfa bozulmamali, betik calismamali
    random.seed(4);q.evaluate("window.__x=0")
    def uret(i):
        r=random.random;n=random.choice([0,1,2,3,30,400]);ad=lambda j:random.choice([f'D{j}','<img src=x onerror=__x=1>','"\'><script>__x=1</script>','A'*5000,'',None,7,{'a':1}])
        D=[{'ad':ad(j),'g':random.choice([0,1,-1,99,'x',None,1.5]),'yer':random.choice([None,[r()*360-180,r()*180-90],[999,999],['a','b'],5,[1]])} for j in range(n)]
        E=lambda:[random.choice([[random.randrange(-2,n+3),random.randrange(-2,n+3),random.choice([1,2.5,0,-3,None,'x',float('1e300')])],None,5,[1],['a','b',1]]) for _ in range(random.choice([0,1,5,200]))]
        return {'tur':random.choice(['ag-masasi-3b']*9+['baska',None]),'dugumler':random.choice([D]*9+[None,5]),'katmanlar':random.choice([[{'ad':ad(0),'k':E()} for _ in range(random.choice([0,1,2,5]))]]*9+[None,'x',[None,5]]),'gruplar':random.choice([[{'ad':ad(1),'renk':random.choice(['#ff0000','red','javascript:1',None,5])} for _ in range(3)],None,7]),'aktif':random.choice([0,1,-5,99,'a',None]),'yonlu':random.choice([True,False,None,'x']),'baslik':ad(2),'dil':random.choice(['tr','en','xx',None]),'gor':random.choice(['kure','kuvvet','yok',None,5]),
                'olcut':random.choice([None,5,[{'k':'a','ad':{'tr':ad(3),'en':'x'},'v':[r() for _ in range(n)]}],[{'k':5,'ad':None,'v':'x'}]]),'cekirdek':random.choice([None,[random.random()<.3 for _ in range(n)],[1,2],'x']),'ikiMod':random.choice([None,5,{'ust':[ad(1) for _ in range(3)],'alt':[ad(2) for _ in range(5)],'bag':[[random.randrange(-1,5),random.randrange(-1,7)] for _ in range(9)],'ustAd':ad(4),'altAd':ad(5)},{'ust':'x','alt':[],'bag':None}])}
    kabul=0
    for i in range(140):
        v=uret(i)
        try:
            r=q.evaluate("v=>{const ok=__uc.agYukle(v);return [ok,__uc.A.gor,__uc.V.setler.length]}",v);kabul+=bool(r[0])
            if r[0]:
                for g in q.evaluate("[...document.querySelectorAll('#gor option')].filter(o=>!o.disabled).map(o=>o.value)"):q.select_option('#gor',g);q.wait_for_timeout(60)
        except Exception as e:kal.append('bozuk veri %d: %s'%(i,str(e)[:200]));break
    q.wait_for_timeout(600);k('bozuk veri: sayfa hatasi yok',not [e for e in er if e.startswith('3b')],er[:3]);k('bozuk veri: betik calismadi',q.evaluate("window.__x")==0);k('bozuk veri: bir kismi kabul edildi',10<kabul<140,kabul)
    k('bozuk veri: sayfa ayakta',q.evaluate("(()=>{__uc.adim(0.01);return !!document.getElementById('gor')})()"))
    # 6 buyuk ag: 2000 dugum, 20000 bag
    random.seed(9);n=2000;v={'tur':'ag-masasi-3b','dugumler':[{'ad':f'D{j}','g':j%7,'yer':[random.uniform(-170,170),random.uniform(-60,70)]} for j in range(n)],'gruplar':[{'ad':f'G{j}','renk':'#%06x'%random.randrange(0x333333,0xffffff)} for j in range(7)],'katmanlar':[{'ad':str(2020+y),'k':[[random.randrange(n),random.randrange(n),random.randrange(1,500)] for _ in range(20000)]} for y in range(2)],'aktif':1,'yonlu':True,'baslik':'Buyuk'}
    import time
    k('buyuk ag yuklendi',q.evaluate("v=>__uc.agYukle(v)",v));sure={}
    q.evaluate("(()=>{const e=document.getElementById('bag');e.value=e.max;e.dispatchEvent(new Event('input'))})()");q.wait_for_timeout(1500)
    k('bag ust siniri 1500',q.evaluate("[+document.getElementById('bag').max,__uc.A.bag]")==[1500,1500])
    for g in ['kure','katman','yukseklik','kabuk','balon','kuvvet']:
        t0=time.time();q.select_option('#gor',g);q.evaluate("__uc.adim(0.01)");sure[g]=round(time.time()-t0,1)
    k('buyuk ag: her gorunum 25 sn altinda (ekran kartsiz ortam)',max(sure.values())<25,sure);print('   buyuk ag sureleri',sure)
    k('3b hatasiz',not [e for e in er if not e.startswith('ana')],er[:3])
    b.close()
shutil.rmtree(T,ignore_errors=True)
for x in kal:print('HATA',x)
print(gec,'/',gec+len(kal))
