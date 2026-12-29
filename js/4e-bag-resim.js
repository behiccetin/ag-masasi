/* ====================== ÇOK BAĞLI AĞLARDA AKICI GÖRÜNTÜ ======================
   Binlerce bağ ekranda tek tek SVG öğesi olursa her harekette hepsi yeniden boyanır. Bağ sayısı BAG_RESIM_ESIK'i geçince ekrandaki bağlar
   aynı yollardan, ekran çözünürlüğünde, dilim dilim bir resme çizilir ve SVG'de bağların yerine konur. Oklar, renkler, kalınlıklar aynıdır.
   Yakınlaşınca resim o yakınlıkta yeniden çizilir. Dışa aktarılan çizimler bu yolu kullanmaz, her zaman tam SVG'dir.
   Vurgulanan, seçilen ve taşınan bağlar resmin üstünde gerçek SVG yolu olarak durur.
   Bölüm (B): agSvg'nin her çağrısı (ana çizim ve büyütme panelleri) bir bölümdür: {L:[[bağ no, svg metni]], hit, kose} */
const BAG_RESIM_ESIK=1500;
const BR={acik:false,B:[],D:[],no:0,mesgul:false,bekle:false,z:0,haric:null,gecici:null,vur:null,vz:0};
/* svg metnindeki yolları olduğu gibi tuval yoluna çevirir */
function bagResimCozumle(m){const o=[],R=/<path class="e" data-k="(\d+)" d="([^"]*)"([^>]*)\/>/g;let x;const A=(s,a)=>{const i=s.indexOf(' '+a+'="');if(i<0)return null;const b=i+a.length+3;return s.slice(b,s.indexOf('"',b))};
  while((x=R.exec(m))){const s=x[3],f=A(s,'fill'),c=A(s,'stroke');o.push({k:+x[1],p:new Path2D(x[2]),f:f&&f!=='none'?f:null,fo:+(A(s,'fill-opacity')??1),c:c&&c!=='none'?c:null,so:+(A(s,'stroke-opacity')??1),g:+(A(s,'stroke-width')??1),u:A(s,'stroke-linecap')||'butt',j:A(s,'stroke-linejoin')||'miter',d:(A(s,'stroke-dasharray')||'').split(' ').filter(Boolean).map(Number)})}return o}
/* sayfa donmasın diye en çok 10 ms'lik dilimlerle çizilir; gecerli() yanlış dönerse yarıda bırakılır */
const bagNefes=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
async function bagResimAl(is,gecerli){const b=BR.B[is.z];if(!b.yol){const Y=[];let t0=performance.now();for(let i=0;i<b.L.length;i+=200){Y.push(...bagResimCozumle(b.L.slice(i,i+200).map(x=>x[1]).join('')));if(performance.now()-t0>10){await bagNefes();if(!gecerli())return null;t0=performance.now()}}b.yol=Y}
  const c=document.createElement('canvas');c.width=is.w;c.height=is.h;const x=c.getContext('2d');x.setTransform(...is.T);const H=is.haric?new Set(is.haric):null;let t0=performance.now(),say=0;
  for(const e of b.yol){if(H&&H.has(e.k))continue;if(e.f){x.globalAlpha=e.fo;x.fillStyle=e.f;x.fill(e.p)}if(e.c){x.globalAlpha=e.so;x.strokeStyle=e.c;x.lineWidth=e.g;x.lineCap=e.u;x.lineJoin=e.j;x.setLineDash(e.d);x.stroke(e.p)}
    if(++say%50===0&&performance.now()-t0>10){await bagNefes();if(!gecerli())return null;t0=performance.now()}}
  return new Promise(r=>c.toBlob(r))}
/* bölümün ekranda görünen yeri: istemci pikseli olarak dörtgen ve yerel koordinattan ekrana dönüşüm */
function bagYer(z,taban){const svg=$('#tuval svg'),g=svg&&svg.querySelector(`.bi[data-z="${z}"]`);if(!g)return null;let M=g.getScreenCTM();if(!M||!M.a)return null;const V=svg.getScreenCTM(),s=svg.getBoundingClientRect(),b=BR.B[z];let r;
  if(b.kose){const [x0,y0,x1,y1]=b.kose;r=[M.a*x0+M.e,M.d*y0+M.f,M.a*x1+M.e,M.d*y1+M.f]}
  else if(taban){const k=V.a;M={a:k,d:k,e:V.e,f:V.f};r=[k*-.25*CW+V.e,k*-.25*CH+V.f,k*1.25*CW+V.e,k*1.25*CH+V.f]}
  else{r=[s.left,s.top,s.right,s.bottom];if(AGSVG.olcu)r[3]=Math.min(r[3],V.d*AGSVG.olcu.anaH+V.f)}
  return {M,r}}
function bagIs(z,taban){const Q=bagYer(z,taban);if(!Q)return null;let [a,b,c,d]=Q.r;const oy=window.devicePixelRatio||1,sb_=$('#tuval svg').getBoundingClientRect(),yv=v=>Math.round(v*oy)/oy-v;/* tarayıcı SVG'nin köşesini tam piksele oturtur: resim de aynı yere otursun */const M={a:Q.M.a,d:Q.M.d,e:Q.M.e+yv(sb_.left),f:Q.M.f+yv(sb_.top)};if(c-a<2||d-b<2)return null;let o=Math.min(3,window.devicePixelRatio||1);if(!BR.B[z].kose&&!taban){const px=(c-a)*.25,py=(d-b)*.25;a-=px;c+=px;b-=py;d+=py}
  a=Math.floor(a);b=Math.floor(b);c=Math.ceil(c);d=Math.ceil(d);const al=(c-a)*(d-b);if(al*o*o>16e6)o=Math.sqrt(16e6/al);if(taban)o=Math.min(o,1.5);
  return {is:{z,w:Math.ceil((c-a)*o),h:Math.ceil((d-b)*o),T:[M.a*o,0,0,M.d*o,(M.e-a)*o,(M.f-b)*o],haric:BR.haric},kutu:[(a-M.e)/M.a,(b-M.f)/M.d,Math.ceil((c-a)*o)/o/M.a,Math.ceil((d-b)*o)/o/M.d]}}
function bagSil(im){if(im){const h=im.getAttribute('href');im.remove();URL.revokeObjectURL(h)}}
/* şimdiki resim görünen yeri kaplamıyorsa (hızlı uzaklaşma) o an için bütün ağı gösteren taban resmi görünür: ekranda boşluk kalmaz */
function bagGoster(z){const d=BR.D[z];if(!d||!d.im)return;let kap=true;if(d.tb){const Q=bagYer(z);if(Q){const {M,r}=Q,[x,y,w,h]=d.kutu;kap=(r[0]-M.e)/M.a>=x-1&&(r[1]-M.f)/M.d>=y-1&&(r[2]-M.e)/M.a<=x+w+1&&(r[3]-M.f)/M.d<=y+h+1}}d.im.style.display=kap?'':'none';if(d.tb)d.tb.style.display=kap?'none':''}
/* resimleri sırayla yeniler; yeni istek gelirse eskisini bırakıp baştan başlar */
async function bagYenile(){if(!BR.acik)return;if(BR.mesgul){BR.bekle=true;return}BR.mesgul=true;try{do{BR.bekle=false;const no=BR.no,isler=BR.B.map((_,z)=>[z,false]);if(GORUNUM.donusum.k>1.05&&BR.haric==null&&BR.B.length&&!(BR.D[0]&&BR.D[0].tbNo===no))isler.push([0,true]);
      for(const [z,taban] of isler){const J=bagIs(z,taban);if(!J)continue;const haric=BR.haric,blob=await bagResimAl(J.is,()=>BR.no===no&&BR.haric===haric);if(BR.no!==no||BR.haric!==haric){BR.bekle=BR.bekle||BR.no!==no&&!BR.z;if(BR.haric!==haric)BR.bekle=true;break}if(!blob)continue;
        const u=URL.createObjectURL(blob),im=document.createElementNS('http://www.w3.org/2000/svg','image');['x','y','width','height'].forEach((n,i)=>im.setAttribute(n,J.kutu[i]));im.setAttribute('preserveAspectRatio','none');im.style.pointerEvents='none';if(taban)im.style.display='none';
        const on_=new Image();on_.src=u;try{await on_.decode()}catch(e){}im.setAttribute('href',u);const g=$(`#tuval .bi[data-z="${z}"]`);if(!g||BR.no!==no){URL.revokeObjectURL(u);if(!BR.z)BR.bekle=true;break}
        const d=BR.D[z]=BR.D[z]||{};if(taban){bagSil(d.tb);d.tb=im;d.tbNo=no;g.prepend(im)}else{const eski=d.im;d.im=im;d.kutu=J.kutu;d.key=BR.B[z].key;d.no=no;g.insertBefore(im,g.querySelector('.bu'));if(eski)requestAnimationFrame(()=>bagSil(eski))}
        bagGoster(z)}
      if(!BR.bekle&&BR.no===no&&BR.gecici!=null&&BR.haric==null){BR.gecici=null;bagUst()}}while(BR.bekle)}finally{BR.mesgul=false}}
const bagIste=ms=>{clearTimeout(BR.z);BR.z=setTimeout(()=>{BR.z=0;bagYenile()},ms)};
/* agCiz'den önce: resimler kullanılacaksa agSvg'ye verilecek toplayıcı */
function bagHazir(A){const e=A.ayar.esik||0;let m=0;for(const x of A.G.E)if(x.w>=e)m++;return m>BAG_RESIM_ESIK?{B:[],tek:BR.surukle??null}:null}
/* innerHTML yazılmadan önce eski resimler saklanır, sonra yeni çizimdeki yerlerine konur (yer aynıysa) */
function bagYerlestir(t_,Y){const eski=BR.D;BR.D=[];if(!t_){if(BR.acik){eski.forEach(d=>{if(d){bagSil(d.im);bagSil(d.tb)}});BR.acik=false;BR.B=[];BR.no++;clearTimeout(BR.z);BR.z=0;BR.haric=null}return}
  BR.acik=true;BR.vur=null;/* yeni çizimde vurgu yoktur */const tek=t_.tek!=null;t_.B.forEach((b,z)=>{b.key=Y;b.yer=b.kose?b.kose.join()+(b.r||''):''});const once_=BR.B;let hepsi=true;
  t_.B.forEach((b,z)=>{const d=eski[z],g=$(`#tuval .bi[data-z="${z}"]`);if(d&&d.im&&g&&once_[z]&&d.key===Y&&once_[z].yer===b.yer){g.prepend(d.im);if(d.tb)g.prepend(d.tb);BR.D[z]=d;eski[z]=null}else hepsi=false});eski.forEach(d=>{if(d){bagSil(d.im);bagSil(d.tb)}});
  if(tek){/* taşıma sürerken yalnız o düğümün bağları çizilir, resimler ötekileri gösterir */BR.ust=t_.B;bagUst();return}
  BR.B=t_.B;BR.ust=null;BR.no++;bagUst();bagIste(GORUNUM.sabit?160:hepsi?30:0)}
/* resmin üstünde gerçek yol olarak duran bağlar: seçili, vurgulanan, taşınan */
function bagUst(){if(!BR.acik||!AGSVG)return;const E=AGSVG.E,sec=GORUNUM.secili==null?seciliKenarNo():null,v=BR.vur;(BR.ust||BR.B).forEach((b,z)=>{const u=$(`#tuval .bi[data-z="${z}"] .bu`);if(!u)return;let s='';const tek=BR.ust!=null;if(tek||sec!=null||v!=null||BR.gecici!=null)for(const [k,m] of b.L){const e=E[k],on=v!=null&&(e.s===v||e.t===v),se=k===sec;if(on||se||tek||(BR.gecici!=null&&(e.s===BR.gecici||e.t===BR.gecici)))s+=on||se?m.replaceAll('class="e"',`class="e${on?' on':''}${se?' secili':''}"`):m}u.innerHTML=s})}
function bagSurukle(i){if(!BR.acik)return;BR.surukle=i;const E=AGSVG.E;BR.haric=[];E.forEach((e,k)=>{if(e.s===i||e.t===i)BR.haric.push(k)});clearTimeout(BR.z);BR.z=0;bagYenile()}
function bagBirak(i){if(BR.surukle==null)return;BR.surukle=null;BR.haric=null;BR.gecici=i}
/* noktaya en yakın bağ (tıklama alanı SVG'dekiyle aynı genişlikte); üstte çizilen önce gelir */
function bagBul(x,y){if(!BR.acik||!BR.B[0])return null;const H=BR.B[0].hit;for(let q=H.length-1;q>=0;q--){const [k,x1,y1,cx,cy,x2,y2,g]=H[q];if(x<Math.min(x1,cx,x2)-g||x>Math.max(x1,cx,x2)+g||y<Math.min(y1,cy,y2)-g||y>Math.max(y1,cy,y2)+g)continue;let ax=x1,ay=y1;for(let i=1;i<=24;i++){const t=i/24,u=1-t,bx=u*u*x1+2*u*t*cx+t*t*x2,by=u*u*y1+2*u*t*cy+t*t*y2,dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,s=L?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/L)):0;if((ax+s*dx-x)**2+(ay+s*dy-y)**2<=g*g)return k;ax=bx;ay=by}}return null}
addEventListener('resize',()=>{if(BR.acik)bagIste(200)});
