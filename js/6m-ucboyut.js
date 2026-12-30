/* 3B sayfa (ag-masasi-3b.html): o an açık olan ağı yeni sekmedeki 3B sayfaya iletir.
   Veri tarayıcıdan çıkmaz: yalnız bu sayfanın açtığı pencereye, o pencere "hazırım" dediğinde gönderilir. */
const UC_DOSYA='ag-masasi-3b.html',UC_CANLI='https://behiccetin.github.io/ag-masasi/ag-masasi-3b.html',UC_BEKLE=8000;let ucPencere=null,ucSaat=0,ucGeldi=false;
/* 3B sayfadaki "sütun yüksekliği" seçenekleri: [anahtar, Türkçe ad, İngilizce ad, yalnız yönlü ağda mı] */
const UC_OLCUT=[['derece','Derece','Degree',0],['dereceGiris','Giriş derecesi','In-degree',1],['dereceCikis','Çıkış derecesi','Out-degree',1],['gucGiris','Ağırlıklı giriş derecesi','Weighted in-degree',1],['gucCikis','Ağırlıklı çıkış derecesi','Weighted out-degree',1],['arasindalik','Arasındalık','Betweenness',0],['yakinlik','Yakınlık','Closeness',0],['ozvektor','Özvektör','Eigenvector',0],['pagerank','PageRank','PageRank',0]];
/* iki türlü ağın saklanan üyeliği: yalnız var olan ilişkiler ve düğümler kalır */
function ucDuzelt(p){const k=p.ikiMod;if(!k||typeof k!=='object'||Array.isArray(k)){delete p.ikiMod;return}const il=new Set(p.iliskiler.map(r=>r.id)),ids=new Set(p.dugumler.map(d=>d.id)),o={};
  for(const [rid,I] of Object.entries(k)){if(!il.has(rid)||!I||!Array.isArray(I.olay)||!Array.isArray(I.uye))continue;const olay=I.olay.slice(0,20000).map(x=>String(x??'')),uye=I.uye.filter(u=>Array.isArray(u)&&ids.has(String(u[0]))&&Number.isInteger(u[1])&&u[1]>=0&&u[1]<olay.length).slice(0,20000).map(u=>[String(u[0]),u[1]]);if(olay.length&&uye.length)o[rid]={olay,uye}}
  if(Object.keys(o).length)p.ikiMod=o;else delete p.ikiMod}
function ucIkiMod(p){const I=p.ikiMod&&p.ikiMod[p.aktif];if(!I)return null;const ad=new Map(p.dugumler.map(d=>[d.id,d.ad])),ai=new Map(),alt=[],kul=new Map(),ust=[],bag=[];
  for(const [id,e] of I.uye){if(!ad.has(id)||e>=I.olay.length)continue;if(!ai.has(id)){ai.set(id,alt.length);alt.push(ad.get(id))}if(!kul.has(e)){kul.set(e,ust.length);ust.push(I.olay[e])}bag.push([kul.get(e),ai.get(id)])}
  return bag.length?{ustAd:t('uc3dEvents'),altAd:t('uc3dActors'),ust,alt,bag}:null}
function ucVeri(){const p=P(),G=agG();if(!G||!G.n)return null;
  const yer=dgYerler(p,G),kay=p.gorsel.renk,RG=kay==='yok'?null:renkGrubu(kay),pal=STILLER.dergi.palet,ozel=(p.gorsel.renkler||{})[kay]||{};
  let gruplar=[],gi=new Map();
  if(RG){const say=new Map();RG.grup.forEach(g=>{if(g!=null&&g!=='')say.set(g,(say.get(g)||0)+1)});
    [...say].sort((a,b)=>b[1]-a[1]||String(a[0]).localeCompare(String(b[0]),'tr')).forEach(([g],i)=>{gi.set(g,i);const o=ozel[g];gruplar.push({ad:String(RG.ad?RG.ad(g):g),renk:typeof o==='string'&&/^#[0-9a-f]{6}$/i.test(o)?o:pal[i%pal.length]})})}
  const dugumler=G.ad.map((ad,i)=>({ad,g:RG&&gi.has(RG.grup[i])?gi.get(RG.grup[i]):-1,yer:yer(i)}));
  const sira=new Map(G.ids.map((id,i)=>[id,i])),U=karsUygun(p),kat=(ad,g)=>({ad,k:g.E.filter(e=>e.s!==e.t&&e.w>0&&isFinite(e.w)).map(e=>[sira.get(g.ids[e.s]),sira.get(g.ids[e.t]),e.w]).filter(e=>e[0]!=null&&e[1]!=null)});
  const cok=U.length>1&&U.some(r=>r.id===p.aktif),katmanlar=cok?U.map(r=>kat(r.ad,karsG(r.id))):[kat((p.iliskiler.find(r=>r.id===p.aktif)||{}).ad||'',G)];
  let olcut=[],cekirdek=null;try{const O=agOlc();if(O&&O.D)olcut=UC_OLCUT.filter(([k,,,y])=>Array.isArray(O.D[k])&&O.D[k].length===G.n&&(!y||G.yonlu)).map(([k,tr,en])=>({k,ad:{tr,en},v:O.D[k].map(x=>typeof x==='number'&&isFinite(x)?x:0)}))}catch(e){}
  try{const C=agCp();if(C){const g=cpGrup(C);if(Array.isArray(g)&&g.length===G.n)cekirdek=g.map(x=>x==='a')}}catch(e){}
  return {olcut,cekirdek,ikiMod:ucIkiMod(p),tur:'ag-masasi-3b',surum:1,dil:S.dil,baslik:p.ad||'',yonlu:!!G.yonlu,agirlikli:!!G.agirlikli,dugumler,gruplar,grupBaslik:RG?RG.baslik||'':'',katmanlar,aktif:cok?Math.max(0,U.findIndex(r=>r.id===p.aktif)):0}}
/* 3B sayfa ayrı bir dosyadır. Ağ Masası tek başına indirilmişse yanında olmayabilir: sayfa "hazırım" demezse düğmenin altında ne yapılacağı yazar. */
function ucNot(goster){if(goster&&typeof ayarBolGit==='function'&&$('#aAyar'))ayarBolGit('cikti');const el=$('#g3bNot');if(!el)return;if(!goster){el.hidden=true;el.innerHTML='';return}
  el.innerHTML=`<p class="text-xs leading-snug text-base-content/80">${esc(t('uc3dMissing',UC_DOSYA))}</p><button class="btn btn-xs btn-block mt-1.5" id="g3bCanli">${esc(t('uc3dOnline'))}</button>`;el.hidden=false;
  $('#g3bCanli').onclick=()=>ucAc(UC_CANLI)}
function ucAc(adres){const v=ucVeri();if(!v||!v.katmanlar.some(L=>L.k.length)){tost(t('uc3dNoTies'),'warning');return}
  const hedef=typeof adres==='string'?adres:UC_DOSYA,w=window.open(hedef,'_blank');if(!w){tost(t('uc3dBlocked'),'warning');return}
  ucPencere=w;ucGeldi=false;ucNot(false);clearTimeout(ucSaat);
  if(hedef===UC_DOSYA)ucSaat=setTimeout(()=>{let kapali=false;try{kapali=w.closed}catch(_){}if(!ucGeldi&&!kapali&&ucPencere===w)ucNot(true)},UC_BEKLE)}
addEventListener('message',e=>{if(!ucPencere||e.source!==ucPencere||!e.data||e.data.tur!=='ag-masasi-3b-hazir')return;ucGeldi=true;clearTimeout(ucSaat);ucNot(false);const v=ucVeri();if(v)try{e.source.postMessage(v,'*')}catch(_){}});
