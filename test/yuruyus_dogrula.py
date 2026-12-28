"""Çekirdek-çevre yürüyüş profilinin (js/2d-cekirdek-yuruyus.js) doğrulaması. Kaynak: Della Rossa, Dercole ve Piccardi (2013).
(1) Bağımsız uygulama: durağan dağılım doğrusal denklemle çözülür, her adımda α bütün adaylar için tanımdan hesaplanır.
(2) Kuramsal değerler: yıldız ağda C = 1, tam ağda C = 0. (3) Makaledeki değerler: Karate (0,709), Erdős-Rényi (0,490) ve Barabási-Albert (0,668) ortalamaları."""
import json,subprocess,numpy as np,networkx as nx
rng=np.random.default_rng(3);hata=[];say=0
def js(L): return json.loads(subprocess.run(['node','test/yuruyus_node.js'],input=json.dumps(L),capture_output=True,text=True,check=True).stdout)
def tamam(ad,ok,ek=''):
  global say;say+=1
  if not ok:hata.append(ad)
  if not ok or ek!='':print(('TAMAM ' if ok else 'HATA  ')+ad,ek)
def gecis(W,tau):
  n=len(W);s=W.sum(1);M=np.zeros((n,n))
  for i in range(n):
    t=tau if s[i]>0 else 1.0
    if tau==0:t=0
    M[i]=t/(n-1);M[i,i]=0
    if s[i]>0:M[i]+=(1-t)*W[i]/s[i]
  return M
def duragan(M):
  n=len(M);A=np.vstack([M.T-np.eye(n),np.ones(n)]);return np.linalg.lstsq(A,np.r_[np.zeros(n),1],rcond=None)[0]
def denetle(W,r,yonlu,tau):
  """JS'nin ekleme sırası her adımda gerçekten en düşük α'yı seçmiş mi, α değerleri tanımla aynı mı?"""
  n=len(W);M=gecis(W,tau);pi=duragan(M);so=W.sum(1);v=pi*np.where(so>0,1-tau,0 if tau else 1);F=v[:,None]*np.divide(W,so[:,None],out=np.zeros_like(W),where=so[:,None]>0);g=W.sum(1)+(W.sum(0) if yonlu else 0);S=[];enb=0
  a=lambda K:(lambda p:p/v[K].sum() if p>0 else 0.0)(F[np.ix_(K,K)].sum())  # atlama yalnız π'de
  for k,s in enumerate(r['sira']):
    kal=[h for h in range(n) if h not in S];d={h:(a(S+[h]) if S else 0.0) for h in kal};mn=min(d.values())
    es=[h for h in kal if d[h]<=mn+1e-10]
    if abs(d[s]-r['profil'][k])>1e-9 or d[s]>mn+1e-9 or g[s]>min(g[h] for h in es)+1e-6:return False
    S.append(s)
  p=np.array(r['profil']);return bool((np.diff(p)>=-1e-10).all()) and abs(p[-1]-1)<1e-9 and abs(r['C']-(1-2*p[:-1].sum()/(n-2)))<1e-9
isler=[]
for k in range(60):
  n=int(rng.integers(6,45));yonlu=k%3!=0;ag=k%2==0;d=float(rng.choice([.05,.1,.25,.6]));W=np.zeros((n,n))
  for i in range(n):
    for j in range(n):
      if i!=j and (yonlu or i<j) and rng.random()<d:W[i,j]=float(rng.integers(1,900))/10 if ag else 1
  if not yonlu:W=W+W.T
  kul=(W.sum(0)+W.sum(1))>0;W=W[np.ix_(kul,kul)];n=len(W)
  if n<4:continue
  if not yonlu and not nx.is_connected(nx.Graph(W)):continue
  isler.append((W,yonlu,ag,k%6==1))
E=lambda W,y:[[int(i),int(j),float(W[i,j])] for i,j in zip(*np.nonzero(W)) if y or i<j]
R=js([{'n':len(W),'yonlu':y,'agirlikli':a,'E':E(W,y),'kapsam':'guclu' if g else 'hepsi','tekrar':2} for W,y,a,g in isler])
tur={'tam':0,'hepsi':0,'guclu':0}
for (W,y,a,g),r in zip(isler,R):
  sc=max(nx.strongly_connected_components(nx.DiGraph(W)),key=len) if y else set(range(len(W)))
  if y and len(sc)<len(W):
    tamam('güçlü bağlı değil bilgisi',not r['guclu'])
    if r['kapsam']=='guclu':
      ix=sorted(r['sira']);tamam('parça büyüklüğü',len(ix)==len(sc));yer={u:k for k,u in enumerate(ix)};r2=dict(r,sira=[yer[u] for u in r['sira']]);tamam('profil (güçlü parça)',denetle(W[np.ix_(ix,ix)],r2,y,0));tur['guclu']+=1
    else:tamam('profil (atlamalı)',denetle(W,r,y,.15));tur['hepsi']+=1
  else:tamam('profil',r['guclu'] and denetle(W,r,y,0));tur['tam']+=1
print('denetlenen ağlar:',tur)
def el(G,w=None):return [[int(a),int(b),(d.get(w,1) if w else 1)] for a,b,d in G.edges(data=True)]
st=nx.star_graph(99);km=nx.complete_graph(100);kr=nx.karate_club_graph()
kd=nx.DiGraph([(i,(i+1)%7) for i in range(7)]+[(0,3)])
er=[];ba=[]
for s in range(300):
  G=nx.gnm_random_graph(100,200,seed=s);G=nx.Graph(G);
  if s<300:er.append(G)
  ba.append(nx.barabasi_albert_graph(100,2,seed=s))
S=lambda G,**o:{'n':G.number_of_nodes(),'yonlu':G.is_directed(),'agirlikli':False,'E':el(G),**o}
r=js([S(st),S(km),S(km.to_directed()),S(kr),{**S(kr),'agirlikli':True,'E':el(kr,'weight')},S(kr,tekrar=500)])
tamam('yıldız C = 1',abs(r[0]['C']-1)<1e-12,r[0]['C']);tamam('tam ağ C = 0',abs(r[1]['C'])<1e-12,r[1]['C']);tamam('yönlü tam ağ C = 0',abs(r[2]['C'])<1e-9,r[2]['C'])
print('karate ağırlıksız',round(r[3]['C'],4),r[3]['Caralik'],'ağırlıklı',round(r[4]['C'],4),r[4]['Caralik'],'500 deneme',r[5]['Caralik'])
tamam('Karate (makale 0,709)',min(abs(x-.709) for x in r[5]['Caralik']+r[4]['Caralik']+[r[3]['C'],r[4]['C']])<.012)
ce=[x['C'] for x in js([S(G,tekrar=1) for G in er])];cb=[x['C'] for x in js([S(G,tekrar=1) for G in ba])]
tamam('ER ortalaması (makale 0,490)',abs(np.mean(ce)-.49)<.03,round(float(np.mean(ce)),3));tamam('BA ortalaması (makale 0,668)',abs(np.mean(cb)-.668)<.03,round(float(np.mean(cb)),3))
# 1.4.2 hatası: çıkışı olmayan düğümden (Z) sonra ağın merkezi (M) çevreye alınıyordu
ad='MBCDEFGHZ';h='BCDEFGH';K=[(x,'M',100) for x in h]+[('M',x,100) for x in h]+[(h[i],h[(i+1)%7],5) for i in range(7)]+[('B','Z',1)]
z=js([{'n':9,'yonlu':True,'agirlikli':True,'E':[[ad.index(a),ad.index(b),w] for a,b,w in K],'kapsam':'hepsi'}])[0]
tamam('merkez M çekirdekte',z['kapsam']=='hepsi' and z['sira'][-1]==0 and z['cekirdek'][0]==1 and z['nc']==1 and not z['suphe'],(z['deger'][0],round(z['C'],3)))
print(f'{say-len(hata)} / {say}',hata[:5]);raise SystemExit(1 if hata else 0)
