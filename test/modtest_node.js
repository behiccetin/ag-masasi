/* Topluluk anlamlılığı testinin denetimi (js/2b-test.js). Koşturma: node test/modtest_node.js */
const {H,ag}=require('./yuruyus_node.js');let ok=0,top=0;const T=(a,k,e='')=>{top++;if(k)ok++;console.log((k?'TAMAM ':'HATA  ')+a,e)};
const uret=(n,k,pi,po,t)=>{const r=H.prng(t),E=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j&&r()<(i%k===j%k?pi:po))E.push([i,j,1+Math.floor(r()*9)]);return {n,yonlu:true,agirlikli:true,E}};
(async()=>{
  /* takas: dereceler, çıkış gücü, bağ sayısı, tekrarsızlık */
  const g=ag(uret(40,3,.3,.08,1)),C=g.E.map(e=>[e.s,e.t,e.w]),Z=H.rastgeleDerece(40,C,true,H.prng(5));const d=(E,f)=>{const a=new Array(40).fill(0);E.forEach(e=>a[f(e)[0]]+=f(e)[1]);return a.join()};
  T('yönlü takas: çıkış derecesi',d(g.E,e=>[e.s,1])===d(Z.E,e=>[e.s,1]));T('yönlü takas: giriş derecesi',d(g.E,e=>[e.t,1])===d(Z.E,e=>[e.t,1]));T('yönlü takas: çıkış gücü',d(g.E,e=>[e.s,e.w])===d(Z.E,e=>[e.s,e.w]));
  T('tekrarlı bağ ve kendine bağ yok',new Set(Z.E.map(e=>e.s+'>'+e.t)).size===g.m&&Z.E.every(e=>e.s!==e.t));const S0=new Set(g.E.map(e=>e.s+'>'+e.t));T('bağların çoğu değişti',Z.E.filter(e=>S0.has(e.s+'>'+e.t)).length<g.m*.5,Z.E.filter(e=>S0.has(e.s+'>'+e.t)).length+'/'+g.m);
  for(const y of ['dlouvain','leiden'])for(const a of [false,true]){const v=await H.modulerlikTesti(g,{perm:50,yontem:y,agirlik:a});T(`kurgulanmış topluluk bulundu: ${y}, ağırlık ${a}`,v.pUst<.05,[v.gozlenen.toFixed(3),v.ort.toFixed(3),v.z.toFixed(1)].join(' '))}
  /* yapısız ağlarda p dağılımı: %5 eşiğinin altı seyrek olmalı */
  for(const o of [{yontem:'dlouvain'},{yontem:'leiden',agirlik:true},{yontem:'louvain',agirlik:true},{yontem:'louvain'}]){let a=0;const N=200;for(let s=0;s<N;s++){const v=await H.modulerlikTesti(ag(uret(30,1,.12,.12,100+s)),{perm:99,...o});if(v.pUst<.05)a++}console.log('yanlış alarm',JSON.stringify(o),a+'/'+N);if(o.yontem!=='louvain'||o.agirlik)T('yanlış alarm oranı ≤ %10 (beklenen %5)',a/N<=.1)}
  console.log(`${ok} / ${top}`);process.exit(ok===top?0:1)})();
