/* ====================== ÇEKİRDEK-ÇEVRE PROFİLİ: rastgele yürüyüş ======================
   Della Rossa, Dercole ve Piccardi (2013), Scientific Reports 3, 1467. Bağların yönünü ve ağırlığını kullanır.
   Yürüyüşçü i düğümünden j düğümüne m_ij = w_ij / Σ_h w_ih olasılığıyla geçer; π durağan dağılımdır (π = πM).
   S kümesinin kalıcılık olasılığı: α_S = Σ_{i,j∈S} π_i m_ij / Σ_{i∈S} π_i.
   Profil: en düşük güçlü düğümden başlanır, her adımda α'yı en az artıran düğüm eklenir (eşitlikte en düşük güçlü olan,
   o da eşitse rastgele). Düğümün çekirdekliği, eklendiği adımdaki α_k'dır.
   Merkezileşme: C = 1 - 2/(n-2) Σ_{k=1}^{n-1} α_k (yıldız ağda 1, tam ağda 0).
   Yöntem güçlü bağlı ağ ister. Ağ yönlü ve güçlü bağlı değilse iki seçenek vardır (makalede yoktur, aracın uyarlamasıdır):
     'hepsi': yürüyüşçü τ olasılıkla başka bir düğüme atlar (çıkışı olmayan düğümden hep atlar, kendine atlama yoktur). Atlama yalnız π'yi
       bulmak için kullanılır, α'ya katılmaz: α_S = Σ_{i,j∈S} π_i (1-τ_i) m_ij / Σ_{i∈S} π_i (1-τ_i), m_ij yalnız gerçek bağlardan.
       1.4.0-1.4.2 atlamayı α'ya da katıyordu; ağın merkezi, çıkışı olmayan bir düğümden sonra ikinci sırada çevreye alınabiliyordu.
     'guclu': yalnız en büyük güçlü bağlı parça kullanılır.
   Yalnız düğümler hesaba katılmaz. */
const CY_TAU=0.15;
/* en büyük güçlü bağlı parça (Kosaraju, yinelemeli): düğüm dizini listesi */
function enBuyukGuclu(G){const n=G.n,gor=new Uint8Array(n),bit=[];
  for(let s=0;s<n;s++){if(gor[s])continue;const Y=[[s,0]];gor[s]=1;while(Y.length){const u=Y[Y.length-1],L=G.out[u[0]];if(u[1]<L.length){const w=L[u[1]++][0];if(!gor[w]){gor[w]=1;Y.push([w,0])}}else{bit.push(u[0]);Y.pop()}}}
  const al=new Uint8Array(n);let en=[];for(let k=n-1;k>=0;k--){const s=bit[k];if(al[s])continue;const P2=[s];al[s]=1;for(let q=0;q<P2.length;q++)for(const [w] of G.inn[P2[q]])if(!al[w]){al[w]=1;P2.push(w)}if(P2.length>en.length)en=P2}
  return en.sort((a,b)=>a-b)}
/* durağan dağılım. ta[i]: atlama olasılığı (0 ise yalnız bağlar). Küçük ağda GTH yok etmesi (kesin), büyükte tembel güç yinelemesi. */
function cyDuragan(N,out,so,ta){const c=N>1?1/(N-1):0;
  if(N<=300){const A=Array.from({length:N},(_,i)=>{const r=new Float64Array(N);if(ta[i])for(let j=0;j<N;j++)if(j!==i)r[j]=ta[i]*c;if(so[i])for(const [j,w] of out[i])r[j]+=(1-ta[i])*w/so[i];return r});
    for(let k=N-1;k>0;k--){let s=0;for(let j=0;j<k;j++)s+=A[k][j];if(!(s>0))return null;for(let i=0;i<k;i++){const f=A[i][k]/=s;if(f)for(let j=0;j<k;j++)A[i][j]+=f*A[k][j]}}
    const p=new Float64Array(N);p[0]=1;let T=1;for(let k=1;k<N;k++){let s=0;for(let i=0;i<k;i++)s+=p[i]*A[i][k];p[k]=s;T+=s}for(let i=0;i<N;i++)p[i]/=T;return p}
  let p=new Float64Array(N).fill(1/N);
  for(let it=0;it<50000;it++){const q=new Float64Array(N);let tel=0;for(let i=0;i<N;i++){const a=p[i]*ta[i]*c;tel+=a;q[i]-=a;if(so[i]){const f=(1-ta[i])*p[i]/so[i];if(f)for(const [j,w] of out[i])q[j]+=f*w}}
    let T=0,fark=0;for(let i=0;i<N;i++){q[i]=.5*(q[i]+tel)+.5*p[i];T+=q[i]}for(let i=0;i<N;i++){q[i]/=T;fark+=Math.abs(q[i]-p[i])}p=q;if(fark<1e-14)break}
  return p}
/* tek profil: ekleme sırası ve α değerleri */
function cyProfil(H,r){const {N,out,inn,so,ta,pi,guc}=H;const bag=new Float64Array(N),ic=new Uint8Array(N),sira=[],alfa=[];let pay=0,kut=0;
  for(let k=0;k<N;k++){let en=Infinity;const deg=new Float64Array(N);
    if(k)for(let h=0;h<N;h++){if(ic[h])continue;const y=pay+bag[h],v=y>0?y/(kut+pi[h]*(1-ta[h])):0;deg[h]=v;if(v<en)en=v}
    else en=0;
    let gm=Infinity,A=[];for(let h=0;h<N;h++){if(ic[h]||deg[h]>en+1e-12)continue;const d=guc[h]-gm;if(d<-1e-9*Math.max(1,guc[h])){gm=guc[h];A=[h]}else if(d<=1e-9*Math.max(1,guc[h]))A.push(h)}
    const s=A.length>1?A[Math.floor(r()*A.length)]:A[0];
    if(k)pay+=bag[s];kut+=pi[s]*(1-ta[s]);ic[s]=1;sira.push(s);alfa.push(k&&pay>0?Math.min(1,pay/kut):0);
    if(so[s]){const f=pi[s]*(1-ta[s])/so[s];for(const [j,w] of out[s])if(!ic[j])bag[j]+=f*w}
    for(const [i,w] of inn[s])if(!ic[i])bag[i]+=pi[i]*(1-ta[i])*w/so[i]}
  let top=0;for(let k=0;k<N-1;k++)top+=alfa[k];return {sira,alfa,C:1-2*top/(N-2)}}
function cekirdekYuruyus(G,o={}){const esik=o.alfa??0.5,r=prng(o.tohum??47);let uye=[];for(let i=0;i<G.n;i++)if(G.U[i].length)uye.push(i);const yalniz=G.n-uye.length;if(uye.length<4)return null;
  /* güçlü bağlılık yalnız yönlü ağda sorulur; yönsüz ağda durağan dağılım güçle orantılıdır */
  let guclu=true,kapsam=null,tau=0;const gb=G.yonlu?enBuyukGuclu(G):null;
  if(gb&&gb.length<uye.length){guclu=false;kapsam=o.kapsam==='guclu'&&gb.length>=4?'guclu':'hepsi';if(kapsam==='guclu')uye=gb;else tau=o.tau??CY_TAU}
  const N=uye.length,yer=new Int32Array(G.n).fill(-1);uye.forEach((u,k)=>yer[u]=k);const al=L=>uye.map(u=>L[u].filter(([j])=>yer[j]>=0).map(([j,w])=>[yer[j],w]));
  const out=al(G.out),inn=al(G.inn),so=out.map(L=>topla(L.map(x=>x[1]))),si=inn.map(L=>topla(L.map(x=>x[1])));const guc=G.yonlu?so.map((x,i)=>x+si[i]):so;
  const ta=so.map(x=>tau?(x>0?tau:1):0);let pi;if(!G.yonlu){const W=topla(so);pi=Float64Array.from(so,x=>x/W)}else pi=cyDuragan(N,out,so,ta);if(!pi)return null;
  const H={N,out,inn,so,ta,pi,guc};const R=o.tekrar??(N<=300?20:N<=1000?5:1);let ana=null;const Cs=[];for(let k=0;k<R;k++){const z=cyProfil(H,r);if(!ana)ana=z;Cs.push(z.C)}
  const deger=new Array(G.n).fill(null),cek=new Array(G.n).fill(null);ana.sira.forEach((s,k)=>{deger[uye[s]]=ana.alfa[k];cek[uye[s]]=ana.alfa[k]>esik?1:0});const nc=cek.filter(x=>x===1).length;
  /* atlamalı hesapta denetim: en çok ziyaret edilen düğümlerden (ilk 5, küçük ağda düğümlerin onda biri) sıralamanın alt yarısında kalanlar */
  const suphe=[];if(tau){const y=new Int32Array(N);ana.sira.forEach((s,k)=>y[s]=k);[...ana.sira].sort((a,b)=>pi[b]-pi[a]).slice(0,Math.min(5,Math.max(1,Math.floor(N/10)))).forEach(s=>{if(y[s]<Math.floor(N/2))suphe.push(uye[s])})}
  /* blok yoğunlukları ve ağırlık payları: satır kaynak, sütun hedef */const say={cc:0,cp:0,pc:0,pp:0},ag={cc:0,cp:0,pc:0,pp:0};let W=0;
  for(const e of G.E){const a=cek[e.s],b=cek[e.t];if(a==null||b==null)continue;const t=G.yonlu||a===b?(a?'c':'p')+(b?'c':'p'):'cp';say[t]++;ag[t]+=e.w;W+=e.w}
  const np=N-nc,Y={cc:nc*(nc-1),cp:nc*np,pc:nc*np,pp:np*(np-1)};if(!G.yonlu){Y.cc/=2;Y.pp/=2;say.pc=say.cp;ag.pc=ag.cp}const yog={},payi={};for(const k of ['cc','cp','pc','pp']){yog[k]=Y[k]?say[k]/Y[k]:null;payi[k]=W?ag[k]/W:null}
  return {yontem:'yuruyus',cekirdek:cek,deger,C:ana.C,Caralik:[Math.min(...Cs),Math.max(...Cs)],tekrar:R,profil:ana.alfa,sira:ana.sira.map(s=>uye[s]),nc,N,p0:ana.alfa.filter(a=>a<=1e-12).length,yogunluk:yog,pay:payi,esik,guclu,kapsam,tau,suphe,yalniz,disarida:G.n-N,yonlu:G.yonlu,agirlikli:G.agirlikli}}
