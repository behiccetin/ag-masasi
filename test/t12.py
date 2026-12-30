"""1.6.1 tarayıcı sınaması: haritada yakınlaştırma ve Karşılaştırma sekmesinde sıralama ölçütü."""
import _panel
from playwright.sync_api import sync_playwright
import pathlib
K=pathlib.Path(__file__).resolve().parent.parent;ok=[]
def k(ad,s,ek=''):ok.append(bool(s));print('TAMAM' if s else 'HATA ',ad,ek)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':1300,'height':900},locale='tr-TR');err=[];pg.on('pageerror',lambda e:err.append(str(e)));pg.goto((K/'dist/ag-masasi.html').as_uri());pg.wait_for_timeout(1500);ev=pg.evaluate
  ev("S.P=ornekGemi();P().gorsel.yerlesim='harita';S.ver++;GORUNUM.konum=null;sekmeAc('ag')");pg.wait_for_timeout(900)
  k('Harita: ülke sınırı ayrı çizgi, kıyıda çizgi yok',ev("$$('#tuval .hs').length===1&&!$('#tuval .hs').previousElementSibling.getAttribute('stroke')"))
  g=ev("[1,4,8].map(k=>{GORUNUM.donusum={k,x:0,y:0};donusumUygula();return +$('#tuval .hs').getAttribute('stroke-width')*k})");k('Yakınlaşınca sınır çizgisi ekranda 2 px altında',g[0]<g[2]<2,g)
  ev("cizAg()");k('Yeniden çizimde aynı kalınlık',abs(ev("+$('#tuval .hs').getAttribute('stroke-width')*8")-g[2])<.01)
  k('Kopya ya da eksik kimlik yok',ev("(()=>{const o=agDisaSvg(),i=[...o.matchAll(/ id=\"([^\"]+)\"/g)].map(m=>m[1]),h=[...o.matchAll(/href=\"#([^\"]+)\"/g)].map(m=>m[1]);return i.length===new Set(i).size&&h.every(x=>i.includes(x))})()"))
  k('Haritayı boydan boya kesen çizgi yok',ev("COG.d.dunya.filter(u=>u.a3!=='ATA').every(u=>u.g.every(L=>{const H=cozHalka(L,COG.d.q.d);return H.every(([x])=>Math.abs(x)<=180.01)&&H.every((n,i)=>!i||Math.abs(n[0]-H[i-1][0])<60)}))"))
  ev("GORUNUM.donusum={k:1,x:0,y:0};P().gorsel.harita={...P().gorsel.harita,tur:'bolge',ulke:'TUR'};GORUNUM.konum=null;S.ver++;cizAg()");pg.wait_for_timeout(400);k('Bölge haritasında bütün sınırlar çizili',ev("(()=>{const h=$('#tuval .hs').getAttribute('href').slice(1),e=document.getElementById(h);return e.tagName==='use'&&document.getElementById(e.getAttribute('href').slice(1)).getAttribute('d').length>5000})()"))
  ev("P().gorsel.harita={...P().gorsel.harita,tur:'dunya'};GORUNUM.konum=null;S.ver++;sekmeAc('kars')");pg.wait_for_timeout(2500)
  svg=lambda:ev("$('#kOG').closest('section').querySelector('.grafik').innerText||$('#kOG').closest('section').querySelector('.grafik').textContent")
  once=svg();pg.locator('#kOG').scroll_into_view_if_needed();y0=pg.locator('#kOG').bounding_box()['y']
  L=ev("[...$('#kOG').options].map(o=>o.value)");k('Şeklin seçicisinde bütün ölçüler var',len(L)>=8 and L==ev("[...$('#kO').options].map(o=>o.value)"),len(L));bos=[];farkli=0
  for m in L:
    pg.select_option('#kOG',m);pg.wait_for_timeout(350);s=svg();farkli+=s!=once
    if ev("P().kars.olcu")!=m or ev("[$('#kO').value,$('#kOT').value,$('#kOG').value].join()")!=','.join([m]*3) or 'NaN' in s or ev(f"olcuAd('{m}')") not in s:bos.append(m)
    # şekildeki sıra, ölçünün kendisinden hesaplanan sırayla aynı mı (ilk yılın birincisi)
    if not ev("(()=>{const a=karsAyar(),V=karsV(a.sec[0]),D=V.R.D[a.olcu],s=karsSira(D,V.var_);const en=Math.max(...D.filter((x,i)=>V.var_[i]));return s.every((x,i)=>x!==1||Math.abs(D[i]-en)<=1e-9*Math.max(1,Math.abs(en)))})()"):bos.append(m+' sıra')
  k('Her ölçüde şekil o ölçüye göre kuruluyor',not bos and farkli>=len(L)-1,(bos,farkli));k('Seçimden sonra ekran yerinde',abs(pg.locator('#kOG').bounding_box()['y']-y0)<3)
  pg.select_option('#kUT','5');pg.wait_for_timeout(300);k('İlk N iki kartta eş',ev("$('#kUG').value")=='5')
  pg.screenshot(path='/tmp/t12.png');pg.set_viewport_size({'width':390,'height':844});ev("sekmeAc('kars')");pg.wait_for_timeout(600);k('Dar ekranda taşma yok',ev("$('#ana').scrollWidth<=$('#ana').clientWidth+1"))
  pg.locator('#kOG').scroll_into_view_if_needed();pg.screenshot(path='/tmp/t12dar.png')
  k('Sayfa hatası yok',not err,err[:3]);b.close()
print(sum(ok),'/',len(ok))
