/* Ağ Masası 3B (deneme): dünya küresi üzerinde ağ. three.js (MIT) ile. */
const KAYNAK_HTML = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GORUNUMLER, PAYLASILAN } from './gorunum.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EK } from './metin.js';
import { pptxYap, KAMERA, ACI } from './pptx.js';

const V = JSON.parse(document.getElementById('veri').textContent);
const $ = s => document.querySelector(s);
const A = Object.assign({ set: 0, yil: -1, gor: 'kure', olcut: 'guc', bag: 60, etiket: 14, odak: null, oynat: false, sure: 2.5, sabit: true, yukseklik: 1, kalinlik: 1, don: true, hiz: 1, akis: true, tema: 'koyu', dil: 'tr', boylam: 78, enlem: 18, uzak: 3.7, panel: true }, V.ayar || {});

const M = {
  tr: { veri: 'Veri', gorSec: 'Görünüm', kure: 'Dünya küresi', yok: '(bu veriyle olmaz)', ipGor: 'Aynı ağın yedi ayrı üç boyutlu görünümü. Soluk olanlar bu veriyle çizilemez, nedeni altta yazar.', olcut: 'Sütun yüksekliği', guc: 'Ağırlıklı derece', yukOlcut: 'Sütun yüksekliği: {0}.', gosterilenGor: '{0} bağdan en güçlü {1} tanesi, {2} düğüm.', gosterilenKat: '{0} kat, toplam {1} bağ, {2} düğüm.', okAlan: 'Ok alan düğümü gösterir.', yil: 'Yıl', bag: 'Gösterilen bağ', etiket: 'Etiketli düğüm', yuk: 'Yay yüksekliği', kal: 'Bağ kalınlığı', don: 'Kendi ekseninde dönsün', hiz: 'Dönüş hızı', akis: 'Akan oklar (yön)', tema: 'Açık zemin', png: 'PNG', video: 'Video', glb: '3B model (.glb)', html: 'HTML', gizle: 'Paneli gizle', goster: 'Ayarlar', cikti: 'Çıktı', gorunum: 'Görünüm',
    ipPng: 'Bu açıdan yüksek çözünürlüklü resim (3840 x 2160). PowerPoint: Ekle > Resim.', ipVideo: 'Kürenin tam bir turu, 1920 x 1080. PowerPoint: Ekle > Video.', ipGlb: 'PowerPoint: Ekle > 3B Modeller > Bu Cihaz. Slaytta fareyle döndürülür.', ipHtml: 'Bu sayfanın şu anki ayarlarla tek dosyalık kopyası. İnternetsiz açılır.',
    kayit: 'Video kaydediliyor', hazir: 'Hazırlanıyor', renkKita: 'Yayın rengi gönderen ülkenin kıtasıdır.', renkGrupYon: 'Yayın rengi gönderen düğümün grubudur ({0}).', renkGrup: 'Renkler düğüm gruplarıdır ({0}).', gonderen: 'Uçtaki ok ve yay üzerinde akan oklar alan ülkeyi gösterir. Karşılıklı bağlarda gidiş ve geliş yan yana iki ayrı yaydır, kalınlık hacme göredir.', gosterilen: '{0} bağdan en güçlü {1} tanesi, toplam ağırlığın %{2} kadarı.', disarida: 'Ülkenin kendi içindeki söküm ({0}) ve sahibi bilinmeyenler ({1}) çizilmedi.', surukle: 'Sürükle: döndür. Tekerlek: yakınlaş. H: paneli gizle.', videoYok: 'Bu tarayıcı video kaydedemiyor. Chrome ya da Edge ile deneyin.', bagYok: 'Gelen ağda gösterilecek bağ yok.', yersiz: 'Gelen ağda yeri bilinen en az iki düğüm ve aralarında bir bağ olmalı. Küre yalnız ülke ya da koordinatı olan düğümleri gösterir.', yerEksik: '{1} düğümden {0} tanesinin yeri bilinmiyor, onlar küreye konmadı.', videoTur: 'Video {0} olarak kaydedildi.', webmUyari: ' PowerPoint WebM dosyasını her sürümde oynatmaz. Oynatmazsa Chrome ya da Edge güncel sürümüyle yeniden kaydedin.',
    kita: { Africa: 'Afrika', Asia: 'Asya', Europe: 'Avrupa', 'North America': 'Kuzey Amerika', 'South America': 'Güney Amerika', Oceania: 'Okyanusya' } },
  en: { veri: 'Data', gorSec: 'View', kure: 'Globe', yok: '(not with this data)', ipGor: 'Seven three-dimensional views of the same network. Greyed ones cannot be drawn with this data, the reason is given below.', olcut: 'Column height', guc: 'Weighted degree', yukOlcut: 'Column height: {0}.', gosterilenGor: 'Strongest {1} of {0} ties, {2} nodes.', gosterilenKat: '{0} layers, {1} ties in total, {2} nodes.', okAlan: 'Arrows point to the receiving node.', yil: 'Year', bag: 'Ties shown', etiket: 'Labelled nodes', yuk: 'Arc height', kal: 'Tie width', don: 'Rotate', hiz: 'Rotation speed', akis: 'Moving arrows (direction)', tema: 'Light background', png: 'PNG', video: 'Video', glb: '3D model (.glb)', html: 'HTML', gizle: 'Hide panel', goster: 'Settings', cikti: 'Export', gorunum: 'View',
    ipPng: 'High-resolution image from this angle (3840 x 2160). PowerPoint: Insert > Picture.', ipVideo: 'One full turn of the globe, 1920 x 1080. PowerPoint: Insert > Video.', ipGlb: 'PowerPoint: Insert > 3D Models > This Device. Rotates with the mouse on the slide.', ipHtml: 'A single-file copy of this page with the current settings. Opens offline.',
    kayit: 'Recording video', hazir: 'Preparing', renkKita: 'Arc colour is the continent of the sending country.', renkGrupYon: 'Arc colour is the group of the sending node ({0}).', renkGrup: 'Colours are node groups ({0}).', gonderen: 'The arrowhead and the arrows moving along the arc point to the receiver. Reciprocal ties are two separate arcs side by side, each as wide as its own volume.', gosterilen: 'Strongest {1} of {0} ties, {2}% of total weight.', disarida: 'Recycling within the same country ({0}) and unknown owners ({1}) are not drawn.', surukle: 'Drag: rotate. Wheel: zoom. H: hide panel.', videoYok: 'This browser cannot record video. Try Chrome or Edge.', bagYok: 'The incoming network has no ties to show.', yersiz: 'The incoming network needs at least two nodes with a known location and a tie between them. The globe shows only nodes that are countries or have coordinates.', yerEksik: '{0} of {1} nodes have no known location and were left off the globe.', videoTur: 'Video saved as {0}.', webmUyari: ' PowerPoint does not play WebM in every version. If it does not, record again with a current Chrome or Edge.',
    kita: { Africa: 'Africa', Asia: 'Asia', Europe: 'Europe', 'North America': 'North America', 'South America': 'South America', Oceania: 'Oceania' } }
};
Object.assign(M.tr, EK.tr); Object.assign(M.en, EK.en);
const m = () => M[A.dil];
const SET = () => V.setler[A.set], ULKE = () => SET().ulke || V.ulke, YONLU = () => SET().yonlu !== false;
const renkK = k => (SET().renk ? SET().renk[k] : RENK[A.tema][k]) || '#9aa4b2', adK = k => { const g = SET().grupAd ? SET().grupAd[k] : M[A.dil].kita[k]; return (g && typeof g === 'object' ? g[A.dil] : g) || ''; };
const BAG_UST = 1500; /* bir sahnede çizilen en çok bağ: fazlası hem okunmaz hem tarayıcıyı yorar */
const KAT = () => SET().tum || SET().yil, GOR = () => (A.gor === 'kure' ? null : GORUNUMLER.find(g => g.id === A.gor) || null);
if (!V.setler[A.set]) A.set = 0; if (!KAT()[A.yil]) A.yil = KAT().length - 1;
const RENK = {
  koyu: { Africa: '#34d399', Asia: '#4ea8ff', Europe: '#ff9248', 'North America': '#f49ad0', 'South America': '#f2c94c', Oceania: '#8be0ff', deniz: '#0b2a4d', kara: '#5d6658', sinir: '#aebbb0', zemin: '#050a12', yazi: '#f1f5f9', soluk: '#9fb3c8', hale: '#3b82f6', top: ['#4ea8ff', '#ff9248', '#34d399', '#f49ad0'], levha: '#5b7fa6', bag: '#9fb3c8' },
  acik: { Africa: '#009e73', Asia: '#0072b2', Europe: '#d55e00', 'North America': '#cc79a7', 'South America': '#a67c00', Oceania: '#2f9fd8', deniz: '#a9cdec', kara: '#f6f2e7', sinir: '#7f8c86', zemin: '#ffffff', yazi: '#0f172a', soluk: '#475569', hale: '#93c5fd', top: ['#0072b2', '#d55e00', '#009e73', '#cc79a7'], levha: '#94a3b8', bag: '#64748b' }
};
const R = () => RENK[A.tema];

/* ---------- sahne ---------- */
const tuval = $('#tuval');
const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const sahne = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(38, 1, 0.05, 50);
const kontrol = new OrbitControls(kamera, tuval);
kontrol.enableDamping = true; kontrol.enablePan = false; kontrol.minDistance = 1.35; kontrol.maxDistance = 7; kontrol.rotateSpeed = 0.5;
sahne.add(new THREE.AmbientLight(0xffffff, 2.2));
const isik = new THREE.DirectionalLight(0xffffff, 1.4); kamera.add(isik); isik.position.set(-1, 1.2, 1.5); sahne.add(kamera);

const yer = (lon, lat, r = 1) => { const l = lon * Math.PI / 180, p = lat * Math.PI / 180; return new THREE.Vector3(Math.cos(p) * Math.cos(l) * r, Math.sin(p) * r, -Math.cos(p) * Math.sin(l) * r); };
function kameraKoy(lon, lat, uzak) { kamera.position.copy(yer(lon, lat, uzak)); kontrol.target.set(0, 0, 0); kontrol.update(); }
function kameraOku() { const p = kamera.position, r = p.length(); return { uzak: +r.toFixed(3), enlem: +(Math.asin(p.y / r) * 180 / Math.PI).toFixed(2), boylam: +(Math.atan2(-p.z, p.x) * 180 / Math.PI).toFixed(2) }; }

/* ---------- küre dokusu ---------- */
function haritaCiz(W) {
  const H = W / 2, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), q = V.q, r = R();
  g.fillStyle = r.deniz; g.fillRect(0, 0, W, H);
  /* enlem ve boylam çizgileri */
  g.strokeStyle = r.sinir; g.globalAlpha = 0.22; g.lineWidth = W / 4096;
  for (let b = -150; b <= 180; b += 30) { g.beginPath(); g.moveTo((b + 180) / 360 * W, 0); g.lineTo((b + 180) / 360 * W, H); g.stroke(); }
  for (let e = -60; e <= 60; e += 30) { g.beginPath(); g.moveTo(0, (90 - e) / 180 * H); g.lineTo(W, (90 - e) / 180 * H); g.stroke(); }
  g.globalAlpha = 1; g.fillStyle = r.kara; g.strokeStyle = r.sinir; g.lineWidth = W / 2600; g.lineJoin = 'round';
  for (const L of V.harita) { let x = 0, y = 0; g.beginPath(); for (let i = 0; i < L.length; i += 2) { x += L[i]; y += L[i + 1]; const X = (x * q + 180) / 360 * W, Y = (90 - y * q) / 180 * H; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.fill(); g.stroke(); }
  return c;
}
const kureMalz = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
const kure = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 64), kureMalz); kure.name = 'Kure'; sahne.add(kure);
const hale = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 32), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.09, side: THREE.BackSide, depthWrite: false })); sahne.add(hale);
function temaUygula() {
  const eski = kureMalz.map; const t = new THREE.CanvasTexture(haritaCiz(4096)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); kureMalz.map = t; kureMalz.needsUpdate = true; if (eski) eski.dispose();
  hale.material.color.set(R().hale); sahne.background = new THREE.Color(R().zemin); document.body.dataset.tema = A.tema;
}

/* ---------- ağ ---------- */
const ag = new THREE.Group(); ag.name = 'Ag'; sahne.add(ag);
let akis = null, akisYol = [], D = null, etiketler = [], hedefler = [];
const _v = new THREE.Vector3(), _c = new THREE.Vector3();
/* etiketler ekranda sabit boyda kalır, kürenin arkasındakiler ve üst üste binenler gizlenir (güçlü düğüm önce) */
function etiketGuncelle() {
  const tanF = Math.tan(kamera.fov * Math.PI / 360), K = []; kamera.updateMatrixWorld();
  if (etiketler.sirali !== etiketler.length) { etiketler.sort((a, b) => b.userData.onem - a.userData.onem); etiketler.sirali = etiketler.length; }
  for (const s of etiketler) {
    const u = s.userData; let gor = 1, uz;
    if (u.n) { _c.copy(kamera.position).sub(u.n); uz = _c.length(); gor = _c.dot(u.n) / uz; if (gor < 0.1) { s.visible = false; continue; } } else uz = kamera.position.distanceTo(s.position);
    const h = u.yo * 2 * tanF * uz; s.scale.set(h * u.oran, h, 1); _v.copy(s.position).project(kamera);
    if (_v.z > 1) { s.visible = false; continue; }
    const hh = u.yo * 2, ww = hh * u.oran / kamera.aspect; let yerlesti = false;
    /* sırayla üst, sağ, sol, alt denenir */
    for (const [cx, cy] of [[0.5, -0.15], [-0.06, 0.5], [1.06, 0.5], [0.5, 1.15]]) {
      const x0 = _v.x - cx * ww, x1 = x0 + ww, y0 = _v.y - cy * hh, y1 = y0 + hh;
      if (K.some(k => x0 < k[1] && x1 > k[0] && y0 < k[3] && y1 > k[2])) continue;
      K.push([x0, x1, y0, y1]); s.center.set(cx, cy); yerlesti = true; break;
    }
    s.visible = yerlesti; s.material.opacity = Math.min(1, (gor - 0.1) / 0.15);
  }
}
function ciz() { etiketGuncelle(); renderer.render(sahne, kamera); }
function temizle(g) { g.traverse(o => { if (o.geometry && !PAYLASILAN.has(o.geometry)) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); g.clear(); }
function yay(a, b, h, yan = 0) {
  const va = yer(a.x, a.y), vb = yer(b.x, b.y), aci = va.angleTo(vb), N = Math.max(16, Math.round(aci * 28)), P = [];
  const eks = new THREE.Vector3().crossVectors(va, vb); if (eks.lengthSq() < 1e-9) eks.set(0, 1, 0).cross(va); eks.normalize();
  const yuk = (0.05 + 0.42 * Math.pow(aci / Math.PI, 0.9)) * h;
  for (let i = 0; i <= N; i++) { const t = i / N; const sn = Math.sin(Math.PI * t); P.push(va.clone().applyAxisAngle(eks, aci * t).multiplyScalar(1 + yuk * sn).addScaledVector(eks, yan * sn)); }
  return new THREE.CatmullRomCurve3(P);
}
/* bir katın bağları ağırlığa göre bir kez sıralanır: yıllar oynarken her karede yeniden sıralanmaz */
const siraBellek = new WeakMap();
function sirali(L) { let K = siraBellek.get(L); if (!K) { K = L.k.filter(e => e[0] !== e[1] && e[2] > 0).sort((a, b) => b[2] - a[2]); siraBellek.set(L, K); } return K; }
function hesapla() {
  const Y = SET().yil[A.yil], K0 = sirali(Y), top = K0.reduce((s, k) => s + k[2], 0), od = A.odak == null ? null : String(A.odak), odakli = od !== null && K0.some(k => String(k[0]) === od || String(k[1]) === od);
  const K = odakli ? K0.filter(k => String(k[0]) === od || String(k[1]) === od) : K0, sec = K.slice(0, Math.min(A.bag, K.length));
  const guc = new Map(); for (const [a, b, w] of sec) { guc.set(a, (guc.get(a) || 0) + w); guc.set(b, (guc.get(b) || 0) + w); }
  const dug = [...guc].sort((a, b) => b[1] - a[1]).map(([id, g]) => ({ id, g, ...ULKE()[id] }));
  return { Y, sec, top, pay: sec.reduce((s, k) => s + k[2], 0) / (top || 1), tum: K0.length, odakli, dug, enG: dug.length ? dug[0].g : 1, enW: sec.length ? sec[0][2] : 1 };
}
const dugYari = (d, D) => 0.008 + 0.03 * Math.sqrt(d.g / D.enG);
const bagYari = (w, D) => (0.0016 + 0.0085 * Math.sqrt(w / D.enW)) * A.kalinlik;
function etiketDoku(ad, kalin) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), px = 56, f = `${kalin ? 700 : 600} ${px}px system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`;
  g.font = f; const w = Math.ceil(g.measureText(ad).width) + 28; c.width = w; c.height = px + 26; g.font = f; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 9; g.strokeStyle = R().zemin; g.globalAlpha = 0.9; g.strokeText(ad, 14, c.height / 2); g.globalAlpha = 1; g.fillStyle = R().yazi; g.fillText(ad, 14, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, oran: c.width / c.height };
}
function agKur(hedef, mod) { /* mod: 'ekran' ya da 'glb' */
  const D = hesapla(), r = R(), malz = {}, glb = mod === 'glb';
  const M_ = k => malz[k] || (malz[k] = new THREE.MeshStandardMaterial({ color: renkK(k), roughness: 0.55, metalness: 0, transparent: !glb, opacity: glb ? 1 : 0.92, name: adK(k) || 'Bag' }));
  const dugMalz = {}; const DM = k => dugMalz[k] || (dugMalz[k] = new THREE.MeshStandardMaterial({ color: renkK(k), roughness: 0.4, metalness: 0, ...(glb ? {} : { emissive: renkK(k), emissiveIntensity: 0.25 }) }));
  const kureG = new THREE.SphereGeometry(1, glb ? 16 : 24, glb ? 10 : 16), koniG = new THREE.ConeGeometry(1, 2.6, glb ? 10 : 14);
  const tupler = new Map(), koniler = new Map(), cok = D.sec.length > 400;
  const yollar = [], agr = new Map(D.sec.map(([a, b, w]) => [a + '>' + b, w]));
  for (const [a, b, w] of D.sec) {
    /* karşılıklı bağ: gidiş ve geliş yan yana iki ayrı yay, her biri kendi hacmi kadar kalın */
    const ua = ULKE()[a], ub = ULKE()[b], yr = bagYari(w, D), ters = YONLU() ? agr.get(b + '>' + a) : undefined, yan = ters === undefined ? 0 : Math.max(0.014, (yr + bagYari(ters, D)) * 1.25 + 0.006);
    const egri = yay(ua, ub, A.yukseklik, yan), n = egri.points.length;
    const tg_ = new THREE.TubeGeometry(egri, glb ? Math.min(n * 2, 40) : cok ? n : n * 3, yr, glb ? 5 : cok ? 5 : 8, false);
    if (glb) { const tup = new THREE.Mesh(tg_, M_(ua.k)); tup.name = `${ua[A.dil]} > ${ub[A.dil]}`; hedef.add(tup); } else { if (!tupler.has(ua.k)) tupler.set(ua.k, []); tupler.get(ua.k).push(tg_); }
    /* ok başı: alan uca yakın */
    const hedefYari = dugYari(D.dug.find(d => d.id === b), D), boy = egri.getLength(), t = Math.max(0.55, 1 - (hedefYari + yr * 3.2) / boy), p = egri.getPointAt(t), tg = egri.getTangentAt(t);
    if (YONLU()) { const ok = Math.max(yr * 2.3, 0.006), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg); if (glb) { const koni = new THREE.Mesh(koniG, M_(ua.k)); koni.scale.setScalar(ok); koni.position.copy(p); koni.quaternion.copy(q); hedef.add(koni); } else { if (!koniler.has(ua.k)) koniler.set(ua.k, []); koniler.get(ua.k).push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(ok, ok, ok))); } }
    { /* akan oklar için yay önceden örneklenir: her karede eğri hesabı yerine iki nokta arası geçiş */ const SN = 24, T_ = egri.getSpacedPoints(SN); yollar.push({ boy, yr: Math.max(yr * 2.1, 0.0062), nokta: (u, o) => { const x = Math.min(u * SN, SN - 1e-6), i = x | 0; return o.copy(T_[i]).lerp(T_[i + 1], x - i); }, teget: (u, o) => { const i = Math.min(u * SN, SN - 1e-6) | 0; return o.copy(T_[i + 1]).sub(T_[i]).normalize(); } }); }
  }
  /* ekranda aynı renkli yaylar tek parçada, ok başları tek çizim çağrısında toplanır */
  for (const [k, L] of tupler) { const bir = mergeGeometries(L, false); L.forEach(x => x.dispose()); if (bir) { const tup = new THREE.Mesh(bir, M_(k)); tup.renderOrder = 2; hedef.add(tup); } }
  for (const [k, L] of koniler) { const im = new THREE.InstancedMesh(koniG, M_(k), L.length); L.forEach((mt, i) => im.setMatrixAt(i, mt)); im.frustumCulled = false; hedef.add(im); }
  D.dug.forEach((d, i) => {
    const yr = dugYari(d, D), top = new THREE.Mesh(kureG, DM(d.k)); top.scale.setScalar(yr); top.position.copy(yer(d.x, d.y, 1 + yr * 0.25)); top.name = d[A.dil]; hedef.add(top);
    if (!glb) hedefler.push({ k: String(d.id), a: top.position.clone(), b: null, r: yr });
    if (i < A.etiket) {
      const { t, oran } = etiketDoku(d[A.dil], i < 3), yuk = 0.03 + 0.016 * Math.sqrt(d.g / D.enG);
      if (glb) { /* PowerPoint sprite tanımaz: etiket küreye teğet, kuzey yukarı bir levha */
        const lv = new THREE.Mesh(new THREE.PlaneGeometry(yuk * oran, yuk), new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0, transparent: true, side: THREE.DoubleSide, alphaTest: 0.35 }));
        const n = yer(d.x, d.y), kuzey = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y).normalize(), dogu = new THREE.Vector3().crossVectors(kuzey, n).normalize();
        lv.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(dogu, kuzey, n)); lv.position.copy(n.clone().multiplyScalar(1 + yr * 2.2 + 0.012)).addScaledVector(kuzey, yr + yuk * 0.62); lv.name = 'Etiket ' + d[A.dil]; hedef.add(lv);
      } else {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.center.set(0.5, -0.15); s.position.copy(yer(d.x, d.y, 1 + yr * 1.1)); s.renderOrder = 10; s.userData = { n: yer(d.x, d.y), oran, yo: 0.02 + 0.011 * Math.sqrt(d.g / D.enG), onem: d.g }; etiketler.push(s); hedef.add(s);
      }
    }
  });
  return { D, yollar };
}
/* ---------- küre dışındaki görünümler için ortak veri ---------- */
const kokG = new THREE.Group(); kokG.name = 'Gorunum'; sahne.add(kokG);
const dilli = x => (x && typeof x === 'object' ? x[A.dil] : x) || '';
/* kat adlarının ortak baş sözcükleri düğmede ve kat etiketinde yinelenmez: "Gemi söküm 2014" yerine "2014" */
function katKisa() { const L = KAT().map(k => String(k.ad)); if (L.length < 2) return L; const S = L.map(x => x.split(/\s+/)); let n = 0; while (S.every(s => s.length > n + 1 && s[n] === S[0][n])) n++; return n ? S.map(s => s.slice(n).join(' ')) : L; }
function genelAg(cok) {
  const S = SET(), ham = KAT(), kisaL = katKisa(), ozel = !!S.dug, adOf = k => (ozel ? S.dug[k].ad : V.ulke[k][A.dil]), kOf = k => (ozel ? S.dug[k].k : V.ulke[k].k);
  const aktH = Math.min(A.yil, ham.length - 1), ust = Math.min(A.bag, BAG_UST), sabit = cok || (A.sabit && ham.length > 1);
  /* sabit: düğüm dizini ve yerleşim bütün katların birleşiminden gelir, böylece bir düğüm her yılda aynı yerde durur */
  const dahil = sabit ? ham.map((_, i) => i) : [aktH], secH = dahil.map(i => sirali(ham[i]).slice(0, ust));
  const yer_ = new Map(); secH.forEach(E => E.forEach(e => { for (const x of [e[0], e[1]]) if (!yer_.has(String(x))) yer_.set(String(x), yer_.size); }));
  const anah = [...yer_.keys()], n = anah.length, gk = [], gi = new Map(), grup = anah.map(k => { const g = kOf(k); if (g === -1 || g === '' || g == null || !adK(g)) return -1; if (!gi.has(g)) { gi.set(g, gk.length); gk.push(g); } return gi.get(g); });
  const cevir = E => E.map(e => [yer_.get(String(e[0])), yer_.get(String(e[1])), e[2]]), odak = A.odak != null && yer_.has(String(A.odak)) ? yer_.get(String(A.odak)) : -1;
  const bm = new Map(); for (const E of secH) for (const e of E) { const a = yer_.get(String(e[0])), b = yer_.get(String(e[1])), k = a < b ? a * n + b : b * n + a; bm.set(k, (bm.get(k) || 0) + e[2]); }
  const yerE = [...bm].map(([k, w]) => [Math.floor(k / n), k % n, w]);
  const goster = cok ? dahil : [aktH];
  const kat = goster.map(i => {
    const tam = cevir(secH[dahil.indexOf(i)]), g = new Array(n).fill(0); for (const [a, b, w] of tam) { g[a] += w; g[b] += w; }
    /* cz: 0 bu katta yok, 1 odak dışında (soluk nokta), 2 çizilir */
    const odakli = odak >= 0 && g[odak] > 0, E = odakli ? tam.filter(e => e[0] === odak || e[1] === odak) : tam, cz = g.map(x => (x > 0 ? 2 : 0)), onem = g.slice();
    if (odakli) { const km = new Map(); for (const [a, b, w] of E) { const o = a === odak ? b : a; km.set(o, (km.get(o) || 0) + w); } for (let j = 0; j < n; j++) if (cz[j]) { if (j === odak) onem[j] = 1e18; else if (km.has(j)) onem[j] = km.get(j); else { cz[j] = 1; onem[j] = -1; } } }
    return { ad: kisaL[i], E, g, cz, onem, odakli };
  });
  const akt = cok ? aktH : 0, O = S.olcut && S.olcut.find(o => o.k === A.olcut), olc = O ? anah.map(k => +O.v[k] || 0) : kat[akt].g, varN = kat[akt].cz.filter(Boolean).length;
  let cek, cekTahmin = false;
  if (S.cekirdek) cek = new Set(anah.map((k, i) => (S.cekirdek[k] ? i : -1)).filter(i => i >= 0));
  else { cekTahmin = true; cek = new Set(kat[akt].g.map((x, i) => [x, i]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, Math.max(1, Math.min(12, Math.round(varN * 0.2)))).map(x => x[1])); }
  return { n, anah, ad: anah.map(adOf), grup, grupAd: gk.map(adK), grupRenk: gk.map(renkK), renk: grup.map(g => (g < 0 ? '#9aa4b2' : renkK(gk[g]))), kat, akt, yerE, odak: kat.some(K => K.odakli) ? odak : -1, var: varN, cekVar: [...cek].filter(i => kat[akt].cz[i]).length, yonlu: YONLU(), olc, olcAd: O ? O.ad[A.dil] : null, cek, cekTahmin, iki: S.ikiMod ? { ustAd: dilli(S.ikiMod.ustAd), altAd: dilli(S.ikiMod.altAd), ust: S.ikiMod.ust.map(dilli), alt: S.ikiMod.alt.map(dilli), bag: S.ikiMod.bag } : null, tum: ham[aktH].k.length };
}
function etiketEkran(g, ad, p, onem, yo = 0.024, kalin = false) { const { t, oran } = etiketDoku(String(ad), kalin), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false })); s.position.copy(p); s.renderOrder = 10; s.userData = { oran, yo, onem }; etiketler.push(s); g.add(s); }
/* PowerPoint sprite tanımaz: etiket, dönme eksenine göre dışa bakan dik bir levha olur */
function etiketLevha(g, ad, p, onem, yo = 0.024, kalin = false) { const { t, oran } = etiketDoku(String(ad), kalin), h = yo * 2.3, n = new THREE.Vector3(p.x, 0, p.z); if (n.lengthSq() < 1e-4) n.set(0, 0, 1); n.normalize(); const yukari = new THREE.Vector3(0, 1, 0), sag = new THREE.Vector3().crossVectors(yukari, n);
  const lv = new THREE.Mesh(new THREE.PlaneGeometry(h * oran, h), new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0, transparent: true, side: THREE.DoubleSide, alphaTest: 0.35 })); lv.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(sag, yukari, n)); lv.position.copy(p).addScaledVector(yukari, h * 0.75).addScaledVector(n, 0.03); lv.name = 'Etiket ' + ad; g.add(lv); }
const ctxKur = glb => { const c = { ag: genelAg(GOR().id === 'katman'), R: R(), glb, dil: A.dil, etiketSay: A.etiket, etiket: glb ? etiketLevha : etiketEkran }; if (!glb) c.sec = (i, a, b, r) => hedefler.push({ k: c.ag.anah[i], a: a.clone(), b: b ? b.clone() : null, r }); return c; };
const kureVar = () => !!(SET().yil && SET().yil.some(L => L.k.length));
function gorUygun(id) { if (id === 'kure') return kureVar() ? null : { tr: 'Küre yalnız ülke ya da koordinatı olan düğümleri gösterir. Bu ağda yeri bilinen bağ yok.', en: 'The globe shows only nodes that are countries or have coordinates. This network has no located ties.' }; const G = GORUNUMLER.find(g => g.id === id); const ag = genelAg(id === 'katman'); return ag.var < 1 ? { tr: 'Gösterilecek bağ yok.', en: 'There are no ties to show.' } : G.uygun(ag); }
function gorDuzelt() { if (A.gor !== 'kure' && !GORUNUMLER.some(g => g.id === A.gor)) A.gor = 'kure'; if (!gorUygun(A.gor)) return false; A.gor = ['kure', 'kuvvet', ...GORUNUMLER.map(g => g.id)].find(id => !gorUygun(id)) || 'kuvvet'; return true; }
function kameraGor() { const G = GOR(); kontrol.minDistance = G ? 0.8 : 1.35; if (G) { kamera.position.set(...G.bak); kontrol.target.set(0, 0, 0); kontrol.update(); } else kameraKoy(78, 18, 3.7); }
let sonCtx = null;
function agCiz() {
  if (gorDuzelt()) { kameraGor(); panelKur(); }
  const G = GOR(); kure.visible = hale.visible = ag.visible = !G; kokG.visible = !!G;
  if (!G) { temizle(kokG); kureCiz(); return; }
  temizle(ag); akis = null; akisYol = []; temizle(kokG); etiketler = []; hedefler = []; sonCtx = ctxKur(false); const yollar = []; sonCtx.akisEkle = (a, b, yari) => { const yon = b.clone().sub(a), boy = yon.length(); if (boy > 0.05) { yon.multiplyScalar(1 / boy); yollar.push({ boy, yr: Math.max(yari * 2.1, 0.0075), nokta: (u, o) => o.copy(a).lerp(b, u), teget: (u, o) => o.copy(yon) }); } };
  G.kur(kokG, sonCtx); (sonCtx.sonra || []).forEach(f => f()); if (YONLU() && G.id !== 'ikikat') akisKur(yollar, kokG); akisGuncelle(zaman); altYaziGor(G, sonCtx); kartGor();
}
function altYaziGor(G, c) {
  const S = SET(), b = S.baslik[A.dil], K = c.ag.kat[c.ag.akt], cok = G.id === 'katman', bag = c.ag.kat.reduce((t, k) => t + k.E.length, 0);
  $('#baslik').textContent = cok || G.id === 'ikikat' ? (b || G.ad[A.dil]) : (() => { const tam = String(KAT()[Math.min(A.yil, KAT().length - 1)].ad); return b && b !== tam ? `${b}, ${tam}` : tam || G.ad[A.dil]; })();
  $('#aciklama').textContent = `${G.ad[A.dil]}. ${G.ne[A.dil]}` + (c.not ? ' ' + c.not : '') + (G.id === 'yukseklik' ? ' ' + bic(m().yukOlcut, c.ag.olcAd || m().guc) : '') + (c.ag.odak >= 0 ? ' ' + bic(m().odakYazi, c.ag.ad[c.ag.odak]) : '');
  $('#kaynak').textContent = (G.id === 'ikikat' ? '' : (cok ? bic(m().gosterilenKat, c.ag.kat.length, bag, c.ag.n) : bic(m().gosterilenGor, c.ag.tum, K.E.length, c.ag.var)) + ' ' + (c.ag.yonlu ? m().okAlan + ' ' : '')) + (S.kaynak[A.dil] ? S.kaynak[A.dil] + ' ' : '') + 'Ağ Masası (Çetin ve Filiz, 2026).';
  const L = c.lejant || [...new Set(c.ag.grup.filter(x => x >= 0))].sort((a, b) => a - b).map(g => [c.ag.grupAd[g], c.ag.grupRenk[g]]);
  $('#lejant').replaceChildren(...L.slice(0, 14).map(([ad, renk]) => { const e = document.createElement('span'), i = document.createElement('i'); i.style.background = renk; e.append(i, ad); return e; }));
}
function kureCiz() {
  temizle(ag); etiketler = []; hedefler = []; const s = agKur(ag, 'ekran'); D = s.D; akisYol = [];
  akisKur(s.yollar, ag);
  akisGuncelle(zaman); altYazi(); kartGor();
}
const kukla = new THREE.Object3D(), _t = new THREE.Vector3(), _y = new THREE.Vector3(0, 1, 0);
/* bağ boyunca alan uca doğru akan oklar: küredeki yaylar ve öbür görünümlerdeki çubuklar aynı düzeni kullanır */
function akisKur(yollar, hedef) {
  const N = [], ara = yollar.length > 1200 ? 0.6 : 0.3; for (const y of yollar) { const adet = Math.max(1, Math.min(12, Math.round(y.boy / ara))); for (let i = 0; i < adet; i++) N.push({ y, f: i / adet, adet }); }
  akis = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 3.4, 12), new THREE.MeshBasicMaterial({ color: A.tema === 'koyu' ? 0xffffff : 0x0f172a }), Math.max(N.length, 1)); akis.count = N.length; akis.renderOrder = 4; akis.visible = A.akis && YONLU(); akis.frustumCulled = false; hedef.add(akis); akisYol = N;
}
function akisGuncelle(t) {
  if (!akis || !akis.visible) return;
  akisYol.forEach((n, i) => { let hz = 0.085 / Math.max(n.y.boy, 0.25); if (dongu) hz = Math.max(1, Math.round(hz * dongu * n.adet)) / (dongu * n.adet); /* video başa sardığında oklar da yerine gelsin */
    const u = (((n.f + t * hz) % 1) + 1) % 1; n.y.nokta(u, kukla.position); n.y.teget(u, _t); kukla.quaternion.setFromUnitVectors(_y, _t); kukla.scale.setScalar(n.y.yr); kukla.updateMatrix(); akis.setMatrixAt(i, kukla.matrix); });
  akis.instanceMatrix.needsUpdate = true;
}

/* ---------- arayüz ---------- */
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const bic = (s, ...a) => s.replace(/\{(\d)\}/g, (_, i) => a[i]);
const yuzde = x => (x * 100).toFixed(x > 0.995 ? 0 : 1).replace('.', A.dil === 'tr' ? ',' : '.');
function renkCumle() { const S = SET(), t = m(); if (!S.grupAd) return t.renkKita; if (!D.dug.some(d => adK(d.k))) return ''; return S.grupBaslik ? bic(YONLU() ? t.renkGrupYon : t.renkGrup, S.grupBaslik) : ''; }
function altYazi() {
  { const b = SET().baslik[A.dil]; $('#baslik').textContent = b && b !== D.Y.ad ? `${b}, ${D.Y.ad}` : D.Y.ad; }
  $('#aciklama').textContent = bic(m().gosterilen, D.tum, D.sec.length, yuzde(D.pay)) + ' ' + SET().olcu[A.dil] + ' ' + renkCumle() + (YONLU() ? ' ' + m().gonderen : '') + (D.odakli ? ' ' + bic(m().odakYazi, dugAd(String(A.odak))) : '');
  $('#kaynak').textContent = (D.Y.kendi === undefined ? '' : bic(m().disarida, D.Y.kendi, D.Y.bilinmeyen) + ' ') + SET().kaynak[A.dil] + ' Ağ Masası (Çetin ve Filiz, 2026).';
  const sr = SET().grupAd ? null : Object.keys(m().kita), kit = [...new Set(D.dug.map(d => d.k))].filter(k => adK(k)).sort((a, b) => sr ? sr.indexOf(a) - sr.indexOf(b) : a - b);
  $('#lejant').replaceChildren(...kit.map(k => { const e = document.createElement('span'), i = document.createElement('i'); i.style.background = renkK(k); e.append(i, adK(k)); return e; }));
}
const dugAd = k => { const S = SET(); return S.dug ? (S.dug[k] ? S.dug[k].ad : '') : (V.ulke[k] ? V.ulke[k][A.dil] : ''); };
const sayB = x => { const y = A.dil === 'tr' ? 'tr-TR' : 'en-US'; return Math.abs(x) >= 100 || Number.isInteger(x) ? Math.round(x).toLocaleString(y) : x.toLocaleString(y, { maximumSignificantDigits: 3 }); };
/* odaktaki düğümün bilgi kartı: sayılar çizilen en güçlü bağlardan değil, o yılın bütün bağlarından hesaplanır */
function kartGor() {
  const el = $('#kart'); if (A.odak == null) { el.hidden = true; el.replaceChildren(); return; }
  const k = String(A.odak), S = SET(), L = KAT()[Math.min(A.yil, KAT().length - 1)], t = m(), yeni = (etiket, cls, metin) => { const e = document.createElement(etiket); if (cls) e.className = cls; if (metin != null) e.textContent = metin; return e; };
  let gs = 0, gn = 0, as = 0, an = 0; const kom = new Map();
  for (const e of L.k) { const a = String(e[0]), b = String(e[1]); if (a === b || !(e[2] > 0)) continue; if (a === k) { gs += e[2]; gn++; const o = kom.get(b) || [0, 0]; o[0] += e[2]; kom.set(b, o); } else if (b === k) { as += e[2]; an++; const o = kom.get(a) || [0, 0]; o[1] += e[2]; kom.set(a, o); } }
  const kutu = [yeni('h3', '', dugAd(k))], g = S.dug ? S.dug[k] && S.dug[k].k : V.ulke[k] && V.ulke[k].k;
  if (adK(g)) { const c = yeni('p', 'gr'), i = yeni('i'); i.style.background = renkK(g); c.append(i, adK(g)); kutu.push(c); }
  if (KAT().length > 1) kutu.push(yeni('p', 'sol', String(L.ad)));
  const satir = (ad, top, n) => { const p = yeni('p', 'st'); p.append(yeni('span', '', ad), yeni('b', '', sayB(top)), yeni('small', '', bic(t.bagS, n))); kutu.push(p); };
  if (!gn && !an) kutu.push(yeni('p', 'sol', t.odakYok));
  else {
    if (YONLU()) { satir(t.gonderdi, gs, gn); satir(t.aldi, as, an); } else satir(t.toplamB, gs + as, gn + an);
    kutu.push(yeni('p', 'bs', t.enGuclu)); const ul = yeni('ul');
    for (const [o, [c, a]] of [...kom].sort((x, y) => (y[1][0] + y[1][1]) - (x[1][0] + x[1][1])).slice(0, 5)) { const li = yeni('li'); li.append(yeni('span', '', dugAd(o)), yeni('b', '', YONLU() ? (c ? '\u2192 ' + sayB(c) : '') + (c && a ? '   ' : '') + (a ? '\u2190 ' + sayB(a) : '') : sayB(c + a))); ul.append(li); }
    kutu.push(ul);
  }
  const cik = yeni('button', '', t.odakCik); cik.title = t.ipOdak; cik.onclick = () => odakSec(null); kutu.push(cik);
  el.replaceChildren(...kutu); el.hidden = false;
}
let ucus = null;
function odakSec(k) {
  A.odak = k == null ? null : String(k); agCiz();
  /* kürede odaktaki ülke öne gelir */
  if (A.odak != null && !GOR() && !kayitta) { const u = ULKE()[A.odak]; if (u) { const r = kamera.position.length(), son = yer(u.x, Math.max(-62, Math.min(62, u.y)), 1); ucus = { bas: kamera.position.clone(), q: new THREE.Quaternion().setFromUnitVectors(kamera.position.clone().normalize(), son), t: 0, r }; } }
}
const isin = new THREE.Raycaster(), _fare = new THREE.Vector2(), _birim = new THREE.Sphere(new THREE.Vector3(), 1), _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3();
/* imlecin altındaki düğüm: çizim toplu yapıldığı için seçim, düğümlerin kayıtlı yerlerine ışın tutularak bulunur */
function bul(ex, ey) {
  if (!hedefler.length) return null;
  const kt = tuval.getBoundingClientRect(); _fare.set(((ex - kt.left) / kt.width) * 2 - 1, -((ey - kt.top) / kt.height) * 2 + 1); isin.setFromCamera(_fare, kamera); const ray = isin.ray;
  let sinir = Infinity; if (!GOR()) { const h = ray.intersectSphere(_birim, _p1); if (h) sinir = h.distanceTo(ray.origin) + 0.02; }
  const pik = 2 * Math.tan(kamera.fov * Math.PI / 360) / kt.height; let en = null, enP = Infinity;
  for (const h of hedefler) {
    let d, uz;
    if (h.b) { d = Math.sqrt(ray.distanceSqToSegment(h.a, h.b, _p1, _p2)); uz = _p1.distanceTo(ray.origin); } else { uz = _p1.copy(h.a).sub(ray.origin).dot(ray.direction); if (uz <= 0) continue; d = Math.sqrt(ray.distanceSqToPoint(h.a)); }
    if (uz > sinir) continue; const pay = Math.max(h.r * 1.15, 7 * pik * uz); if (d > pay) continue;
    const puan = d <= h.r ? uz * 1e-3 : 1 + d / pay; if (puan < enP) { enP = puan; en = h; }
  }
  return en;
}
function yilGec(i) { A.yil = i; document.querySelectorAll('#panel [data-yil]').forEach(b => b.classList.toggle('sec', +b.dataset.yil === i)); agCiz(); }
const oynar = () => KAT().length > 1 && A.gor !== 'katman';
function oynatDegis(v) { A.oynat = v; oynatT = 0; const b = $('#bOynat'); if (b) b.textContent = v ? m().durdur : m().oynat; }
function panelKur() {
  const t = m(), setD = V.setler.map((x, i) => `<button data-set="${i}" class="${i === A.set ? 'sec' : ''}" title="${esc(x.baslik[A.dil] || x.ad[A.dil])}">${esc(x.ad[A.dil])}</button>`).join(''), enBag = Math.min(BAG_UST, Math.max(5, ...KAT().map(y => y.k.length))); A.bag = Math.min(A.bag, enBag);
  const gorL = [['kure', t.kure], ...GORUNUMLER.map(g => [g.id, g.ad[A.dil]])].map(([id, ad]) => { const u = gorUygun(id); return `<option value="${id}" ${id === A.gor ? 'selected' : ''} ${u ? 'disabled' : ''}>${esc(ad)}${u ? ' ' + t.yok : ''}</option>`; }).join(''), OL = SET().olcut || [];
  const gorH = `<div class="grup"><b>${t.gorSec}</b><select id="gor" title="${esc(t.ipGor)}">${gorL}</select>${A.gor === 'yukseklik' && OL.length ? `<label class="ust">${t.olcut}<select id="olcut" title="${esc(t.ipOlcut)}"><option value="guc">${t.guc}</option>${OL.map(o => `<option value="${esc(o.k)}" ${o.k === A.olcut ? 'selected' : ''}>${esc(o.ad[A.dil])}</option>`).join('')}</select></label>` : ''}<p id="gorNot"></p></div>`;
  const kisa = katKisa(), yil = KAT().map((y, i) => `<button data-yil="${i}" class="${i === A.yil ? 'sec' : ''}" title="${esc(y.ad)}">${esc(kisa[i])}</button>`).join('');
  const kay = (id, ad, min, max, adim, deger, ip) => `<label title="${esc(ip)}">${ad}<output id="o_${id}">${deger}</output><input type="range" id="${id}" min="${min}" max="${max}" step="${adim}" value="${deger}"></label>`;
  const kutu = (id, ad, v, ip) => `<label class="kutu" title="${esc(ip)}"><input type="checkbox" id="${id}" ${v ? 'checked' : ''}>${ad}</label>`;
  const yilH = GOR() && GOR().id === 'katman' || KAT().length < 2 ? '' : `<div class="grup"><b title="${esc(t.ipYil)}">${t.yil}</b><div class="yil">${yil}</div><div class="oyn"><button id="bOynat" title="${esc(t.ipOynat)}">${A.oynat ? t.durdur : t.oynat}</button></div>${kay('sure', t.sure, 1, 6, 0.5, A.sure, t.ipSure)}${GOR() ? kutu('sabit', t.sabit, A.sabit, t.ipSabit) : ''}</div>`;
  $('#panel').innerHTML = `<h1>Ağ Masası 3B <small>${esc(V.surum || '')}</small></h1><div class="grup"><b title="${esc(t.ipVeri)}">${t.veri}</b><div class="yil iki">${setD}</div></div>${gorH}${yilH}
  <div class="grup"><b>${t.gorunum}</b>${kay('bag', t.bag, 5, enBag, 1, A.bag, t.ipBag)}${kay('etiket', t.etiket, 0, 40, 1, A.etiket, t.ipEtiket)}${kay('yukseklik', t.yuk, 0.3, 2, 0.05, A.yukseklik, t.ipYuk)}${kay('kalinlik', t.kal, 0.4, 2.5, 0.05, A.kalinlik, t.ipKal)}${kutu('don', t.don, A.don, t.ipDon)}${kay('hiz', t.hiz, 0.2, 4, 0.1, A.hiz, t.ipHiz)}${kutu('akis', t.akis, A.akis, t.ipAkis)}${kutu('tema', t.tema, A.tema === 'acik', t.ipTema)}</div>
  <div class="grup"><b>${t.cikti}</b><div class="cikti"><button id="bPptx" class="genis" title="${esc(t.ipPptx)}">${t.pptx}</button><button id="bPng" title="${esc(t.ipPng)}">${t.png}</button><button id="bVideo" title="${esc(t.ipVideo)}">${t.video}</button><button id="bGlb" title="${esc(t.ipGlb)}">${t.glb}</button><button id="bHtml" title="${esc(t.ipHtml)}">${t.html}</button></div><p id="durum"></p></div>
  <div class="alt"><button id="bDil" title="${esc(t.ipDil)}">${A.dil === 'tr' ? 'English' : 'Türkçe'}</button><button id="bYrd" title="${esc(t.ipYrd)}">?</button><button id="bGizle" title="${esc(t.ipGizle)}">${t.gizle}</button></div><p class="ip">${t.surukle}</p>`;
  $('#bAc').textContent = t.goster; document.documentElement.lang = A.dil;
  $('#yukseklik').disabled = !!GOR(); $('#akis').disabled = !YONLU() || A.gor === 'ikikat';
  $('#gor').onchange = e => { A.gor = e.target.value; kameraGor(); panelKur(); agCiz(); };
  if ($('#olcut')) $('#olcut').onchange = e => { A.olcut = e.target.value; agCiz(); };
  { const yokL = [['kure', t.kure], ...GORUNUMLER.map(g => [g.id, g.ad[A.dil]])].map(([id, ad]) => [ad, gorUygun(id)]).filter(x => x[1]); $('#gorNot').textContent = yokL.length ? yokL.map(([ad, u]) => `${ad}: ${u[A.dil]}`).join(' ') : ''; }
  $('#panel').querySelectorAll('[data-set]').forEach(b => b.onclick = () => { A.set = +b.dataset.set; A.yil = KAT().length - 1; A.olcut = 'guc'; A.odak = null; if (gorDuzelt()) kameraGor(); panelKur(); agCiz(); });
  $('#panel').querySelectorAll('[data-yil]').forEach(b => b.onclick = () => { A.yil = +b.dataset.yil; oynatT = 0; panelKur(); agCiz(); });
  if ($('#bOynat')) { $('#bOynat').onclick = () => oynatDegis(!A.oynat); $('#sure').oninput = e => { A.sure = +e.target.value; $('#o_sure').textContent = e.target.value; }; }
  if ($('#sabit')) $('#sabit').onchange = e => { A.sabit = e.target.checked; agCiz(); };
  $('#bYrd').onclick = () => yrdGoster(true);
  let bek = 0; const gec = f => { clearTimeout(bek); bek = setTimeout(f, 60); };
  for (const id of ['bag', 'etiket', 'yukseklik', 'kalinlik']) $('#' + id).oninput = e => { A[id] = +e.target.value; $('#o_' + id).textContent = e.target.value; gec(agCiz); };
  $('#hiz').oninput = e => { A.hiz = +e.target.value; $('#o_hiz').textContent = e.target.value; };
  $('#don').onchange = e => { A.don = e.target.checked; };
  $('#akis').onchange = e => { A.akis = e.target.checked; if (akis) akis.visible = A.akis && YONLU(); };
  $('#tema').onchange = e => { A.tema = e.target.checked ? 'acik' : 'koyu'; temaUygula(); agCiz(); };
  $('#bDil').onclick = () => { A.dil = A.dil === 'tr' ? 'en' : 'tr'; panelKur(); agCiz(); };
  $('#bGizle').onclick = () => panelGoster(false);
  $('#bPng').onclick = pngIndir; $('#bVideo').onclick = videoKaydet; $('#bGlb').onclick = glbIndir; $('#bHtml').onclick = htmlIndir; $('#bPptx').onclick = pptxIndir;
}
function panelGoster(v) { A.panel = v; document.body.classList.toggle('sunum', !v); }
$('#bAc').onclick = () => panelGoster(true);
function yrdGoster(v) { const el = $('#yrd'); if (!v) { el.hidden = true; return; } const t = m(), b = document.createElement('h3'), ul = document.createElement('ul'), k = document.createElement('button'); b.textContent = t.yrdBaslik; for (const x of t.yrdL) { const li = document.createElement('li'); li.textContent = x; ul.append(li); } k.textContent = t.kapat; k.onclick = () => yrdGoster(false); el.replaceChildren(b, ul, k); el.hidden = false; k.focus(); }
addEventListener('keydown', e => {
  const yazi = e.target && /^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.target.tagName);
  if (e.key === 'Escape') { if (!$('#yrd').hidden) yrdGoster(false); else if (A.odak != null) odakSec(null); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.key === 'h' || e.key === 'H') && !(yazi && e.target.tagName !== 'BUTTON')) panelGoster(!A.panel);
  if (e.key === ' ' && !yazi && oynar()) { e.preventDefault(); oynatDegis(!A.oynat); }
});
const durum = s => { const d = $('#durum'); if (d) d.textContent = s || ''; };

/* ---------- boyut ve döngü ---------- */
let kayitta = false;
function boyut() { if (kayitta) return; const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.fov = w < h ? 52 : 38; kamera.updateProjectionMatrix(); }
addEventListener('resize', boyut);
let onceki = performance.now(), zaman = 0, elle = 0, oynatT = 0, kayitYil = null, basNok = null, sonBak = 0;
const Q_BIR = new THREE.Quaternion(), _q = new THREE.Quaternion();
tuval.addEventListener('pointerdown', e => { elle = 1; ucus = null; basNok = [e.clientX, e.clientY, performance.now()]; });
addEventListener('pointerup', e => {
  elle = 0; if (!basNok) return; const [x, y, t0] = basNok; basNok = null;
  if (kayitta || e.target !== tuval || Math.hypot(e.clientX - x, e.clientY - y) > 5 || performance.now() - t0 > 600) return;
  const h = bul(e.clientX, e.clientY); if (h) odakSec(String(A.odak) === h.k ? null : h.k); else if (A.odak != null) odakSec(null);
});
addEventListener('pointercancel', () => { elle = 0; basNok = null; });
tuval.addEventListener('pointermove', e => { if (elle || kayitta) return; const simdi = performance.now(); if (simdi - sonBak < 70) return; sonBak = simdi; const h = bul(e.clientX, e.clientY); tuval.style.cursor = h ? 'pointer' : ''; tuval.title = h ? dugAd(h.k) : ''; });
function kare(simdi) {
  const dt = Math.max(0, Math.min((simdi - onceki) / 1000, 0.1)); onceki = simdi; adim(dt); requestAnimationFrame(kare);
}
function adim(dt, acı) {
  zaman += dt;
  /* yılları oynatma: video kaydında yıllar kayıt süresine eşit bölünür */
  if (kayitYil) { const n = KAT().length, i = Math.min(n - 1, Math.floor((performance.now() - kayitYil.bas) / 1000 / kayitYil.sure * n)); if (i !== A.yil) yilGec(i); }
  else if (A.oynat && oynar() && !kayitta) { oynatT += dt; if (oynatT >= A.sure) { oynatT = 0; yilGec((A.yil + 1) % KAT().length); } }
  if (ucus) { ucus.t = Math.min(1, ucus.t + dt / 0.7); const e = ucus.t * ucus.t * (3 - 2 * ucus.t); kamera.position.copy(ucus.bas).applyQuaternion(_q.slerpQuaternions(Q_BIR, ucus.q, e)).setLength(ucus.r); if (ucus.t >= 1) ucus = null; }
  else if (acı !== undefined) kamera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), acı);
  else if (A.don && !elle) kamera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.1 * A.hiz);
  kontrol.update(); akisGuncelle(zaman); ciz();
  if (kayitta && bilesik) bilesikCiz();
}

/* ---------- çıktılar ---------- */
function indir(blob, ad) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
const dosyaAdi = uz => `ag-masasi-3b-${SET().id}-${A.gor}${A.gor === 'katman' ? '' : '-' + String(KAT()[Math.min(A.yil, KAT().length - 1)].ad).replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 30)}.${uz}`;
/* WebGL görüntüsünün üstüne başlık, lejant ve açıklama yazılır */
function ustYazi(g, W, H) {
  const r = R(), o = W / 1920, yazi = 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  g.textBaseline = 'alphabetic'; g.fillStyle = r.yazi; g.font = `700 ${34 * o}px ${yazi}`; g.fillText($('#baslik').textContent, 44 * o, 66 * o);
  let x = 44 * o; g.font = `500 ${20 * o}px ${yazi}`;
  for (const s of $('#lejant').children) { g.fillStyle = s.firstChild.style.background; g.beginPath(); g.arc(x + 8 * o, 100 * o, 8 * o, 0, 7); g.fill(); g.fillStyle = r.yazi; g.fillText(s.textContent, x + 24 * o, 107 * o); x += 24 * o + g.measureText(s.textContent).width + 28 * o; }
  g.fillStyle = r.soluk; g.font = `400 ${17 * o}px ${yazi}`;
  const sar = (metin, y) => { const S = metin.split(' '); let st = '', L = []; for (const k of S) { if (g.measureText(st + ' ' + k).width > W - 88 * o && st) { L.push(st); st = k; } else st = st ? st + ' ' + k : k; } L.push(st); L.forEach((l, i) => g.fillText(l, 44 * o, y - (L.length - 1 - i) * 24 * o)); return L.length; };
  const n = sar($('#kaynak').textContent, H - 30 * o); sar($('#aciklama').textContent, H - 30 * o - n * 24 * o);
}
function sabitCiz(W, H, is) { /* geçici olarak W x H çizer */
  const es = renderer.getSize(new THREE.Vector2()), ep = renderer.getPixelRatio(), ea = kamera.aspect, ef = kamera.fov;
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); kamera.aspect = W / H; kamera.fov = 38; kamera.updateProjectionMatrix(); ciz();
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(tuval, 0, 0); ustYazi(g, W, H); const s = is(c);
  renderer.setPixelRatio(ep); renderer.setSize(es.x, es.y, false); kamera.aspect = ea; kamera.fov = ef; kamera.updateProjectionMatrix(); ciz(); return s;
}
function pngIndir() { const enB = Math.min(3840, renderer.capabilities.maxTextureSize, gl().getParameter(gl().MAX_RENDERBUFFER_SIZE)); sabitCiz(enB, Math.round(enB * 9 / 16), c => c.toBlob(b => indir(b, dosyaAdi('png')), 'image/png')); }
const gl = () => renderer.getContext();
let bilesik = null, dongu = 0;
function bilesikCiz() { const g = bilesik.getContext('2d'); g.drawImage(tuval, 0, 0); ustYazi(g, bilesik.width, bilesik.height); }
function videoKaydet() {
  if (kayitta) return;
  const tur = ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  if (!tur) { durum(m().videoYok); return; }
  const W = 1920, H = 1080, SURE = 14, es = renderer.getSize(new THREE.Vector2()), ep = renderer.getPixelRatio();
  kayitta = true; document.body.classList.add('kayit'); renderer.setPixelRatio(1); renderer.setSize(W, H, false); kamera.aspect = W / H; kamera.fov = 38; kamera.updateProjectionMatrix();
  bilesik = document.createElement('canvas'); bilesik.width = W; bilesik.height = H; bilesikCiz();
  const kay = new MediaRecorder(bilesik.captureStream(30), { mimeType: tur, videoBitsPerSecond: 14e6 }), parca = [];
  kay.ondataavailable = e => e.data.size && parca.push(e.data);
  const eskiDon = A.don, eskiHiz = A.hiz, eskiYil = A.yil, oyn = A.oynat && oynar(); ucus = null; if (oyn && A.yil !== 0) yilGec(0);
  const bas = performance.now(); dongu = oyn ? 0 : SURE; if (oyn) kayitYil = { bas, sure: SURE }; A.don = true; A.hiz = (2 * Math.PI / SURE) / 0.1;
  kay.onstop = () => { const uz = tur.includes('mp4') ? 'mp4' : 'webm'; indir(new Blob(parca, { type: tur.split(';')[0] }), dosyaAdi(uz)); durum(bic(m().videoTur, uz.toUpperCase()) + (uz === 'webm' ? m().webmUyari : '')); };
  const say = setInterval(() => durum(`${m().kayit}: ${Math.min(SURE, (performance.now() - bas) / 1000).toFixed(0)} / ${SURE} s`), 250);
  kay.start(500);
  setTimeout(() => { clearInterval(say); kay.stop(); A.don = eskiDon; A.hiz = eskiHiz; dongu = 0; kayitYil = null; oynatT = 0; kayitta = false; bilesik = null; if (oyn && A.yil !== eskiYil) yilGec(eskiYil); document.body.classList.remove('kayit'); renderer.setPixelRatio(ep); renderer.setSize(es.x, es.y, false); boyut(); }, SURE * 1000 + 150);
}
/* 3B modeli üretir: sonra(buf, dis, kenar) çağrılır, dis sahne ağacıdır (iş bitince temizlenir), kenar sınır kutusunun kenarıdır */
function glbUret(sonra) {
  const kok = new THREE.Group(), G = GOR(); let t = null;
  if (!G) {
    t = new THREE.CanvasTexture(haritaCiz(2048)); t.colorSpace = THREE.SRGBColorSpace;
    const k = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 32), new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0, name: 'Dunya' })); k.name = 'Dunya'; kok.add(k);
    agKur(kok, 'glb');
    /* PowerPoint döner tabla canlandırması dikey eksende çevirir: kutup dik kalsın diye yalnız boylam öne alınır */
    const b = kameraOku(); kok.rotation.set(0, (-90 - b.boylam) * Math.PI / 180, 0);
  } else { G.kur(kok, ctxKur(true)); kok.rotation.set(0, -Math.atan2(kamera.position.x, kamera.position.z), 0); }
  kok.updateMatrixWorld(true);
  /* PowerPoint modeli kutusunun ortasından döndürür: kutu merkeze göre simetrik olsun diye altı görünmez nokta */
  let ro = 1; const _m = new THREE.Vector3(), _s = new THREE.Vector3();
  kok.traverse(o => { if (!o.geometry) return; o.geometry.computeBoundingSphere(); const bs = o.geometry.boundingSphere; _m.copy(bs.center).applyMatrix4(o.matrixWorld); o.getWorldScale(_s); ro = Math.max(ro, _m.length() + bs.radius * Math.max(_s.x, _s.y, _s.z)); });
  const dis = new THREE.Group(); dis.name = 'AgMasasi3B'; kok.name = 'Ag'; dis.add(kok);
  const cg = new THREE.BoxGeometry(1e-4, 1e-4, 1e-4), cm = new THREE.MeshStandardMaterial({ color: R().deniz, roughness: 1, metalness: 0, name: 'Cerceve' });
  for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const c = new THREE.Mesh(cg, cm); c.position.set(x * ro, y * ro, z * ro); c.name = 'Cerceve'; dis.add(c); }
  dis.updateMatrixWorld(true);
  new GLTFExporter().parse(dis, buf => { try { sonra(buf, dis, 2 * ro + 1e-4); } finally { temizle(dis); if (t) t.dispose(); } }, e => durum(String(e)), { binary: true, maxTextureSize: 2048 });
}
function glbIndir() {
  durum(m().hazir + '…');
  setTimeout(() => glbUret(buf => { indir(new Blob([buf], { type: 'model/gltf-binary' }), dosyaAdi('glb')); durum(''); window.__glb = buf.byteLength; }), 30);
}
/* PowerPoint'in modeli ilk gösterdiği açıdan saydam zeminli resim (model yüklenene dek ve 3B model tanımayan sürümlerde görünen).
   Saydamlık, sahne bir siyah bir beyaz zeminde çizilip farktan bulunur. */
function posterCiz(dis, kenar) {
  const W = Math.min(2000, renderer.capabilities.maxTextureSize), es = renderer.getSize(new THREE.Vector2()), ep = renderer.getPixelRatio(), ps = new THREE.Scene(), pk = new THREE.PerspectiveCamera(ACI, 1, 0.05, 80), il = new THREE.DirectionalLight(0xffffff, 1.4);
  ps.add(new THREE.AmbientLight(0xffffff, 2.2)); il.position.set(-1, 1.2, 1.5); ps.add(il); ps.add(dis); pk.position.set(0, 0, KAMERA * kenar / 2); pk.lookAt(0, 0, 0);
  renderer.setPixelRatio(1); renderer.setSize(W, W, false);
  const al = renk => { ps.background = new THREE.Color(renk); renderer.render(ps, pk); const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(tuval, 0, 0); return [c, g, g.getImageData(0, 0, W, W)]; };
  const [, , siyah] = al(0x000000), [c, g, beyaz] = al(0xffffff), S_ = siyah.data, B = beyaz.data;
  for (let i = 0; i < B.length; i += 4) { const a = Math.max(0, Math.min(255, 255 - ((B[i] - S_[i]) + (B[i + 1] - S_[i + 1]) + (B[i + 2] - S_[i + 2])) / 3)); if (a < 2) { B[i] = B[i + 1] = B[i + 2] = B[i + 3] = 0; } else { const f = 255 / a; B[i] = Math.min(255, S_[i] * f); B[i + 1] = Math.min(255, S_[i + 1] * f); B[i + 2] = Math.min(255, S_[i + 2] * f); B[i + 3] = a; } }
  g.putImageData(beyaz, 0, 0); ps.remove(dis);
  renderer.setPixelRatio(ep); renderer.setSize(es.x, es.y, false); boyut(); ciz(); return c;
}
function pptxIndir() {
  if (kayitta) return; durum(m().hazir + '…');
  setTimeout(() => glbUret((buf, dis, kenar) => {
    const c = posterCiz(dis, kenar), lej = [...$('#lejant').children].map(e => [e.textContent, renkHex(e.firstChild.style.background)]);
    const o = { glb: buf, kenar, baslik: $('#baslik').textContent, lejant: lej, aciklama: $('#aciklama').textContent, kaynak: $('#kaynak').textContent, zemin: R().zemin, yazi: R().yazi, soluk: R().soluk, dil: A.dil, tur: 40 };
    c.toBlob(b => b.arrayBuffer().then(p => { const dosya = pptxYap({ ...o, poster: new Uint8Array(p) }); indir(dosya, dosyaAdi('pptx')); durum(m().pptxHazir); window.__pptx = dosya; }), 'image/png');
  }), 30);
}
const renkHex = c => { const mm = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c); return mm ? '#' + [1, 2, 3].map(i => (+mm[i]).toString(16).padStart(2, '0')).join('') : c; };
function htmlIndir() {
  const ayar = { ...A, ...kameraOku(), panel: true }, veri = JSON.stringify({ ...V, ayar }).replace(/</g, '\\u003c');
  const i = KAYNAK_HTML.indexOf('<script id="veri"'), j = KAYNAK_HTML.indexOf('</scr' + 'ipt>', i);
  indir(new Blob([KAYNAK_HTML.slice(0, KAYNAK_HTML.indexOf('>', i) + 1) + veri + KAYNAK_HTML.slice(j)], { type: 'text/html' }), dosyaAdi('html'));
}

/* ---------- Ağ Masası'ndan gelen ağ ---------- */
const temizAd = x => String(x ?? '').slice(0, 200), sayi = x => (typeof x === 'number' && isFinite(x) ? x : null);
function agYukle(v) {
  if (!v || v.tur !== 'ag-masasi-3b' || !Array.isArray(v.dugumler) || !Array.isArray(v.katmanlar)) return false;
  const HD = v.dugumler.slice(0, 5000), n = HD.length, ulke = {}; let yerli = 0;
  const dug = HD.map((d, i) => { const ad = temizAd(d && d.ad), k = d && Number.isInteger(d.g) ? d.g : -1, y = d && Array.isArray(d.yer) ? d.yer : null, lo = y && sayi(y[0]), la = y && sayi(y[1]); if (lo !== null && la !== null && Math.abs(la) <= 90 && Math.abs(lo) <= 180) { ulke[i] = { tr: ad, en: ad, k, x: lo, y: la }; yerli++; } return { ad, k }; });
  const gecerli = e => Array.isArray(e) && Number.isInteger(e[0]) && Number.isInteger(e[1]) && e[0] >= 0 && e[1] >= 0 && e[0] < n && e[1] < n && e[0] !== e[1] && sayi(e[2]) > 0;
  const tum = v.katmanlar.slice(0, 60).map(L => ({ ad: temizAd(L && L.ad).slice(0, 40), k: (L && Array.isArray(L.k) ? L.k : []).filter(gecerli).slice(0, 200000).map(e => [e[0], e[1], e[2]]) }));
  if (!tum.some(L => L.k.length)) { durum(m().bagYok); return false; }
  const yil = tum.map(L => ({ ad: L.ad, k: L.k.filter(e => ulke[e[0]] && ulke[e[1]]).map(e => [String(e[0]), String(e[1]), e[2]]) }));
  const gr = Array.isArray(v.gruplar) ? v.gruplar.slice(0, 200) : [], renkOk = c => (/^#[0-9a-fA-F]{6}$/.test(c) ? c : '#9aa4b2');
  const dizi = (x, f) => (Array.isArray(x) && x.length === v.dugumler.length ? x.slice(0, n).map(f) : null);
  const olcut = (Array.isArray(v.olcut) ? v.olcut : []).slice(0, 12).map(o => { const d = o && typeof o.k === 'string' && o.ad ? dizi(o.v, x => sayi(x) || 0) : null; return d ? { k: o.k.slice(0, 30), ad: { tr: temizAd(o.ad.tr).slice(0, 60), en: temizAd(o.ad.en).slice(0, 60) }, v: d } : null; }).filter(Boolean);
  let ikiMod = null; { const I = v.ikiMod; if (I && Array.isArray(I.ust) && Array.isArray(I.alt) && Array.isArray(I.bag)) { const ust = I.ust.slice(0, 2000).map(temizAd), alt = I.alt.slice(0, 5000).map(temizAd), bag = I.bag.filter(b => Array.isArray(b) && Number.isInteger(b[0]) && Number.isInteger(b[1]) && b[0] >= 0 && b[0] < ust.length && b[1] >= 0 && b[1] < alt.length).slice(0, 100000).map(b => [b[0], b[1]]); if (ust.length && alt.length && bag.length) ikiMod = { ustAd: temizAd(I.ustAd).slice(0, 40), altAd: temizAd(I.altAd).slice(0, 40), ust, alt, bag }; } }
  const b = temizAd(v.baslik), agr = v.agirlikli !== false;
  const set = { id: 'ag', gelen: true, ad: { tr: 'Sizin ağınız', en: 'Your network' }, baslik: { tr: b, en: b }, olcu: { tr: agr ? 'Kalınlık bağ ağırlığıdır.' : '', en: agr ? 'Width is tie weight.' : '' }, kaynak: { tr: '', en: '' }, dug, tum, ulke, yil, renk: gr.map(g => renkOk(g && g.renk)), grupAd: gr.map(g => temizAd(g && g.ad).slice(0, 60)), grupBaslik: temizAd(v.grupBaslik).slice(0, 60), yonlu: v.yonlu !== false, olcut: olcut.length ? olcut : null, cekirdek: dizi(v.cekirdek, x => !!x), ikiMod, toplam: n, yerli };
  V.setler = [set, ...V.setler.filter(x => !x.gelen)]; A.set = 0; A.yil = Math.min(Math.max(0, v.aktif | 0), tum.length - 1); A.olcut = 'guc'; A.odak = null; if (v.dil === 'tr' || v.dil === 'en') A.dil = v.dil;
  if (typeof v.gor === 'string') A.gor = v.gor; gorDuzelt(); kameraGor(); panelKur(); agCiz(); durum(yerli && yerli < n && !GOR() ? bic(m().yerEksik, n - yerli, n) : ''); return true;
}
/* yerleşik kurgusal ağ: her görünüm kendi veriniz olmadan da denenebilsin */
function kurguSet() {
  let t = 11; const r = () => { t |= 0; t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
  const boy = [13, 11, 10, 8], dug = []; boy.forEach((n, c) => { for (let i = 0; i < n; i++) dug.push({ ad: 'ABCD'[c] + (i + 1), k: c }); });
  const N = dug.length, taban = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const ayni = dug[i].k === dug[j].k; if (r() < (ayni ? 0.27 : 0.022)) { const w = 1 + Math.floor(r() * (ayni ? 9 : 4)), ters = r() < 0.5; taban.push(ters ? [j, i, w] : [i, j, w]); if (r() < 0.18) taban.push(ters ? [i, j, Math.max(1, Math.round(w * (0.3 + r() * 0.6)))] : [j, i, Math.max(1, Math.round(w * (0.3 + r() * 0.6)))]); } }
  const tum = ['2021', '2022', '2023'].map((ad, y) => ({ ad, k: taban.filter(() => r() < 0.6 + y * 0.12).map(([a, b, w]) => [a, b, Math.max(1, Math.round(w * (0.6 + r() * 0.8)))]) }));
  const F = 8, K = 20, bag = []; for (let k = 0; k < K; k++) { const ana = Math.floor(k / K * F), s = new Set([ana]); if (r() < 0.55) s.add((ana + 1 + Math.floor(r() * 2)) % F); if (r() < 0.2) s.add(Math.floor(r() * F)); for (const f of s) bag.push([f, k]); }
  return { id: 'kurgu', kurgu: true, ad: { tr: 'Kurgusal ağ', en: 'Fictional network' }, baslik: { tr: 'Kurgusal ağ', en: 'Fictional network' }, olcu: { tr: '', en: '' }, kaynak: { tr: 'Veri kurgusaldır.', en: 'The data are fictional.' }, dug, tum, renk: ['#4ea8ff', '#ff9248', '#34d399', '#f49ad0'], grupAd: 'ABCD'.split('').map(h => ({ tr: 'Grup ' + h, en: 'Group ' + h })), yonlu: true,
    ikiMod: { ustAd: { tr: 'Firmalar', en: 'Firms' }, altAd: { tr: 'Üyeler', en: 'Members' }, ust: [...Array(F)].map((_, i) => ({ tr: 'Firma ' + (i + 1), en: 'Firm ' + (i + 1) })), alt: [...Array(K)].map((_, i) => ({ tr: 'Üye ' + (i + 1), en: 'Member ' + (i + 1) })), bag } };
}
if (!V.setler.some(x => x.kurgu)) V.setler.push(kurguSet());
let geldi = false;
addEventListener('message', e => { if (!window.opener || e.source !== window.opener || geldi) return; if (agYukle(e.data)) geldi = true; });
if (window.opener) { let dene = 0; const sor = () => { if (geldi || dene++ > 25) return; try { window.opener.postMessage({ tur: 'ag-masasi-3b-hazir' }, '*'); } catch (_) {} setTimeout(sor, 300); }; sor(); }

/* ---------- başlat ---------- */
gorDuzelt(); kontrol.minDistance = GOR() ? 0.8 : 1.35; temaUygula(); panelKur(); panelGoster(A.panel); boyut(); kameraKoy(A.boylam, A.enlem, A.uzak); agCiz(); requestAnimationFrame(kare);
window.__uc = { A, V, adim, kameraOku, kameraKoy, agCiz, renderer, sahne, hazir: true, bul, odakSec, yilGec, oynatDegis, hedef: () => hedefler, kart: () => $('#kart').hidden ? null : $('#kart').textContent, ekran: h => { const p = (h.b ? h.a.clone().add(h.b).multiplyScalar(0.5) : h.a.clone()).project(kamera), k = tuval.getBoundingClientRect(); return [k.left + (p.x + 1) / 2 * k.width, k.top + (1 - p.y) / 2 * k.height]; }, D: () => D, agYukle, kameraGor, panelKur, GORUNUMLER, say: () => [kokG.children.length, etiketler.length], dongu: v => { dongu = v; zaman = 0; } };
