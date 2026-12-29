/* ====================== AD TEMİZLEME ======================
   Aynı kişi, kurum ya da ülkenin farklı yazılmış adlarını bulur, kullanıcının onayladıklarını tek düğümde birleştirir.
   Nedenler: yazim (harf, boşluk, noktalama farkı), ulke (iki dilde ya da iki biçimde aynı ülke), sira (sözcük sırası), bas (baş harfle kısaltma), benzer (bir iki harf farkı).
   İlk ikisi güçlü sayılır ve önceden işaretlenir; ötekileri kullanıcı işaretler. Hiçbir birleştirme onaysız yapılmaz. */
const AD_SINIR=2500;/* bundan büyük ağda bütün çiftler harf harf karşılaştırılmaz */
const adSozcuk=s=>katla(String(s??'')).normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(' ').filter(Boolean);
/* yer değiştirmeyi tek hata sayan düzeltme uzaklığı; sınırı aşınca durur */
function adUzaklik(a,b,sinir){const n=a.length,m=b.length;if(Math.abs(n-m)>sinir)return sinir+1;let x=null,y=Array.from({length:m+1},(_,j)=>j);
  for(let i=1;i<=n;i++){const z=[i];let en=i;for(let j=1;j<=m;j++){const c=a[i-1]===b[j-1]?0:1;let v=Math.min(y[j]+1,z[j-1]+1,y[j-1]+c);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,x[j-2]+1);z.push(v);if(v<en)en=v}if(en>sinir)return sinir+1;x=y;y=z}return y[m]}
/* "B. Çetin" ile "Behiç Çetin": sözcükler sırayla ya aynı ya da birinin baş harfi; en az bir uzun sözcük aynı */
function adBasHarf(a,b){if(a.length!==b.length||a.length<2)return false;let ayni=0,bas=0;for(let i=0;i<a.length;i++){if(a[i]===b[i]){if(a[i].length>2)ayni++;continue}const [k,u]=a[i].length<b[i].length?[a[i],b[i]]:[b[i],a[i]];if(k.length===1&&u.length>1&&u[0]===k)bas++;else return false}return ayni>0&&bas>0}
/* dönüş: [{ids:[...], neden, guclu}] */
function adAdaylari(p,o={}){const D=p.dugumler.map(d=>{const s=adSozcuk(d.ad);return {id:d.id,s,k:s.join(''),q:s.slice().sort().join(' '),ulke:ulkeBul(d.ad),rakam:(s.join(' ').match(/\p{N}+/gu)||[]).join('|')}});
  const ayri=new Set((p.adAyri||[]).map(([a,b])=>a<b?a+'|'+b:b+'|'+a));const ayriMi=(a,b)=>ayri.has(a<b?a+'|'+b:b+'|'+a);
  const kume=D.map((_,i)=>i),kok=i=>{while(kume[i]!==i)i=kume[i]=kume[kume[i]];return i};const neden=new Map();
  const esle=(anah,ad)=>{const m=new Map();D.forEach((d,i)=>{const k=anah(d);if(!k)return;if(!m.has(k)){m.set(k,i);return}const j=m.get(k);if(ayriMi(D[i].id,D[j].id))return;const a=kok(i),b=kok(j);if(a!==b){kume[a]=b;neden.set(b,neden.has(b)||neden.has(a)?(neden.get(b)||neden.get(a)):ad)}})};
  esle(d=>d.k,'yazim');esle(d=>d.ulke,'ulke');
  const G=new Map();D.forEach((_,i)=>{const r=kok(i);if(!G.has(r))G.set(r,[]);G.get(r).push(i)});const son=[...G].filter(([,L])=>L.length>1).map(([r,L])=>({ids:L.map(i=>D[i].id),neden:neden.get(r)||'yazim',guclu:true}));
  if(o.yalnizGuclu)return son;
  /* zayıf nedenler: güçlü kümelerin temsilcileri arasında çift çift */
  const T=[...G.values()].map(L=>L[0]).filter(i=>D[i].k),zayif=(i,j,n)=>{if(!ayriMi(D[i].id,D[j].id))son.push({ids:[D[i].id,D[j].id],neden:n,guclu:false})};const gor=new Set();
  const sm=new Map();T.forEach(i=>{if(D[i].s.length<2)return;const k=D[i].q;if(!sm.has(k))sm.set(k,[]);sm.get(k).forEach(j=>{gor.add(j+'|'+i);zayif(j,i,'sira')});sm.get(k).push(i)});
  if(T.length<=AD_SINIR)for(let a=0;a<T.length;a++)for(let b=a+1;b<T.length;b++){const i=T[a],j=T[b],x=D[i],y=D[j];if(gor.has(i+'|'+j)||x.rakam!==y.rakam||(x.ulke&&y.ulke))continue;
    if(adBasHarf(x.s,y.s)){zayif(i,j,'bas');continue}const kisa=Math.min(x.k.length,y.k.length),sn=kisa>=9?2:kisa>=5?1:0;if(sn&&adUzaklik(x.k,y.k,sn)<=sn)zayif(i,j,'benzer')}
  return son}
/* her düğümün ilişki başına bağ sayısı */
function adBagSayilari(p){const m=new Map(p.dugumler.map(d=>[d.id,new Map()]));for(const r of p.iliskiler)for(const [a,b] of r.kenarlar){for(const x of a===b?[a]:[a,b]){const y=m.get(x);y.set(r.id,(y.get(r.id)||0)+1)}}return m}
/* sil'i tut'a katar; dönüş: {dongu, toplanan, celiski:[{oz, tut, sil}]} */
function dugumBirlestir(p,tut,sil){const R={dongu:0,toplanan:0,celiski:[]};const A=p.dugumler.find(d=>d.id===tut),B=p.dugumler.find(d=>d.id===sil);if(!A||!B||A===B)return R;const cv=x=>x===sil?tut:x;
  for(const r of p.iliskiler){const yer=new Map(),L=[];for(const e of r.kenarlar){const eski=e[0]===e[1],a=cv(e[0]),b=cv(e[1]);if(a===b&&!eski){R.dongu++;continue}if(a!==tut&&b!==tut){L.push(e);continue}
      const k=p.yonlu||a<b?a+'>'+b:b+'>'+a;if(yer.has(k)){yer.get(k)[2]+=e[2];R.toplanan++}else{const y=[a,b,e[2]];yer.set(k,y);L.push(y)}}r.kenarlar=L}
  for(const o of p.ozellikler){const x=A.oz[o.k],y=B.oz[o.k],bos=v=>v==null||v==='';if(bos(y))continue;if(bos(x))A.oz[o.k]=y;else if(String(x)!==String(y))R.celiski.push({oz:o.ad,tut:x,sil:y})}
  p.dugumler=p.dugumler.filter(d=>d!==B);const g=p.gorsel;
  if(g.dugum&&g.dugum[sil]){if(!g.dugum[tut])g.dugum[tut]=g.dugum[sil];delete g.dugum[sil]}
  if(g.kenar){const K={};for(const [k,v] of Object.entries(g.kenar)){const m=k.match(/^([^|]*)\|([^>~]*)([>~])(.*)$/);if(!m||(m[2]!==sil&&m[4]!==sil)){K[k]=v;continue}let a=cv(m[2]),b=cv(m[4]);if(a===b)continue;if(m[3]==='~'&&a>b)[a,b]=[b,a];const y=m[1]+'|'+a+m[3]+b;if(!K[y]&&!g.kenar[y])K[y]=v}if(Object.keys(K).length)g.kenar=K;else delete g.kenar}
  const uye=L=>Array.isArray(L)?[...new Set(L.map(cv))]:L;if(g.kutu)g.kutu.liste.forEach(k=>{if(k.uye)k.uye=uye(k.uye)});for(const L of Object.values(g.grupKonum||{}))L.forEach(x=>{if(x.uye)x.uye=uye(x.uye)});p.topluluk.adlar.forEach(x=>{x.uye=uye(x.uye)});
  for(const E of Object.values(g.haritaElle||{}))if(E[sil]){if(!E[tut])E[tut]=E[sil];delete E[sil]}
  p.adAyri=(p.adAyri||[]).map(([a,b])=>[cv(a),cv(b)]).filter(([a,b])=>a!==b);if(!p.adAyri.length)delete p.adAyri;return R}
/* secim: [{ids, ad}] ; ilk kimlik değil, adı kalan düğüm korunur. Üst üste binen seçimler zincirlenir. */
function adBirlestirUygula(p,secim){const son=new Map(),bul=x=>{while(son.has(x))x=son.get(x);return x};const R={grup:0,silinen:0,dongu:0,toplanan:0,celiski:[]};
  konumTasiyarak(p,()=>{for(const s of secim){const L=[...new Set(s.ids.map(bul))];if(L.length<2)continue;const ad=id=>p.dugumler.find(d=>d.id===id).ad;const tut=L.find(id=>ad(id)===s.ad)||L[0];const eski=L.map(ad);
      for(const id of L){if(id===tut)continue;const z=dugumBirlestir(p,tut,id);son.set(id,tut);R.silinen++;R.dongu+=z.dongu;R.toplanan+=z.toplanan;R.celiski.push(...z.celiski.map(c=>({...c,ad:s.ad})))}
      p.dugumler.find(d=>d.id===tut).ad=s.ad;R.grup++;gunlukEkle(t('logMerge',eski.join(', '),s.ad))}});return R}

/* ---------- Pencere ---------- */
const adGucluSay=()=>ob('adg',()=>P().dugumler.length>20000?0:adAdaylari(P(),{yalnizGuclu:true}).length);
function adTemizlePencere(){const p=P(),L=adAdaylari(p),ad=new Map(p.dugumler.map(d=>[d.id,d.ad])),say=adBagSayilari(p),relAd=new Map(p.iliskiler.map(r=>[r.id,r.ad]));const topB=id=>topla([...say.get(id).values()]);
  const buyuk=p.dugumler.length>AD_SINIR?`<div class="mb-3">${uyari(t('cleanLarge',sayi(AD_SINIR)),'info')}</div>`:'';
  if(!L.length){pencere(t('cleanTitle'),buyuk+`<p>${esc(t('cleanNone'))}</p>`,null,{ip:'adTemizle'});return}
  const resmi=ids=>{const u=ulkeBul(ad.get(ids[0]));const c=u&&COG.ulke.get(u);const x=c&&(S.dil==='tr'?c.tr:c.en);return ids.map(i=>ad.get(i)).find(a=>a===x)};
  const kalan=x=>(x.neden==='ulke'&&resmi(x.ids))||x.ids.slice().sort((a,b)=>topB(b)-topB(a)||ad.get(b).length-ad.get(a).length).map(i=>ad.get(i))[0];
  const ortak=x=>p.iliskiler.filter(r=>x.ids.filter(i=>say.get(i).get(r.id)).length>1).map(r=>r.ad);
  const kart=(x,z)=>{const o=ortak(x),k=kalan(x);return `<li class="border border-base-300 rounded-box p-3" data-adk="${z}"><div class="flex flex-wrap items-center gap-2"><label class="flex items-center gap-2 font-semibold"><input type="checkbox" class="checkbox checkbox-sm checkbox-primary" data-adb="${z}" ${x.guclu?'checked':''}>${esc(t('cleanMerge'))}</label><span class="badge badge-ghost badge-sm">${esc(t('cleanWhy_'+x.neden))}</span><button class="btn btn-ghost btn-xs ml-auto" data-ada="${z}">${esc(t('cleanDifferent'))}</button></div>
      <div class="mt-2 space-y-1">${x.ids.map((id,q)=>`<label class="flex items-baseline gap-2"><input type="radio" class="radio radio-xs self-center" name="adr${z}" value="${q}" ${ad.get(id)===k&&x.ids.findIndex(i=>ad.get(i)===k)===q?'checked':''}><span class="font-medium">${esc(ad.get(id))}</span><span class="text-xs text-base-content/60">${esc(topB(id)?[...say.get(id)].slice(0,4).map(([r,n])=>relAd.get(r)+': '+t('nTies',sayi(n))).join(', ')+(say.get(id).size>4?' …':''):t('cleanNoTies'))}</span></label>`).join('')}</div>
      <label class="flex items-center gap-2 mt-2 text-sm"><span class="whitespace-nowrap">${esc(t('cleanKeep'))}</span><input class="input input-xs flex-1" data-adn="${z}" value="${esc(k)}" maxlength="200"></label>${o.length?`<p class="text-xs text-warning mt-2">${esc(t('cleanBoth',liste(o.slice(0,4))))}</p>`:''}</li>`};
  const bol=(b,f)=>{const s=L.map((x,z)=>[x,z]).filter(([x])=>f(x));return s.length?`<h3 class="font-bold mt-4 mb-2">${esc(t(b,sayi(s.length)))}</h3><ul class="space-y-2">${s.map(([x,z])=>kart(x,z)).join('')}</ul>`:''};
  pencere(t('cleanTitle'),buyuk+`<p class="text-sm text-base-content/75">${esc(t('cleanLead'))}</p>${bol('cleanStrong',x=>x.guclu)}${bol('cleanWeak',x=>!x.guclu)}`,[{ad:t('cancel'),d:null},{ad:t('cleanApply'),c:'btn-primary',id:'adUygula',f:()=>{
    const S1=L.map((x,z)=>({x,z})).filter(({z})=>{const b=$(`[data-adb="${z}"]`);return b&&b.checked}).map(({x,z})=>({ids:x.ids,ad:$(`[data-adn="${z}"]`).value.trim()}));if(!S1.length){tost(t('cleanPick'),'warning');return false}
    for(const s of S1){if(!s.ad){tost(t('nameRequired'),'warning');return false}const icinde=new Set(S1.filter(q=>q===s||q.ids.some(i=>s.ids.includes(i))).flatMap(q=>q.ids));if(p.dugumler.some(d=>!icinde.has(d.id)&&adAnahtar(d.ad)===adAnahtar(s.ad))||S1.some(q=>q!==s&&!q.ids.some(i=>s.ids.includes(i))&&adAnahtar(q.ad)===adAnahtar(s.ad))){tost(t('dupNodeName')+' ('+s.ad+')','warning');return false}}
    GORUNUM.konum=null;GORUNUM.secili=null;const R=islem(()=>adBirlestirUygula(p,S1));setTimeout(()=>adSonucPencere(R),0)}}],{genis:true,ip:'adTemizle',acilinca:()=>{
      L.forEach((x,z)=>{$$(`[name="adr${z}"]`).forEach(r=>r.onchange=()=>{$(`[data-adn="${z}"]`).value=ad.get(x.ids[+r.value]);$(`[data-adb="${z}"]`).checked=true})});
      $$('[data-ada]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.ada];islem(()=>{p.adAyri=p.adAyri||[];for(let i=0;i<x.ids.length;i++)for(let j=i+1;j<x.ids.length;j++)p.adAyri.push([x.ids[i],x.ids[j]])});const k=$(`[data-adk="${b.dataset.ada}"]`);if(k)k.remove()})}})}
function adSonucPencere(R){const c=R.celiski;pencere(t('cleanDone'),`<ul class="list-disc pl-5 space-y-1"><li>${esc(t('cleanR1',sayi(R.silinen)))}</li>${R.toplanan?`<li>${esc(t('cleanR2',sayi(R.toplanan)))}</li>`:''}${R.dongu?`<li>${esc(t('cleanR3',sayi(R.dongu)))}</li>`:''}</ul>${c.length?`<p class="mt-3 font-semibold">${esc(t('cleanR4'))}</p><div class="overflow-x-auto max-h-60"><table class="stablo"><thead><tr><th>${esc(t('nodeName'))}</th><th>${esc(t('attribute'))}</th><th>${esc(t('cleanKept'))}</th><th>${esc(t('cleanDropped'))}</th></tr></thead><tbody>${c.slice(0,200).map(x=>`<tr><td>${esc(x.ad)}</td><td>${esc(x.oz)}</td><td>${esc(x.tut)}</td><td>${esc(x.sil)}</td></tr>`).join('')}</tbody></table></div>`:''}<p class="text-sm text-base-content/70 mt-3">${esc(t('cleanUndo'))}</p>`,[{ad:t('undo'),c:'btn-ghost',f:()=>geriAl()},{ad:t('close'),c:'btn-primary'}])}
