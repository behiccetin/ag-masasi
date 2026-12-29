/* ====================== ELLE DÜZEN DEPOSU ======================
   Haritada: gorsel.haritaElle = {[haritanın kimliği]: {düğüm: [x, y]}}; yerler izdüşüm biriminde tutulur ve bütün ilişkilerde (yıllarda) geçerlidir.
   Öteki yerleşimlerde: her ilişkinin kendi kaydı vardır. gorsel.konum son yazılan, gorsel.konumlar ötekilerdir.
   Kayıt = {anahtar, poz:{düğüm:[x, y]}, elle:[taşınanlar]}; anahtar tutuyorsa uygulanır. Haritadaki kayıt (ortak: true) yalnız "Üst üste binenleri ayır" sonucunu taşır. */
const KONUM_EN=24;
const konumParca=x=>{const a=String(x.anahtar||'').split('|');return {r:a[0],y:a[3],kim:a[0]+'|'+a[3]+'|'+(a[6]||'')}};
const konumHepsi=g=>[g.konum,...(g.konumlar||[])].filter(x=>x&&x.poz);
const konumBul=(g,k)=>konumHepsi(g).find(x=>x.anahtar===k)||null;
function konumKoy(g,L){g.konum=L[0]||null;if(L.length>1)g.konumlar=L.slice(1,KONUM_EN);else delete g.konumlar}
/* aynı ilişkinin aynı yerleşimdeki eski kaydının yerine geçer, öteki yıllarınkine dokunmaz */
function konumYaz(g,kay){const kim=konumParca(kay).kim;konumKoy(g,[kay,...konumHepsi(g).filter(x=>konumParca(x).kim!==kim)])}
function konumSil(g,kosul){konumKoy(g,konumHepsi(g).filter(x=>!kosul(konumParca(x),x)))}
const haritaElleAl=(g=P().gorsel)=>g.yerlesim==='harita'&&g.haritaElle&&g.haritaElle[kutuYer(g)]||null;
function haritaElleKoy(g,Y,G,ids,X=Y.x,Z=Y.y){const y=kutuYer(g),[o,ox,oy]=Y.olc;const H=g.haritaElle=g.haritaElle||{};const E=H[y]=H[y]||{};G.ids.forEach((id,i)=>{if(ids.has(id))E[id]=[+((X[i]-ox)/o).toPrecision(8),+((Z[i]-oy)/o).toPrecision(8)]})}
function haritaElleSil(g,kosul){if(!g.haritaElle)return;for(const k of Object.keys(g.haritaElle))if(kosul(k))delete g.haritaElle[k];if(!Object.keys(g.haritaElle).length)delete g.haritaElle}
/* sürükleme bitince: geri alınabilir */
function tasimaKaydet(id){const g=P().gorsel,G=agG(),Y=GORUNUM.konum;once();if(Y.olc)haritaElleKoy(g,Y,G,new Set([id]));else{Y.elle=true;konumYaz(g,konumKaydi(GORUNUM.anahtar,G,Y,Y.tasi))}kaydet()}
/* o anki çizimde sıfırlanacak elle düzen var mı */
const elleVar=()=>{const g=P().gorsel;return !!(haritaElleAl(g)||konumBul(g,yerlesimAnahtar()))};
function elleSifirla(){const g=P().gorsel;if(g.yerlesim==='harita'){const y=kutuYer(g);haritaElleSil(g,k=>k===y);konumSil(g,x=>x.y==='harita')}else{const k=yerlesimAnahtar();konumSil(g,(_,x)=>x.anahtar===k)}}
/* "Yeniden diz": yeni tohum bütün yerleşimleri değiştirdiği için eski kayıtlar geçersiz kalır */
function konumBosalt(){const g=P().gorsel;if(g.yerlesim==='harita'){const y=kutuYer(g);haritaElleSil(g,k=>k===y)}g.konum=null;delete g.konumlar}
const konumImza=g=>JSON.stringify([g.konum||null,g.konumlar||null,g.haritaElle||null]);
/* Bağları değiştiren toplu işlem (ör. düğüm birleştirme): geçerli kayıtlar yeni yapının anahtarıyla sürer */
function konumTasiyarak(p,fn){const g=p.gorsel,ak=p.aktif;const an=r=>{p.aktif=r;const G=agKur(p);const k=G&&G.n?yerlesimAnahtar(p,G):null;p.aktif=ak;return k};
  const gec=konumHepsi(g).filter(x=>{const r=konumParca(x).r;return p.iliskiler.some(z=>z.id===r)&&an(r)===x.anahtar});const s=fn();const ids=new Set(p.dugumler.map(d=>d.id));
  for(const x of gec){for(const id of Object.keys(x.poz))if(!ids.has(id))delete x.poz[id];if(x.elle)x.elle=x.elle.filter(id=>ids.has(id));x.anahtar=an(konumParca(x).r)||x.anahtar}
  for(const E of Object.values(g.haritaElle||{}))for(const id of Object.keys(E))if(!ids.has(id))delete E[id];return s}
/* dosyadan gelen kayıtların denetimi */
function konumDuzelt(g,ids,rel){const nk=q=>Array.isArray(q)&&q.length===2&&q.every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<1e5);const sz=(o)=>Object.fromEntries(Object.entries(o||{}).filter(([id,q])=>ids.has(id)&&nk(q)));
  const L=[g.konum,...(Array.isArray(g.konumlar)?g.konumlar:[])].filter(x=>x&&typeof x==='object'&&typeof x.anahtar==='string'&&x.poz&&typeof x.poz==='object'&&rel.has(konumParca(x).r)).map(x=>({anahtar:x.anahtar,poz:sz(x.poz),...(x.ortak===true?{ortak:true}:{}),...(Array.isArray(x.elle)?{elle:x.elle.map(String).filter(id=>ids.has(id))}:{})}));konumKoy(g,L);
  const H={};if(g.haritaElle&&typeof g.haritaElle==='object')for(const [k,E] of Object.entries(g.haritaElle)){const y=E&&typeof E==='object'?sz(E):{};if(Object.keys(y).length)H[k]=y}if(Object.keys(H).length)g.haritaElle=H;else delete g.haritaElle}
