/* ====================== ÖRNEK PROJE 4: Küresel hurda demir ticareti ======================
   Veri js/3e-hurda-veri.js dosyasındadır (UN Comtrade, HS 7204). Bağ ihracatçıdan ithalatçıya yönelir, ağırlık milyon ABD dolarıdır. */
const HURDA_YIL=Object.keys(HURDA).sort();
function ornekHurda(){const p=bosProje();const tr=S.dil==='tr';p.ad=t('sample4Name');p.yonlu=true;p.agirlikli=true;
  const iso=[...new Set(Object.values(HURDA).flat().flatMap(e=>[e[0],e[1]]))];
  p.ozellikler=[{k:'iso',ad:t('attrCountryCode'),tur:'kat'},{k:'kita',ad:t('attrContinent'),tur:'kat'}];
  p.dugumler=iso.map(a=>{const u=COG.ulke&&COG.ulke.get(a);return {id:'u'+a,ad:u?(tr?u.tr:u.en):a,oz:{iso:a,kita:u?(tr?(KITA_TR[u.k]||u.k):u.k):''}}}).sort((a,b)=>a.ad.localeCompare(b.ad,S.dil));
  const son=HURDA_YIL[HURDA_YIL.length-1],onc=HURDA_YIL[HURDA_YIL.length-2];
  p.iliskiler=HURDA_YIL.map(y=>({id:'h'+y,ad:t('sample4Rel',y),kenarlar:HURDA[y].map(([a,b,w])=>['u'+a,'u'+b,w])}));p.aktif='h'+son;
  p.gorsel={...GORSEL_VARSAYILAN,harita:{...GORSEL_VARSAYILAN.harita,tur:'dunya',eslesme:'oz:iso'},yerlesim:'harita',bayrak:true,renk:'oz:kita',boyut:'dereceGiris',etiket:16};
  p.ei.oz='kita';p.qap={bagimli:'h'+son,bagimsiz:['h'+onc,'oz:kita'],perm:1000};p.not=t('sample4Note');p.kaynak='hurda';return p}
/* Veri sekmesindeki "Verinin kaynağı" kutusu: hurda demir örneği */
function hurdaKaynakKutusu(){const L=['cetin2023','comtrade'].map(k=>KAYNAK[k]);const bag=m=>esc(m).replace(/(https:\/\/[^\s<]+)/g,'<a class="link link-primary" href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  return `<div class="text-sm max-w-4xl"><p class="text-base-content/80 leading-relaxed">${esc(t('sample4Note'))}</p><h3 class="font-bold mt-4 mb-1">${esc(ga('yontem','kaynakca'))}</h3><ul class="space-y-1.5">${L.map(m=>`<li class="pl-6 -indent-6 break-words">${bag(m)}</li>`).join('')}</ul>
    <button class="btn btn-xs mt-3" id="kKopyaH">${esc(ga('atif','kopyala'))}</button></div>`}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='kKopyaH')kopyala(['cetin2023','comtrade'].map(k=>KAYNAK[k]).join('\n'))});
