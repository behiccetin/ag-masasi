# 2.0.3: şekillerde yazı tipi seçimi
import _panel
from playwright.sync_api import sync_playwright
import pathlib,subprocess,json,re,io
from PIL import Image
u='file://'+str(pathlib.Path('dist/ag-masasi.html').resolve());ok=[]
def k(ad,x,ek=''):print(('TAMAM ' if x else 'HATA  ')+ad+(' '+str(ek)[:300] if ek else ''),flush=True);ok.append(bool(x))
eski='/tmp/eski202.html';open(eski,'w',encoding='utf-8').write(subprocess.run(['git','show','HEAD:dist/ag-masasi.html'],capture_output=True,text=True).stdout)
SEK="(()=>{S.P=ornekGemi();S.ver++;const o={ag:cizSvg?1:0};return 1})()"
def norm(x):
    ids=list(dict.fromkeys(re.findall(r'id="([^"]+)"',x)))
    for i,d in enumerate(ids):x=x.replace(d,'ID%d_'%i)
    return x
def sekiller(pg):
    return pg.evaluate("""(()=>{const o={};const g=agG();o.dg={};for(const t of ['sankey','chord','alluvial'])try{P().diyagram={...(P().diyagram||{}),tur:t};o.dg[t]=dgCiz().svg}catch(e){o.dg[t]='HATA '+e.message}return o})()""")
with sync_playwright() as p:
    b=p.chromium.launch()
    def ac(d):
        c=b.new_context(viewport={'width':1440,'height':900},locale='tr-TR');pg=c.new_page();er=[]
        pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:m.type=='error' and er.append(m.text))
        pg.goto(d);pg.wait_for_timeout(2000);pg.evaluate("(()=>{S.P=ornekGemi();S.ver++;GORUNUM.konum=null;sekmeAc('ag')})()");pg.wait_for_timeout(2500);return pg,er
    pe,_=ac('file://'+eski);py,er=ac(u)
    a=pe.evaluate("document.querySelector('#tuval svg').outerHTML");bb=py.evaluate("document.querySelector('#tuval svg').outerHTML")
    k('varsayılan: ağ şekli önceki sürümle birebir aynı',norm(a)==norm(bb) and len(a)>20000,(len(a),len(bb)))
    da=sekiller(pe);db=sekiller(py);k('varsayılan: diyagramlar önceki sürümle birebir aynı',all(norm(da['dg'][t])==norm(db['dg'][t]) for t in da['dg']) and all(len(v)>2000 for v in da['dg'].values()),{t:len(v) for t,v in db['dg'].items()})
    k('yazı tipi yüklendi',py.evaluate("YAZI_HAZIR&&document.fonts.check('12px \"Ag Serif\"')&&document.fonts.check('600 12px \"Ag Serif\"')"))
    w0=py.evaluate("yaziGen('Amerika Birleşik Devletleri ğüşıöç',12,false)")
    k('düğme var, ipucu var',py.locator('[data-yazi]').count()==2)
    py.click('[data-yazi="serif"]');py.wait_for_timeout(1800)
    s=py.evaluate("document.querySelector('#tuval svg').outerHTML");w1=py.evaluate("yaziGen('Amerika Birleşik Devletleri ğüşıöç',12,false)")
    k('serif: ağ şekli Ag Serif ile, Times yedeği var',"Ag Serif, 'Times New Roman', Times, serif" in s.replace('&apos;',"'").replace('&#39;',"'") and 'Ag Metin' not in s,s[:200])
    k('serif: ölçüm değişti ve daha dar',w1<w0*0.97,(w0,w1))
    k('serif: seçim projede',py.evaluate("P().gorsel.yazi")=='serif' and py.evaluate("document.querySelector('[data-yazi=serif]').getAttribute('aria-checked')")=='true')
    # tarayıcı gerçekten gömülü yazı tipiyle çiziyor: etiket genişliği ölçümle uyuşur
    r=py.evaluate("(()=>{const T=[...document.querySelectorAll('#tuval svg text')].filter(t=>t.textContent.length>6).slice(0,12);return T.map(t=>[t.getComputedTextLength(),yaziGen(t.textContent,parseFloat(t.getAttribute('font-size')||getComputedStyle(t).fontSize),(+t.getAttribute('font-weight')||400)>=600)])})()")
    k('serif: çizilen yazı genişliği ölçümle uyuşur',len(r)>5 and all(abs(x-y)<max(1.5,0.03*y) for x,y in r),r[:4])
    d=sekiller(py);k('serif: diyagramlar Ag Serif',all('Ag Serif' in v and 'Ag Metin' not in v for v in d['dg'].values()))
    x=py.evaluate("svgDisa(document.querySelector('#tuval svg').outerHTML)");k('serif: SVG çıktısına yalnız Ag Serif gömülü',x.count('@font-face')==2 and 'font-family: "Ag Serif"' in x.replace("'",'"') and 'Ag Metin' not in x,(x.count('@font-face')))
    # .agm gidiş dönüş ve şablon
    j=py.evaluate("JSON.stringify(P())");k('proje dosyasında',json.loads(j)['gorsel'].get('yazi')=='serif')
    k('şablona girer',py.evaluate("sablonAl().yazi")=='serif')
    py.evaluate("(()=>{P().gorsel.yazi='yok';})()");k('tanınmayan değer varsayılana düşer',py.evaluate("yaziTur()")=='sans' and 'Ag Metin' in py.evaluate("yaziAile()"))
    py.evaluate("(()=>{P().gorsel.yazi='serif';ciz()})()");py.wait_for_timeout(1200)
    py.click('[data-yazi="sans"]');py.wait_for_timeout(1800);s2=py.evaluate("document.querySelector('#tuval svg').outerHTML")
    k('geri dönünce baştaki şekille birebir aynı',norm(s2)==norm(bb) and py.evaluate("'yazi' in P().gorsel")==False)
    # sekmeler serif ile hatasız
    py.click('[data-yazi="serif"]');py.wait_for_timeout(1200)
    for sk in ('diyagram','kars','olcu','yapi','rapor','ag'):
        py.evaluate("s=>sekmeAc(s)",sk);py.wait_for_timeout(1500)
    k('sayfa hatası yok',not er,er[:3])
    py.screenshot(path='/tmp/t19-serif.png')
print(sum(ok),'/',len(ok))
