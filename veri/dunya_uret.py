#!/usr/bin/env python3
"""cografya.b64 içindeki dünya haritasını world-atlas paketindeki Natural Earth 1:50m verisinden yeniden üretir.
Kullanım: npm pack world-atlas@2 ile inen paketi açın, sonra: python3 veri/dunya_uret.py package/countries-50m.json
Yalnız ülke çokgenleri (g) değişir. Adlar, kodlar, düğüm noktaları (x, y) ve birinci düzey bölgeler olduğu gibi kalır.
sinir: iki ülkenin ortak kara sınırları (kıyılar içinde değildir). Kıyıya çizgi çizilmediği için dar boğaz ve yarımadalar kapanmaz.
Sadeleştirme ortak yaylar üzerinde yapılır, komşu ülkelerin arasında boşluk kalmaz."""
import base64,gzip,json,os,re,sys,unicodedata,collections
K=os.path.dirname(os.path.abspath(__file__))
F=os.path.join(K,'cografya.b64');Q=.01;TOL=.025
d=json.loads(gzip.decompress(base64.b64decode(open(F).read())));T=json.load(open(sys.argv[1]));sx,sy=T['transform']['scale'];tx,ty=T['transform']['translate']
def yay(A):
    x=y=0;o=[]
    for a,b in A:x+=a;y+=b;o.append((x*sx+tx,y*sy+ty))
    return o
def dp(P,tol):
    if len(P)<3:return P
    tut={0,len(P)-1};yig=[(0,len(P)-1)]
    if P[0]==P[-1]:# kapalı yay (ada): en uzak nokta da kalır
        m=max(range(len(P)),key=lambda i:(P[i][0]-P[0][0])**2+(P[i][1]-P[0][1])**2);tut.add(m);yig=[(0,m),(m,len(P)-1)]
    while yig:
        a,b=yig.pop();(x0,y0),(x1,y1)=P[a],P[b];L=((x1-x0)**2+(y1-y0)**2)**.5;en=0;ei=None
        for i in range(a+1,b):
            x,y=P[i];u=abs((x-x0)*(y1-y0)-(y-y0)*(x1-x0))/L if L else ((x-x0)**2+(y-y0)**2)**.5
            if u>en:en,ei=u,i
        if ei is not None and en>tol:tut.add(ei);yig+=[(a,ei),(ei,b)]
    return [P[i] for i in sorted(tut)]
def alan(R):return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(R,R[1:]+R[:1])))/2
HAM=[yay(a) for a in T['arcs']]
A=[]
for P in HAM:
    S=dp(P,TOL)
    if P[0]==P[-1] and len(S)<6:S=dp(P,TOL/5)
    A.append([(round(x/Q),round(y/Q)) for x,y in S])
def birles(ix):
    o=[]
    for i in ix:
        P=A[i] if i>=0 else A[~i][::-1];o+=P[1:] if o else P
    o=[p for k,p in enumerate(o) if not k or p!=o[k-1]]
    return o[:-1] if len(o)>1 and o[0]==o[-1] else o
def yarim(P,s,yon):# çokgeni x=s doğrusunda keser, yon=1 ise x<=s tarafı kalır
    o=[]
    for (x0,y0),(x1,y1) in zip(P,P[1:]+P[:1]):
        a,b=(s-x0)*yon>=0,(s-x1)*yon>=0
        if a:o.append((x0,y0))
        if a!=b:o.append((s,round(y0+(y1-y0)*(s-x0)/(x1-x0))))
    return o
def bol(R):
    """world-atlas çokgenleri 180. boylamda birleşiktir. Düz haritada boydan boya çizgi olmasın diye orada ikiye bölünür."""
    T=round(360/Q);Y=round(180/Q);k=0;U=[R[0]]
    for a,b in zip(R,R[1:]):
        if b[0]-a[0]>Y:k-=T
        elif b[0]-a[0]<-Y:k+=T
        U.append((b[0]+k,b[1]))
    if abs(U[-1][0]-U[0][0])>Y:return None# kutbu saran çokgen
    o=[]
    for m in (-1,0,1):
        P=yarim(yarim([(x-m*T,y) for x,y in U],Y,1),-Y,-1)
        P=[p for i,p in enumerate(P) if p!=P[i-1]] if P else P
        if len(P)>2 and alan(P)>0:o.append(P)
    return o
def goreli(P):
    x=y=0;o=[]
    for a,b in P:o+=[a-x,b-y];x,y=a,b
    return o
kat=lambda s:re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode())
ad=collections.defaultdict(set)
for u in d['dunya']:
    for s in [u['en'],*u['alt']]:ad[kat(s)].add(u['a3'])
ad['macedonia']={'MKD'}
es={};kul=collections.defaultdict(set);yok=[];G=T['objects']['countries']['geometries']
def coz(L):
    x=y=0;o=[]
    for i in range(0,len(L),2):x+=L[i];y+=L[i+1];o.append((x*d['q']['d'],y*d['q']['d']))
    return o
for k,g in enumerate(G):
    pol=[g['arcs']] if g['type']=='Polygon' else g.get('arcs',[])
    for p in pol:
        for r in p:
            for i in r:kul[i if i>=0 else ~i].add(k)
    B=[bol(R) for R in (birles(p[0]) for p in pol) if len(R)>2];H=None if None in B else [goreli(R) for L in B for R in L]
    n=g['properties']['name'];a=ad.get(kat(n),set());es[k]=(n,a,H)
E={};bos=[]
for k,(n,a,H) in es.items():
    if H is None:print('kutbu saran, eski çokgen kalır:',n)
    elif len(a)==1:E.setdefault(next(iter(a)),[]).extend(H)
    else:yok.append((n,a))
print('adı eşleşmeyen:',yok);print('yeni çokgeni olmayan:',[(u['a3'],u['en']) for u in d['dunya'] if u['a3'] not in E])
if yok and '--zorla' not in sys.argv:sys.exit('eşleşme eksik')
if 'kutu' not in d:# kıta haritalarının çerçevesi eski veriye göre sabit kalır, eklenen uzak adalar haritayı küçültmesin
    B={}
    for u in d['dunya']:
        for r in u['g']:
            for x,y in coz(r):
                b=B.setdefault(u['k'],[999,999,-999,-999]);b[:]=[min(b[0],x),min(b[1],y),max(b[2],x),max(b[3],y)]
    d['kutu']={k:[round(v,2) for v in b] for k,b in B.items()}
E.pop('ATA',None)# kutbu saran çokgen, eskisi kalır
for u in d['dunya']:
    if u['a3'] in E:u['g']=E.pop(u['a3'])
    else:u['g']=[goreli([(round(x/Q),round(y/Q)) for x,y in coz(r)]) for r in u['g']]
S=[goreli([p for k,p in enumerate(A[i]) if not k or p!=A[i][k-1]]) for i,v in sorted(kul.items()) if len(v)>1];d['sinir']=S;d['q']['d']=Q
z=base64.b64encode(gzip.compress(json.dumps(d,ensure_ascii=False,separators=(',',':')).encode(),9,mtime=0)).decode()
print('nokta',sum(len(g)//2 for u in d['dunya'] for g in u['g']),'sınır noktası',sum(len(s)//2 for s in S),'boyut KB',len(z)//1024,'eski',os.path.getsize(F)//1024)
open(sys.argv[2] if len(sys.argv)>2 and not sys.argv[2].startswith('--') else F,'w').write(z)
