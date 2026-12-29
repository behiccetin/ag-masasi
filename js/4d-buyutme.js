/* ====================== BÜYÜTME KUTULARI ======================
   Kullanıcı çizimde sıkışık bir yeri dörtgen içine alır; o yer aynı şeklin altında büyütülmüş olarak yeniden çizilir.
   gorsel.kutu = {bicim, ana:{harf,baslik}, liste:[{id, yer, harf, baslik, b | r+anahtar, uye}]}
   Haritada dörtgen izdüşüm biriminde (b) saklanır: ilişki ya da yıl değişince aynı coğrafi yer kalır.
   Öteki yerleşimlerde aynı yerleşimde dörtgenin kendisi (r), düğümler yeniden dizilince içindeki düğümler (uye) esas alınır.
   harf ve baslik alanı yoksa otomatiktir. Daire ve bağ ölçeği bütün bölümlerde aynıdır; yalnız aradaki uzaklık büyür. */
const KUTU_EN=3,KUTU_BICIM=['(a)','a)','a','(A)','A)','A','(1)','1',''],KUTU_ORAN=[.62,2.8];
const kutuYer=(g=P().gorsel)=>{if(g.yerlesim!=='harita')return g.yerlesim;const h=g.harita;return ['harita',h.tur,h.tur==='kita'?h.kita:h.tur==='bolge'?h.ulke:h.tur==='koord'?h.enlem+'/'+h.boylam:h.tur==='ozel'?(h.geoAlan||'')+(h.geo?(h.geo.features||[]).length:0):''].join(':')};
const kutuListe=(p=P())=>{const K=p.gorsel.kutu;if(!K)return [];const y=kutuYer(p.gorsel);return K.liste.filter(k=>k.yer===y)};
function kutuHarf(no,bicim){if(!bicim)return '';const h=String.fromCharCode(97+no);return bicim.replace(/a/,h).replace(/A/,h.toUpperCase()).replace(/1/,no+1)}
/* dörtgen çok ince uzunsa ortası sabit kalarak genişletilir: büyütülmüş hali okunabilir bir panel olsun */
function kutuOran([x0,y0,x1,y1]){let w=x1-x0,h=y1-y0;const cx=(x0+x1)/2,cy=(y0+y1)/2;if(w/h<KUTU_ORAN[0])w=h*KUTU_ORAN[0];else if(w/h>KUTU_ORAN[1])h=w/KUTU_ORAN[1];return [cx-w/2,cy-h/2,cx+w/2,cy+h/2]}
/* çizim koordinatlarındaki dörtgen; düğümler dağıldıysa null */
function kutuDort(k,Y,G){if(k.b){if(!Y.olc)return null;const [o,ox,oy]=Y.olc;return kutuOran([k.b[0]*o+ox,k.b[1]*o+oy,k.b[2]*o+ox,k.b[3]*o+oy])}
  if(k.r&&k.anahtar===GORUNUM.anahtar)return kutuOran(k.r);const S1=new Set(k.uye||[]),ix=[];G.ids.forEach((id,i)=>{if(S1.has(id))ix.push(i)});if(!ix.length)return null;
  const x=ix.map(i=>Y.x[i]),y=ix.map(i=>Y.y[i]);const r=kutuOran([Math.min(...x)-28,Math.min(...y)-28,Math.max(...x)+28,Math.max(...y)+28]);
  const X0=Math.min(...Y.x),X1=Math.max(...Y.x),Y0=Math.min(...Y.y),Y1=Math.max(...Y.y);return (r[2]-r[0])*(r[3]-r[1])>.5*(X1-X0)*(Y1-Y0)?null:r}
/* kutunun içindeki düğümler: haritada gerçek coğrafi yere (elle taşındıysa taşındığı yere), öteki yerleşimlerde çizimdeki yere göre */
function kutuUye(r,Y){const X=Y.hx||Y.x,Z=Y.hy||Y.y,o=new Set();for(let i=0;i<X.length;i++)if(X[i]!=null&&X[i]>=r[0]&&X[i]<=r[2]&&Z[i]>=r[1]&&Z[i]<=r[3])o.add(i);return o}
/* panellerin yeri: aynı yükseklikte, yan yana; genişlikler dörtgenlerin oranına göre */
function kutuPanel(L,enH=0){const n=L.length,ar=20,a=L.map(k=>(k.r[2]-k.r[0])/(k.r[3]-k.r[1])),ta=a.reduce((x,y)=>x+y,0),yer=CW-40-ar*(n-1);const h=Math.min(enH||(n===1?520:430),yer/ta);
  let x=(CW-(h*ta+ar*(n-1)))/2;return a.map((o,i)=>{const w=h*o,p={x,w,h,oran:w/(L[i].r[2]-L[i].r[0])};x+=w+ar;return p})}
function kutuSatir(m,gen,px){const o=[];let s='';for(const k of m.split(/\s+/)){const d=s?s+' '+k:k;if(s&&yaziGen(d,px,1)>gen){o.push(s);s=k}else s=d}o.push(s);return o}

/* ---------- Otomatik başlık ---------- */
const BOLGE_UYE={kuzeyAfrika:'DZA EGY LBY MAR TUN SDN ESH',batiAsya:'TUR CYP CYN SYR LBN ISR PSE JOR IRQ SAU YEM OMN ARE QAT BHR KWT GEO ARM AZE',ortaAsya:'KAZ UZB TKM KGZ TJK',guneyAsya:'AFG BGD BTN IND IRN MDV NPL PAK LKA KAS',
  doguAsya:'CHN HKG MAC JPN KOR PRK MNG TWN',guneydoguAsya:'BRN KHM IDN LAO MYS MMR PHL SGP THA TLS VNM',kuzeyAmerika:'USA CAN GRL BMU SPM',ortaAmerika:'MEX BLZ CRI SLV GTM HND NIC PAN',sahraAlti:'MUS SYC'};
const BOLGE_IX=new Map(Object.entries(BOLGE_UYE).flatMap(([b,s])=>s.split(' ').map(a=>[a,b])));
const BOLGE_KITA={Europe:'avrupa',Africa:'sahraAlti','South America':'guneyAmerika','North America':'karayipler',Oceania:'okyanusya'};
const ulkeBolge=a3=>BOLGE_IX.get(a3)||(COG.ulke&&COG.ulke.get(a3)?BOLGE_KITA[COG.ulke.get(a3).k]:null)||null;
/* son sözcük ortaksa bir kez yazılır: "Güney, Güneydoğu ve Doğu Asya" */
const kutuBirles=L=>{const w=L.map(x=>x.split(' ')),o=w[0]&&w[0][w[0].length-1];if(L.length>1&&w.every(x=>x.length>1&&x[x.length-1]===o))L=L.map((x,i)=>i<L.length-1?x.slice(0,-o.length-1):x);return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' '+t('andWord')+' '+L[L.length-1]};
function kutuOtoBaslik(uye,G,deger,RG){const ix=[...uye];if(!ix.length)return '';const g=P().gorsel,en=ix.reduce((a,b)=>deger[b]>deger[a]?b:a);if(ix.length===1)return G.ad[en];
  if(g.yerlesim==='harita'){if(['dunya','kita','koord'].includes(g.harita.tur)){const es=g.harita.eslesme,say=new Map();let n=0;ix.forEach(i=>{const a3=ulkeBul(es&&es!=='ad'?P().dugumler[i].oz[es.slice(3)]:G.ad[i]),b=a3&&ulkeBolge(a3);if(b){say.set(b,(say.get(b)||0)+1);n++}});
      if(n>=ix.length*.6){const L=[];let top=0;for(const [b,c] of [...say].sort((a,b)=>b[1]-a[1])){if(top>=n*.85||L.length===3)break;L.push(tAlt('bolgeAd',b));top+=c}return kutuBirles(L)}}}
  else if(RG&&!RG.sirali){const say=new Map();ix.forEach(i=>{const x=RG.grup[i];if(x!=null&&x!=='')say.set(x,(say.get(x)||0)+1)});const L=[];let top=0;for(const [b,c] of [...say].sort((a,b)=>b[1]-a[1]).slice(0,2)){if(top>=ix.length*.8)break;L.push(RG.ad?RG.ad(b):String(b));top+=c}if(L.length&&top>=ix.length*.8)return kutuBirles(L)}
  return t('boxAround',G.ad[en])}
function kutuAnaOto(){const g=P().gorsel,h=g.harita;if(g.yerlesim!=='harita'||!COG.d)return t('wholeNetwork');if(h.tur==='dunya')return t('worldTitle');if(h.tur==='kita')return t('kita_'+h.kita.replace(' ','_'));
  if(h.tur==='bolge'){const u=COG.ulke.get(h.ulke);return u?(S.dil==='tr'?u.tr:u.en):t('wholeNetwork')}return t('wholeNetwork')}
/* çizime verilecek bilgi: görünen kutular, harfleri, başlıkları, üyeleri ve panel yerleri; kutu yoksa null */
function kutuCizim(Y=GORUNUM.konum,G=agG()){const K=P().gorsel.kutu;if(!K||!Y||!G)return null;const dagilan=[],L=[];let deger=null,RG;
  for(const k of kutuListe()){const r=kutuDort(k,Y,G);if(!r){dagilan.push(k.id);continue}deger=deger||boyutDeger();if(RG===undefined)RG=renkGrubu();const uye=kutuUye(r,Y);const oto=kutuOtoBaslik(uye,G,deger,RG);
    L.push({id:k.id,r,uye,otoHarf:kutuHarf(L.length+1,K.bicim),harf:k.harf??kutuHarf(L.length+1,K.bicim),oto,baslik:k.baslik??oto})}
  if(!L.length&&!dagilan.length)return null;kutuPanel(L).forEach((p,i)=>L[i].p=p);const ao=kutuAnaOto(),ah=kutuHarf(0,K.bicim);
  return {liste:L,dagilan,ana:{otoHarf:ah,harf:K.ana.harf??ah,oto:ao,baslik:K.ana.baslik??ao}}}

/* ---------- Değişiklikler ---------- */
function kutuYaz(k,r,Y,G){if(Y.olc){const [o,ox,oy]=Y.olc;k.b=[(r[0]-ox)/o,(r[1]-oy)/o,(r[2]-ox)/o,(r[3]-oy)/o]}else{k.r=r.map(v=>+v.toFixed(1));k.anahtar=GORUNUM.anahtar;k.uye=[...kutuUye(r,Y)].map(i=>G.ids[i])}}
/* dönüş: hata anahtarı ya da null */
function kutuDene(r,digerleri=[]){const Y=GORUNUM.konum;if(r[2]-r[0]<18||r[3]-r[1]<18)return 'boxTooSmall';const q=kutuOran(r);if(!kutuUye(q,Y).size)return 'boxEmpty';
  const p=kutuPanel([...digerleri.map(x=>({r:x.r})),{r:q}]);return p[p.length-1].oran<1.2?'boxTooBig':null}
function kutuDuzelt(g,ids){const K=g.kutu;if(!K||typeof K!=='object'||!Array.isArray(K.liste)){delete g.kutu;return}
  const dort=a=>Array.isArray(a)&&a.length===4&&a.every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e5)&&a[2]>a[0]&&a[3]>a[1]?a.slice():null;const yazi=(o,x)=>{for(const [a,u] of [['harf',24],['baslik',160]])if(x&&typeof x[a]==='string')o[a]=x[a].slice(0,u);return o};
  const say={},L=[];for(const x of K.liste){if(!x||typeof x.yer!=='string')continue;const o=yazi({id:uid(),yer:x.yer},x);const b=dort(x.b),r=dort(x.r);if(b)o.b=b;else if(r){o.r=r;o.anahtar=String(x.anahtar||'');o.uye=(Array.isArray(x.uye)?x.uye.map(String):[]).filter(i=>ids.has(i))}else continue;
    if(typeof x.id==='string'&&/^[\w-]{1,40}$/.test(x.id)&&!L.some(z=>z.id===x.id))o.id=x.id;say[o.yer]=(say[o.yer]||0)+1;if(say[o.yer]<=KUTU_EN)L.push(o)}
  if(!L.length)delete g.kutu;else g.kutu={bicim:KUTU_BICIM.includes(K.bicim)?K.bicim:'(a)',ana:yazi({},K.ana),liste:L}}

/* ---------- Çizim: ana çizimdeki çerçeve ve alttaki paneller ---------- */
const kutuEtk=k=>k.harf||k.baslik;
const kutuEtiketYeri=(BK,st)=>BK.liste.map(k=>({x0:k.r[0],y0:k.r[1]-st.etPx*1.5,x1:k.r[0]+yaziGen(kutuEtk(k),st.etPx+2,1)+6,y1:k.r[1]+1}));
/* ekranda kutunun ve büyütülmüş bölümün sağ üstündeki silme düğmesi; dışa aktarılan çizimde yoktur */
const kutuSilDugme=(id,x,y,st)=>`<g class="bks" data-ksil="${esc(id)}" role="button" aria-label="${esc(t('boxRemove'))}"><title>${esc(t('boxRemove'))}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8.5" fill="${st.zemin}" stroke="${st.yazi}" stroke-width="1.2"/><path d="M${(x-3.2).toFixed(1)},${(y-3.2).toFixed(1)}l6.4,6.4m0,-6.4l-6.4,6.4" stroke="${st.yazi}" stroke-width="1.8" stroke-linecap="round" fill="none"/></g>`;
function kutuCerceve(BK,st,canli){return BK.liste.map(k=>{const [x0,y0,x1,y1]=k.r.map(v=>+v.toFixed(1)),d=`x="${x0}" y="${y0}" width="${(x1-x0).toFixed(1)}" height="${(y1-y0).toFixed(1)}"`;
  return `<g class="bk"${canli?` data-kut="${esc(k.id)}"`:''}><rect ${d}${canli?' class="bkc"':''} fill="none" stroke="${st.yazi}" stroke-opacity=".75" stroke-width="1.2"/>${canli?`<rect ${d} class="bkt" data-kt="tasi" fill="none" stroke="#000" stroke-opacity="0" stroke-width="12" pointer-events="stroke"/>`:''}<text${canli?' class="bkt" data-kt="tasi"':''} x="${x0+1}" y="${(y0-5).toFixed(1)}" font-size="${st.etPx+2}" font-weight="700" fill="${st.yazi}" stroke="${st.zemin}" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${esc(kutuEtk(k))}</text>${canli?[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([x,y],z)=>`<rect class="bkk" data-kt="${z}" x="${x-4.5}" y="${y-4.5}" width="9" height="9" rx="2" fill="${st.zemin}" stroke="${st.yazi}" stroke-width="1.2"/>`).join('')+kutuSilDugme(k.id,x1-10,y0-13,st):''}</g>`}).join('')}
function kutuBirlestir({G,P,deger,grup,o,st,rad,on,kutu,govde,gizli,acik}){const BK=o.kutu,cik={};let lej=acik?acik({...o,altBilgi:null},cik):'';
  /* ana çizimin üstünde ve altında kalan boşluk alınır; düğüm sürüklenirken ölçüler sabit tutulur */
  const T=[...kutu.map(b=>b.y0),...P.y.map((v,i)=>v-rad[i]),...BK.liste.map(k=>k.r[1]-20)],A=[...kutu.map(b=>b.y1),...P.y.map((v,i)=>v+rad[i]),...BK.liste.map(k=>k.r[3]+5)];if(P.sinir){T.push(P.sinir[0]);A.push(P.sinir[1])}
  const dy=o.sabit?o.sabit.dy:Math.max(0,Math.min(...T)-52),anaH=o.sabit?o.sabit.anaH:Math.max(Math.max(...A)-dy+14,(cik.y||0)+4);if(acik&&o.harita)lej=acik({...o,altBilgi:null,anaH},{});
  const canli=!!o.kenarTik,yz=(x,y,m,px,ek='')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${px}" font-weight="700" fill="${st.yazi}"${ek}>${esc(m)}</text>`;const bir=k=>[k.harf,k.baslik].filter(Boolean).join(' ');
  const satir=BK.liste.map(k=>kutuSatir(bir(k),k.p.w,15)),ns=Math.max(...satir.map(L=>L.length)),py=anaH+10+ns*19,ph=BK.liste[0].p.h,H=Math.ceil(py+ph+(o.altBilgi?30:14));
  let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CW} ${H}" width="${CW}" height="${H}" font-family="Ag Metin, Helvetica, Arial, sans-serif"><rect width="${CW}" height="${H}" fill="${st.zemin}"/>`;
  s+=`<clipPath id="${on}ana"><rect x="0" y="0" width="${CW}" height="${anaH.toFixed(1)}"/></clipPath><g clip-path="url(#${on}ana)"><g transform="translate(0,${(-dy).toFixed(1)})">${govde}</g></g>`+yz(20,30,bir(BK.ana),17,canli?' class="bkb" data-kut="ana"':'')+lej;
  BK.liste.forEach((k,z)=>{const {x,w,h,oran}=k.p,X=v=>(v-k.r[0])*oran+x,Z=v=>(v-k.r[1])*oran+py,ham=P.hx||P.x,hamy=P.hy||P.y,ix=[...k.uye];const Q={x:ham.map(v=>v==null?null:X(v)),y:hamy.map(v=>v==null?null:Z(v))};
    /* panelde üst üste binenler açılır, daireler çerçevenin içinde kalır */const r=ix.map(i=>rad[i]),V={x:ix.map(i=>Q.x[i]),y:ix.map(i=>Q.y[i])};const ici=()=>ix.forEach((_,q)=>{V.x[q]=Math.max(x+r[q]+3,Math.min(x+w-r[q]-3,V.x[q]));V.y[q]=Math.max(py+r[q]+3,Math.min(py+h-r[q]-3,V.y[q]))});
    for(let t=0;t<4;t++){ici();if(ix.length)cakismaGider(V,r,{x0:x+3,y0:py+3,x1:x+w-3,y1:py+h-3},P.hx?2:0)}ici();ix.forEach((i,q)=>{Q.x[i]=V.x[q];Q.y[i]=V.y[q]});
    const D=agSvg(G,Q,deger,grup,{...o,kutu:null,baslik:null,kenarTik:false,etiket:G.n,ic:{uye:k.uye,x0:x,y0:py,x1:x+w,y1:py+h,harita:o.harita?s2=>haritaKullan('#'+on+'hy',s2,1.1/oran,` transform="translate(${X(0).toFixed(2)},${Z(0).toFixed(2)}) scale(${oran.toFixed(4)})"`):null}});gizli+=D.gizliEtiket;k.gizli=D.gizliEtiket;
    const d=`x="${x.toFixed(1)}" y="${py.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"`;s+=`<clipPath id="${on}p${z}"><rect ${d}/></clipPath><g class="ic" clip-path="url(#${on}p${z})">${D.svg}</g><rect ${d}${canli?` class="bkc" data-pk="${esc(k.id)}"`:''} fill="none" stroke="${st.yazi}" stroke-opacity=".75" stroke-width="1.2"/>`;
    satir[z].forEach((m,q)=>{s+=yz(x,py-8-(satir[z].length-1-q)*19,m,15,canli?` class="bkb" data-kut="${esc(k.id)}"`:'')});if(canli)s+=kutuSilDugme(k.id,x+w-9,py-12,st)});
  if(o.altBilgi)s+=`<text x="20" y="${H-10}" fill="${st.soluk}" font-size="10.5">${esc(o.altBilgi)}</text>`;
  return {svg:s+'</svg>',gizliEtiket:gizli,rad,olcu:{dy,anaH}}}
