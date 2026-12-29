/* ====================== SONUÇLARIN SAĞLAMLIĞI ======================
   Verinin bir bölümü eksik ya da eşik başka olsaydı aynı sonuç çıkar mıydı? İki deneme yapılır:
   (1) bağların %5, %10 ve %20'si rastgele silinir, ölçüler yeniden hesaplanır (R kez) (Costenbader ve Valente, 2003; Borgatti, Carley ve Krackhardt, 2006);
   (2) ağırlıklı ağda en zayıf bağlar eşik yükseltilerek atılır (her eşik için bir kez).
   Karşılaştırma: ölçü sıralaması için Spearman rho (bütün düğümler) ve ilk 10'un örtüşmesi; çekirdek için Jaccard; topluluklar için NMI. */
const SAGLAM_ORAN=[.05,.1,.2],SAGLAM_ESIK=[.1,.25,.5];
/* aynı düğümler, seçilen bağlar; agKur ile aynı yapıda */
function bagAltAgi(G,ix){const n=G.n,E=ix.map(k=>G.E[k]);const out=Array.from({length:n},()=>[]),inn=Array.from({length:n},()=>[]),Um=Array.from({length:n},()=>new Map());
  for(const e of E){out[e.s].push([e.t,e.w]);inn[e.t].push([e.s,e.w]);Um[e.s].set(e.t,(Um[e.s].get(e.t)||0)+e.w);Um[e.t].set(e.s,(Um[e.t].get(e.s)||0)+e.w);if(!G.yonlu){out[e.t].push([e.s,e.w]);inn[e.s].push([e.t,e.w])}}
  return {...G,m:E.length,E,out,inn,Um,U:Um.map(m=>[...m.entries()])}}
const saglamOlcu=G=>[...(G.yonlu?['dereceGiris','dereceCikis']:['derece']),...(G.agirlikli?(G.yonlu?['gucGiris','gucCikis']:['guc']):[]),'arasindalik','yakinlik','ozvektor','pagerank'];
function saglamHesap(G,yolAg){const s=L=>L.map(x=>topla(x.map(y=>y[1])));const D={arasindalik:arasindalik(G,yolAg).norm,yakinlik:yakinlik(G,yolAg).yakin,ozvektor:ozvektor(G),pagerank:pagerank(G)};
  if(G.yonlu){D.dereceGiris=G.inn.map(L=>L.length);D.dereceCikis=G.out.map(L=>L.length);D.gucGiris=s(G.inn);D.gucCikis=s(G.out)}else{D.derece=G.U.map(L=>L.length);D.guc=s(G.U)}return D}
function siraOrt(v){v=esitle(v);const ix=Array.from(v,(_,i)=>i).sort((a,b)=>v[a]-v[b]);const r=new Array(v.length);let i=0;while(i<ix.length){let j=i;while(j+1<ix.length&&v[ix[j+1]]===v[ix[i]])j++;for(let k=i;k<=j;k++)r[ix[k]]=(i+j)/2+1;i=j+1}return r}
/* ilk K'ye girme payı: sınırda eşit değerler varsa boş kalan yerler aralarında eşit bölünür; bütün değerleri sıfır olanlar ilk K sayılmaz */
function ilkPay(v,K){v=esitle(v);const s=Array.from(v).filter(x=>x>0).sort((a,b)=>b-a);const o=new Float64Array(v.length);if(!s.length)return o;const e=s[Math.min(K,s.length)-1];let ust=0,es=0;for(const x of v){if(x>e)ust++;else if(x===e)es++}const p=Math.min(1,(K-ust)/es);for(let i=0;i<v.length;i++)o[i]=v[i]>e?1:v[i]===e?p:0;return o}
function ilkOrtusme(a,b){let x=0,y=0;for(let i=0;i<a.length;i++){x+=Math.min(a[i],b[i]);y+=a[i]}return y?x/y:null}
function kumeOrtusme(a,b){let k=0,t=0;for(let i=0;i<a.length;i++){const x=a[i]===1,y=b[i]===1;if(x&&y)k++;if(x||y)t++}return t?k/t:null}
/* o: {perm, yolAgirlik, cekirdek:G=>dizi|null, topluluk:G=>dizi, tohum, ilerleme} */
async function saglamlikTesti(G,o={}){const R=o.perm??50,r=prng(o.tohum??53),n=G.n,m=G.m;if(n<5||m<10)return null;const yol=!!o.yolAgirlik&&G.agirlikli,K=Math.min(10,Math.max(3,Math.floor(n/4))),olc=saglamOlcu(G);
  const D0=saglamHesap(G,yol),S0={},P0={};olc.forEach(k=>{S0[k]=siraOrt(D0[k]);P0[k]=ilkPay(D0[k],K)});/* c0, t0: öteki sekmelerde gösterilen çekirdek ve topluluklar */const c0=o.cekirdek?o.c0||o.cekirdek(G):null,t0=o.topluluk?o.t0||o.topluluk(G):null;
  const bir=H=>{const D=saglamHesap(H,yol),q={rho:{},ust:{}};olc.forEach(k=>{q.rho[k]=korelasyon(siraOrt(D[k]),S0[k]);q.ust[k]=ilkOrtusme(P0[k],ilkPay(D[k],K))});const c=c0?o.cekirdek(H):null;q.c=c;q.cek=c0?(c?kumeOrtusme(c0,c):0):null;q.top=t0?nmi(t0,o.topluluk(H)):null;return q};
  const oz=L=>{const v=L.filter(x=>x!=null&&isFinite(x)).sort((a,b)=>a-b);return v.length?{ort:ortala(v),alt:v[Math.floor(.05*(v.length-1))]}:null};
  const toplaS=Q=>({rho:Object.fromEntries(olc.map(k=>[k,oz(Q.map(q=>q.rho[k]))])),ust:Object.fromEntries(olc.map(k=>[k,oz(Q.map(q=>q.ust[k]))])),cek:oz(Q.map(q=>q.cek)),top:oz(Q.map(q=>q.top))});
  const rastgele=[];let siklik=null,is_=0;const ES=G.agirlikli?SAGLAM_ESIK:[],ik=SAGLAM_ORAN.length*R+ES.length;
  for(const oran of SAGLAM_ORAN){const sil=Math.max(1,Math.round(oran*m)),Q=[];const say=c0?new Float64Array(n):null;
    for(let k=0;k<R;k++){const ix=Array.from({length:m},(_,i)=>i);for(let i=0;i<sil;i++){const j=i+Math.floor(r()*(m-i));[ix[i],ix[j]]=[ix[j],ix[i]]}const q=bir(bagAltAgi(G,ix.slice(sil).sort((a,b)=>a-b)));Q.push(q);if(say&&q.c)for(let i=0;i<n;i++)if(q.c[i]===1)say[i]++;is_++;if(o.ilerleme){o.ilerleme(is_/ik);await bekle()}}
    rastgele.push({oran,silinen:sil,...toplaS(Q)});if(oran===.1&&say)siklik=[...say].map(x=>x/R)}
  const esik=[];let son=0;const W=G.E.map(e=>e.w).sort((a,b)=>a-b);for(const oran of ES){const e=W[Math.min(m-1,Math.floor(oran*m))];const ix=G.E.map((x,i)=>i).filter(i=>G.E[i].w>=e);is_++;if(o.ilerleme){o.ilerleme(is_/ik);await bekle()}if(ix.length===m||m-ix.length===son||ix.length<5)continue;son=m-ix.length;const q=bir(bagAltAgi(G,ix));esik.push({oran:son/m,esik:e,silinen:son,rho:q.rho,ust:q.ust,cek:q.cek,top:q.top})}
  return {R,n,m,K,olc,rastgele,esik,cekirdek:c0,siklik}}
