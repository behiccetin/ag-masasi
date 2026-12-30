"""Yazarların yayımlanmış ağ çalışmalarının konularından örnek ağlar: UN Comtrade'den (ct/ klasöründeki ham yanıtlar) kurulur, veri.json'a eklenir."""
import json,glob,collections
import os
B=os.path.dirname(os.path.abspath(__file__));os.chdir(B)
V=json.load(open('veri.json',encoding='utf-8'));U=V['ulke']
C=json.load(open('comtrade/akis.json'));iso={int(k):v for k,v in C['iso'].items()}
iso[490]='TWN'  # UN Comtrade "Other Asia, nes": uygulamada Tayvan
def kat(cmd,yil,esik):
    T=collections.defaultdict(float);top=0;dis=0;H=C['akis'][f'{cmd}_{yil}']
    for rep,par,v in H['X']:
        top+=v;a,b=iso.get(rep),iso.get(par)
        if a not in U or b not in U or a==b:dis+=v;continue
        T[(a,b)]+=v
    # bildirimde bulunmayan büyük ihracatçı: ihracatı, alıcı ülkelerin ithalat bildirimlerinden (ayna veri) alınır
    for rep,par,v in H['M']:
        top+=v;a,b=iso.get(par),iso.get(rep)
        if a not in U or b not in U or a==b:dis+=v;continue
        assert (a,b) not in T;T[(a,b)]+=v
    K=[[a,b,round(v/1e6,2)] for (a,b),v in T.items() if v>=esik];dusuk=sum(v for v in T.values() if v<esik)
    dug={x for a,b,_ in K for x in (a,b)}
    print(cmd,yil,'bag',len(K),'dugum',len(dug),'toplam %.0f M'%(top/1e6),'eslesmeyen %%%.1f'%(100*dis/max(top,1)),'esik alti %%%.1f'%(100*dusuk/max(top,1)))
    return {'ad':str(yil),'k':sorted(K,key=lambda k:(-k[2],k[0],k[1]))}
AL='30 Aralık 2026 tarihinde yeniden alındı, makaledeki rakamlardan farklı olabilir.';ALE='retrieved again on 30 December 2026 and may differ from the figures in the article.'
OL={'tr':'Kalınlık ihracat değeridir (milyon ABD doları).','en':'Width is export value (million US dollars).'}
S=[
 {'id':'hurda','ad':{'tr':'Hurda demir','en':'Scrap iron'},'baslik':{'tr':'Küresel hurda demir ticareti','en':'Global scrap iron trade'},'olcu':OL,
  'kaynak':{'tr':'Konu ve yöntem: Çetin ve Filiz (2023), HS 7204, 100 milyon ABD doları ve üzeri ihracat akışları. Rusya 2023 için bildirim yapmadığından onun ihracatı alıcı ülkelerin ithalat bildirimlerinden alındı. Veri: UN Comtrade, '+AL,'en':'Topic and method: Çetin and Filiz (2023), HS 7204, export flows of 100 million US dollars and above. Russia did not report for 2023, so its exports are taken from the import reports of the receiving countries. Data: UN Comtrade, '+ALE},
  'yil':[kat('7204',y,100e6) for y in (2014,2017,2020,2023)]},
 {'id':'bugday','ad':{'tr':'Buğday','en':'Wheat'},'baslik':{'tr':'Küresel buğday ticareti','en':'Global wheat trade'},'olcu':OL,
  'kaynak':{'tr':'Konu ve yöntem: Filiz ve Topuz (2026), HS 1001, 100 milyon ABD doları ve üzeri ihracat akışları. Rusya 2022 ve 2023 için bildirim yapmadığından onun ihracatı alıcı ülkelerin ithalat bildirimlerinden alındı. Veri: UN Comtrade, '+AL,'en':'Topic and method: Filiz and Topuz (2026), HS 1001, export flows of 100 million US dollars and above. Russia did not report for 2022 and 2023, so its exports are taken from the import reports of the receiving countries. Data: UN Comtrade, '+ALE},
  'yil':[kat('1001',y,100e6) for y in (2021,2022,2023)]},
 {'id':'mermer','ad':{'tr':'Mermer','en':'Marble'},'baslik':{'tr':'Küresel ham mermer ticareti','en':'Global trade in raw marble'},'olcu':OL,
  'kaynak':{'tr':'Konu ve yöntem: Topuz ve Filiz (2026), burada yalnız HS 2515 (blok ve levha), 1 milyon ABD doları ve üzeri ihracat akışları. Veri: UN Comtrade, '+AL,'en':'Topic and method: Topuz and Filiz (2026), here HS 2515 only (blocks and slabs), export flows of 1 million US dollars and above. Data: UN Comtrade, '+ALE},
  'yil':[kat('2515',y,1e6) for y in (2000,2021)]},
 {'id':'zeytin','ad':{'tr':'Sofralık zeytin','en':'Table olives'},'baslik':{'tr':'Küresel sofralık zeytin ticareti','en':'Global trade in table olives'},'olcu':OL,
  'kaynak':{'tr':'Konu: Sezer, Çetin ve Önder (2025), HS 200570. Makale ITC Trade Map verisini kullanır, buradaki veri UN Comtrade kaynaklıdır ve 1 milyon ABD dolarının altındaki akışlar gösterilmemiştir. Veri 30 Aralık 2026 tarihinde alındı.','en':'Topic: Sezer, Çetin and Önder (2025), HS 200570. The article uses ITC Trade Map data, the data here come from UN Comtrade and flows below 1 million US dollars are not shown. Data retrieved on 30 December 2026.'},
  'yil':[kat('200570',y,1e6) for y in (2018,2019,2020,2021,2022)]},
]
ek={s['id'] for s in S};V['setler']=[s for s in V['setler'] if s['id'] not in ek]+S
json.dump(V,open('veri.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'));print([s['id'] for s in V['setler']],len(json.dumps(V))//1024,'KB')

# Ana araçtaki hurda demir örneği (js/3e-hurda-veri.js) aynı veriden yazılır
H=next(s for s in S if s['id']=='hurda');HV={y['ad']:y['k'] for y in H['yil']}
open(os.path.join(os.path.dirname(B),'js','3e-hurda-veri.js'),'w',encoding='utf-8').write("""/* ====================== ÖRNEK PROJE 4: Küresel hurda demir ticareti (veri) ======================
   Bu dosyayı ucboyut/ornek.py üretir, elle değiştirmeyin. Kaynak: UN Comtrade (comtradeapi.un.org), HS 7204, yıllık ihracat bildirimleri, alındığı tarih 30.12.2026.
   Konu ve yöntem Çetin ve Filiz (2023) çalışmasındaki gibidir: bağ ihracatçı ülkeden ithalatçı ülkeye yönelir, 100 milyon ABD doları ve üzeri akışlar alınır.
   Her satır: [ihracatçı, ithalatçı, milyon ABD doları]. Rusya 2023 için bildirim yapmadığından onun ihracatı alıcı ülkelerin ithalat bildirimlerinden alındı. */
const HURDA="""+json.dumps(HV,separators=(',',':'))+";\n")
