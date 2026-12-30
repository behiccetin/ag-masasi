#!/usr/bin/env python3
"""Yardım ve ana sayfadaki 3B ekran görüntülerini üretir: ag-masasi-3b.html açılır, açık zeminde çekilir, js/7a-uc-resim.js yazılır.
Gereken: playwright, Pillow. Önce derle.py çalışmış olmalı."""
import base64,io,os,json
from playwright.sync_api import sync_playwright
from PIL import Image
B=os.path.dirname(os.path.abspath(__file__));K=os.path.dirname(B)
def b64(im,q=74):
    o=io.BytesIO();im.convert('RGB').save(o,'JPEG',quality=q,optimize=True,progressive=True);return 'data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode()
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    def sayfa(w,h):
        pg=br.new_context(viewport={'width':w,'height':h},device_scale_factor=2).new_page();pg.goto('file://'+os.path.join(K,'ag-masasi-3b.html'));pg.wait_for_function('window.__uc&&__uc.hazir');pg.wait_for_timeout(1200)
        pg.evaluate("()=>{const A=__uc.A;A.don=false;A.tema='acik';A.panel=false;document.body.classList.add('sunum');document.getElementById('bAc').style.display='none';document.getElementById('alt').style.display='none';document.getElementById('tema').click();document.getElementById('tema').checked||document.getElementById('tema').click()}")
        return pg
    def cek(pg,setId,gor,dil='tr',yil=None,etiket=14,ust=True,bag=None,ac=None):
        pg.evaluate("([s,g,d,y,e,b])=>{const A=__uc.A;A.set=__uc.V.setler.findIndex(x=>x.id===s);{const L=__uc.V.setler[A.set];A.yil=y==null?(L.tum||L.yil).length-1:y}A.gor=g;A.dil=d;A.etiket=e;A.odak=null;A.tema='acik';if(b)A.bag=b;__uc.kameraGor();__uc.panelKur();__uc.agCiz()}",[setId,gor,dil,yil,etiket,bag])
        if ac:pg.evaluate("([lo,la,u])=>__uc.kameraKoy(lo,la,u)",ac)
        pg.evaluate("u=>{document.getElementById('ust').style.display=u?'':'none'}",ust)
        pg.evaluate("()=>{for(let i=0;i<8;i++)__uc.adim(0.05)}");pg.wait_for_timeout(500)
        return Image.open(io.BytesIO(pg.screenshot()))
    R={}
    pg=sayfa(1200,800)
    for d in ('tr','en'):R['kure_'+d]=b64(cek(pg,'ticaret','kure',d,ust=False,ac=[55,28,4.3]).resize((1200,800),Image.LANCZOS))
    pg.close();pg=sayfa(600,600);tum=Image.new('RGB',(1200,800),'white')
    for i,(s,g,b) in enumerate([('gemi','katman',40),('ticaret','yukseklik',60),('kurgu','ikikat',60),('gemi','kabuk',60),('ticaret','balon',80),('ticaret','kuvvet',60)]):
        im=cek(pg,s,g,etiket=0,ust=False,bag=b).resize((400,400),Image.LANCZOS);tum.paste(im,((i%3)*400,(i//3)*400))
    R['gorunum']=b64(tum,76);br.close()
ad=[['Multilayer network (katmanlı ağ)','Multilayer network'],['Merkezilik yüksekliği','Centrality height'],['Two-mode network (iki katlı ağ)','Two-mode network'],['Çekirdek ve çevre kabukları','Core and periphery shells'],['Grup küreleri','Group bubbles'],['3D force-directed layout','3D force-directed layout']]
js="""/* Yardım ve ana sayfadaki 3B sayfa ekran görüntüleri. Bu dosyayı ucboyut/resim.py üretir, elle düzenlenmez. */
const UC_RESIM=%s,UC_GOR_AD=%s;
function ucResim(k){const tr=S.dil==='tr',W=1200,H=800,bas=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>`;
  if(k==='kure')return bas+`<image href="${UC_RESIM[tr?'kure_tr':'kure_en']}" width="${W}" height="${H}"/></svg>`;
  return bas+`<image href="${UC_RESIM.gorunum}" width="${W}" height="${H}"/>`+UC_GOR_AD.map((a,i)=>`<text x="${(i%%3)*400+16}" y="${Math.floor(i/3)*400+34}" font-family="Arial, Helvetica, sans-serif" font-size="21" font-weight="700" fill="#0f172a">${esc(a[tr?0:1])}</text>`).join('')+'<path d="M400 0V800M800 0V800M0 400H1200" stroke="#cbd5e1" stroke-width="1.5" fill="none"/></svg>'}
"""%(json.dumps(R),json.dumps(ad,ensure_ascii=False))
open(os.path.join(K,'js','7a-uc-resim.js'),'w',encoding='utf-8').write(js);print({k:len(v)//1024 for k,v in R.items()},'KB')
