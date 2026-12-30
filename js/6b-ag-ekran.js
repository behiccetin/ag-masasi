/* Şekil altı kaynak satırı: dergilerde görselin altına yazılan biçim; İngilizcede ğ ve ı yazamayanlar için Ag Masasi */
let RENK_ACIK=false;
function renkDuzenHtml(){const L=renkListesi();const oz=(P().gorsel.renkler||{})[P().gorsel.renk];
  return `<details class="mt-1 text-sm" id="rkAc" ${RENK_ACIK?'open':''}><summary class="cursor-pointer text-base-content/75 py-1 flex items-center gap-1">${esc(t('editColors'))}${ip('renkDuzen')}</summary><ul class="space-y-1 mt-1">${L.map(x=>`<li class="flex items-center gap-2"><input type="color" class="w-7 h-7 rounded border border-base-300 p-0 cursor-pointer bg-transparent" value="${esc(x.renk)}" data-rk="${esc(x.g)}" aria-label="${esc(t('colorOf',x.ad))}"><span class="truncate">${esc(x.ad)}</span></li>`).join('')}</ul>${oz&&Object.keys(oz).length?`<button class="btn btn-ghost btn-xs mt-1" id="rkSifirla">${esc(t('resetColors'))}</button>`:''}</details>`}
function imzaUyari(){return `<div role="note" class="rounded-box border border-warning/60 bg-warning/10 p-3 text-xs leading-relaxed mt-1 mb-2"><p>${esc(t('markOffNote'))}</p><div class="flex flex-wrap gap-1 mt-2"><button class="btn btn-xs" data-akop="tr">${esc(t('copyTr'))}</button><button class="btn btn-xs" data-akop="en">${esc(t('copyEn'))}</button><button class="btn btn-xs" data-akop="apa">${esc(t('copyApa'))}</button></div></div>`}
const SEKIL_KAYNAK={tr:'Kaynak: Yazarların Ağ Masası ile hazırladığı çizim (Çetin ve Filiz, 2026).',en:'Source: Authors\' own elaboration based on Ag Masasi software (Çetin & Filiz, 2026).'};
/* ====================== AĞ SEKMESİ: çizim ve görsel ayarlar ====================== */
function yaziSvgStil(){/* sayfaya gömülü yazı yüzü, dışa aktarılan SVG ve PNG'de aynı görünüm için */let s='';try{for(const ss of document.styleSheets)for(const r of ss.cssRules)if(r.type===5&&r.cssText.includes(YAZI[yaziTur()].ad)&&!/italic/.test(r.cssText))s+=r.cssText}catch(e){}return s?`<style>${s}</style>`:''}
function svgDisa(svg,gomulu=true){return svg.replace(/<svg([^>]*)>/,(m,a)=>`<svg${a}>${gomulu?yaziSvgStil():''}`)}
function pngDpi(blob,dpi){return blob.arrayBuffer().then(b=>{const u=new Uint8Array(b);const ppm=Math.round(dpi/0.0254);const veri=new Uint8Array(21);const dv=new DataView(veri.buffer);dv.setUint32(0,9);veri.set([112,72,89,115],4);dv.setUint32(8,ppm);dv.setUint32(12,ppm);veri[16]=1;dv.setUint32(17,CRC(veri.subarray(4,17)));
  const k=33;const o=new Uint8Array(u.length+21);o.set(u.subarray(0,k));o.set(veri,k);o.set(u.subarray(k),k+21);return new Blob([o],{type:'image/png'})})}
let AGSVG=null;/* son çizimin bilgileri: konumlar, yarıçaplar */
function cizAg(){const p=P(),G=agG();const kap=$('#s-ag');
  if(!G||!G.n){kap.innerHTML=`<div class="max-w-5xl mx-auto px-4 sm:px-8 py-8 w-full">${bolumBas('tabNetwork','agSekme',t('netLead'))}${agYok()}</div>`;bagla();return}
  if(!$('#tuval')){kap.innerHTML=`<div class="ag-duzen"><div class="relative min-h-[28rem] border-r border-base-300 flex flex-col"><div class="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-base-300 text-sm">
      <label class="input input-sm w-44">${IK.ara}<input type="search" id="aAra" placeholder="${esc(t('findNode'))}" list="dl-agdug"></label><datalist id="dl-agdug"></datalist>
      <div class="join"><button class="btn btn-sm join-item" id="aYak" aria-label="${esc(t('zoomIn'))}" title="${esc(t('zoomIn'))}">+</button><button class="btn btn-sm join-item" id="aUzak" aria-label="${esc(t('zoomOut'))}" title="${esc(t('zoomOut'))}">−</button><button class="btn btn-sm join-item" id="aSigdir">${esc(t('zoomFit'))}</button></div>${ip('agEtkilesim')}
      <span class="flex items-center"><button class="btn btn-sm" id="aKutu" aria-pressed="false">${esc(t('boxAdd'))}</button>${ip('buyutme')}</span>
      <span class="flex items-center"><details class="dropdown ag-indir"><summary class="btn btn-sm" id="aIndir">${IK.indir}<span>${esc(t('download'))}</span><span aria-hidden="true" class="text-xs opacity-70">▾</span></summary><ul class="menu dropdown-content bg-base-100 rounded-box border border-base-300 shadow-lg z-20 w-80 p-1 text-sm" id="aIndirL"></ul></details>${ip('agIndir')}</span>
      <span class="flex items-center"><button class="btn btn-sm" id="a3b">${esc(t('uc3dOpen'))}</button>${ip('ucBoyut')}</span>
      <span class="ml-auto text-xs text-base-content/60 truncate min-w-0 flex-1 text-right" id="aDurum"></span><button class="btn btn-sm btn-ghost" id="aPanel" aria-pressed="false">${esc(t('panelHide'))}</button></div>
      <div id="aAtif" hidden class="flex flex-wrap items-center gap-2 px-3 py-2 border-b border-base-300 bg-base-200 text-sm" role="status"></div>
      <div id="tuval" class="flex-1 min-h-0 relative"></div><div id="aSecili" class="absolute left-3 bottom-3 w-80 max-w-[calc(100%-1.5rem)]"></div></div>
    <aside class="overflow-y-auto px-4 py-3 text-sm" id="aAyar"></aside></div>`;tuvalBagla()}
  agCiz();agAyarCiz()}
function agCiz(){const p=P(),g=p.gorsel;const Y=yerlesimAl();if(!Y)return;const A=agCizimAyar({ipucu:true});const zor=GORUNUM.secili!=null?[GORUNUM.secili]:[];
  const BT=bagHazir(A);const s=agSvg(A.G,Y,A.deger,A.grup,{...A.ayar,bagResim:BT,donusum:donusumYaz(),donK:GORUNUM.donusum.k,zorunluEtiket:zor,isaret:GORUNUM.secili!=null?new Set([GORUNUM.secili]):null,kenarTik:true,sabit:GORUNUM.sabit||null});AGSVG={olcu:s.olcu||null,kutu:A.ayar.kutu,Y,rad:s.rad,gizli:s.gizliEtiket,E:A.G.E};
  const tv=$('#tuval');tv.style.background=STILLER[g.stil].zemin;tv.classList.toggle('kutulu',!!s.olcu);const kay=tv.scrollTop;tv.innerHTML=s.svg.replace('<svg ','<svg preserveAspectRatio="xMidYMid meet" ');if(s.olcu)tv.scrollTop=kay;bagYerlestir(BT,Y);if(!BT){const sk=GORUNUM.secili==null?seciliKenarNo():null;if(sk!=null)tv.querySelectorAll(`.e[data-k="${sk}"]`).forEach(e=>e.classList.add('secili'))}
  const G=agG();$('#aDurum').textContent=t('netStatus',sayi(G.n),sayi(A.G.E.length),Y.kesisim==null?'-':sayi(Y.kesisim),sayi(s.gizliEtiket));
  const dl=$('#dl-agdug');if(dl&&dl.childElementCount!==G.n)dl.innerHTML=G.ad.slice(0,3000).map(a=>`<option value="${esc(a)}">`).join('');
  seciliCiz();if(GORUNUM.arama)aramaVurgu(GORUNUM.arama)}
const donusumYaz=()=>{const d=GORUNUM.donusum;return d.k===1&&!d.x&&!d.y?'':`translate(${d.x.toFixed(1)},${d.y.toFixed(1)}) scale(${d.k.toFixed(3)})`};
function donusumUygula(){const g=$('#tuval .sah');if(g){g.setAttribute('transform',donusumYaz());/* ülke sınırları yakınlaştıkça kalınlaşmasın */const c=haritaCizgi(GORUNUM.donusum.k);g.querySelectorAll('.hs').forEach(e=>e.setAttribute('stroke-width',c.toFixed(4)));if(BR.acik){bagGoster(0);if(!BR.z)bagIste(140)}}}
/* ekran koordinatından SVG koordinatına */
function svgNokta(e){const svg=$('#tuval svg');const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform((svg.querySelector('.sah')?.parentNode||svg).getScreenCTM().inverse());return {x:q.x,y:q.y}}
function tuvalBagla(){const tv=$('#tuval');let sur=null;
  /* imleç büyütülmüş panellerin üstünde mi (ana çizimin altında)? */const panelde=q=>AGSVG&&AGSVG.olcu&&q.y>AGSVG.olcu.anaH+AGSVG.olcu.dy;$('#aKutu').onclick=()=>kutuKipi(!GORUNUM.kutuCiz);
  tv.addEventListener('wheel',e=>{if(!$('#tuval svg'))return;const q=svgNokta(e);if(panelde(q))return;e.preventDefault();const d=GORUNUM.donusum;const f=Math.exp(-e.deltaY*0.0015);const k=Math.min(8,Math.max(0.4,d.k*f));const r=k/d.k;d.x=q.x-(q.x-d.x)*r;d.y=q.y-(q.y-d.y)*r;d.k=k;donusumUygula()},{passive:false});
  tv.addEventListener('pointerdown',e=>{if(!$('#tuval svg'))return;const d=e.target.closest('.d');const q=svgNokta(e);
    if(GORUNUM.kutuCiz){if(panelde(q))return;tv.setPointerCapture(e.pointerId);sur={tur:'kutuYeni',x0:q.x,y0:q.y,oynadi:false};return}
    const ks=e.target.closest('[data-ksil]');if(ks){tv.setPointerCapture(e.pointerId);sur={tur:'kutuSil',id:ks.dataset.ksil,x0:q.x,y0:q.y,panel:true,oynadi:false};return}
    const bb=e.target.closest('.bkb');if(bb){const g=$('#bkB_'+bb.dataset.kut);if(g){e.preventDefault();g.focus();g.select()}return}
    const kt=e.target.closest('[data-kt]');if(kt){const id=kt.closest('.bk').dataset.kut,k=AGSVG.kutu.liste.find(x=>x.id===id);tv.setPointerCapture(e.pointerId);sur={tur:'kutu',id,kose:kt.dataset.kt,r:k.r.slice(),x0:q.x,y0:q.y,oynadi:false};GORUNUM.sabit=AGSVG.olcu;return}
    if(panelde(q)){if(d){tv.setPointerCapture(e.pointerId);sur={tur:'dugum',i:+d.dataset.i,x0:q.x,y0:q.y,panel:true,oynadi:false}}else{const k=AGSVG.kutu&&AGSVG.kutu.liste.find(k=>k.p&&q.x>=k.p.x&&q.x<=k.p.x+k.p.w);if(k){tv.setPointerCapture(e.pointerId);sur={tur:'kutuPanel',id:k.id,x0:q.x,y0:q.y,panel:true,oynadi:false}}}return}
    tv.setPointerCapture(e.pointerId);
    const ga=d?null:e.target.closest('.ga[data-g]');const eh=d||ga?null:e.target.closest('.eh');const ek=eh?+eh.dataset.k:d||ga?null:bagBul((q.x-GORUNUM.donusum.x)/GORUNUM.donusum.k,(q.y-GORUNUM.donusum.y)/GORUNUM.donusum.k);if(ga)sur={tur:'grupAd',g:ga.dataset.g,el:ga,x0:q.x,y0:q.y,gx:+ga.getAttribute('x'),gy:+ga.getAttribute('y'),ax:+ga.dataset.ax,ay:+ga.dataset.ay,oynadi:false};else if(d){sur={tur:'dugum',i:+d.dataset.i,x0:q.x,y0:q.y,oynadi:false};GORUNUM.sabit=AGSVG.olcu}else sur={tur:'kaydir',x0:q.x,y0:q.y,dx:GORUNUM.donusum.x,dy:GORUNUM.donusum.y,oynadi:false,kenar:ek};tv.classList.add('surukle')});
  tv.addEventListener('pointermove',e=>{if(!$('#tuval svg'))return;if(!sur){const d=e.target.closest('.d');vurguIste(d?+d.dataset.i:null,e);return}const q=svgNokta(e);const D=GORUNUM.donusum;
    if(Math.hypot(q.x-sur.x0,q.y-sur.y0)>3)sur.oynadi=true;if(!sur.oynadi||sur.panel)return;
    if(sur.tur==='kutuYeni'){const N=v=>(v-D.x)/D.k,M=v=>(v-D.y)/D.k;sur.r=[Math.min(N(sur.x0),N(q.x)),Math.min(M(sur.y0),M(q.y)),Math.max(N(sur.x0),N(q.x)),Math.max(M(sur.y0),M(q.y))];let g=$('#kutuTaslak');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','rect');g.id='kutuTaslak';$('#tuval .sah').appendChild(g)}
      [['x',sur.r[0]],['y',sur.r[1]],['width',sur.r[2]-sur.r[0]],['height',sur.r[3]-sur.r[1]]].forEach(([a,v])=>g.setAttribute(a,v.toFixed(1)));return}
    if(sur.tur==='kutu'){const dx=(q.x-sur.x0)/D.k,dy=(q.y-sur.y0)/D.k,r=sur.r.slice();if(sur.kose==='tasi'){r[0]+=dx;r[2]+=dx;r[1]+=dy;r[3]+=dy}else{const z=+sur.kose,a=z===0||z===3?0:2,b=z<2?1:3;r[a]+=dx;r[b]+=dy;if(r[2]-r[0]<24)r[a]=a?r[0]+24:r[2]-24;if(r[3]-r[1]<24)r[b]=b===3?r[1]+24:r[3]-24}
      if(!sur.kayit){sur.kayit=true;once()}sur.yeni=r;if(!sur.raf)sur.raf=requestAnimationFrame(()=>{if(!sur||!sur.yeni)return;sur.raf=0;const k=P().gorsel.kutu.liste.find(x=>x.id===sur.id);kutuYaz(k,sur.yeni,GORUNUM.konum,agG());agCiz()});return}
    if(sur.tur==='kaydir'){D.x=sur.dx+(q.x-sur.x0);D.y=sur.dy+(q.y-sur.y0);donusumUygula()}
    else if(sur.tur==='grupAd'){sur.nx=sur.gx+(q.x-sur.x0)/D.k;sur.ny=sur.gy+(q.y-sur.y0)/D.k;sur.el.setAttribute('x',sur.nx.toFixed(1));sur.el.setAttribute('y',sur.ny.toFixed(1))}
    else{const Y=GORUNUM.konum;Y.x[sur.i]=(q.x-D.x)/D.k;Y.y[sur.i]=(q.y-D.y)/D.k;elleTasindi(Y,sur.i,agG().ids[sur.i]);if(BR.acik&&BR.surukle!==sur.i)bagSurukle(sur.i);if(!sur.raf){sur.raf=requestAnimationFrame(()=>{sur&&(sur.raf=0);agCiz();vurgula(sur?sur.i:null)})}}});
  const bitir=e=>{if(!sur)return;tv.classList.remove('surukle');const s=sur;sur=null;GORUNUM.sabit=null;if(s.tur==='dugum')bagBirak(s.i);
    if(s.tur==='kutuYeni'){const g=$('#kutuTaslak');if(g)g.remove();if(e.type==='pointercancel')return;if(s.r)kutuEkle(s.r);else tost(t('boxTooSmall'),'info');return}
    if(s.tur==='kutu'){if(s.yeni){const k=P().gorsel.kutu.liste.find(x=>x.id===s.id),h=kutuDene(s.yeni,AGSVG.kutu.liste.filter(x=>x.id!==s.id));if(h){kutuYaz(k,s.r,GORUNUM.konum,agG());tost(t(h),'info')}else kutuYaz(k,kutuOran(s.yeni),GORUNUM.konum,agG());kaydet();agCiz();agAyarCiz()}else if(e.type!=='pointercancel')kutuSec(s.id);return}
    if(s.panel&&s.oynadi)return;if(s.tur==='kutuSil'){if(e.type!=='pointercancel')kutuSil(s.id);return}if(s.tur==='kutuPanel'){if(e.type!=='pointercancel')kutuSec(GORUNUM.seciliKutu===s.id?null:s.id);return}
    if(s.tur==='dugum'&&s.oynadi){tasimaKaydet(agG().ids[s.i]);agCiz();agAyarCiz()}
    else if(s.tur==='grupAd'&&s.nx!=null){grupKonumKoy(s.g,s.nx-s.ax,s.ny-s.ay);kaydet();agCiz();agAyarCiz()}
    else if(!s.oynadi){/* kutunun içine ilk tıklama kutuyu, ikincisi alttaki bağı seçer */if(s.tur==='kaydir'&&AGSVG&&AGSVG.kutu){const D=GORUNUM.donusum,x=(s.x0-D.x)/D.k,y=(s.y0-D.y)/D.k,L=AGSVG.kutu.liste.filter(k=>x>=k.r[0]&&x<=k.r[2]&&y>=k.r[1]&&y<=k.r[3]);const ic=GORUNUM.seciliKutu||GORUNUM.kutuIci;if(L.length&&!L.some(k=>k.id===ic)){kutuSec(L[L.length-1].id);return}/* bu kutunun içinde çalışılıyor: sonraki tıklamalar da bağlara gider */GORUNUM.kutuIci=L.length&&s.kenar!=null?ic:null}else GORUNUM.kutuIci=null;
      GORUNUM.seciliKutu=null;GORUNUM.secili=s.tur==='dugum'?(GORUNUM.secili===s.i?null:s.i):null;{const E=AGSVG&&AGSVG.E,G=agG(),e=s.tur!=='dugum'&&s.kenar!=null&&E?E[s.kenar]:null;const yeni=e?{a:G.ids[e.s],b:G.ids[e.t]}:null;const ayni=yeni&&GORUNUM.seciliKenar&&GORUNUM.seciliKenar.a===yeni.a&&GORUNUM.seciliKenar.b===yeni.b;GORUNUM.seciliKenar=ayni?null:yeni}agCiz()}};
  let tikBas=null;tv.addEventListener('pointerdown',e=>{tikBas=[e.clientX,e.clientY]},true);tv.addEventListener('pointerup',e=>{if(!tikBas||Math.hypot(e.clientX-tikBas[0],e.clientY-tikBas[1])>4||GORUNUM.kutuCiz)return;const el=document.elementFromPoint(e.clientX,e.clientY);if(!el||!el.closest||!el.closest('#tuval svg'))return;if(el.closest('.d')||el.closest('.bk')||el.closest('[data-ksil]'))return;const k=el.closest('.et')?'dug':el.closest('.ga')?'grup':el.closest('.e,.eh')?'bag':(el.closest('g[font-size="12"]')&&!el.closest('.sah'))?'grup':'';tikBas=null;if(k)setTimeout(()=>ayarBolGit(k),0)});
  tv.addEventListener('pointerup',bitir);tv.addEventListener('pointercancel',bitir);tv.addEventListener('pointerleave',()=>{if(!sur)vurguIste(null)});
  $('#aYak').onclick=()=>yakinlas(1.3);$('#aUzak').onclick=()=>yakinlas(1/1.3);$('#aSigdir').onclick=()=>{GORUNUM.donusum={k:1,x:0,y:0};donusumUygula()};
  const ar=$('#aAra');ar.oninput=()=>{GORUNUM.arama=ar.value;aramaVurgu(ar.value)};ar.onchange=()=>{const G=agG();const i=G.ad.findIndex(a=>adAnahtar(a)===adAnahtar(ar.value));if(i>=0){GORUNUM.secili=i;agCiz()}}}
function yakinlas(f){const d=GORUNUM.donusum;const cx=CW/2,cy=CH/2;const k=Math.min(8,Math.max(.4,d.k*f));const r=k/d.k;d.x=cx-(cx-d.x)*r;d.y=cy-(cy-d.y)*r;d.k=k;donusumUygula()}
/* ---------- Büyütme kutuları: çizme kipi, ekleme, ayar paneli ---------- */
function kutuKipi(ac){if(ac&&kutuListe().length>=KUTU_EN){tost(t('boxMax',sayi(KUTU_EN)),'info');return}GORUNUM.kutuCiz=ac;const tv=$('#tuval'),b=$('#aKutu');if(!tv||!b)return;tv.classList.toggle('kutuciz',ac);b.classList.toggle('btn-primary',ac);b.setAttribute('aria-pressed',ac);b.textContent=t(ac?'boxDrawNow':'boxAdd');if(ac)tv.scrollTop=0}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&GORUNUM.kutuCiz)kutuKipi(false)});
/* kutuyu seçmek, silmek */
function kutuSec(id){GORUNUM.kutuIci=null;GORUNUM.seciliKutu=id;GORUNUM.secili=null;GORUNUM.seciliKenar=null;agCiz()}
function kutuSil(id){const g=P().gorsel;if(!g.kutu||!g.kutu.liste.some(x=>x.id===id))return;GORUNUM.seciliKutu=null;kutuIs(()=>{g.kutu.liste=g.kutu.liste.filter(x=>x.id!==id);if(!g.kutu.liste.length)delete g.kutu});tost(t('boxRemoved'),'info')}
function kutuPaneli(k,x){k.innerHTML=`<div class="rounded-box border border-base-300 bg-base-100 shadow-lg p-3 text-sm"><div class="flex items-start gap-2"><h3 class="font-bold flex-1 min-w-0 break-words">${esc([x.harf,x.baslik].filter(Boolean).join(' ')||t('boxes'))}</h3>${ip('kutuSecili')}<button class="btn btn-sm btn-square kapat-dugme" id="bkKapat" aria-label="${esc(t('close'))}">×</button></div>
  <p class="text-xs text-base-content/70 mt-1">${esc(t('boxSelHint'))}</p><div class="flex flex-wrap gap-1.5 mt-2"><button class="btn btn-xs" id="bkBasDuz">${esc(t('boxEditTitle'))}</button><button class="btn btn-xs text-error ml-auto" id="bkSil">${esc(t('boxRemove'))}</button></div></div>`;
  $('#bkKapat').onclick=()=>kutuSec(null);$('#bkSil').onclick=()=>kutuSil(x.id);$('#bkBasDuz').onclick=()=>{const g=$('#bkB_'+x.id);if(g){g.scrollIntoView({block:'center'});g.focus();g.select()}}}
document.addEventListener('keydown',e=>{if(S.sekme!=='ag'||!GORUNUM.seciliKutu)return;const el=document.activeElement;if(el&&el.closest('input,textarea,select,[contenteditable],dialog[open]'))return;if($('#pencere')&&$('#pencere').open)return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();kutuSil(GORUNUM.seciliKutu)}else if(e.key==='Escape'&&!ipAcik)kutuSec(null)});
function kutuIs(fn){once();fn();kaydet();agCiz();agAyarCiz()}
function kutuEkle(r){const K0=AGSVG&&AGSVG.kutu;const h=kutuDene(r,K0?K0.liste:[]);if(h){tost(t(h),'info');return false}kutuKipi(false);const g=P().gorsel;
  kutuIs(()=>{g.kutu=g.kutu||{bicim:'(a)',ana:{},liste:[]};const k={id:uid(),yer:kutuYer(g)};kutuYaz(k,kutuOran(r),GORUNUM.konum,agG());g.kutu.liste.push(k)});const tv=$('#tuval'),x=tv.querySelectorAll('.ic');if(x.length)x[x.length-1].scrollIntoView({block:'nearest',behavior:'smooth'});return true}
function kutuAyarHtml(){const g=P().gorsel,K=g.kutu,C=AGSVG&&AGSVG.kutu,n=kutuListe().length;const kart=(id,x,ham,alt)=>`<div class="rounded-box border border-base-300 p-2 mt-1.5"><div class="flex items-center gap-1.5"><input class="input input-xs w-16 font-bold" data-bkh="${esc(id)}" value="${esc(x.harf)}" maxlength="24" aria-label="${esc(t('boxLetter'))}" title="${esc(t('boxLetter'))}">
      <select class="select select-xs flex-1" data-bks="${esc(id)}" aria-label="${esc(t('boxTitle'))}"><option value="oto" ${ham.baslik==null?'selected':''}>${esc(t('boxTitleAuto'))}</option><option value="elle" ${ham.baslik!=null?'selected':''}>${esc(t('boxTitleOwn'))}</option></select>${ip(id==='ana'?'kutuAna':'kutuBaslik')}${id==='ana'?'':`<button class="btn btn-ghost btn-xs" data-bksil="${esc(id)}">${esc(t('delete'))}</button>`}</div>
      <input class="input input-xs w-full mt-1.5" id="bkB_${esc(id)}" data-bkb="${esc(id)}" value="${esc(x.baslik)}" maxlength="160" aria-label="${esc(t('boxTitle'))}">${alt?`<p class="text-xs text-base-content/70 mt-1 flex items-center gap-0.5"><span>${alt}</span>${ip('kutuBilgi')}</p>`:''}</div>`;
  let s=`<button class="btn btn-xs w-full" id="gKutu" ${n>=KUTU_EN?'disabled':''}>${esc(t('boxAdd'))}</button>`;if(!K||!C)return s;
  s+=`<label class="flex items-center justify-between gap-2 mt-1.5"><span class="flex items-center gap-1">${esc(t('boxLetterStyle'))}${ip('kutuHarf')}</span><select class="select select-xs w-28" id="gKutuB">${KUTU_BICIM.map(b=>`<option value="${b}" ${b===K.bicim?'selected':''}>${b?esc([0,1,2].map(i=>kutuHarf(i,b)).join(' ')):esc(t('boxNoLetter'))}</option>`).join('')}</select></label>`;
  if(C.liste.length)s+=kart('ana',C.ana,K.ana,'');for(const k of C.liste)s+=kart(k.id,k,K.liste.find(x=>x.id===k.id),esc(t('boxInfo',sayi(k.uye.size),sayi(k.p.oran,1)))+(k.gizli?' '+esc(t('boxHidden',sayi(k.gizli))):''));
  C.dagilan.forEach(id=>{s+=`<div class="rounded-box border border-warning/60 bg-warning/10 p-2 mt-1.5 text-xs">${esc(t('boxScattered'))}${ip('kutuDagildi')} <button class="btn btn-xs mt-1" data-bksil="${esc(id)}">${esc(t('delete'))}</button></div>`});return s}
function kutuAyarBagla(){const K=P().gorsel.kutu;$('#gKutu').onclick=()=>kutuKipi(true);const C=AGSVG&&AGSVG.kutu;if(!K||!C)return;const ham=id=>id==='ana'?K.ana:K.liste.find(x=>x.id===id),oto=id=>id==='ana'?C.ana:C.liste.find(x=>x.id===id);
  $('#gKutuB').onchange=e=>{const v=e.target.value;kutuIs(()=>{K.bicim=v;delete K.ana.harf;K.liste.forEach(k=>{delete k.harf})})};
  const alan=(sec,f)=>$$(sec).forEach(e=>{const ilk=e.value;e.onchange=()=>{if(e.value!==ilk&&e.isConnected)f(e,e.value.trim())};e.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();e.blur()}}});
  alan('[data-bkh]',(e,v)=>{const id=e.dataset.bkh;kutuIs(()=>{const x=ham(id);if(v===oto(id).otoHarf)delete x.harf;else x.harf=v})});
  alan('[data-bkb]',(e,v)=>{const id=e.dataset.bkb;kutuIs(()=>{ham(id).baslik=v})});
  $$('[data-bks]').forEach(e=>e.onchange=()=>{const id=e.dataset.bks,elle=e.value==='elle';kutuIs(()=>{if(elle)ham(id).baslik=oto(id).baslik;else delete ham(id).baslik});if(elle){const g=$('#bkB_'+id);if(g){g.focus();g.select()}}});
  $$('[data-bksil]').forEach(b=>b.onclick=()=>kutuSil(b.dataset.bksil))}
/* fareyle üstüne gelinen düğüm ve komşuları öne çıkar */
/* çok bağlı ağda fare düğümün üstünde kısa bir an durunca vurgulanır, üzerinden geçerken değil */
function vurguIste(i,e){if(!BR.acik){vurgula(i);return}const svg=$('#tuval svg');if(!svg||(svg._v??null)===i&&BR.vi===i)return;if(BR.vi===i)return;BR.vi=i;clearTimeout(BR.vz);BR.vz=setTimeout(()=>vurgula(i),i==null?40:90)}
function vurgula(i){const svg=$('#tuval svg');if(!svg)return;if((svg._v??null)===i)return;svg._v=i;if(BR.acik){BR.vur=i;bagUst()}else BR.vur=null;$$('#tuval .on').forEach(e=>{if(!BR.acik||!e.classList.contains('e'))e.classList.remove('on')});if(i==null){svg.classList.remove('vurgu');return}
  const G=agG();const K=new Set([i,...G.U[i].map(x=>x[0])]);svg.classList.add('vurgu');
  svg.querySelectorAll('.d,.et').forEach(e=>{if(K.has(+e.dataset.i))e.classList.add('on')});if(!BR.acik)svg.querySelectorAll('.e').forEach(e=>{const k=(AGSVG?AGSVG.E:G.E)[+e.dataset.k];if(k&&(k.s===i||k.t===i))e.classList.add('on')})}
function aramaVurgu(m){const svg=$('#tuval svg');if(!svg)return;svg.querySelectorAll('.bul').forEach(e=>e.classList.remove('bul'));const q=katla(m.trim());if(!q)return;const G=agG();svg.querySelectorAll('.d').forEach(e=>{if(katla(G.ad[+e.dataset.i]).includes(q))e.classList.add('bul')})}
function seciliCiz(){const k=$('#aSecili');if(!k)return;const i=GORUNUM.secili;const G=agG();if(i!=null)GORUNUM.seciliKutu=null;if(GORUNUM.seciliKutu){const x=AGSVG&&AGSVG.kutu&&AGSVG.kutu.liste.find(b=>b.id===GORUNUM.seciliKutu);if(x){GORUNUM.seciliKenar=null;$$('#tuval .bk,#tuval .bkc[data-pk]').forEach(e=>e.classList.toggle('secili',(e.dataset.kut||e.dataset.pk)===x.id));kutuPaneli(k,x);return}GORUNUM.seciliKutu=null}if(i!=null)GORUNUM.seciliKenar=null;else if(G&&GORUNUM.seciliKenar){const sk=seciliKenarNo();if(sk!=null){kenarPaneli(k,sk);return}GORUNUM.seciliKenar=null}if(i==null||!G||i>=G.n){k.innerHTML='';return}dugumPaneli(k,i)}
/* ---------- Ayar paneli ---------- */
/* Panel bölümleri açılır kapanır. Hangi bölümün açık olduğu ve Temel / Tüm ayarlar seçimi tarayıcıda saklanır.
   Temel görünümde .gel sınıflı ince ayarlar gizlenir, hiçbir ayarın değeri değişmez. */
const AYAR_BOL=['yer','dug','yazi','bag','kutu','grup','cikti'];
/* Şekil indirilince şeklin üstünde kaynak satırı hatırlatması görünür, kapatılana kadar kalır */
function atifGoster(){const el=$('#aAtif');if(!el)return;const d=S.dil==='tr'?'tr':'en';el.innerHTML=`<span class="font-semibold">${esc(t('dlCiteLead'))}</span><span class="flex-1 min-w-60 text-base-content/80" id="aAtifM">${esc(SEKIL_KAYNAK[d])}</span><button class="btn btn-xs" data-askop="tr">${esc(t('copyTr'))}</button><button class="btn btn-xs" data-askop="en">${esc(t('copyEn'))}</button>${ip('sekilKaynak')}<button class="btn btn-sm btn-square kapat-dugme" id="aAtifK" aria-label="${esc(t('close'))}" title="${esc(t('close'))}">×</button>`;el.hidden=false;$$('[data-askop]').forEach(b=>b.onclick=()=>kopyala(SEKIL_KAYNAK[b.dataset.askop]));$('#aAtifK').onclick=()=>{el.hidden=true;el.innerHTML=''};if(typeof bagla==='function')try{bagla()}catch(e){}}
const AYAR_PANEL=(()=>{let d={mod:'temel',acik:['yer','dug','yazi']};try{const x=JSON.parse(ls.al(KAYIT+'.panel2')||'null');if(x&&(x.mod==='temel'||x.mod==='tum')&&Array.isArray(x.acik))d={mod:x.mod,acik:x.acik.filter(k=>AYAR_BOL.includes(k))}}catch(e){}return d})();
function ayarPanelYaz(){ls.koy(KAYIT+'.panel2',JSON.stringify(AYAR_PANEL))}
function ayarPanelHepsi(){AYAR_PANEL.mod='tum';AYAR_PANEL.acik=[...AYAR_BOL];ayarPanelYaz();if($('#aAyar')&&S.sekme==='ag')agAyarCiz()}
function ayarModHtml(){return `<div class="flex items-center gap-1 mt-2"><div class="grid grid-cols-2 gap-1 flex-1" role="radiogroup" aria-label="${esc(t('panelMode'))}">${[['temel','panelBasic'],['tum','panelAll']].map(([k,a])=>`<button class="btn btn-xs ${AYAR_PANEL.mod===k?'btn-primary':'btn-ghost border-base-300'}" data-pmod="${k}" role="radio" aria-checked="${AYAR_PANEL.mod===k}">${esc(t(a))}</button>`).join('')}</div>${ip('panelMod')}</div>`}
function bolAc(k,ad,ipk,oz){return `<details class="ayar-bol" data-bol="${k}" ${AYAR_PANEL.acik.includes(k)?'open':''}><summary><span class="bol-ad">${esc(t(ad))}${ipk?ip(ipk):''}</span><span class="bol-oz">${esc(oz||'')}</span></summary><div class="ayar-bol-ic">`}
/* Şekilde bir şeye tıklanınca ilgili bölüm açılır ve görünür yere kaydırılır */
function ayarBolGit(k){if(!AYAR_BOL.includes(k))return;if(GORUNUM.panelGizli){GORUNUM.panelGizli=false;panelGizleUygula()}if(!AYAR_PANEL.acik.includes(k)){AYAR_PANEL.acik.push(k);ayarPanelYaz();agAyarCiz()}const d=$(`#aAyar details[data-bol="${k}"]`);if(!d)return;d.open=true;d.scrollIntoView({block:'nearest',behavior:'smooth'});d.classList.remove('bol-vurgu');void d.offsetWidth;d.classList.add('bol-vurgu')}
function panelGizleUygula(){const k=$('#s-ag .ag-duzen');if(!k)return;k.classList.toggle('panel-gizli',!!GORUNUM.panelGizli);const b=$('#aPanel');if(b){b.setAttribute('aria-pressed',GORUNUM.panelGizli?'true':'false');b.textContent=t(GORUNUM.panelGizli?'panelShow':'panelHide')}}
/* Amaca göre hazır ayar: biçem ve üstteki İndir düğmesinin boyutu birlikte seçilir */
const HAZIR={tek:{stil:'dergi',png:2008},cift:{stil:'dergi',png:4110},sunum:{stil:'sunum',png:1920},poster:{stil:'poster',png:4110}};
function hazirSecili(){const g=P().gorsel;return Object.keys(HAZIR).find(k=>g.hazir===k&&HAZIR[k].stil===g.stil)||''}
function hazirHtml(){const s=hazirSecili();return `<p class="ayar-baslik flex items-center gap-1">${esc(t('presetTitle'))}${ip('hazirAyar')}</p><div class="grid grid-cols-2 gap-1" role="radiogroup" aria-label="${esc(t('presetTitle'))}">${[['tek','presetSingle'],['cift','presetDouble'],['sunum','presetSlides'],['poster','presetPoster']].map(([k,a])=>`<button class="btn btn-xs ${s===k?'btn-primary':'btn-ghost border-base-300'}" data-hazir="${k}" role="radio" aria-checked="${s===k}">${esc(t(a))}</button>`).join('')}</div>`}
function indirPx(){const h=HAZIR[hazirSecili()];return h?h.png:2008}
function bolKapa(){return '</div></details>'}
function agAyarCiz(){const p=P(),g=p.gorsel,G=agG();const ozK=p.ozellikler.filter(o=>o.tur==='kat'),ozS=p.ozellikler.filter(o=>o.tur==='sayi');
  const secim=(id,deger,L)=>`<select class="select select-sm w-full" id="${id}">${L.map(([v,a])=>`<option value="${esc(v)}" ${v===deger?'selected':''}>${esc(a)}</option>`).join('')}</select>`;
  const anah=(id,a,ipk,on,dis)=>`<label class="flex items-center justify-between gap-2 py-0.5 ${dis?'opacity-50':''}"><span class="flex items-center gap-1">${esc(a)}${ipk?ip(ipk):''}</span><input type="checkbox" class="toggle toggle-xs toggle-primary" id="${id}" ${on?'checked':''} ${dis?'disabled':''}></label>`;
  const renkL=[['topluluk',t('colorCommunity')],['cekirdek',t('colorCorePeriphery')],['bilesen',t('colorComponent')],...p.ozellikler.map(o=>['oz:'+o.k,o.ad]),['yok',t('colorNone')]];
  const boyL=[...olcuListesi().map(o=>[o.k,olcuAd(o.k)]),...ozS.map(o=>['oz:'+o.k,o.ad]),['esit',t('sizeEqual')]];
  const yerAd={kuvvet:t('layoutForce'),grup:t('layoutGroup'),daire:t('layoutCircle'),halka:t('layoutRings'),katman:t('layoutLayered'),harita:t('layoutMap')}[g.yerlesim]||'';const wmx=Math.max(1,...G.E.map(e=>e.w));const kal=agKalite();void ozK;
  $('#aAyar').innerHTML=`<h2 class="text-lg font-bold flex items-center gap-1">${esc(t('tabNetwork'))}${ip('agSekme')}</h2>
    ${ayarModHtml()}
    ${hazirHtml()}
    ${sablonHtml()}
    ${bolAc('yer','secLayout','yerlesim',yerAd)}
    ${secim('gY',g.yerlesim,[['kuvvet',t('layoutForce')],['grup',t('layoutGroup')],['daire',t('layoutCircle')],['halka',t('layoutRings')],['katman',t('layoutLayered')],['harita',t('layoutMap')]])}${g.yerlesim==='harita'?haritaAyarHtml(secim):''}${g.yerlesim==='katman'?katmanAyarHtml(secim):''}
    <div class="flex gap-1 mt-1.5"><button class="btn btn-xs flex-1" id="gYeni">${IK.yenile}<span>${esc(t('relayout'))}</span></button>${elleVar()?`<button class="btn btn-xs flex-1" id="gSifir">${esc(t('resetManual'))}</button>${ip('elleSifir')}`:''}</div>
    <div class="gel">
    <p class="ayar-baslik flex items-center gap-1">${esc(t('nodeGap'))}${ip('dugumBosluk')}<span class="ml-auto rakam" id="gBoY">${sayi(g.bosluk||0)} px</span></p><input type="range" class="range range-xs range-primary w-full" id="gBo" min="0" max="40" step="2" value="${g.bosluk||0}" aria-label="${esc(t('nodeGap'))}">
    <button class="btn btn-xs w-full mt-1.5" id="gAyir" title="${esc(t('separateOverlapsTip'))}">${esc(t('separateOverlaps'))}</button>
    </div>
    ${bolKapa()}
    ${bolAc('dug','secNodes','',[(renkL.find(x=>x[0]===g.renk)||['',''])[1],(boyL.find(x=>x[0]===g.boyut)||['',''])[1]].filter(Boolean).join(', '))}
    <p class="ayar-baslik flex items-center gap-1">${esc(t('colorBy'))}${ip('renk')}</p>${secim('gR',g.renk,renkL)}${g.sb?'':renkDuzenHtml()}
    <p class="ayar-baslik flex items-center gap-1">${esc(t('sizeBy'))}${ip('boyut')}</p>${secim('gB',g.boyut,boyL)}
    <div class="gel">
    ${aralikHtml('gDa',t('nodeSizeRange'),ip('dugumAralik'),g.dugumAralik,[2*STILLER[g.stil].rmin,2*STILLER[g.stil].rmax],1,200,1)}
    </div>
    ${bayrakVar()?`<div class="mt-1.5">${anah('gBay',t('flags'),'bayrak',g.bayrak)}</div>`:''}
    <p class="ayar-baslik flex items-center gap-1">${esc(t('labels'))}${ip('etiket')}<span class="ml-auto rakam" id="gEtY">${g.etiket>=G.n?esc(t('all')):sayi(g.etiket)}</span></p><input type="range" class="range range-xs range-primary w-full" id="gEt" min="0" max="${Math.min(G.n,80)}" value="${Math.min(g.etiket,G.n,80)}">
    ${bolKapa()}
    ${bolAc('yazi','secType','',[t('style_'+g.stil),t(yaziTur()==='serif'?'figFontSerif':'figFontSans'),g.sb?t('blackWhite'):''].filter(Boolean).join(', '))}
    <p class="ayar-baslik flex items-center gap-1">${esc(t('figFont'))}${ip('yaziTipi')}</p><div class="grid grid-cols-2 gap-1" role="radiogroup" aria-label="${esc(t('figFont'))}">${[['sans','figFontSans'],['serif','figFontSerif']].map(([k,a])=>`<button class="btn btn-xs ${yaziTur()===k?'btn-primary':'btn-ghost border-base-300'}" data-yazi="${k}" role="radio" aria-checked="${yaziTur()===k}" style="font-family:${esc(YAZI[k].aile)}">${esc(t(a))}</button>`).join('')}</div>
    <p class="ayar-baslik flex items-center gap-1">${esc(t('style'))}${ip('stil')}</p><div class="grid grid-cols-4 gap-1" role="radiogroup">${['dergi','sunum','poster','koyu'].map(s=>`<button class="btn btn-xs ${g.stil===s?'btn-primary':'btn-ghost border-base-300'}" data-stil="${s}" role="radio" aria-checked="${g.stil===s}">${esc(t('style_'+s))}</button>`).join('')}</div>
    <div class="mt-1.5">${anah('gSb',t('blackWhite'),'siyahBeyaz',g.sb)}</div>
    ${bolKapa()}
    ${bolAc('bag','secTies','',[t(g.egri?'sumCurved':'sumStraight'),G.yonlu?t(g.ok?'sumArrows':'sumNoArrows'):''].filter(Boolean).join(', '))}
    ${anah('gEg',t('curved'),'egri',g.egri)}${anah('gGr',t('grayBetween'),'griBag',g.gri)}${G.yonlu?anah('gOk',t('arrows'),'ok',g.ok):''}
    <div class="gel">
    ${G.yonlu&&g.ok?`<div class="grid grid-cols-2 gap-x-2 gap-y-1.5 mt-1.5 text-xs">
      <label class="text-base-content/70"><span class="flex items-center gap-0.5">${esc(t('arrowShape'))}${ip('okBicim')}</span>${secim('gOkB',g.okBicim||'',[['',t('arrowFilled')],['dar',t('arrowNarrow')],['acik',t('arrowOpen')]])}</label>
      <label class="text-base-content/70"><span class="flex items-center gap-0.5">${esc(t('arrowSize'))}${ip('okBoy')}</span>${secim('gOkS',String(g.okBoy||1),[['0.6',t('sizeSmall')],['1',t('sizeMedium')],['1.6',t('sizeLarge')],['2.2',t('sizeXLarge')]])}</label>
      <label class="text-base-content/70"><span class="flex items-center gap-0.5">${esc(t('arrowPlace'))}${ip('okYer')}</span>${secim('gOkY',g.okYer||'',[['',t('arrowAtEnd')],['orta',t('arrowMiddle')]])}</label>
      <label class="text-base-content/70"><span class="flex items-center gap-0.5">${esc(t('arrowDir'))}${ip('okYon')}</span>${secim('gOkT',g.okTers?'1':'',[['',t('arrowForward')],['1',t('arrowReverse')]])}</label></div>`:''}
    <div class="grid grid-cols-2 gap-x-2 gap-y-1.5 mt-1.5 text-xs">
      <label class="text-base-content/70"><span class="flex items-center gap-0.5">${esc(t('lineType'))}${ip('bagCizgi')}</span>${secim('gBc',g.bagCizgi||'',[['',t('lineSolid')],['kesik',t('lineDashed')],['nokta',t('lineDotted')]])}</label>
      <div class="text-base-content/70"><span class="flex items-center gap-0.5">${esc(t('tieColor'))}${ip('bagRenk')}</span><span class="flex items-center gap-1.5 h-8"><input type="color" class="w-7 h-7 rounded border border-base-300 p-0 cursor-pointer bg-transparent" id="gBr" value="${esc(g.bagRenk||STILLER[g.stil].gri)}" aria-label="${esc(t('tieColor'))}" ${g.sb?'disabled':''}>${g.bagRenk?`<button class="btn btn-ghost btn-xs" id="gBrS">${esc(t('resetDefault'))}</button>`:`<span class="text-base-content/60">${esc(t('byColoring'))}</span>`}</span></div></div>
    ${aralikHtml('gKa',t('tieWidthRangeLbl'),ip('kenarAralik'),g.kenarAralik,[0.5,STILLER[g.stil].bagMax],0.2,40,0.5)}
    </div>
    ${G.agirlikli?`<p class="flex items-center gap-1 mt-1">${esc(t('minWeight'))}${ip('esik')}<span class="ml-auto rakam" id="gEsY">${sayi(g.esik,Number.isInteger(g.esik)?0:2)}</span></p><input type="range" class="range range-xs w-full" id="gEs" min="0" max="${wmx}" step="${wmx>20?1:wmx/40}" value="${Math.min(g.esik,wmx)}">
      ${anah('gOm',t('backbone'),'omurga',p.omurga.acik)}${p.omurga.acik?`<label class="flex items-center justify-between gap-2"><span>α</span><select class="select select-xs w-24" id="gOmA">${[0.01,0.05,0.1,0.2,0.3].map(a=>`<option value="${a}" ${a===p.omurga.alfa?'selected':''}>${sayi(a,2)}</option>`).join('')}</select></label>`:''}`:''}
    ${bolKapa()}
    ${bolAc('kutu','secBoxes','buyutme',kutuListe().length?sayi(kutuListe().length):t('sumNone'))}
    ${kutuAyarHtml()}
    ${bolKapa()}
    ${bolAc('grup','secLegend','',[g.alan?t('sumAreas'):'',g.aciklama?t('sumLegend'):''].filter(Boolean).join(', ')||t('sumNone'))}
    ${anah('gAl',t('groupAreas'),'grupAlan',g.alan)}${anah('gGa',t('groupNames'),'grupAd',g.gad)}${g.gad&&(g.grupKonum||{})[g.renk]?`<div class="flex items-center gap-1 mb-1"><button class="btn btn-xs flex-1" id="gGaS" title="${esc(t('resetGroupNamesTip'))}">${esc(t('resetGroupNames'))}</button>${ip('grupAdSifir')}</div>`:''}${anah('gAc',t('legend'),'aciklama',g.aciklama)}${anah('gIm',t('toolMark'),'imzaYazi',g.imzaAcik)}${g.imzaAcik?'':imzaUyari()}
    ${bolKapa()}
    ${bolAc('cikti','secOutput','','PNG, SVG, HTML')}
    <p class="ayar-baslik flex items-center gap-1">${esc(t('download'))}${ip('agIndir')}</p>
    <div class="grid grid-cols-2 gap-1"><button class="btn btn-sm" data-png="2008">${esc(t('pngSingle'))}</button><button class="btn btn-sm" data-png="4110">${esc(t('pngDouble'))}</button><button class="btn btn-sm" data-png="1920">${esc(t('pngSlides'))}</button><button class="btn btn-sm" id="gSvg">SVG</button></div>
    <button class="btn btn-sm btn-block mt-1" id="gHtml">${esc(t('interactiveHtml'))}</button>
    <p class="ayar-baslik flex items-center gap-1 mt-3">${esc(t('uc3dTitle'))}${ip('ucBoyut')}</p><button class="btn btn-sm btn-block" id="g3b">${esc(t('uc3dOpen'))}</button><div id="g3bNot" class="mt-2" hidden></div>
    <p class="ayar-baslik flex items-center gap-1 mt-3">${esc(t('figSource'))}${ip('sekilKaynak')}</p><p class="text-xs text-base-content/75 leading-relaxed">${esc(SEKIL_KAYNAK[S.dil==='tr'?'tr':'en'])}</p>
    <div class="grid grid-cols-2 gap-1 mt-1"><button class="btn btn-xs" data-skop="tr">${esc(t('copyTr'))}</button><button class="btn btn-xs" data-skop="en">${esc(t('copyEn'))}</button></div>
    ${bolKapa()}
    <div class="mt-5 pt-3 border-t border-base-300"><h3 class="font-bold flex items-center gap-1">${esc(t('quality'))}${ip('kalite')}</h3><ul class="mt-1 space-y-1 text-xs">${kal.map(([tur,m])=>`<li class="flex gap-1.5"><span class="${tur==='iyi'?'text-success':'text-warning'}" aria-hidden="true">${tur==='iyi'?'●':'▲'}</span><span>${esc(m)}</span></li>`).join('')}</ul></div>`;
  agAyarBagla()}
function agKalite(){const G=agG(),Y=GORUNUM.konum,g=P().gorsel;const L=[];if(!G||!Y)return L;
  if(Y.kesisim!=null)L.push([Y.kesisim<=G.m*.5?'iyi':'uyari',t('qCross',sayi(Y.kesisim))]);if(AGSVG&&AGSVG.gizli)L.push(['uyari',t('qHiddenLabels',sayi(AGSVG.gizli))]);
  const R=agOlc();if(R&&R.A.enBuyukOran<.9)L.push(['uyari',t('qComponents',sayi(R.A.bilesenSay),yuzde(R.A.enBuyukOran))]);
  if(G.n>150&&g.etiket>30)L.push(['uyari',t('qManyLabels')]);if(G.m>G.n*6&&!P().omurga.acik&&G.agirlikli)L.push(['uyari',t('qDense')]);
  const RG=renkGrubu();if(RG){const k=new Set(RG.grup.filter(x=>x!=null)).size;if(k>8)L.push(['uyari',t('qManyGroups',sayi(k))])}if(!g.sb&&RG)L.push(['iyi',t('qPalette')]);if(!L.some(x=>x[0]==='uyari'))L.push(['iyi',t('qOk')]);return L}
function agAyarBagla(){kutuAyarBagla();sablonBagla();const p=P(),g=p.gorsel;$('#aAyar').classList.toggle('temel',AYAR_PANEL.mod==='temel');$$('#aAyar [data-hazir]').forEach(x=>x.onclick=()=>{const h=HAZIR[x.dataset.hazir];once();g.stil=h.stil;g.hazir=x.dataset.hazir;kaydet();agCiz();agAyarCiz();tost(t('presetApplied',x.textContent))});$$('#aAyar details.ayar-bol>summary').forEach(s=>s.addEventListener('click',e=>{if(e.target.closest('.ipucu-btn'))e.preventDefault()}));panelGizleUygula();const il=$('#aIndirL');if(il){const on=String(indirPx()),hz=hazirSecili();il.innerHTML=[['2008','pngSingle','dlSingleD'],['4110','pngDouble','dlDoubleD'],['1920','pngSlides','dlSlidesD'],['svg','SVG','dlSvgD'],['html','interactiveHtml','dlHtmlD']].map(([k,a,d])=>`<li><button data-aind="${k}" class="flex flex-col items-start gap-0 py-1.5"><span class="font-semibold flex items-center gap-2">${a==='SVG'?'SVG':esc(t(a))}${hz&&k===on?`<span class="badge badge-primary badge-sm">${esc(t('dlSuggested'))}</span>`:''}</span><span class="text-xs text-base-content/65 text-left whitespace-normal">${esc(t(d))}</span></button></li>`).join('')}$$('[data-aind]').forEach(b=>b.onclick=()=>{const k=b.dataset.aind;b.closest('details').open=false;if(k==='svg')$('#gSvg').click();else if(k==='html')agHtml();else agPng(+k)});const ub=$('#a3b');if(ub)ub.onclick=()=>ucAc();const pb=$('#aPanel');if(pb)pb.onclick=()=>{GORUNUM.panelGizli=!GORUNUM.panelGizli;panelGizleUygula();agCiz()};$$('#aAyar [data-pmod]').forEach(x=>x.onclick=()=>{AYAR_PANEL.mod=x.dataset.pmod;ayarPanelYaz();agAyarCiz()});$$('#aAyar details.ayar-bol').forEach(d=>d.addEventListener('toggle',()=>{const k=d.dataset.bol,i=AYAR_PANEL.acik.indexOf(k);if(d.open&&i<0)AYAR_PANEL.acik.push(k);else if(!d.open&&i>=0)AYAR_PANEL.acik.splice(i,1);else return;ayarPanelYaz()}));const yaz=(fn,yeniYer)=>{fn();if(yeniYer)GORUNUM.konum=null;kaydet();agCiz();agAyarCiz()};
  $('#gY').onchange=e=>yaz(()=>{g.yerlesim=e.target.value;delete g.grupKonum},true);
  $('#gYeni').onclick=()=>yaz(()=>{if(elleVar()||g.konum||g.grupKonum)once();konumBosalt();g.tohum=(g.tohum||1)+1;delete g.grupKonum},true);{const b=$('#gGaS');if(b)b.onclick=()=>yaz(()=>{if(g.grupKonum){delete g.grupKonum[g.renk];if(!Object.keys(g.grupKonum).length)delete g.grupKonum}})}const gs=$('#gSifir');if(gs)gs.onclick=()=>yaz(()=>{once();elleSifirla()},true);
  $('#gR').onchange=e=>yaz(()=>{g.renk=e.target.value},g.yerlesim!=='kuvvet');$('#gB').onchange=e=>yaz(()=>{g.boyut=e.target.value},g.yerlesim!=='kuvvet');
  const et=$('#gEt');et.oninput=()=>{const G=agG();g.etiket=+et.value>=Math.min(G.n,80)?G.n:+et.value;$('#gEtY').textContent=g.etiket>=G.n?t('all'):sayi(g.etiket);clearTimeout(et._z);et._z=setTimeout(()=>{kaydet();agCiz()},60)};
  $$('[data-stil]').forEach(b=>b.onclick=()=>yaz(()=>{g.stil=b.dataset.stil}));
  $$('[data-yazi]').forEach(b=>b.onclick=()=>yaz(()=>{if(b.dataset.yazi==='sans')delete g.yazi;else g.yazi=b.dataset.yazi}));
  const ac=(id,k)=>{const e=$('#'+id);if(e)e.onchange=()=>yaz(()=>{g[k]=e.checked},k==='aciklama')};ac('gBay','bayrak');haritaAyarBagla(yaz);if(g.yerlesim==='katman')katmanAyarBagla();ac('gSb','sb');ac('gEg','egri');ac('gGr','gri');ac('gOk','ok');ac('gAl','alan');ac('gGa','gad');ac('gAc','aciklama');ac('gIm','imzaAcik');$$('[data-rk]').forEach(e=>e.onchange=()=>yaz(()=>{g.renkler=g.renkler||{};const m=g.renkler[g.renk]=g.renkler[g.renk]||{};m[e.dataset.rk]=e.value}));{const s=$('#rkSifirla');if(s)s.onclick=()=>yaz(()=>{if(g.renkler)delete g.renkler[g.renk]})};{const d=$('#rkAc');if(d)d.ontoggle=()=>{RENK_ACIK=d.open}};$$('[data-akop]').forEach(b=>b.onclick=()=>{const k=b.dataset.akop;kopyala(k==='apa'?atifMetinleri().apa:SEKIL_KAYNAK[k])});
  const kay=(el,yaz_,gost)=>{el.oninput=()=>{yaz_();gost();clearTimeout(el._z);el._z=setTimeout(()=>{GORUNUM.konum=null;kaydet();agCiz()},120)}};
  aralikBagla('gDa','dugumAralik',1,200,true);
  {const s_=(id,k,f)=>{const e=$('#'+id);if(e)e.onchange=()=>islem(()=>{const v=f(e.value);if(v==null)delete g[k];else g[k]=v})};
    s_('gOkB','okBicim',v=>v||null);s_('gOkS','okBoy',v=>+v===1?null:+v);s_('gOkY','okYer',v=>v||null);s_('gOkT','okTers',v=>v?true:null);s_('gBc','bagCizgi',v=>v||null);s_('gBr','bagRenk',v=>v);
    const br=$('#gBrS');if(br)br.onclick=()=>islem(()=>{delete g.bagRenk})}aralikBagla('gKa','kenarAralik',0.2,40,false);
  const bo=$('#gBo');kay(bo,()=>{const v=+bo.value;if(!v)delete g.bosluk;else g.bosluk=v},()=>{$('#gBoY').textContent=sayi(+bo.value)+' px'});
  $('#gAyir').onclick=()=>{const Y=GORUNUM.konum,G=agG();if(!Y||!G)return;const st=STILLER[g.stil]||STILLER.dergi;const bay=g.bayrak&&COG.d?bayraklar(G,g.yerlesim==='harita'?g.harita.eslesme:'ad').some(Boolean):false;
    const r=yaricaplar(boyutDeger(),st,bay,g.dugumAralik).map((v,i)=>{const d=dugumOzelDizi(G);return v*(g.olcek||1)*(d&&d[i]&&d[i].boyut?d[i].boyut:1)});const Q={x:Y.x.slice(),y:Y.y.slice()};
    const once_=Q.x.map((v,i)=>v+','+Q.y[i]).join('|');cakismaGider(Q,r,{x0:-1e6,y0:-1e6,x1:1e6,y1:1e6},g.bosluk||0);if(Q.x.map((v,i)=>v+','+Q.y[i]).join('|')===once_){tost(t('noOverlaps'));return}
    const an=yerlesimAnahtar(),tasi=Y.tasi;islem(()=>{GORUNUM.konum=null;const kay=konumKaydi(an,G,Q,tasi);if(Y.olc){delete kay.elle;kay.ortak=true;if(tasi)haritaElleKoy(g,Y,G,tasi,Q.x,Q.y)}konumYaz(g,kay)});tost(t('overlapsSeparated'))};
  const es=$('#gEs');if(es)es.oninput=()=>{g.esik=+es.value;$('#gEsY').textContent=sayi(g.esik,Number.isInteger(g.esik)?0:2);clearTimeout(es._z);es._z=setTimeout(()=>{kaydet();agCiz()},60)};
  const om=$('#gOm');if(om)om.onchange=()=>{p.omurga.acik=om.checked;S.ver++;yaz(()=>{})};const oa=$('#gOmA');if(oa)oa.onchange=()=>{p.omurga.alfa=+oa.value;S.ver++;yaz(()=>{})};
  $$('[data-skop]').forEach(b=>b.onclick=()=>kopyala(SEKIL_KAYNAK[b.dataset.skop]));$$('[data-png]').forEach(b=>b.onclick=()=>agPng(+b.dataset.png));$('#gSvg').onclick=()=>{indir(dosyaAd(P().ad)+'-ag.svg',new Blob([svgDisa(agDisaSvg(),false)],{type:'image/svg+xml'}));atifGoster();tost(t('downloaded'))};
  $('#gHtml').onclick=agHtml;$('#g3b').onclick=()=>ucAc()}
/* en küçük ve en büyük değer kutuları (düğüm çapı, bağ kalınlığı; piksel). Boşsa biçemin varsayılanı kullanılır. */
function aralikHtml(id,et,ipHtml,deger,vars,en,ust,adim){const ar=gecerliAralik(deger,en,ust);const ph=x=>sayi(x,Number.isInteger(x)?0:1);
  return `<p class="ayar-baslik flex items-center gap-1">${esc(et)}${ipHtml}${ar?`<button class="btn btn-ghost btn-xs ml-auto" id="${id}S">${esc(t('resetDefault'))}</button>`:''}</p>
    <div class="flex items-center gap-1.5 text-xs"><label class="flex items-center gap-1 flex-1"><span class="text-base-content/70">${esc(t('rangeMin'))}</span><input type="number" class="input input-xs w-full" id="${id}0" min="${en}" max="${ust}" step="${adim}" value="${ar?ar[0]:''}" placeholder="${ph(vars[0])}"></label><span class="text-base-content/60">-</span>
    <label class="flex items-center gap-1 flex-1"><span class="text-base-content/70">${esc(t('rangeMax'))}</span><input type="number" class="input input-xs w-full" id="${id}1" min="${en}" max="${ust}" step="${adim}" value="${ar?ar[1]:''}" placeholder="${ph(vars[1])}"></label><span class="text-base-content/60">px</span></div>`}
function aralikBagla(id,anahtar,en,ust,yerlesim){const g=P().gorsel;const a=$('#'+id+'0'),b=$('#'+id+'1');if(!a||!b)return;
  const yaz=()=>{const x=a.value.trim(),y=b.value.trim();if(!x&&!y){if(g[anahtar]){islem(()=>{delete g[anahtar];if(yerlesim)GORUNUM.konum=null})}return}
    const st=STILLER[g.stil]||STILLER.dergi;const v0=x?sayiOku(x):(anahtar==='dugumAralik'?2*st.rmin:0.5),v1=y?sayiOku(y):(anahtar==='dugumAralik'?2*st.rmax:st.bagMax);
    if(v0==null||v1==null||v0<en||v1>ust||v0>v1){tost(t('rangeInvalid',sayi(en,en<1?1:0),sayi(ust)),'warning');return}
    islem(()=>{g[anahtar]=[v0,v1];if(anahtar==='dugumAralik')delete g.olcek;if(yerlesim)GORUNUM.konum=null})};
  let son=a.value+'|'+b.value;const dene=()=>{const v=a.value+'|'+b.value;if(v===son)return;son=v;yaz()};
  /* iki kutu arasında geçerken uygulama: ikinci değer kaybolmasın */
  [a,b].forEach(e=>{e.onblur=()=>setTimeout(()=>{if(document.activeElement!==a&&document.activeElement!==b)dene()},0);e.onkeydown=k=>{if(k.key==='Enter'){k.preventDefault();dene()}}});const s=$('#'+id+'S');if(s)s.onclick=()=>islem(()=>{delete g[anahtar];if(yerlesim)GORUNUM.konum=null})}
/* dışa aktarılan çizim: yakınlaştırma ve seçim olmadan */
function agDisaSvg(o={}){const Y=yerlesimAl();const A=agCizimAyar(o);return agSvg(A.G,Y,A.deger,A.grup,{...A.ayar,...o}).svg}
async function agPng(px){try{const s=svgDisa(agDisaSvg());const r=await svgPng(s,px/CW);const dpi=px===1920?150:600;const b=await pngDpi(r.blob,dpi);indir(dosyaAd(P().ad)+`-ag-${px}px.png`,b);tost(t('downloaded'));atifGoster()}catch(e){tost(t('pngFail'),'error')}}
function agHtml(){const p=P();const s=agDisaSvg({ipucu:true});const G=agG();const komsu=JSON.stringify(G.U.map(L=>L.map(x=>x[0])));const kenar=JSON.stringify(agCizimAyar().G.E.map(e=>[e.s,e.t]));
  const html=`<!DOCTYPE html><html lang="${S.dil}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(p.ad)}</title><style>${yaziSvgStil().replace(/<\/?style>/g,'')}body{margin:0;font-family:${yaziAile()};background:${STILLER[p.gorsel.stil].zemin}}svg{width:100vw;height:100vh;display:block}svg.v .h,svg.v .e,svg.v .d,svg.v .et,svg.v .ga{opacity:.07}svg.v .on{opacity:1!important}.d{cursor:pointer}p{position:fixed;left:12px;bottom:6px;font-size:12px;color:#6b7280;margin:0}</style></head><body>${s}<p>${esc(t('htmlNote'))}</p>
<script>(()=>{const K=${komsu},E=${kenar};const svg=document.querySelector('svg'),g=svg.querySelector('.sah');let k=1,x=0,y=0,s=null;const u=()=>{g.setAttribute('transform','translate('+x+','+y+') scale('+k+')');g.querySelectorAll('.hs').forEach(e=>e.setAttribute('stroke-width',${HARITA_CIZGI}*Math.pow(Math.max(1,k),-.65)))};
const nk=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(g.parentNode.getScreenCTM().inverse())};
svg.addEventListener('wheel',e=>{e.preventDefault();const q=nk(e),f=Math.exp(-e.deltaY*.0015),n=Math.min(8,Math.max(.4,k*f)),r=n/k;x=q.x-(q.x-x)*r;y=q.y-(q.y-y)*r;k=n;u()},{passive:false});
svg.addEventListener('pointerdown',e=>{const q=nk(e);s={x:q.x,y:q.y,a:x,b:y}});svg.addEventListener('pointerup',()=>s=null);
svg.addEventListener('pointermove',e=>{if(s){const q=nk(e);x=s.a+q.x-s.x;y=s.b+q.y-s.y;u();return}const d=e.target.closest('.d');svg.querySelectorAll('.on').forEach(z=>z.classList.remove('on'));if(!d){svg.classList.remove('v');return}const i=+d.dataset.i,S=new Set([i,...K[i]]);svg.classList.add('v');
svg.querySelectorAll('.d,.et').forEach(z=>{if(S.has(+z.dataset.i))z.classList.add('on')});svg.querySelectorAll('.e').forEach(z=>{const c=E[+z.dataset.k];if(c&&(c[0]===i||c[1]===i))z.classList.add('on')})})})()<\/script></body></html>`;
  indir(dosyaAd(p.ad)+'-ag.html',new Blob([html],{type:'text/html'}));tost(t('downloaded'));atifGoster()}

/* ---------- Harita ayarları ---------- */
function bayrakVar(){const G=agG();if(!G||!COG.d)return false;const g=P().gorsel;const e=g.yerlesim==='harita'?g.harita.eslesme:'ad';return bayraklar(G,e).filter(Boolean).length>=Math.max(1,G.n*.3)}
function haritaAyarHtml(secim){const p=P(),h=p.gorsel.harita;const ozK=p.ozellikler,ozS=p.ozellikler.filter(o=>o.tur==='sayi');if(!COG.d)return `<p class="text-xs text-error mt-1">${esc(t('mapNoData'))}</p>`;
  const Y=GORUNUM.konum&&GORUNUM.konum.harita?GORUNUM.konum:null;const G=agG();const eks=Y?Y.eksik:[];
  return `<div class="mt-2 pl-2 border-l-2 border-primary/40 space-y-1.5">
    <p class="ayar-baslik mt-0 flex items-center gap-1">${esc(t('mapType'))}${ip('haritaTur')}</p>${secim('hT',h.tur,[['dunya',t('mapWorld')],['kita',t('mapContinent')],['bolge',t('mapRegions')],['koord',t('mapCoords')],['ozel',t('mapCustom')]])}
    ${h.tur==='kita'?secim('hK',h.kita,KITALAR.map(k=>[k,t('kita_'+k.replace(' ','_'))])):''}
    ${h.tur==='bolge'?secim('hU',h.ulke,bolgeUlkeleri().map(u=>[u.a3,`${u.ad} (${u.n})`])):''}
    ${h.tur==='koord'?`<div class="grid grid-cols-2 gap-1"><label class="text-xs">${esc(t('latitude'))}${secim('hLa',h.enlem,[['',t('choose')],...ozS.map(o=>['oz:'+o.k,o.ad])])}</label><label class="text-xs">${esc(t('longitude'))}${secim('hLo',h.boylam,[['',t('choose')],...ozS.map(o=>['oz:'+o.k,o.ad])])}</label></div>`:''}
    ${h.tur==='ozel'?`<button class="btn btn-xs btn-block" id="hGeo">${IK.ice}<span>${esc(h.geo?t('geoReplace'):t('geoLoad'))}</span></button>${h.geo?`<label class="text-xs block">${esc(t('geoField'))}${secim('hGA',h.geoAlan||'',[['',t('auto')],...[...new Set((h.geo.features||[]).flatMap(f=>Object.keys(f.properties||{})))].slice(0,60).map(k=>[k,k])])}</label>`:''}`:''}
    ${h.tur!=='koord'?`<p class="ayar-baslik flex items-center gap-1">${esc(t('mapMatch'))}${ip('haritaEslesme')}</p>${secim('hE',h.eslesme,[['ad',t('nodeName')],...ozK.map(o=>['oz:'+o.k,o.ad])])}`:''}
    ${Y?`<p class="text-xs ${eks.length?'text-warning':'text-success'}">${esc(eks.length?t('mapUnmatched',sayi(eks.length),sayi(G.n)):t('mapAllMatched'))}</p>${eks.length?`<p class="text-xs text-base-content/70 max-h-20 overflow-auto">${esc(eks.slice(0,40).map(i=>G.ad[i]).join(', '))}${eks.length>40?' …':''}</p>`:''}`:''}</div>`}
function haritaAyarBagla(yaz){const p=P(),h=p.gorsel.harita;const deg=(id,k)=>{const e=$('#'+id);if(e)e.onchange=()=>yaz(()=>{h[k]=e.value},true)};
  deg('hT','tur');deg('hK','kita');deg('hU','ulke');deg('hLa','enlem');deg('hLo','boylam');deg('hE','eslesme');deg('hGA','geoAlan');
  const gb=$('#hGeo');if(gb)gb.onclick=async()=>{const f=await dosyaOku('.geojson,.json');if(!f)return;try{const j=JSON.parse(await f.text());if(j.type!=='FeatureCollection'||!Array.isArray(j.features))throw 0;
    const sade={type:'FeatureCollection',features:j.features.filter(x=>x&&x.geometry).map(x=>({type:'Feature',properties:x.properties||{},geometry:x.geometry}))};if(JSON.stringify(sade).length>15e6){tost(t('geoTooBig'),'warning');return}
    yaz(()=>{h.geo=sade;h.geoAlan='';haritaElleSil(p.gorsel,k=>k.startsWith('harita:ozel:'));konumSil(p.gorsel,x=>x.y==='harita')},true);tost(t('geoLoaded',sayi(sade.features.length)))}catch(e){tost(t('geoBad'),'error')}}}
