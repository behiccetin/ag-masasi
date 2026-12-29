"""1.6.0 hesaplarının bağımsız doğrulaması: sonuçların sağlamlığı, yılların karşılaştırılması ve ad temizleme.
Ölçüler NetworkX, sıra korelasyonu SciPy, NMI scikit-learn ile; ötekiler tanımdan yeniden yazılan Python koduyla karşılaştırılır."""
import json,subprocess,random,itertools,collections,numpy as np,networkx as nx
from scipy.stats import spearmanr,rankdata
from sklearn.metrics import normalized_mutual_info_score as NMI
rng=np.random.default_rng(16);random.seed(16);hata=[];say=collections.Counter()
def kos(g):
  r=subprocess.run(['node','test/yeni_node.js'],input=json.dumps(g),capture_output=True,text=True);assert r.returncode==0,r.stderr[-1500:];return json.loads(r.stdout)
def kars(b,ad,a,x,tol=1e-6):
  say[b]+=1;ok=(a is None and (x is None or (isinstance(x,float) and np.isnan(x)))) or (a is not None and x is not None and np.allclose(np.asarray(a,float),np.asarray(x,float),atol=tol,rtol=1e-6,equal_nan=True))
  if not ok:hata.append((b,ad));print('FARK',b,ad,str(a)[:120],str(x)[:120])
def uret(n,yonlu,p,tam=False):
  E=[];g=rng.integers(0,3,n)
  for i in range(n):
    for j in range(n):
      if i==j or (not yonlu and j<i):continue
      if rng.random()<(p*2.4 if g[i]==g[j] else p*.5):E.append([i,j,int(rng.integers(1,60)) if tam else round(float(rng.gamma(1,40))+.01,2)])
  return E
def nxg(n,E,yonlu):
  G=nx.DiGraph() if yonlu else nx.Graph();G.add_nodes_from(range(n));G.add_weighted_edges_from([(e['s'],e['t'],e['w']) for e in E]);return G
def yak(G,n,yonlu):# Ağ Masası tanımı: çıkış yönünde, Wasserman-Faust düzeltmesi
  return [nx.closeness_centrality(G.reverse() if yonlu else G,u,wf_improved=True) for u in range(n)]
def olc(G,n,yonlu):
  o={'arasindalik':list(nx.betweenness_centrality(G,normalized=True).values()),'yakinlik':yak(G,n,yonlu),'pagerank':list(nx.pagerank(G,alpha=.85,tol=1e-13,max_iter=2000,weight='weight').values())}
  if yonlu:o.update(dereceGiris=[d for _,d in G.in_degree()],dereceCikis=[d for _,d in G.out_degree()],gucGiris=[d for _,d in G.in_degree(weight='weight')],gucCikis=[d for _,d in G.out_degree(weight='weight')])
  else:o.update(derece=[d for _,d in G.degree()],guc=[d for _,d in G.degree(weight='weight')])
  return o
def ilkpay(v,K):
  v=np.asarray(v,float);s=np.sort(v[v>0])[::-1];o=np.zeros(len(v))
  if not len(s):return o
  e=s[min(K,len(s))-1];ust=(v>e).sum();o[v>e]=1;o[v==e]=min(1,(K-ust)/(v==e).sum());return o
yuv=lambda v:np.round(np.asarray(v,float),9)
# ---- sağlamlık: eşik basamakları belirlenimcidir, birebir denetlenir
for d in range(16):
  y=d%2==0;n=int(rng.integers(22,48));E=uret(n,y,.09,d%3==0);o=kos({'is':'saglam','n':n,'yonlu':y,'L':[E],'perm':3});V=o['V'];G=nxg(n,o['E'],y);A=olc(G,n,y);W=sorted(e['w'] for e in o['E'])
  for k in A:kars('saglam',f'{d} tam {k}',o['D'][k],A[k],1e-5)
  for e,alt in zip(V['esik'],o['alt']):
    H=nxg(n,[x for x in o['E'] if x['w']>=e['esik']],y);B=olc(H,n,y);kars('saglam',f'{d} silinen',e['silinen'],G.number_of_edges()-H.number_of_edges());kars('saglam',f'{d} esik',1,int(e['esik'] in W))
    for k in A:
      kars('saglam',f'{d} rho {k}',e['rho'][k],spearmanr(yuv(A[k]),yuv(B[k])).statistic,2e-3 if k in('pagerank',) else 1e-6)
      if k!='pagerank':
        a,b=ilkpay(yuv(A[k]),V['K']),ilkpay(yuv(B[k]),V['K']);kars('saglam',f'{d} ilk {k}',e['ust'][k],np.minimum(a,b).sum()/a.sum())
    a,b=set(np.flatnonzero(o['cek'])),set(np.flatnonzero(alt['cek']));kars('saglam',f'{d} jaccard',e['cek'],len(a&b)/len(a|b));kars('saglam',f'{d} nmi',e['top'],NMI(o['top'],alt['top']))
  for r in V['rastgele']:
    kars('saglam',f'{d} oran',r['silinen'],int(np.floor(r['oran']*len(o['E'])+.5)));kars('saglam',f'{d} sinir',1,int(all(q is None or (-1-1e-9<=q['alt']<=q['ort']+1e-9<=1+1e-6) for q in list(r['rho'].values())+list(r['ust'].values())+[r['cek'],r['top']])))
# ---- rastgele silme: beklenen değer, bağımsız benzetimle (standart hatanın 4 katı içinde)
E=uret(40,True,.1);o=kos({'is':'saglam','n':40,'yonlu':True,'L':[E],'perm':400});G=nxg(40,o['E'],True);A=[d for _,d in G.in_degree()];EL=list(G.edges())
for r in o['V']['rastgele']:
  Z=[]
  for _ in range(1500):
    X=random.sample(EL,len(EL)-r['silinen']);c=collections.Counter(b for _,b in X);Z.append(spearmanr(A,[c[i] for i in range(40)]).statistic)
  se=np.std(Z)*np.sqrt(1/400+1/1500);kars('benzetim',f"rho {r['oran']}",1,int(abs(np.mean(Z)-r['rho']['dereceGiris']['ort'])<4*se))
# ---- karşılaştırma
for d in range(20):
  y=d%2==0;n=int(rng.integers(20,45));ek=int(rng.integers(0,6));L=[uret(n,y,.08) for _ in range(3)];L[1]=L[0][:len(L[0])//2]+L[1][:len(L[1])//3];olcu='dereceGiris' if y else 'arasindalik'
  o=kos({'is':'kars','n':n+ek,'yonlu':y,'L':L,'olcu':olcu});once=None
  for z,E in enumerate(o['E']):
    G=nxg(n+ek,E,y);var=np.array([G.degree(i)>0 for i in range(n+ek)]);A=olc(G,n+ek,y);v=yuv(A[olcu]);sr=[None]*(n+ek);r=rankdata(-v[var],method='min')
    for i,x in zip(np.flatnonzero(var),r):sr[i]=int(x)
    say['karsilastirma']+=1
    if sr!=o['sira'][z]:hata.append(('sira',d,z));print('FARK sıra',d,z)
    g=o['gos'][z];na=int(var.sum());c='karsilastirma';kars(c,'nVar',g['nVar'],na);kars(c,'yogVar',g['yogVar'],G.number_of_edges()/(na*(na-1)/(1 if y else 2)));kars(c,'yogunluk',g['yogunluk'],nx.density(G));kars(c,'agirlik',g['agirlik'],sum(e['w'] for e in E))
    kars(c,'gecislilik',g['gecislilik'],nx.transitivity(nx.Graph(G)));kars(c,'nc',g['nc'],sum(o['C'][z]))
    if y:kars(c,'karsiliklilik',g['karsiliklilik'],nx.reciprocity(G))
    c2=collections.Counter(o['T'][z]);kars(c,'topSay',g['topSay'],sum(1 for x in c2.values() if x>1))
    kume={(e['s'],e['t']) for e in E}
    if once:
      ov,ok_,oT=once;ix=np.flatnonzero(var&ov);kars(c,'jac',g['bagJac'],len(kume&ok_)/len(kume|ok_));kars(c,'gelen',g['gelen'],len(kume-ok_));kars(c,'giden',g['giden'],len(ok_-kume));kars(c,'nmi',g['nmiOnce'],NMI([oT[i] for i in ix],[o['T'][z][i] for i in ix]))
    once=(var,kume,o['T'][z])
    # topluluk eşlemesi: aynı topluluğun üyeleri aynı kimliği taşır, iki topluluk aynı kimliği almaz
    m=collections.defaultdict(set);[m[t].add(k) for i,(t,k) in enumerate(zip(o['T'][z],o['K']['grup'][z])) if var[i]];kars(c,'esleme tek',1,int(all(len(x)==1 for x in m.values())));w=[next(iter(x)) for x in m.values() if next(iter(x)) is not None];kars(c,'esleme ayrik',len(w),len(set(w)))
# ---- ad uzaklığı: tanımdan yazılan ikinci uygulama
def osa(a,b):
  D=np.zeros((len(a)+1,len(b)+1),int);D[:,0]=range(len(a)+1);D[0]=range(len(b)+1)
  for i in range(1,len(a)+1):
    for j in range(1,len(b)+1):
      D[i,j]=min(D[i-1,j]+1,D[i,j-1]+1,D[i-1,j-1]+(a[i-1]!=b[j-1]))
      if i>1 and j>1 and a[i-1]==b[j-2] and a[i-2]==b[j-1]:D[i,j]=min(D[i,j],D[i-2,j-2]+1)
  return D[-1,-1]
C=[]
for _ in range(3000):
  a=''.join(random.choice('abcd') for _ in range(random.randint(1,9)));b=list(a)
  for _ in range(random.randint(0,4)):
    i=random.randrange(len(b)+1);q=random.random()
    if q<.3:b.insert(i,random.choice('abcd'))
    elif q<.6 and len(b)>1:b.pop(min(i,len(b)-1))
    elif len(b)>1:i=min(i,len(b)-2);b[i],b[i+1]=b[i+1],b[i]
  C.append([a,''.join(b),random.randint(1,3)])
for (a,b,s),x in zip(C,kos({'is':'uzaklik','n':1,'L':[],'cift':C})):
  z=osa(a,b);say['ad uzaklığı']+=1
  if (x!=z if z<=s else x<=s):hata.append(('uzaklik',a,b));print('FARK',a,b,s,x,z)
# ---- ad adayları: beklenen eşler bulunmalı, beklenmeyenler bulunmamalı
A=['Türkiye','Turkey','TÜRKIYE','Behiç Çetin','ÇETİN Behiç','B. Çetin','Niger','Nigeria','Firma 1','Firma 2','Viet Nam','VIETNAM','Almanya','Amlanya','Ali Can','Ali Han','İstanbul','istanbul','Avusturya','Avustralya','Москва','москва','Işık Ltd.','ISIK LTD','2014','2017','Ağ','Az','']
U={'turkiye':'TUR','turkey':'TUR','niger':'NER','nigeria':'NGA','vietnam':'VNM','almanya':'DEU','avusturya':'AUT','avustralya':'AUS'}
o=kos({'is':'aday','n':len(A),'ad':A,'L':[],'ulke':U});B={(tuple(sorted(A[i] for i in x['ids'])),x['neden']) for x in o};print(sorted(B))
for ad,var in [('Türkiye|Turkey|TÜRKIYE',1),('Viet Nam|VIETNAM',1),('Behiç Çetin|ÇETİN Behiç',1),('Behiç Çetin|B. Çetin',1),('İstanbul|istanbul',1),('Almanya|Amlanya',1),('Москва|москва',1),('Işık Ltd.|ISIK LTD',1),('Niger|Nigeria',0),('Firma 1|Firma 2',0),('Avusturya|Avustralya',0),('2014|2017',0),('Ağ|Az',0)]:
  s=set(ad.split('|'));kars('ad adayları',ad,var,int(any(s<=set(x[0]) for x in B)))
# ---- birleştirme: bağ ağırlıkları, döngüler ve özellikler bağımsız hesapla
for d in range(200):
  y=d%2==0;n=random.randint(6,14);L=[[[random.randrange(n),random.randrange(n),random.randint(1,9)] for _ in range(random.randint(5,25))] for _ in range(2)];oz=[({'x':random.choice('ab')} if random.random()<.6 else {}) for _ in range(n)]
  p=random.sample(range(n),4);S=[{'ids':[p[0],p[1]],'ad':f'd{p[0]}'}]+([{'ids':[p[1],p[2]],'ad':f'd{p[2]}'}] if d%3==0 else [{'ids':[p[2],p[3]],'ad':'yeni'}])
  o=kos({'is':'birlestir','n':n,'yonlu':y,'L':L,'oz':oz,'ozellikler':[{'k':'x','ad':'X','tur':'kat'}],'secim':S})if d<60 else None
  if o is None:break
  par=list(range(n))
  def kok(i):
    while par[i]!=i:i=par[i]
    return i
  for s in S:par[kok(s['ids'][1])]=kok(s['ids'][0])
  sinif=lambda i:frozenset(j for j in range(n) if kok(j)==kok(i));kal={sinif(i):i for i in o['kalan']};kars('birleştirme','kalan',len(o['kalan']),len({sinif(i) for i in range(n)}))
  for E,F in zip(L,o['E']):
    a=collections.Counter();b=collections.Counter()
    for s,t,w in E:
      ks,kt=kal[sinif(s)],kal[sinif(t)]
      if ks==kt:continue
      a[(ks,kt) if y else tuple(sorted((ks,kt)))]+=w
    for s,t,w in F:
      if s!=t:b[(s,t) if y else tuple(sorted((s,t)))]+=w
    say['birleştirme']+=1
    if a!=b:hata.append(('birlestir',d));print('FARK birleştirme',d,a-b,b-a)
  adl=dict(zip(o['kalan'],o['ad']));kars('birleştirme','ad',1,int(S[-1]['ad'] in o['ad']))
  for i,z in zip(o['kalan'],o['oz']):
    v=[oz[j].get('x') for j in sinif(i) if oz[j].get('x')];say['birleştirme']+=1
    if (z.get('x') is None)!=(not v) or (z.get('x') and z['x'] not in v) or (oz[i].get('x') and z['x']!=oz[i]['x']):hata.append(('oz',d));print('FARK özellik',d)
print(dict(say));print('toplam',sum(say.values()),'karşılaştırma,',len(hata),'fark')
