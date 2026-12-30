import json,os,sys,time,urllib.request,urllib.error,re
B='https://comtradeapi.un.org/public/v1/preview/C/A/HS?'
def al(q,ad):
    f=f'{ad}.json'
    if os.path.exists(f):return json.load(open(f))
    for dene in range(40):
        try:
            with urllib.request.urlopen(urllib.request.Request(B+q,headers={'User-Agent':'curl/8'}),timeout=90) as r:d=json.load(r)
            json.dump(d,open(f,'w'));time.sleep(3.2);return d
        except urllib.error.HTTPError as e:
            m=e.read().decode('utf8','replace');s=6
            g=re.search(r'in (\d+):(\d+):(\d+)',m)
            if g:s=int(g[1])*3600+int(g[2])*60+int(g[3])+5
            g=re.search(r'in (\d+) seconds',m)
            if g:s=int(g[1])+2
            print('bekle',e.code,s,m[:80],flush=True);time.sleep(min(s,900))
        except Exception as e:print('hata',e,flush=True);time.sleep(10)
    raise SystemExit('olmadi '+ad)
def temiz(d):return [r for r in d['data'] if r.get('partner2Code',0)==0 and r.get('motCode',0)==0 and r.get('customsCode','C00')=='C00']
ISLER=[('7204',['2010','2020'],100e6),('1001',['2021','2022','2023'],100e6),('200570',['2018','2019','2020','2021','2022'],1e6),('2515',['2000','2021'],1e6)]
for cmd,yillar,esik in ISLER:
    for y in yillar:
        w=temiz(al(f'period={y}&partnerCode=0&cmdCode={cmd}&flowCode=X',f'w_{cmd}_{y}'))
        rep=sorted({r['reporterCode'] for r in w if (r['primaryValue'] or 0)>=esik})
        print(cmd,y,'bildiren',len(rep),flush=True)
        kuyruk=[rep[i:i+6] for i in range(0,len(rep),6)];n=0
        while kuyruk:
            g=kuyruk.pop(0);ad=f'b_{cmd}_{y}_'+'-'.join(map(str,g))
            d=al(f'period={y}&cmdCode={cmd}&flowCode=X&reporterCode='+','.join(map(str,g)),ad[:120]);n+=1
            if d.get('count',0)>=500 and len(g)>1:
                os.rename(ad[:120]+'.json','kes_'+ad[:110]+'.json');h=len(g)//2;kuyruk[:0]=[g[:h],g[h:]]
            elif d.get('count',0)>=500:print('TEK ULKE 500',cmd,y,g,flush=True)
        print(cmd,y,'cagri',n,flush=True)
print('BITTI',flush=True)
