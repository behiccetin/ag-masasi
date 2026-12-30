# 2.1.0: ayar paneli (bölümler, Temel/Tüm, hazır ayar, İndir, paneli gizle, şekle tıkla) ve yoğunlaşma (HHI, CR4, paylar)
from playwright.sync_api import sync_playwright
import pathlib,json,math
u='file://'+str(pathlib.Path('index.html').resolve());ok=[]
def k(ad,x,ek=''):print(('TAMAM ' if x else 'HATA  ')+ad+(' '+str(ek)[:300] if ek else ''),flush=True);ok.append(bool(x))
with sync_playwright() as p:
  b=p.chromium.launch()
  for dil in ('tr-TR','en-US'):
    c=b.new_context(viewport={'width':1440,'height':900},locale=dil,accept_downloads=True);pg=c.new_page();er=[]
    pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
    pg.goto(u);pg.wait_for_timeout(2000);ev=pg.evaluate
    ev("(()=>{S.P=ornekHurda();S.ver++;GORUNUM.konum=null;sekmeAc('ag')})()");pg.wait_for_timeout(2500)
    # ---- panel
    k(dil+' ilk açılış: Temel, Yerleşim, Düğümler, Yazı ve biçem açık',ev("[AYAR_PANEL.mod,AYAR_PANEL.acik.join()]")==['temel','yer,dug,yazi'] and ev("[...document.querySelectorAll('#aAyar details.ayar-bol')].map(d=>d.dataset.bol+(d.open?1:0)).join()")=='yer1,dug1,yazi1,bag0,kutu0,grup0,cikti0' and pg.locator('[data-yazi]').first.is_visible())
    k(dil+' Temel: ince ayarlar gizli, öbürleri görünür',not pg.locator('#gBo').is_visible() and not pg.locator('#gAyir').is_visible() and pg.locator('#gY').is_visible() and pg.locator('#gR').is_visible() and pg.locator('#gB').is_visible())
    oz=ev("Object.fromEntries([...document.querySelectorAll('#aAyar details.ayar-bol')].map(d=>[d.dataset.bol,d.querySelector('.bol-oz').textContent]))")
    k(dil+' kapalı bölüm başlığında seçili değer',all(oz[x] for x in ('bag','yazi','kutu','grup','cikti','yer','dug')) and ('Arial' in oz['yazi']),oz)
    sv0=ev("document.querySelector('#tuval svg').outerHTML.length")
    pg.click('#aAyar details[data-bol="bag"]>summary');pg.wait_for_timeout(300)
    k(dil+' bölüm açılır, seçim saklanır',ev("AYAR_PANEL.acik.includes('bag')") and pg.locator('#gEg').is_visible() and not pg.locator('#gBc').is_visible() and 'bag' in json.loads(ev("localStorage.getItem(KAYIT+'.panel2')"))['acik'])
    pg.click('[data-pmod="tum"]');pg.wait_for_timeout(400)
    k(dil+' Tüm ayarlar: ince ayarlar görünür',pg.locator('#gBc').is_visible() and pg.locator('#gBo').is_visible() and pg.locator('#gOkB').is_visible() and ev("AYAR_PANEL.mod")=='tum')
    k(dil+' görünüm değiştirmek şekli ve projeyi değiştirmez',ev("document.querySelector('#tuval svg').outerHTML.length")==sv0 and ev("GECMIS.geri.length")==0)
    # ipucu düğmesi bölümü kapatmaz
    pg.click('#aAyar details[data-bol="yer"]>summary .ipucu-btn');pg.wait_for_timeout(300);k(dil+' başlıktaki ? bölümü kapatmaz, ipucunu açar',ev("document.querySelector('#aAyar details[data-bol=yer]').open") and pg.locator('#ipucuKutu').is_visible());pg.keyboard.press('Escape');pg.mouse.click(600,500);pg.wait_for_timeout(200)
    # ---- hazır ayar
    g0=ev("JSON.stringify(P().gorsel)")
    pg.click('[data-hazir="sunum"]');pg.wait_for_timeout(1200)
    k(dil+' hazır ayar Sunum: biçem ve indirme boyutu',ev("[P().gorsel.stil,P().gorsel.hazir,indirPx(),hazirSecili()]")==['sunum','sunum',1920,'sunum'])
    d=json.loads(ev("JSON.stringify(P().gorsel)"));e0=json.loads(g0);k(dil+' hazır ayar öteki ayarlara dokunmaz',{x for x in set(d)|set(e0) if d.get(x)!=e0.get(x)}=={'stil','hazir'})
    pg.click('#geriAl') if pg.locator('#geriAl').count() else ev("geriAl()");pg.wait_for_timeout(900)
    k(dil+' geri al eski haline döndürür',ev("JSON.stringify(P().gorsel)")==g0,ev("P().gorsel.stil"))
    ev("(()=>{P().gorsel.hazir='poster';P().gorsel.stil='dergi';agAyarCiz()})()");k(dil+' biçem elle değişince hazır ayar seçili görünmez',ev("hazirSecili()")=='' and ev("indirPx()")==2008)
    ev("(()=>{delete P().gorsel.hazir;agAyarCiz()})()")
    # ---- indir
    pg.click('#aIndir');pg.wait_for_timeout(250);L=pg.locator('#aIndirL [data-aind]');mt=pg.inner_text('#aIndirL')
    k(dil+' İndir listesi: beş seçenek, her birinin açıklaması var',L.count()==5 and pg.locator('#aIndirL').is_visible() and ('600 dpi' in mt) and ('Illustrator' in mt) and pg.locator('#aIndirL .badge').count()==0,mt[:120])
    with pg.expect_download(timeout=30000) as dl:pg.click('[data-aind="2008"]')
    k(dil+' listeden PNG',dl.value.suggested_filename.endswith('.png') and not ev("document.querySelector('.ag-indir').open"),dl.value.suggested_filename)
    pg.wait_for_timeout(300);am=pg.inner_text('#aAtif');k(dil+' indirince kaynak satırı hatırlatması görünür',pg.locator('#aAtif').is_visible() and ('2026' in am) and pg.locator('#aAtif [data-askop]').count()==2 and pg.locator('#aAtifK').is_visible(),am[:90])
    kb=ev("(()=>{const r=document.querySelector('#aAtifK').getBoundingClientRect();return [r.width,r.height,parseFloat(getComputedStyle(document.querySelector('#aAtifK')).fontSize)]})()");k(dil+' kapatma düğmesi büyük ve görünür',kb[0]>=30 and kb[1]>=30 and kb[2]>=19,kb)
    pg.click('#aAtifK');pg.wait_for_timeout(200);k(dil+' hatırlatma kapatılır',not pg.locator('#aAtif').is_visible())
    pg.click('#aIndir');pg.wait_for_timeout(200)
    with pg.expect_download(timeout=30000) as dl:pg.click('[data-aind="svg"]')
    k(dil+' listeden SVG',dl.value.suggested_filename.endswith('.svg') and pg.locator('#aAtif').is_visible())
    pg.click('#aIndir');pg.wait_for_timeout(200)
    with pg.expect_download(timeout=30000) as dl:pg.click('[data-aind="html"]')
    k(dil+' listeden HTML',dl.value.suggested_filename.endswith('.html'))
    pg.click('[data-hazir="sunum"]');pg.wait_for_timeout(900);pg.click('#aIndir');pg.wait_for_timeout(250)
    k(dil+' amaç seçilince uygun seçenek işaretlenir',pg.locator('#aIndirL .badge').count()==1 and pg.locator('[data-aind="1920"] .badge').count()==1);pg.click('#aIndir');ev("geriAl()");pg.wait_for_timeout(700)
    k(dil+' 3B düğmesi üst çubukta, panel kapalıyken de görünür',pg.locator('#a3b').is_visible() and len(pg.inner_text('#a3b'))>3)
    with c.expect_page() as yp:pg.click('#a3b')
    w=yp.value;w.wait_for_timeout(4500);r3=w.evaluate("(()=>{const s=__uc.V.setler[0];return [s.id,s.dug.length]})()");k(dil+' 3B düğmesi sayfayı açar ve ağı iletir',r3==['ag',ev("agG().n")],r3);w.close()
    # ---- şekle tıkla
    ev("(()=>{AYAR_PANEL.acik=[];AYAR_PANEL.mod='temel';agAyarCiz()})()")
    def nokta(js):return ev(js)
    r=ev("(()=>{const e=[...document.querySelectorAll('#tuval svg path.e')].map(x=>[x,x.getTotalLength()]).sort((a,b)=>b[1]-a[1])[3][0];const pt=e.getPointAtLength(e.getTotalLength()*0.5);const m=e.getScreenCTM();return [pt.x*m.a+pt.y*m.c+m.e,pt.x*m.b+pt.y*m.d+m.f]})()")
    pg.mouse.click(r[0],r[1]);pg.wait_for_timeout(500);k(dil+' bağa tıkla: Bağlar açılır, bağ kartı da açılır',ev("AYAR_PANEL.acik.join()")=='bag' and ev("document.querySelector('#aSecili').textContent.length")>10,ev("AYAR_PANEL.acik.join()"))
    def orta(sel):return ev("s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",sel)
    r=orta('#tuval svg text.et');pg.mouse.click(r[0],r[1]);pg.wait_for_timeout(500);k(dil+' etikete tıkla: Düğümler açılır',ev("AYAR_PANEL.acik.includes('dug')"))
    r=orta('#tuval svg text.ga');pg.mouse.click(r[0],r[1]);pg.wait_for_timeout(500);k(dil+' grup adına tıkla: Gruplar ve açıklama açılır',ev("AYAR_PANEL.acik.includes('grup')"))
    ev("(()=>{AYAR_PANEL.acik=[];agAyarCiz();GORUNUM.secili=null})()")
    r=ev("(()=>{const g=[...document.querySelectorAll('#tuval svg g[font-size=\"12\"]')].find(x=>!x.closest('.sah'));const t=g.querySelector('text');const r=t.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    pg.mouse.click(r[0],r[1]);pg.wait_for_timeout(500);k(dil+' açıklama kutusuna tıkla: Gruplar ve açıklama açılır',ev("AYAR_PANEL.acik.join()")=='grup',ev("AYAR_PANEL.acik.join()"))
    ev("(()=>{AYAR_PANEL.acik=[];agAyarCiz()})()")
    r=orta('#tuval svg .d');pg.mouse.click(r[0],r[1]);pg.wait_for_timeout(500);k(dil+' düğüme tıklamak eskisi gibi seçer, bölüm açmaz',ev("AYAR_PANEL.acik.length")==0 and ev("GORUNUM.secili")is not None)
    kb=ev("(()=>{const b=document.querySelector('#aSecKapat'),r=b.getBoundingClientRect();return [r.width,r.height,parseFloat(getComputedStyle(b).fontSize)]})()");k(dil+' düğüm kartında kapatma çarpısı büyük',kb[0]>=30 and kb[2]>=19,kb);pg.click('#aSecKapat');pg.wait_for_timeout(300);k(dil+' çarpı kartı kapatır',ev("GORUNUM.secili") is None)
    # sürüklemek bölüm açmaz
    r=orta('#tuval svg text.et');pg.mouse.move(r[0],r[1]);pg.mouse.down();pg.mouse.move(r[0]+40,r[1]+25,steps=5);pg.mouse.up();pg.wait_for_timeout(400);k(dil+' sürüklemek bölüm açmaz',ev("AYAR_PANEL.acik.length")==0)
    # sabit başlık: panelde aşağı inilince bölüm başlığı üstte kalır
    ev("(()=>{AYAR_PANEL.mod='tum';AYAR_PANEL.acik=[...AYAR_BOL];agAyarCiz();const a=document.querySelector('#aAyar');const d=a.querySelector('details[data-bol=bag]');a.scrollTop=d.offsetTop+140})()");pg.wait_for_timeout(300)
    st=ev("(()=>{const a=document.querySelector('#aAyar').getBoundingClientRect(),s=document.querySelector('#aAyar details[data-bol=bag]>summary').getBoundingClientRect();return [Math.round(s.top-a.top),document.querySelector('#aAyar').scrollTop]})()");k(dil+' aşağı inilince bölüm başlığı üstte sabit',abs(st[0])<=2 and st[1]>300,st);ev("(()=>{AYAR_PANEL.mod='temel';AYAR_PANEL.acik=[];agAyarCiz();document.querySelector('#aAyar').scrollTop=0})()")
    # ---- paneli gizle
    w0=ev("document.querySelector('#tuval').getBoundingClientRect().width");pg.click('#aPanel');pg.wait_for_timeout(900)
    k(dil+' paneli gizle: panel yok, şekil genişler',not pg.locator('#aAyar').is_visible() and ev("document.querySelector('#tuval').getBoundingClientRect().width")>w0+250 and ev("document.querySelector('#aPanel').getAttribute('aria-pressed')")=='true')
    pg.click('#aPanel');pg.wait_for_timeout(700);k(dil+' paneli göster',pg.locator('#aAyar').is_visible() and abs(ev("document.querySelector('#tuval').getBoundingClientRect().width")-w0)<2)
    # hatırlama: sayfa yeniden açılınca
    ev("(()=>{AYAR_PANEL.mod='tum';AYAR_PANEL.acik=['cikti'];ayarPanelYaz()})()");pg.reload();pg.wait_for_timeout(2000);ev("(()=>{S.P=ornekHurda();S.ver++;sekmeAc('ag')})()");pg.wait_for_timeout(2000)
    k(dil+' seçim sayfa yenilenince hatırlanır',ev("[AYAR_PANEL.mod,AYAR_PANEL.acik.join()]")==['tum','cikti'])
    ev("localStorage.setItem(KAYIT+'.panel2','bozuk{')");pg.reload();pg.wait_for_timeout(1800);k(dil+' bozuk kayıt varsayılana düşer',ev("[AYAR_PANEL.mod,AYAR_PANEL.acik.join()]")==['temel','yer,dug,yazi'])
    # ---- yoğunlaşma
    ev("(()=>{S.P=ornekHurda();S.ver++;sekmeAc('olcu')})()");pg.wait_for_timeout(2000)
    E=ev("P().iliskiler.find(r=>r.id===P().aktif).kenarlar");X={};M={};CL={};GL={}
    for a,b_,w in E:
        X[a]=X.get(a,0)+w;M[b_]=M.get(b_,0)+w;CL.setdefault(a,[]).append(w);GL.setdefault(b_,[]).append(w)
    hh=lambda L:sum((x/sum(L))**2 for x in L);T=sum(w for _,_,w in E)
    Y=ev("(()=>{const G=agG(),Y=yogunlasma(G);return {ag:[Y.agCik,Y.agGir],top:Y.toplam,D:Y.D.map(d=>[G.ids[d.i],d.cik,d.gir,d.hhiCik,d.hhiGir,d.ustCik&&[G.ids[d.ustCik.i],d.ustCik.pay],d.ustGir&&[G.ids[d.ustGir.i],d.ustGir.pay]]),B:Y.B.map(b=>[G.ids[b.s],G.ids[b.t],b.w,b.alici,b.tedarikci])}})()")
    yak=lambda a,b_:(a is None and b_ is None) or (a is not None and b_ is not None and abs(a-b_)<1e-9)
    k(dil+' ağ düzeyi HHI, CR4, etkin sayı bağımsız hesapla aynı',yak(Y['ag'][0]['hhi'],hh(list(X.values()))) and yak(Y['ag'][1]['hhi'],hh(list(M.values()))) and yak(Y['ag'][0]['cr4'],sum(sorted(X.values())[-4:])/T) and yak(Y['ag'][1]['cr4'],sum(sorted(M.values())[-4:])/T) and yak(Y['ag'][0]['etkin'],1/hh(list(X.values()))) and yak(Y['top'],T),Y['ag'])
    k(dil+' düğüm HHI değerleri bağımsız hesapla aynı',all(yak(d[1],X.get(d[0],0)) and yak(d[2],M.get(d[0],0)) and yak(d[3],hh(CL[d[0]]) if d[0] in CL else None) and yak(d[4],hh(GL[d[0]]) if d[0] in GL else None) for d in Y['D']) and len(Y['D'])==ev("agG().n"))
    k(dil+' en büyük alıcı ve tedarikçi payı doğru',all((d[5] is None or yak(d[5][1],max(CL[d[0]])/X[d[0]])) and (d[6] is None or yak(d[6][1],max(GL[d[0]])/M[d[0]])) for d in Y['D']))
    k(dil+' bağ payları: alıcı payı w/X, tedarikçi payı w/M, toplamları 1',len(Y['B'])==len(E) and all(yak(x[3],x[2]/X[x[0]]) and yak(x[4],x[2]/M[x[1]]) for x in Y['B']) and all(abs(sum(x[3] for x in Y['B'] if x[0]==a)-1)<1e-9 for a in X) and all(abs(sum(x[4] for x in Y['B'] if x[1]==a)-1)<1e-9 for a in M))
    k(dil+' HHI 0 ile 1 arasında',all((d[3] is None or 0<d[3]<=1+1e-12) and (d[4] is None or 0<d[4]<=1+1e-12) for d in Y['D']))
    k(dil+' kutu düğüm tablosunun üstünde',ev("(()=>{const a=document.querySelector('#yogKutu').getBoundingClientRect().top,b=[...document.querySelectorAll('#s-olcu table.stablo')].find(x=>!x.closest('#yogKutu')).getBoundingClientRect().top;return a<b})()"));k(dil+' kutu ve iki ağ kartı',pg.locator('#yogKutu').count()==1 and pg.locator('#yogKutu [data-yog]').count()==2 and pg.locator('#yogDugum tbody tr').count()==len(set(X)|set(M)))
    pg.click('[data-ysek="bag"]');pg.wait_for_timeout(500);k(dil+' Bağlar sekmesi',pg.locator('#yogBag tbody tr').count()==min(200,len(E)))
    ilk=pg.locator('#yogBag tbody tr').first.inner_text();mx=max(E,key=lambda e:e[2]);k(dil+' bağlar ağırlığa göre azalan',ev("s=>P().dugumler.find(d=>d.id===s).ad",mx[0]) in ilk,ilk)
    pg.click('[data-ysira="tedarikci"]');pg.wait_for_timeout(500);k(dil+' sütuna tıklayınca sıralanır',ev("YOG_GORUNUM.bsira")=='tedarikci' and '100' in pg.locator('#yogBag tbody tr').first.inner_text())
    with pg.expect_download(timeout=20000) as dl:pg.click('#yogCsvB')
    f='/tmp/t20-b.csv';dl.value.save_as(f);n=len(open(f,encoding='utf-8-sig').read().strip().split('\n'));k(dil+' bağ CSV: bütün bağlar',n==len(E)+1,n)
    with pg.expect_download(timeout=20000) as dl:pg.click('#yogCsvD')
    dl.value.save_as('/tmp/t20-d.csv');n=len(open('/tmp/t20-d.csv',encoding='utf-8-sig').read().strip().split('\n'));k(dil+' düğüm CSV',n==len(set(X)|set(M))+1,n)
    # elle doğrulanabilir küçük ağ
    r=ev("(()=>{const G={n:4,yonlu:true,agirlikli:true,ad:['a','b','c','d'],E:[{s:0,t:1,w:60},{s:0,t:2,w:40},{s:1,t:2,w:10},{s:3,t:3,w:99}]};const Y=yogunlasma(G);return [Y.D[0].hhiCik,Y.D[2].hhiGir,Y.agCik.hhi,Y.agCik.cr4,Y.B.length,Y.D[3].hhiCik,Y.B[0].alici,Y.B[1].tedarikci]})()")
    k(dil+' elle hesap: 0,6²+0,4²=0,52 ve ötekiler',yak(r[0],0.52) and yak(r[1],(40/50)**2+(10/50)**2) and yak(r[2],(100/110)**2+(10/110)**2) and yak(r[3],1.0) and r[4]==3 and r[5] is None and yak(r[6],0.6) and yak(r[7],0.8),r)
    # yönsüz ve ağırlıksız
    ev("(()=>{S.P=ornekProje();S.ver++;sekmeAc('olcu')})()");pg.wait_for_timeout(1800)
    ag=ev("[agG().yonlu,agG().agirlikli]");var=pg.locator('#yogKutu').count()
    k(dil+' yönsüz ağ: tek kart ya da kutu yok (ağırlıksızsa)',(var==1 and pg.locator('#yogKutu [data-yog]').count()==1) if ag[1] else (var==0 and pg.locator('#yogYok').count()==1),(ag,var))
    ev("(()=>{P().agirlikli=false;S.ver++;ciz()})()");pg.wait_for_timeout(1200);k(dil+' ağırlıksız ağda kutu yerine açıklama notu',pg.locator('#yogKutu').count()==0 and pg.locator('#yogYok').count()==1 and len(pg.inner_text('#yogYok'))>60 and ev("yogunlasma(agG())") is None)
    # yardım
    ev("sekmeAc('yardim')");pg.wait_for_timeout(800);m=pg.inner_text('#s-yardim')
    k(dil+' yardım konuları',('HHI' in m) and (('Ayar paneli' in m) or ('settings panel' in m)))
    k(dil+' sayfa hatası yok',not er,er[:3]);c.close()
print(sum(ok),'/',len(ok))
