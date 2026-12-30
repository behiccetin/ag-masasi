/* Ağ Masası 3B: dünyaya bağlı olmayan altı görünüm. Her biri bir THREE.Group doldurur.
   ctx: { ag, R (tema renkleri), glb, etiket(g, metin, yer, onem, yo, kalin), dil } */
import * as THREE from 'three';

const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const v3 = (x, y, z) => new THREE.Vector3(x, y, z), YUK = v3(0, 1, 0), SAG = v3(1, 0, 0);
export const birimKure = new THREE.SphereGeometry(1, 20, 12), birimSil = new THREE.CylinderGeometry(1, 1, 1, 8, 1, false), birimKoni = new THREE.ConeGeometry(1, 2.6, 10), birimSutun = new THREE.CylinderGeometry(1, 1, 1, 18);
export const PAYLASILAN = new Set([birimKure, birimSil, birimKoni, birimSutun]);
const Q0 = new THREE.Quaternion();

/* kuvvet yerleşimi (Fruchterman ve Reingold), 2 ya da 3 boyut, tohumlu */
const BELLEK = new Map();
/* aynı ağ için yerleşim bir kez hesaplanır: yıllar oynarken ve odak değişirken düğümler yerinde kalır, sahne anında kurulur */
export function yerles(n, E, boyut, tohum, tur) {
  let h = 7; for (const e of E) h = (Math.imul(h, 31) + e[0] * 73856093 + e[1] * 19349663 + Math.round(e[2] * 1000)) | 0;
  const anah = [n, E.length, boyut, tohum, tur || 0, h].join('|'); let P = BELLEK.get(anah);
  if (!P) { P = yerlesHesap(n, E, boyut, tohum, tur); if (BELLEK.size > 40) BELLEK.delete(BELLEK.keys().next().value); BELLEK.set(anah, P); }
  return P;
}
function yerlesHesap(n, E, boyut, tohum, tur) {
  if (n === 0) return []; if (n === 1) return [new Array(boyut).fill(0)];
  tur = tur || Math.max(40, Math.min(320, Math.round(60000 / n)));
  const r = rng(tohum), uc = boyut === 3, X = new Float64Array(n), Y = new Float64Array(n), Z = new Float64Array(n), FX = new Float64Array(n), FY = new Float64Array(n), FZ = new Float64Array(n);
  for (let i = 0; i < n; i++) { X[i] = r() * 2 - 1; Y[i] = r() * 2 - 1; if (uc) Z[i] = r() * 2 - 1; }
  const k = uc ? 2.9 / Math.cbrt(n) : 3.4 / Math.sqrt(n), k2 = k * k, EE = E.filter(e => e[0] !== e[1]), m = EE.length, EA = new Int32Array(m), EB = new Int32Array(m), EF = new Float64Array(m); let enW = 1e-9;
  for (const e of EE) enW = Math.max(enW, e[2]); EE.forEach((e, i) => { EA[i] = e[0]; EB[i] = e[1]; EF[i] = (0.22 + 0.2 * e[2] / enW) / k; });
  for (let t = 0; t < tur; t++) {
    FX.fill(0); FY.fill(0); FZ.fill(0); const sic = 0.25 * (1 - t / tur) + 0.002;
    for (let i = 0; i < n; i++) { const xi = X[i], yi = Y[i], zi = Z[i]; let fx = 0, fy = 0, fz = 0; for (let j = i + 1; j < n; j++) { const dx = xi - X[j], dy = yi - Y[j], dz = zi - Z[j], f = k2 / (dx * dx + dy * dy + dz * dz + 1e-6); fx += dx * f; fy += dy * f; fz += dz * f; FX[j] -= dx * f; FY[j] -= dy * f; FZ[j] -= dz * f; } FX[i] += fx; FY[i] += fy; FZ[i] += fz; }
    for (let e = 0; e < m; e++) { const a = EA[e], b = EB[e], dx = X[a] - X[b], dy = Y[a] - Y[b], dz = Z[a] - Z[b], f = Math.sqrt(dx * dx + dy * dy + dz * dz + 1e-6) * EF[e]; FX[a] -= dx * f; FY[a] -= dy * f; FZ[a] -= dz * f; FX[b] += dx * f; FY[b] += dy * f; FZ[b] += dz * f; }
    for (let i = 0; i < n; i++) { const fx = FX[i] - X[i] * 0.9 * k, fy = FY[i] - Y[i] * 0.9 * k, fz = FZ[i] - Z[i] * 0.9 * k, u = Math.sqrt(fx * fx + fy * fy + fz * fz + 1e-9), ad = Math.min(u, sic) / u; X[i] += fx * ad; Y[i] += fy * ad; Z[i] += fz * ad; }
  }
  let ox = 0, oy = 0, oz = 0; for (let i = 0; i < n; i++) { ox += X[i] / n; oy += Y[i] / n; oz += Z[i] / n; }
  /* tek başına kalan düğümler ölçeği bozmasın: yüzde 88'lik yarıçapa göre ölçekle, taşanı kenara çek */
  const P = [], yr = new Float64Array(n); for (let i = 0; i < n; i++) { const p = uc ? [X[i] - ox, Y[i] - oy, Z[i] - oz] : [X[i] - ox, Y[i] - oy]; P.push(p); yr[i] = Math.hypot(...p); }
  const sr = Float64Array.from(yr).sort(), olc = 0.86 / (sr[Math.floor((n - 1) * 0.88)] || sr[n - 1] || 1);
  return P.map((p, i) => { const u = yr[i] * olc, kis = u > 1.08 ? 1.08 / u : 1; return p.map(x => (isFinite(x) ? x * olc * kis : 0)); });
}

/* ---------- çizim yardımcıları ---------- */
function arac(ctx) {
  const mats = new Map();
  const mat = (renk, op = 1, parlak = 0) => { const k = renk + '|' + op + '|' + parlak; if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: renk, roughness: 0.55, metalness: 0, transparent: op < 1, opacity: op, depthWrite: op > 0.6, ...(parlak && !ctx.glb ? { emissive: renk, emissiveIntensity: parlak } : {}) })); return mats.get(k); };
  /* ekranda aynı biçim ve malzemeyi paylaşan parçalar tek çizim çağrısında toplanır (binlerce bağda akıcılık için), 3B model çıktısında ayrı ayrı kalır */
  const toplu = new Map();
  const ekle = (g, geo, m, pos, quat, olcek, ad) => {
    if (ctx.glb) { const s = new THREE.Mesh(geo, m); s.position.copy(pos); if (quat) s.quaternion.copy(quat); s.scale.copy(olcek); if (ad) s.name = String(ad); g.add(s); return; }
    const key = geo.uuid + m.uuid + g.uuid; let t = toplu.get(key); if (!t) { t = { geo, m, g, M: [] }; toplu.set(key, t); } t.M.push(new THREE.Matrix4().compose(pos, quat || Q0, olcek));
  };
  if (!ctx.glb) (ctx.sonra = ctx.sonra || []).push(() => { for (const t of toplu.values()) { const im = new THREE.InstancedMesh(t.geo, t.m, t.M.length); t.M.forEach((mt, i) => im.setMatrixAt(i, mt)); im.frustumCulled = false; t.g.add(im); } toplu.clear(); });
  const dugum = (g, p, yari, renk, ad, i) => { ekle(g, birimKure, mat(renk, 1, 0.22), p, null, v3(yari, yari, yari), ad); if (i !== undefined && ctx.sec) ctx.sec(i, p, null, yari); };
  /* odak dışında kalan düğüm: yerini gösteren küçük soluk nokta */
  const nokta = (g, p, i) => { if (ctx.glb) return; ekle(g, birimKure, mat(ctx.R.soluk, 0.55), p, null, v3(0.0075, 0.0075, 0.0075)); if (i !== undefined && ctx.sec) ctx.sec(i, p, null, 0.0075); };
  const sutun = (g, p, yari, boy, renk, ad, i) => { ekle(g, birimSutun, mat(renk, 1, 0.18), v3(p.x, p.y + boy / 2, p.z), null, v3(yari, boy, yari), ad); if (i !== undefined && ctx.sec) ctx.sec(i, p, v3(p.x, p.y + boy, p.z), yari); };
  const cubuk = (g, a, b, yari, m) => { const d = b.clone().sub(a), u = d.length(); if (u < 1e-6) return; ekle(g, birimSil, m, a.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(YUK, d.normalize()), v3(yari, u, yari)); };
  /* bağ: yönlüyse alan uçta ok başı, karşılıklıysa gidiş ve geliş yan yana */
  const bag = (g, a, b, yari, m, hedefYari = 0, cift = false) => {
    const d = b.clone().sub(a), u = d.length(); if (u < 1e-6) return; d.multiplyScalar(1 / u);
    let A = a, B = b;
    if (cift && ctx.ag.yonlu) { const yan = v3(0, 0, 0).crossVectors(d, Math.abs(d.y) > 0.92 ? SAG : YUK).normalize().multiplyScalar(yari * 1.5 + 0.004); A = a.clone().add(yan); B = b.clone().add(yan); }
    if (!ctx.ag.yonlu) { cubuk(g, A, B, yari, m); return; }
    const okYari = Math.max(yari * 2.3, 0.008), okBoy = okYari * 2.6, uc = Math.min(hedefYari, u * 0.3), son = Math.max(u - uc - okBoy, u * 0.35), bit = A.clone().addScaledVector(d, son);
    cubuk(g, A, bit, yari, m); if (ctx.akisEkle && !ctx.glb) ctx.akisEkle(A, bit, yari);
    ekle(g, birimKoni, m, bit.clone().addScaledVector(d, okBoy / 2), new THREE.Quaternion().setFromUnitVectors(YUK, d), v3(okYari, okYari, okYari));
  };
  const levha = (g, y, kenar, ad) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(kenar, kenar), ctx.glb ? new THREE.MeshStandardMaterial({ color: ctx.R.levha, transparent: true, opacity: 0.16, side: THREE.DoubleSide, roughness: 1, depthWrite: false }) : new THREE.MeshBasicMaterial({ color: ctx.R.levha, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.name = ad || 'Levha'; g.add(m); const h = kenar / 2;
    if (!ctx.glb) g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([v3(-h, y, -h), v3(h, y, -h), v3(h, y, h), v3(-h, y, h)]), new THREE.LineBasicMaterial({ color: ctx.R.levha, transparent: true, opacity: 0.7 })));
    if (ad) ctx.etiket(g, ad, v3(-h, y + 0.02, h), 1e12, 0.034, true);
  };
  const saydamKure = (g, merkez, yari, renk, op, tel) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(yari, 36, 22), new THREE.MeshStandardMaterial({ color: renk, transparent: true, opacity: op, roughness: 0.4, depthWrite: false, side: ctx.glb ? THREE.FrontSide : THREE.DoubleSide })); m.position.copy(merkez); g.add(m);
    if (tel && !ctx.glb) { const t = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(yari, 12, 8)), new THREE.LineBasicMaterial({ color: renk, transparent: true, opacity: Math.min(1, op * 1.6) })); t.position.copy(merkez); g.add(t); }
  };
  return { mat, dugum, nokta, sutun, cubuk, bag, levha, saydamKure };
}
const en = (L, f) => L.reduce((m, x) => Math.max(m, f(x)), 1e-9);
const yariW = (w, eW) => 0.0035 + 0.0085 * Math.sqrt(Math.max(0, w) / eW), yariG = (g, eG) => 0.018 + 0.04 * Math.sqrt(Math.max(0, g) / eG);
const sira = g => g.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
const ciftler = E => { const s = new Set(E.map(e => e[0] + '>' + e[1])); return (a, b) => s.has(b + '>' + a); };
const bagRenk = (ctx, a, b) => (ctx.ag.grup[a] === ctx.ag.grup[b] && ctx.ag.grup[a] >= 0 ? ctx.ag.renk[a] : ctx.ag.yonlu ? ctx.ag.renk[a] : ctx.R.bag);
let DIL = 'tr-TR';
const say = x => (Math.abs(x) >= 100 || Number.isInteger(x) ? Math.round(x).toLocaleString(DIL) : Math.abs(x) < 1 ? x.toLocaleString(DIL, { maximumSignificantDigits: 2 }) : x.toLocaleString(DIL, { maximumFractionDigits: 2 }));

/* ---------- görünümler ---------- */
export const GORUNUMLER = [
  { id: 'katman', ad: { tr: 'Multilayer network (katmanlı ağ)', en: 'Multilayer network' }, bak: [2.6, 1.5, 3.4],
    ne: { tr: 'Her yıl ya da ilişki bir kattır. Aynı düğüm bütün katlarda aynı yerde durur, ince dikey çizgi onu katlar boyunca izler. Hangi bağın hangi katta ortaya çıktığı ya da kaybolduğu tek sahnede görünür.', en: 'Each year or relation is a layer. A node keeps the same place in every layer and a thin vertical line follows it through the layers. You see in one scene which ties appear or vanish in which layer.' },
    uygun: ag => (ag.kat.length < 2 ? { tr: 'Bu görünüm için en az iki yıl ya da ilişki gerekir.', en: 'This view needs at least two years or relations.' } : null),
    kur(g, ctx) {
      DIL = ctx.dil === 'tr' ? 'tr-TR' : 'en-US';
      const { ag } = ctx, T = arac(ctx), P = yerles(ag.n, ag.yerE, 2, 5), L = ag.kat.length, ara = Math.min(0.78, 2.2 / (L - 1)), y0 = -ara * (L - 1) / 2, eG = en(ag.kat, K => en(K.g, x => x)), eW = en(ag.kat, K => en(K.E, e => e[2])), ust = sira(ag.kat[L - 1].onem);
      ag.kat.forEach((K, k) => {
        const y = y0 + k * ara, cf = ciftler(K.E); T.levha(g, y, 2.5, K.ad);
        for (const [a, b, w] of K.E) T.bag(g, v3(P[a][0], y, P[a][1]), v3(P[b][0], y, P[b][1]), yariW(w, eW) * 0.8, T.mat(bagRenk(ctx, a, b), 0.78), yariG(K.g[b], eG) * 0.8, cf(a, b));
        for (let i = 0; i < ag.n; i++) { const p = v3(P[i][0], y, P[i][1]); if (K.cz[i] === 2) T.dugum(g, p, yariG(K.g[i], eG) * 0.8, ag.renk[i], ag.ad[i], i); else if (K.cz[i] === 1) T.nokta(g, p, i); else T.dugum(g, p, 0.007, ctx.R.soluk); if (k === L - 1 && ag.kat.some(X => X.cz[i] === 2) && ust.indexOf(i) < ctx.etiketSay) ctx.etiket(g, ag.ad[i], p.clone().setY(y + 0.03), K.onem[i]); }
      });
      const dik = T.mat(ctx.R.bag, 0.22); for (let i = 0; i < ag.n; i++) T.cubuk(g, v3(P[i][0], y0, P[i][1]), v3(P[i][0], y0 + ara * (L - 1), P[i][1]), 0.0022, dik);
    } },
  { id: 'yukseklik', ad: { tr: 'Merkezilik yüksekliği', en: 'Centrality height' }, bak: [2.4, 1.9, 3.0],
    ne: { tr: 'Ağ yere serilir, her düğüm seçilen ölçüt kadar yükselen bir sütundur. Kimin öne çıktığı ilk bakışta okunur, bağlar zeminde kalır ve sütunları örtmez.', en: 'The network lies on the floor and each node is a column as tall as the chosen measure. Who stands out is read at a glance, and ties stay on the floor so they do not hide the columns.' },
    uygun: () => null,
    kur(g, ctx) {
      DIL = ctx.dil === 'tr' ? 'tr-TR' : 'en-US';
      const { ag } = ctx, T = arac(ctx), K = ag.kat[ag.akt], P = yerles(ag.n, ag.yerE, 2, 5), eW = en(K.E, e => e[2]), y0 = -0.45, D = ag.olc, eD = en(D, x => x), S = sira(D.map((x, i) => (K.cz[i] === 2 ? x : -1))), cf = ciftler(K.E);
      T.levha(g, y0, 2.6);
      for (const [a, b, w] of K.E) T.bag(g, v3(P[a][0], y0 + 0.006, P[a][1]), v3(P[b][0], y0 + 0.006, P[b][1]), yariW(w, eW) * 0.7, T.mat(bagRenk(ctx, a, b), 0.55), 0.04, cf(a, b));
      const yr = Math.max(0.012, Math.min(0.036, 0.9 / Math.sqrt(ag.var)));
      for (let i = 0; i < ag.n; i++) { if (!K.cz[i]) continue; if (K.cz[i] === 1) { T.nokta(g, v3(P[i][0], y0 + 0.008, P[i][1]), i); continue; } const h = 0.03 + 1.15 * Math.max(0, D[i]) / eD; T.sutun(g, v3(P[i][0], y0, P[i][1]), yr, h, ag.renk[i], ag.ad[i], i); if (S.indexOf(i) < ctx.etiketSay) ctx.etiket(g, `${ag.ad[i]}  ${say(D[i])}`, v3(P[i][0], y0 + h + 0.02, P[i][1]), D[i], 0.024, S.indexOf(i) < 3); }
    } },
  { id: 'ikikat', ad: { tr: 'Two-mode network (iki katlı ağ)', en: 'Two-mode network' }, bak: [2.5, 1.2, 3.3],
    ne: { tr: 'Üst katta bir tür, alt katta öbür tür düğümler. Alttaki bir düğümden üstteki iki düğüme çıkan çizgi, o ikisini birbirine bağlayanı gösterir. Firma ve yönetim kurulu üyesi, yazar ve dergi, ülke ve örgüt gibi iki türlü her ağ için.', en: 'One kind of node on the upper layer and the other kind below. A lower node with lines to two upper nodes is what links those two. For any two-mode network: firms and board members, authors and journals, countries and organisations.' },
    uygun: ag => (ag.iki ? null : { tr: 'Bu görünüm iki türlü veri ister. Ağ Masası\'nda veriyi "iki türlü" olarak içe aktarın.', en: 'This view needs two-mode data. Import the data as "two-mode" in Ağ Masası.' }),
    kur(g, ctx) {
      DIL = ctx.dil === 'tr' ? 'tr-TR' : 'en-US';
      let I = ctx.ag.iki; if (I.bag.length > 3000) { const kd0 = new Array(I.alt.length).fill(0); for (const b of I.bag) kd0[b[1]]++; I = { ...I, bag: I.bag.filter(b => kd0[b[1]] > 1) }; ctx.not = ctx.dil === 'tr' ? 'Veri büyük olduğu için yalnız birden çok bağı olan alt kat düğümleri çizildi.' : 'The data are large, so only lower-layer nodes with several ties are drawn.'; }
      const T = arac(ctx), F = I.ust.length, Kn = I.alt.length, yu = 0.5, ya = -0.5, r1 = ctx.R.top[0], r2 = ctx.R.top[1], r3 = ctx.R.top[2];
      T.levha(g, yu, 2.4, I.ustAd); T.levha(g, ya, 2.4, I.altAd);
      const fd = new Array(F).fill(0), kd = new Array(Kn).fill(0); for (const [f, k] of I.bag) { fd[f]++; kd[k]++; }
      /* üst kat: ortak üyesi olanlar yan yana gelsin diye izdüşüm ağının yerleşimi */
      const ort = new Map(); for (let k = 0; k < Kn; k++) { const fs = I.bag.filter(b => b[1] === k).map(b => b[0]); for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) { const a = Math.min(fs[i], fs[j]), b = Math.max(fs[i], fs[j]), key = a + ',' + b; ort.set(key, (ort.get(key) || 0) + 1); } }
      const FP = yerles(F, [...ort].map(([k, w]) => [...k.split(',').map(Number), w]), 2, 4), fp = FP.map(p => v3(p[0] * 0.95, yu, p[1] * 0.95)), r = rng(8);
      const kp = [...Array(Kn)].map((_, k) => { const b = v3(0, 0, 0); let n = 0; for (const [f, kk] of I.bag) if (kk === k) { b.add(fp[f]); n++; } if (n) b.multiplyScalar(1 / n); const s = kd[k] > 1 ? 0.12 : 0.34; return v3(b.x + (r() - 0.5) * s * 2, ya, b.z + (r() - 0.5) * s * 2); });
      for (const [f, k] of I.bag) T.cubuk(g, fp[f], kp[k], kd[k] > 1 ? 0.006 : 0.003, T.mat(kd[k] > 1 ? r2 : ctx.R.bag, kd[k] > 1 ? 0.9 : 0.4));
      const eF = en(fd, x => x), sF = sira(fd), sK = sira(kd);
      fp.forEach((p, f) => { T.dugum(g, p, 0.022 + 0.03 * Math.sqrt(fd[f] / eF), r1, I.ust[f]); if (sF.indexOf(f) < Math.max(4, ctx.etiketSay)) ctx.etiket(g, I.ust[f], p.clone().setY(yu + 0.04), 1e6 + fd[f], 0.023, true); });
      kp.forEach((p, k) => { if (!kd[k]) return; T.dugum(g, p, kd[k] > 1 ? 0.026 : 0.014, kd[k] > 1 ? r2 : r3, I.alt[k]); if (kd[k] > 1 && sK.indexOf(k) < ctx.etiketSay) ctx.etiket(g, I.alt[k], p.clone().setY(ya - 0.02), kd[k], 0.02); });
      ctx.lejant = [[I.ustAd, r1], [ctx.dil === 'tr' ? 'Tek bağlı' : 'Single tie', r3], [ctx.dil === 'tr' ? 'Birden çok bağlı (köprü)' : 'Several ties (bridge)', r2]];
    } },
  { id: 'kabuk', ad: { tr: 'Çekirdek ve çevre kabukları', en: 'Core and periphery shells' }, bak: [2.3, 1.2, 3.1],
    ne: { tr: 'Çekirdek düğümler ortadaki küçük kürede, ötekiler dış kabukta ve bağlı oldukları çekirdek düğümünün hizasında durur. Çevrenin çekirdeğe nasıl tutunduğu görünür.', en: 'Core nodes sit on the small inner sphere, the rest on the outer shell, each next to the core node it is tied to. You see how the periphery holds on to the core.' },
    uygun: ag => (ag.cekVar < 1 || ag.cekVar >= ag.var ? { tr: 'Çekirdek ve çevre ayrımı yapılamadı.', en: 'No core and periphery split is available.' } : null),
    kur(g, ctx) {
      DIL = ctx.dil === 'tr' ? 'tr-TR' : 'en-US';
      const { ag } = ctx, T = arac(ctx), K = ag.kat[ag.akt], cek = ag.cek, eG = en(K.g, x => x), eW = en(K.E, e => e[2]), ri = Math.min(0.5, 0.2 + 0.045 * Math.sqrt(cek.size)), rd = 1.12, P = new Array(ag.n), r = rng(3), cf = ciftler(K.E);
      const kom = [...Array(ag.n)].map(() => []); for (const [a, b, w] of ag.yerE) { kom[a].push([b, w]); kom[b].push([a, w]); }
      const ci = [...cek], yer_ = new Map(ci.map((id, k) => [id, k])), Q = yerles(ci.length, ag.yerE.filter(([a, b]) => cek.has(a) && cek.has(b)).map(([a, b, w]) => [yer_.get(a), yer_.get(b), w]), 3, 9);
      ci.forEach((i, k) => { const p = v3(...Q[k]); if (p.lengthSq() < 1e-8) p.set(r() - 0.5, r() - 0.5, r() - 0.5); P[i] = p.normalize().multiplyScalar(ri); });
      const cevre = []; for (let i = 0; i < ag.n; i++) { if (cek.has(i)) continue; const y = v3(0, 0, 0); for (const [j, w] of kom[i]) if (cek.has(j)) y.addScaledVector(P[j], w); y.add(v3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(y.lengthSq() < 1e-8 ? 1 : 0.3 * ri)); P[i] = y.normalize().multiplyScalar(rd); cevre.push(i); }
      const esik = Math.min(0.34, 3.2 / Math.sqrt(cevre.length + 1));
      for (let t = 0; t < (cevre.length > 400 ? 12 : 50); t++) for (const i of cevre) { const it = v3(0, 0, 0); for (const j of cevre) { if (j === i) continue; const dx = P[i].x - P[j].x, dy = P[i].y - P[j].y, dz = P[i].z - P[j].z, u = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4; if (u < esik) { const f = (esik - u) / u * 0.5; it.x += dx * f; it.y += dy * f; it.z += dz * f; } } P[i].add(it).normalize().multiplyScalar(rd); }
      T.saydamKure(g, v3(0, 0, 0), ri + 0.05, ctx.R.levha, 0.14, true); T.saydamKure(g, v3(0, 0, 0), rd, ctx.R.levha, 0.045, true);
      for (const [a, b, w] of K.E) { const ic = cek.has(a) && cek.has(b), dis = !cek.has(a) && !cek.has(b); T.bag(g, P[a], P[b], yariW(w, eW) * (ic ? 1 : 0.7), T.mat(ic ? ctx.R.yazi : dis ? ctx.R.bag : ag.renk[cek.has(a) ? a : b], ic ? 0.9 : dis ? 0.25 : 0.6), yariG(K.g[b], eG) * (cek.has(b) ? 0.9 : 0.65), cf(a, b)); }
      const S = sira(K.onem), SC = S.filter(x => cek.has(x) && K.cz[x] === 2), SD = ag.odak >= 0 ? S.filter(x => !cek.has(x) && K.cz[x] === 2) : []; for (let i = 0; i < ag.n; i++) { if (!K.cz[i]) continue; if (K.cz[i] === 1) { T.nokta(g, P[i], i); continue; } T.dugum(g, P[i], yariG(K.g[i], eG) * (cek.has(i) ? 0.9 : 0.65), ag.renk[i], ag.ad[i], i); if (cek.has(i) ? SC.indexOf(i) < Math.max(6, ctx.etiketSay) : SD.indexOf(i) >= 0 && SD.indexOf(i) < ctx.etiketSay) ctx.etiket(g, ag.ad[i], P[i], 1e6 + K.onem[i], 0.024, cek.has(i)); }
      if (ag.cekTahmin) ctx.not = ctx.dil === 'tr' ? 'Bu veride çekirdek sonucu yok, en güçlü düğümler çekirdek sayıldı.' : 'No core result came with this data, so the strongest nodes are shown as the core.';
    } },
  { id: 'balon', ad: { tr: 'Grup küreleri', en: 'Group bubbles' }, bak: [0, 3.0, 3.0],
    ne: { tr: 'Her grup saydam bir balonun içindedir. Grup içi bağlar balonun içinde kalır, gruplar arası bağlar tek bir kalın yayda toplanır ve yayın kalınlığı toplam ağırlıktır. Hangi grupların birbirine sıkı bağlı olduğu görünür.', en: 'Each group sits inside a translucent bubble. Ties within a group stay inside it, and ties between groups are gathered into one thick arc whose width is the total weight. You see which groups are closely tied.' },
    uygun: ag => (new Set(ag.grup.filter(x => x >= 0)).size < 2 ? { tr: 'Bu görünüm en az iki grup ister. Ağ Masası\'nda düğümleri bir özelliğe ya da topluluğa göre renklendirin.', en: 'This view needs at least two groups. Colour the nodes by an attribute or by community in Ağ Masası.' } : null),
    kur(g, ctx) {
      DIL = ctx.dil === 'tr' ? 'tr-TR' : 'en-US';
      const { ag } = ctx, T = arac(ctx), K = ag.kat[ag.akt], eG = en(K.g, x => x), eW = en(K.E, e => e[2]), P = new Array(ag.n);
      /* en kalabalık 11 grup ayrı balon, kalanlar tek balonda */
      const sayG = new Map(); ag.grup.forEach(x => sayG.set(x, (sayG.get(x) || 0) + 1)); const buyuk = [...sayG].filter(x => x[0] >= 0).sort((a, b) => b[1] - a[1]).slice(0, 11).map(x => x[0]), yer_ = new Map(buyuk.map((x, k) => [x, k])), diger = buyuk.length, B = i => (yer_.has(ag.grup[i]) ? yer_.get(ag.grup[i]) : diger), nb = [...Array(ag.n).keys()].some(i => B(i) === diger) ? diger + 1 : diger;
      const uye = [...Array(nb)].map(() => []); for (let i = 0; i < ag.n; i++) uye[B(i)].push(i);
      const araTop = E => { const m = new Map(); for (const [a, b, w] of E) { const x = B(a), y = B(b); if (x !== y) { const k = Math.min(x, y) + ',' + Math.max(x, y); m.set(k, (m.get(k) || 0) + w); } } return m; }, ara = araTop(K.E), araYer = araTop(ag.yerE);
      const yari = uye.map(u => 0.16 + 0.06 * Math.sqrt(u.length)), M = yerles(nb, [...araYer].map(([k, w]) => [...k.split(',').map(Number), w]), 2, 13).map(p => v3(p[0], 0, p[1]));
      /* balonlar üst üste binmesin: ayrışana kadar it, sonra sahneye sığdır */
      for (let t = 0; t < 400; t++) { let degdi = false; for (let i = 0; i < nb; i++) for (let j = i + 1; j < nb; j++) { const d = M[i].clone().sub(M[j]); if (d.lengthSq() < 1e-8) d.set(Math.cos(i * 2.4), 0, Math.sin(i * 2.4)).multiplyScalar(1e-3); const u = d.length(), gerek = (yari[i] + yari[j]) * 1.5 + 0.06; /* 1,5: 45 derece yukarıdan bakınca arkadaki balon öndekinin altında kalmasın */ if (u < gerek) { d.multiplyScalar((gerek - u) / u / 2); M[i].add(d); M[j].sub(d); degdi = true; } } if (!degdi) break; }
      const o = v3(0, 0, 0); M.forEach(p => o.add(p)); o.multiplyScalar(1 / nb); let enR = 1e-6; M.forEach((p, i) => { p.sub(o); enR = Math.max(enR, p.length() + yari[i]); }); const olc = Math.min(1.6, 1.45 / enR); M.forEach(p => p.multiplyScalar(olc)); const YR = yari.map(y => y * olc);
      uye.forEach((U, c) => { const y2 = new Map(U.map((id, k) => [id, k])), Q = yerles(U.length, ag.yerE.filter(([a, b]) => y2.has(a) && y2.has(b)).map(([a, b, w]) => [y2.get(a), y2.get(b), w]), 3, 20 + c, U.length > 150 ? 40 : 200); U.forEach((id, k) => P[id] = M[c].clone().add(v3(...Q[k]).multiplyScalar(YR[c] * 0.78)));
        const renk = c === diger ? ctx.R.soluk : ag.grupRenk[buyuk[c]], ad = c === diger ? (ctx.dil === 'tr' ? 'Diğer' : 'Other') : ag.grupAd[buyuk[c]]; T.saydamKure(g, M[c], YR[c] + 0.05 * olc, renk, 0.13, false); const varU = U.filter(i => K.cz[i]).length; ctx.etiket(g, `${ad}  (${varU})`, M[c].clone().add(v3(0, YR[c] + 0.08, 0)), 1e9 + U.length, 0.026, true); });
      const cf = ciftler(K.E); for (const [a, b, w] of K.E) if (B(a) === B(b)) T.bag(g, P[a], P[b], yariW(w, eW) * 0.7, T.mat(ag.renk[a], 0.78), yariG(K.g[b], eG) * 0.6, cf(a, b));
      const eA = en([...ara.values()], x => x), araMat = T.mat(ctx.R.bag, 0.8);
      for (const [k, w] of ara) { const [a, b] = k.split(',').map(Number), orta = M[a].clone().add(M[b]).multiplyScalar(0.5); orta.y += 0.3 + 0.25 * M[a].distanceTo(M[b]);
        const bas = M[a].clone().addScaledVector(orta.clone().sub(M[a]).normalize(), YR[a]), bit = M[b].clone().addScaledVector(orta.clone().sub(M[b]).normalize(), YR[b]), egri = new THREE.QuadraticBezierCurve3(bas, orta, bit);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(egri, 26, 0.007 + 0.028 * Math.sqrt(w / eA), 8, false), araMat)); ctx.etiket(g, say(w), egri.getPoint(0.5), w, 0.02); }
      const SB = ag.odak >= 0 ? sira(K.onem).filter(x => K.cz[x] === 2) : [];
      for (let i = 0; i < ag.n; i++) { if (!K.cz[i]) continue; if (K.cz[i] === 1) { T.nokta(g, P[i], i); continue; } T.dugum(g, P[i], yariG(K.g[i], eG) * 0.6, ag.renk[i], ag.ad[i], i); if (SB.indexOf(i) >= 0 && SB.indexOf(i) < ctx.etiketSay) ctx.etiket(g, ag.ad[i], P[i], K.onem[i], 0.021); }
    } },
  { id: 'kuvvet', ad: { tr: '3D force-directed layout (3B kuvvet yerleşimi)', en: '3D force-directed layout' }, bak: [2.3, 1.0, 3.0],
    ne: { tr: 'Bildiğimiz kuvvet yerleşiminin üç boyutlu hali. Göze çarpar ve grupları ayırır, ama düğümler birbirini örter ve uzaklıklar bakış açısına göre değişir. Ölçüm için değil, genel yapıyı göstermek için.', en: 'The familiar force-directed layout in three dimensions. It is striking and separates groups, but nodes hide one another and distances change with the viewing angle. For showing overall structure, not for measuring.' },
    uygun: () => null,
    kur(g, ctx) {
      DIL = ctx.dil === 'tr' ? 'tr-TR' : 'en-US';
      const { ag } = ctx, T = arac(ctx), K = ag.kat[ag.akt], eG = en(K.g, x => x), eW = en(K.E, e => e[2]), P = yerles(ag.n, ag.yerE, 3, 9).map(p => v3(...p).multiplyScalar(1.05)), S = sira(K.onem.map((x, i) => (K.cz[i] === 2 ? x : -1))), cf = ciftler(K.E);
      for (const [a, b, w] of K.E) T.bag(g, P[a], P[b], yariW(w, eW), T.mat(bagRenk(ctx, a, b), ag.grup[a] === ag.grup[b] ? 0.72 : 0.5), yariG(K.g[b], eG) * 0.8, cf(a, b));
      for (let i = 0; i < ag.n; i++) { if (!K.cz[i]) continue; if (K.cz[i] === 1) { T.nokta(g, P[i], i); continue; } T.dugum(g, P[i], yariG(K.g[i], eG) * 0.8, ag.renk[i], ag.ad[i], i); if (S.indexOf(i) < ctx.etiketSay) ctx.etiket(g, ag.ad[i], P[i], K.onem[i], 0.024, S.indexOf(i) < 3); }
    } }
];
