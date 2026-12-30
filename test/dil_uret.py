#!/usr/bin/env python3
"""Ağ Masası dil dosyalarını üretir: diller/tr.json ve diller/en.json. Kaynak: test/dil_a.py ... dil_k.py ([tr, en] çiftleri)."""
import json,os,sys
B=os.path.dirname(os.path.abspath(__file__));K=os.path.dirname(B);sys.path.insert(0,B)
from dil_a import D
from dil_b import OLCU,AGOLCU,IPUCU,YONTEM,ATIF
from dil_c import GIRIS
from dil_d import YARDIM
from dil_e import D2,IPUCU2,FORMUL,TESTGIRIS,YONTEM2
D.update(D2);IPUCU.update(IPUCU2);YONTEM.update(YONTEM2)
from dil_f import D3,IPUCU3,YONTEM3,KISA3,YARDIM3,YARDIM_SONRA
D.update(D3);IPUCU.update(IPUCU3);YONTEM.update(YONTEM3);D['kisaltma'][0].update(KISA3[0]);D['kisaltma'][1].update(KISA3[1])
YARDIM.update(YARDIM3)
from dil_g import D4,IPUCU4,IPUCU_EK,FORMUL4,YONTEM4,YARDIM4,YARDIM_SONRA4,MODTEST_ESKI,MODTEST_YENI,PDEGER
D.update(D4);IPUCU.update(IPUCU4);FORMUL.update(FORMUL4);YONTEM.update(YONTEM4);YARDIM.update(YARDIM4);YARDIM_SONRA.update(YARDIM_SONRA4)
for k,(a,b) in IPUCU_EK.items(): IPUCU[k]=[IPUCU[k][0]+a,IPUCU[k][1]+b]
YARDIM['pDegeri']['m']=PDEGER
_m=YARDIM['modTestY']['m'];assert all(MODTEST_ESKI[i] in _m[i] for i in (0,1));YARDIM['modTestY']['m']=[_m[i].replace(MODTEST_ESKI[i],MODTEST_YENI[i]) for i in (0,1)]
from dil_h import ATLAS5,IPUCU5,YARDIM5,YARDIM_SONRA5,YARDIM_EK
IPUCU.update(IPUCU5);YARDIM.update(YARDIM5);YARDIM_SONRA.update(YARDIM_SONRA5)
for k,(a,b) in YARDIM_EK.items(): _m=YARDIM[k]['m'];YARDIM[k]['m']=[_m[0]+a,_m[1]+b]
from dil_i import D6,IPUCU6,FORMUL6,TESTGIRIS6,YONTEM6,ATLAS6,ATLAS_ALT6,yardim6,YARDIM_SONRA6,YENI6
_c=set(D)&set(D6);assert not _c,_c
D.update(D6);IPUCU.update(IPUCU6);FORMUL.update(FORMUL6);TESTGIRIS.update(TESTGIRIS6);YONTEM.update(YONTEM6);YARDIM.update(yardim6(YARDIM));YARDIM_SONRA.update(YARDIM_SONRA6)
_m=YARDIM['yeniliklerY']['m'];YARDIM['yeniliklerY']['m']=[_m[i].replace('<p><b>1.5</b></p>',YENI6[i]+'<p><b>1.5</b></p>',1) for i in (0,1)];assert YENI6[0] in YARDIM['yeniliklerY']['m'][0] and YENI6[1] in YARDIM['yeniliklerY']['m'][1]
from dil_j import D7,IPUCU7,YARDIM7,SIRA7,ATLAS7,YENI7
_c=(set(D)&set(D7))|(set(IPUCU)&set(IPUCU7))|(set(YARDIM)&set(YARDIM7));assert not _c,_c
D.update(D7);IPUCU.update(IPUCU7);YARDIM.update(YARDIM7);YARDIM_SONRA.update({k:(SIRA7[i-1] if i else 'disaAktarY') for i,k in enumerate(SIRA7)})
_m=YARDIM['yeniliklerY']['m'];YARDIM['yeniliklerY']['m']=[YENI7[i]+_m[i] if _m[i].startswith('<p><b>1.6') else _m[i].replace('<p><b>1.6.2</b></p>',YENI7[i]+'<p><b>1.6.2</b></p>',1) for i in (0,1)];assert all(YENI7[i] in YARDIM['yeniliklerY']['m'][i] for i in (0,1))
from dil_k import D8,IPUCU8,YARDIM8,SIRA8,ATLAS8,YENI8,YARDIM9,YARDIM_SONRA9
_c=(set(D)&set(D8))|(set(YARDIM)&set(YARDIM8));assert not _c,_c
D.update(D8);IPUCU.update(IPUCU8);YARDIM.update(YARDIM8);YARDIM.update(YARDIM9);YARDIM_SONRA.update(YARDIM_SONRA9);YARDIM_SONRA.update({k:(SIRA8[i-1] if i else SIRA7[-1]) for i,k in enumerate(SIRA8)})
_m=YARDIM['yeniliklerY']['m'];assert all(_m[i].count('<p><b>1.7</b></p>')==1 for i in (0,1));YARDIM['yeniliklerY']['m']=[_m[i].replace('<p><b>1.7</b></p>',YENI8[i]+'<p><b>1.7</b></p>',1) for i in (0,1)]
for yeni,once in YARDIM_SONRA.items():
    for L in YARDIM['_sira']:
        if yeni not in L: L.insert(L.index(once)+1,yeni)
GIRIS['atlas']=[GIRIS['atlas'][i]+[ATLAS5[i]]+ATLAS6[i]+ATLAS7[i]+ATLAS8[i] for i in (0,1)];GIRIS['atlasAlt']=ATLAS_ALT6
G={'olcu':OLCU,'agOlcu':AGOLCU,'ipucu':IPUCU,'yontem':YONTEM,'atif':ATIF,'giris':GIRIS,'yardim':YARDIM,'formul':FORMUL,'testGiris':TESTGIRIS}
def cevir(v,i,yol):
    if isinstance(v,dict): return {k:cevir(x,i,yol+'.'+k) for k,x in v.items()}
    assert isinstance(v,list) and len(v)==2, yol
    return v[i]
yasak='—'
import re
def noktala(m,i,yol):
    """Arayüz metninde noktalı virgül kullanılmaz: ayraç içinde virgül, dışında yeni cümle olur. Atıflardaki (Freeman, 1978; Brandes, 2001) olduğu gibi kalır."""
    if ';' not in m or yol.startswith('atif'): return m
    o='';d=0;k=0;virgul=yol.startswith(('formul','giris.girdiler','giris.neSorular')) or yol in ('sampleDesc','yardim.agAnalizi.m')
    while k<len(m):
        c=m[k]
        if c=='&':
            e=re.match(r'&#?\w+;',m[k:])
            if e: o+=e.group();k+=e.end();continue
        if c=='(':d+=1
        elif c==')':d=max(0,d-1)
        elif c==';':
            if d and re.search(r'\d{4}[a-z]?$',o): o+=c;k+=1;continue
            if d or virgul or re.search(r'kaldığını$|stays in the same place$',o): o+=',';k+=1;continue
            g=re.match(r'(;\s*(?:<[^>]+>\s*)*)(\w)',m[k:])
            if g: h=g.group(2);o+='.'+g.group(1)[1:]+(h.translate({ord('i'):'İ',ord('ı'):'I'}).upper() if i==0 else h.upper());k+=g.end();continue
            o+='.';k+=1;continue
        o+=c;k+=1
    return o
def gez(v,i,yol):
    if isinstance(v,dict): return {k:gez(x,i,yol+'.'+k if yol else k) for k,x in v.items()}
    if isinstance(v,list): return [gez(x,i,yol) for x in v]
    return noktala(v,i,yol) if isinstance(v,str) else v
for i,kod in enumerate(['tr','en']):
    o={k:cevir(v,i,k) for k,v in D.items()}
    for g,alt in G.items(): o[g]=cevir(alt,i,g)
    o=gez(o,i,'')
    s=json.dumps(o,ensure_ascii=False,indent=1)
    assert yasak not in s, 'uzun tire'
    open(os.path.join(K,'diller',kod+'.json'),'w',encoding='utf-8').write(s)
print('tamam:',len(D),'düz,',sum(len(x) for x in G.values()),'gruplu')
