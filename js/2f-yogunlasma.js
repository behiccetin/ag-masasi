/* ====================== Yoğunlaşma ve paylar ======================
   Herfindahl-Hirschman endeksi (HHI), CR4 ve bağ düzeyinde paylar. Yalnız ağırlıklı ağlarda anlamlıdır.
   Yönlü ağda bağ gönderenden alana gider (ticarette ihracatçıdan ithalatçıya):
     alıcı payı (buyer share)       = w(i→j) / i'nin gönderdiği toplam   : gönderen i'nin gönderdiğinin ne kadarı j'ye gidiyor
     tedarikçi payı (supplier share) = w(i→j) / j'nin aldığı toplam        : alan j'nin aldığının ne kadarı i'den geliyor
   Düğümün alıcı HHI'si alıcı paylarının, tedarikçi HHI'si tedarikçi paylarının kareleri toplamıdır (0 ile 1 arası).
   Ağ düzeyinde HHI ve CR4, düğümlerin toplam gönderilen (ya da alınan) içindeki paylarından hesaplanır.
   Kendine bağlar sayılmaz. Paylar ağdaki bağlardan hesaplanır: eşikle kırpılmış veride gerçek paylardan büyük çıkar. */
function hhiHesap(L){const T=L.reduce((a,b)=>a+b,0);if(!(T>0))return null;let h=0;for(const x of L)h+=(x/T)*(x/T);return h}
function crHesap(L,k=4){const T=L.reduce((a,b)=>a+b,0);if(!(T>0))return null;return L.slice().sort((a,b)=>b-a).slice(0,k).reduce((a,b)=>a+b,0)/T}
function yogunlasma(G){if(!G||!G.agirlikli||!G.E.length)return null;const n=G.n,yon=!!G.yonlu;
  const cik=new Float64Array(n),gir=new Float64Array(n),CL=Array.from({length:n},()=>[]),GL=Array.from({length:n},()=>[]);
  const E=G.E.filter(e=>e.s!==e.t&&e.w>0);if(!E.length)return null;
  for(const e of E){cik[e.s]+=e.w;gir[e.t]+=e.w;CL[e.s].push([e.t,e.w]);GL[e.t].push([e.s,e.w]);if(!yon){cik[e.t]+=e.w;gir[e.s]+=e.w;CL[e.t].push([e.s,e.w]);GL[e.s].push([e.t,e.w])}}
  const ust=(L,T)=>{if(!L.length)return null;let b=L[0];for(const x of L)if(x[1]>b[1]||(x[1]===b[1]&&G.ad[x[0]].localeCompare(G.ad[b[0]])<0))b=x;return {i:b[0],pay:b[1]/T}};
  const D=[];for(let i=0;i<n;i++){const c=cik[i],g=gir[i];D.push({i,cik:c,gir:g,hhiCik:c>0?hhiHesap(CL[i].map(x=>x[1])):null,hhiGir:g>0?hhiHesap(GL[i].map(x=>x[1])):null,nCik:CL[i].length,nGir:GL[i].length,ustCik:c>0?ust(CL[i],c):null,ustGir:g>0?ust(GL[i],g):null})}
  const B=E.map(e=>({s:e.s,t:e.t,w:e.w,alici:e.w/cik[e.s],tedarikci:e.w/gir[e.t]}));
  const ag=L=>{const X=[...L].filter(x=>x>0);const h=hhiHesap(X);return {hhi:h,cr4:crHesap(X,4),etkin:h?1/h:null,n:X.length}};
  return {yonlu:yon,toplam:E.reduce((a,e)=>a+e.w,0),D,B,agCik:ag(cik),agGir:yon?ag(gir):null}}
