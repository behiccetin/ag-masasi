"""cek.py ile alınan ham UN Comtrade yanıtlarını (çalışılan klasördeki w_*.json, b_*.json, m_*.json) akis.json içine sıkıştırır.
Kullanım: python3 sikistir.py HAM_KLASOR 7204_2014 7204_2017 ...   (ayna ithalat kayıtları m_<cmd>_<yil>_<ortak>.json dosyalarından gelir)"""
import json,glob,os,sys
B=os.path.dirname(os.path.abspath(__file__));C=json.load(open(os.path.join(B,'akis.json')));ham=sys.argv[1]
def temiz(d):return [r for r in d['data'] if r.get('partner2Code',0)==0 and r.get('motCode',0)==0 and r.get('customsCode','C00')=='C00']
for ad in sys.argv[2:]:
    cmd,y=ad.split('_');X={};M={}
    for f in glob.glob(os.path.join(ham,f'b_{cmd}_{y}_*.json')):
        for r in temiz(json.load(open(f))):
            if r['partnerCode']==0 or not r.get('primaryValue'):continue
            X[(r['reporterCode'],r['partnerCode'])]=round(r['primaryValue'])
    for f in glob.glob(os.path.join(ham,f'm_{cmd}_{y}_*.json')):
        for r in temiz(json.load(open(f))):
            if r['reporterCode']==0 or not r.get('primaryValue'):continue
            M[(r['reporterCode'],r['partnerCode'])]=round(r['primaryValue'])
    C['akis'][ad]={'X':sorted([a,b,v] for (a,b),v in X.items()),'M':sorted([a,b,v] for (a,b),v in M.items())}
    print(ad,'X',len(X),'M',len(M))
json.dump(C,open(os.path.join(B,'akis.json'),'w'),separators=(',',':'))
