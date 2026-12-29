/* ====================== TESTLER SEKMESİ ======================
   Altı bölüm: sonuçların sağlamlığı, QAP/MRQAP, rastgele ağla karşılaştırma (CUG), özellik ve konum, asortativite, topluluk yapısının anlamlılığı.
   Her testin formülü MathML ile yazılır; tarayıcı dışında bir kitaplık gerekmez. */
const TEST_SEC=['qap','cug','dugum','asort','mod','saglam'];
const TA={cug:{model:'um',perm:500},dugum:{y:'',x:'',perm:2000},asort:{x:'',perm:2000},mod:{perm:100,yontem:'grup',agirlik:true},saglam:{perm:50}};
/* Topluluk testinin ayarı. 'grup': yöntem Gruplar sekmesinden gelir (varsayılan); çözünürlük her zaman oradan alınır. Infomap modülerlik aramaz, yerine Leiden kullanılır. */
const modGrupMu=G=>TA.mod.yontem==='grup'||(TA.mod.yontem==='dlouvain'&&!(G&&G.yonlu));/* yönsüz ağda yönlü Louvain yoktur, Gruplar ayarına dönülür */
const modSecim=(G=agG())=>{const T=P().topluluk,grup=modGrupMu(G);let y=grup?T.yontem:TA.mod.yontem;const im=grup&&y==='infomap';if(im)y='leiden';if(!['louvain','dlouvain','leiden'].includes(y)||(y==='dlouvain'&&!(G&&G.yonlu)))y='louvain';
  return {yontem:y,agirlik:!!(G&&G.agirlikli&&TA.mod.agirlik),gamma:im?1:T.cozunurluk,infomap:im}};
const modYonlu=V=>V.yon??(!!V.yontem&&V.yontem!=='louvain');
const modAd=V=>t(V.yontem==='dlouvain'?'modCalcDir':V.yontem==='leiden'?(modYonlu(V)?'modCalcLeiden':'modCalcLeidenU'):'modCalcUndir')+', '+t(V.agirlik?'weightedShort':'unweightedShort')+(V.gamma!=null&&V.gamma!==1?', γ = '+sayi(V.gamma,2):'');
const modNull=V=>t(modYonlu(V)?(V.agirlik?'nullDegDirW':'nullDegDir'):(V.agirlik?'nullDegW':'nullDeg'));
/* MathML yardımcıları */
const M={i:v=>`<mi>${v}</mi>`,n:v=>`<mn>${v}</mn>`,o:v=>`<mo>${v}</mo>`,tx:v=>`<mtext>${esc(v)}</mtext>`,r:(...a)=>`<mrow>${a.join('')}</mrow>`,
  fr:(a,b)=>`<mfrac>${a}${b}</mfrac>`,sub:(a,b)=>`<msub>${a}${b}</msub>`,sup:(a,b)=>`<msup>${a}${b}</msup>`,ss:(a,b,c)=>`<msubsup>${a}${b}${c}</msubsup>`,
  kok:a=>`<msqrt>${a}</msqrt>`,ust:(a,b)=>`<mover>${a}${b}</mover>`,top:(alt)=>`<munder><mo>∑</mo>${alt}</munder>`,bar:a=>`<mover>${a}<mo>‾</mo></mover>`,
  par:a=>`<mrow><mo>(</mo>${a}<mo>)</mo></mrow>`,kos:a=>`<mrow><mo>[</mo>${a}<mo>]</mo></mrow>`,say:a=>`<mrow><mo>#</mo><mo>{</mo>${a}<mo>}</mo></mrow>`};
const mat=(...a)=>`<math display="block">${M.r(...a)}</math>`;
function formul(k){const {i,n,o,tx,r,fr,sub,sup,kok,top,bar,par,kos,say}=M;const ij=r(i('i'),i('j'));const R=i('R');
  const arti=x=>r(x,o('+'),n(1)),R1=r(R,o('+'),n(1));
  const pdef=(s)=>r(sub(i('p'),o('≥')),o('='),fr(arti(say(r(s,i('*'),o('≥'),s))),R1));
  if(k==='qap')return mat(i('r'),o('='),fr(r(top(ij),par(r(sub(i('x'),ij),o('−'),bar(i('x')))),par(r(sub(i('y'),ij),o('−'),bar(i('y'))))),kok(r(top(ij),sup(par(r(sub(i('x'),ij),o('−'),bar(i('x')))),n(2)),top(ij),sup(par(r(sub(i('y'),ij),o('−'),bar(i('y')))),n(2))))))
    +mat(sub(i('y'),ij),o('→'),sub(i('y'),r(i('π'),par(i('i')),i('π'),par(i('j')))),o(','),i('p'),o('='),fr(arti(say(r(o('|'),sup(i('r'),i('π')),o('|'),o('≥'),o('|'),i('r'),o('|')))),R1))
    +mat(sub(i('y'),ij),o('='),sub(i('b'),n(0)),o('+'),top(i('k')),sub(i('b'),i('k')),sub(i('x'),r(i('k'),i('i'),i('j'))),o('+'),sub(i('e'),ij),o(','),sub(i('β'),i('k')),o('='),sub(i('b'),i('k')),fr(sub(i('s'),sub(i('x'),i('k'))),sub(i('s'),i('y'))));
  if(k==='cug')return mat(sub(i('p'),o('≥')),o('='),fr(arti(say(r(i('s'),par(sup(i('G'),o('*'))),o('≥'),i('s'),par(i('G'))))),R1),o(','),i('z'),o('='),fr(r(i('s'),par(i('G')),o('−'),bar(i('s'))),sub(i('σ'),i('s'))))
    +mat(i('T'),o('='),fr(r(n(3),o('×'),tx(t('fTriangles'))),tx(t('fTriples'))),o(','),sub(i('C'),i('D')),o('='),fr(r(top(i('i')),par(r(sub(i('d'),i('max')),o('−'),sub(i('d'),i('i'))))),r(par(r(i('n'),o('−'),n(1))),par(r(i('n'),o('−'),n(2))))));
  if(k==='dugum')return mat(i('F'),o('='),fr(r(sub(i('SS'),i('B')),o('/'),par(r(i('k'),o('−'),n(1)))),r(sub(i('SS'),i('W')),o('/'),par(r(i('N'),o('−'),i('k'))))),o(','),sup(i('η'),n(2)),o('='),fr(sub(i('SS'),i('B')),sub(i('SS'),i('T'))))
    +mat(sub(i('SS'),i('B')),o('='),top(i('g')),sub(i('n'),i('g')),sup(par(r(sub(bar(i('y')),i('g')),o('−'),bar(i('y')))),n(2)),o(','),i('p'),o('='),fr(arti(say(r(sup(i('F'),i('π')),o('≥'),i('F')))),R1));
  if(k==='asort')return mat(i('r'),o('='),fr(r(top(i('i')),sub(i('e'),r(i('i'),i('i'))),o('−'),top(i('i')),sub(i('a'),i('i')),sub(i('b'),i('i'))),r(n(1),o('−'),top(i('i')),sub(i('a'),i('i')),sub(i('b'),i('i')))))
    +mat(sub(i('a'),i('i')),o('='),top(i('j')),sub(i('e'),ij),o(','),sub(i('b'),i('j')),o('='),top(i('i')),sub(i('e'),ij));
  if(k==='mod')return mat(i('Q'),o('='),fr(n(1),r(n(2),i('m'))),top(ij),kos(r(sub(i('A'),ij),o('−'),fr(r(sub(i('k'),i('i')),sub(i('k'),i('j'))),r(n(2),i('m'))))),i('δ'),par(r(sub(i('c'),i('i')),o(','),sub(i('c'),i('j')))))
    +mat(i('z'),o('='),fr(r(i('Q'),o('−'),sub(bar(i('Q')),tx(t('fRand')))),sub(i('σ'),tx(t('fRand')))),o(','),sub(i('p'),o('≥')),o('='),fr(arti(say(r(sup(i('Q'),o('*')),o('≥'),i('Q')))),R1));
  if(k==='saglam')return mat(i('ρ'),o('='),fr(r(tx('cov'),par(r(i('R'),par(i('x')),o(','),i('R'),par(sup(i('x'),o('*')))))),r(sub(i('σ'),r(i('R'),par(i('x')))),sub(i('σ'),r(i('R'),par(sup(i('x'),o('*'))))))),o(','),i('J'),o('='),fr(r(o('|'),i('A'),o('∩'),i('B'),o('|')),r(o('|'),i('A'),o('∪'),i('B'),o('|'))));
  if(k==='modYonlu')return mat(i('Q'),o('='),fr(n(1),i('m')),top(ij),kos(r(sub(i('A'),ij),o('−'),fr(r(M.ss(i('k'),i('i'),tx(t('fOut'))),M.ss(i('k'),i('j'),tx(t('fIn')))),i('m')))),i('δ'),par(r(sub(i('c'),i('i')),o(','),sub(i('c'),i('j')))))
    +mat(i('z'),o('='),fr(r(i('Q'),o('−'),sub(bar(i('Q')),tx(t('fRand')))),sub(i('σ'),tx(t('fRand')))),o(','),sub(i('p'),o('≥')),o('='),fr(arti(say(r(sup(i('Q'),o('*')),o('≥'),i('Q')))),R1));
  return ''}
function formulKutu(k){return `<details class="border border-base-300 rounded-box bg-base-200/40" open><summary class="cursor-pointer px-4 py-2 font-semibold flex items-center gap-1">${esc(t('formula'))}</summary>
  <div class="px-4 pb-4 overflow-x-auto formul">${formul(k)}<div class="text-sm text-base-content/75 mt-3 space-y-1 max-w-3xl">${ga('formul',k)||''}</div></div></details>`}
const permSec=(id,L,v,ad='permutations',ipk='permSay')=>`<label class="flex items-center justify-between gap-2"><span class="flex items-center gap-1">${esc(t(ad))}${ip(ipk)}</span><select class="select select-sm w-28" id="${id}">${L.map(x=>`<option value="${x}" ${x===v?'selected':''}>${sayi(x)}</option>`).join('')}</select></label>`;
const calisBtn=(dis)=>`<button class="btn btn-primary btn-block" id="tCalis2" ${dis||QAP_CALISIYOR?'disabled':''}>${esc(t('runTests'))}</button>`;
const pYon=(a,b)=>`<td class="n">${a==null?'-':pYaz(a)}</td><td class="n">${b==null?'-':pYaz(b)}</td>`;
function ozAdaylar(turler){const p=P();return p.ozellikler.filter(o=>turler.includes(o.tur)&&(o.tur==='sayi'||new Set(p.dugumler.map(d=>d.oz[o.k]).filter(v=>v!=null&&v!=='')).size<p.dugumler.length))}
async function testCalistir(tur,fn){if(QAP_CALISIYOR)return;QAP_CALISIYOR=true;ciz();const il=v=>{const e=$('#tIl');if(e)e.value=v};
  try{const v=await fn(il);if(!v)tost(t('testNoResult'),'warning');else{agirKoy('t:'+tur,v);gunlukEkle(t('logTest',t('test_'+tur)))}}catch(e){console.error(e);tost(t('qapError'),'error')}finally{QAP_CALISIYOR=false;ciz()}}
/* ---------- rastgele ağla karşılaştırma ---------- */
function cugPanel(){const G=agG(),a=TA.cug;const V=agir('t:cug');
  const sol=`<label class="block"><span class="flex items-center gap-1 font-semibold">${esc(t('nullModel'))}${ip('nullModel')}</span><select class="select select-sm w-full mt-1" id="tcM"><option value="um" ${a.model==='um'?'selected':''}>${esc(t('nullUm'))}</option><option value="derece" ${a.model==='derece'?'selected':''}>${esc(t('nullDeg'))}</option></select></label>
    ${permSec('tcP',[100,500,1000],a.perm)}${calisBtn(false)}${G.agirlikli?`<p class="text-xs text-base-content/65">${esc(t('binaryNote'))}</p>`:''}`;
  const sag=V?`<div class="overflow-x-auto"><table class="stablo"><thead><tr><th>${esc(t('measure'))}</th><th class="n">${esc(t('observed'))}</th><th class="n">${esc(t('randMean'))}</th><th class="n">${esc(t('sdShort'))}</th><th class="n">z</th><th class="n">p (≥)</th><th class="n">p (≤)</th></tr></thead><tbody>
    ${V.satir.map(s=>`<tr><td>${esc(tAlt('agOlcu',s.k)||t('cug_'+s.k))}</td><td class="n font-semibold">${s.gozlenen==null?'-':sayi(s.gozlenen,3)}</td><td class="n">${s.ort==null?'-':sayi(s.ort,3)}</td><td class="n">${s.sd==null?'-':sayi(s.sd,3)}</td><td class="n">${s.z==null?'-':sayi(s.z,2)}</td>${pYon(s.pUst,s.pAlt)}</tr>`).join('')}</tbody></table>
    <p class="text-sm text-base-content/70 mt-2">${esc(t(V.model==='derece'?'nullDeg':'nullUm'))}; n = ${sayi(V.n)}, m = ${sayi(V.m)}; ${esc(t('permutations'))}: ${sayi(V.perm)}</p></div><p class="text-sm text-base-content/75 max-w-3xl">${esc(cugYorum(V))}</p>`:intro('cug');
  return {sol,sag,bagla:()=>{$('#tcM').onchange=e=>{TA.cug.model=e.target.value};$('#tcP').onchange=e=>{TA.cug.perm=+e.target.value};$('#tCalis2').onclick=()=>testCalistir('cug',il=>cugTesti(agG(),{...TA.cug,ilerleme:il}))}}}
function cugYorum(V){const L=[];V.satir.forEach(s=>{if(s.pUst==null)return;const ad=tAlt('agOlcu',s.k)||t('cug_'+s.k);if(s.pUst<0.05)L.push(t('cugHigh',ad,sayi(s.gozlenen,3),sayi(s.ort,3),pMetin(s.pUst)));else if(s.pAlt<0.05)L.push(t('cugLow',ad,sayi(s.gozlenen,3),sayi(s.ort,3),pMetin(s.pAlt)))});return L.length?L.join(' '):t('cugNone')}
/* ---------- özellik ve konum ---------- */
function dugumAdaylar(){const G=agG(),p=P();return [...olcuListesi(G).map(o=>({k:o.k,ad:olcuAd(o.k)})),...p.ozellikler.filter(o=>o.tur==='sayi').map(o=>({k:'oz:'+o.k,ad:o.ad}))]}
function dugumY(k){const p=P();if(k.startsWith('oz:'))return p.dugumler.map(d=>sayiOku(d.oz[k.slice(3)]));return olcuDeger(k)}
function dugumPanel(){const a=TA.dugum,Y=dugumAdaylar(),X=ozAdaylar(['kat','sayi']);if(!Y.some(y=>y.k===a.y))a.y=Y.find(y=>y.k==='dereceGiris')?.k||Y[0]?.k||'';if(!X.some(x=>x.k===a.x))a.x=X[0]?.k||'';const V=agir('t:dugum');
  const sol=`<label class="block"><span class="flex items-center gap-1 font-semibold">${esc(t('nodeMeasureDep'))}${ip('dugumY')}</span><select class="select select-sm w-full mt-1" id="tdY">${Y.map(y=>`<option value="${esc(y.k)}" ${y.k===a.y?'selected':''}>${esc(y.ad)}</option>`).join('')}</select></label>
    <label class="block"><span class="flex items-center gap-1 font-semibold">${esc(t('attribute'))}${ip('dugumX')}</span><select class="select select-sm w-full mt-1" id="tdX">${X.map(x=>`<option value="${esc(x.k)}" ${x.k===a.x?'selected':''}>${esc(x.ad)}</option>`).join('')||`<option value="">${esc(t('needAttribute'))}</option>`}</select></label>
    ${permSec('tdP',[1000,2000,5000],a.perm)}${calisBtn(!X.length)}`;
  let sag=intro('dugum');if(V){if(V.tur==='sayi')sag=`<div class="overflow-x-auto"><table class="stablo"><thead><tr><th></th><th class="n">r</th><th class="n">r²</th><th class="n">p (≥)</th><th class="n">p (≤)</th><th class="n">${esc(t('pTwo'))}</th><th class="n">N</th></tr></thead><tbody><tr><td>${esc(V.yAd)} / ${esc(V.xAd)}</td><td class="n font-semibold">${sayi(V.r,3)}</td><td class="n">${sayi(V.r2,3)}</td>${pYon(V.pUst,V.pAlt)}<td class="n">${pYaz(V.p)}</td><td class="n">${sayi(V.N)}</td></tr></tbody></table></div>`;
    else sag=`<div class="overflow-x-auto"><table class="stablo"><thead><tr><th></th><th class="n">F</th><th class="n">${esc(t('dfShort'))}</th><th class="n">η²</th><th class="n">${esc(t('pPerm'))}</th><th class="n">N</th></tr></thead><tbody><tr><td>${esc(V.yAd)} / ${esc(V.xAd)}</td><td class="n font-semibold">${isFinite(V.F)?sayi(V.F,3):'∞'}</td><td class="n">${V.df1}, ${V.df2}</td><td class="n">${sayi(V.eta2,3)}</td><td class="n">${pYaz(V.p)}</td><td class="n">${sayi(V.N)}</td></tr></tbody></table>
      <table class="stablo mt-4"><thead><tr><th>${esc(V.xAd)}</th><th class="n">n</th><th class="n">${esc(t('mean'))}</th><th class="n">${esc(t('sdShort'))}</th></tr></thead><tbody>${V.grup.map(g=>`<tr><td>${esc(g.g)}</td><td class="n">${sayi(g.n)}</td><td class="n">${sayi(g.ort,3)}</td><td class="n">${g.sd==null?'-':sayi(g.sd,3)}</td></tr>`).join('')}</tbody></table></div>`;
    sag+=`<p class="text-sm text-base-content/70 mt-2">${esc(t('permutations'))}: ${sayi(V.perm)}</p><p class="text-sm text-base-content/75 max-w-3xl">${esc(dugumYorum(V))}</p>`}
  return {sol,sag,bagla:()=>{$('#tdY').onchange=e=>{TA.dugum.y=e.target.value};$('#tdX').onchange=e=>{TA.dugum.x=e.target.value};$('#tdP').onchange=e=>{TA.dugum.perm=+e.target.value};
    $('#tCalis2').onclick=()=>testCalistir('dugum',async il=>{const p=P(),o=p.ozellikler.find(z=>z.k===TA.dugum.x);if(!o)return null;const y=dugumY(TA.dugum.y);if(!y)return null;
      const x=p.dugumler.map(d=>o.tur==='sayi'?sayiOku(d.oz[o.k]):d.oz[o.k]);const v=await dugumTesti(y,x,o.tur,{perm:TA.dugum.perm,ilerleme:il});return v&&{...v,yAd:dugumAdaylar().find(z=>z.k===TA.dugum.y).ad,xAd:o.ad}})}}}
function dugumYorum(V){if(V.tur==='sayi')return t(V.p<0.05?(V.r>0?'dugumPos':'dugumNeg'):'dugumNoneR',V.xAd,V.yAd,sayi(V.r,3),pMetin(V.p));
  return t(V.p<0.05?'dugumF':'dugumNoneF',V.yAd,V.xAd,sayi(V.eta2,3),pMetin(V.p),V.grup[0]?.g??'')}
/* ---------- asortativite ---------- */
function asortPanel(){const a=TA.asort,X=ozAdaylar(['kat','sayi']);if(!X.some(x=>x.k===a.x))a.x=X[0]?.k||'';const V=agir('t:asort');
  const sol=`<label class="block"><span class="flex items-center gap-1 font-semibold">${esc(t('attribute'))}${ip('asortX')}</span><select class="select select-sm w-full mt-1" id="taX">${X.map(x=>`<option value="${esc(x.k)}" ${x.k===a.x?'selected':''}>${esc(x.ad)}</option>`).join('')||`<option value="">${esc(t('needAttribute'))}</option>`}</select></label>
    ${permSec('taP',[1000,2000,5000],a.perm)}${calisBtn(!X.length)}`;
  const sag=V?`<div class="overflow-x-auto"><table class="stablo"><thead><tr><th></th><th class="n">r</th><th class="n">${esc(t('expected'))}</th><th class="n">p (≥)</th><th class="n">p (≤)</th><th class="n">${esc(t('ties'))}</th></tr></thead><tbody><tr><td>${esc(V.xAd)}</td><td class="n font-semibold">${sayi(V.r,3)}</td><td class="n">${V.beklenen==null?'-':sayi(V.beklenen,3)}</td>${pYon(V.pUst,V.pAlt)}<td class="n">${sayi(V.bag)}</td></tr></tbody></table></div>
    <p class="text-sm text-base-content/70 mt-2">${esc(t('permutations'))}: ${sayi(V.perm)}</p><p class="text-sm text-base-content/75 max-w-3xl">${esc(asortYorum(V))}</p>`:intro('asort');
  return {sol,sag,bagla:()=>{$('#taX').onchange=e=>{TA.asort.x=e.target.value};$('#taP').onchange=e=>{TA.asort.perm=+e.target.value};
    $('#tCalis2').onclick=()=>testCalistir('asort',async il=>{const p=P(),o=p.ozellikler.find(z=>z.k===TA.asort.x);if(!o)return null;const d=p.dugumler.map(z=>o.tur==='sayi'?sayiOku(z.oz[o.k]):z.oz[o.k]);const v=await asortTesti(agG(),d,o.tur,{perm:TA.asort.perm,ilerleme:il});return v&&{...v,xAd:o.ad}})}}}
function asortYorum(V){if(V.pUst!=null&&V.pUst<0.05)return t('asortPos',V.xAd,sayi(V.r,3),pMetin(V.pUst));if(V.pAlt!=null&&V.pAlt<0.05)return t('asortNeg',V.xAd,sayi(V.r,3),pMetin(V.pAlt));return t('asortNone',V.xAd,sayi(V.r,3))}
/* ---------- topluluk yapısının anlamlılığı ---------- */
const modSecimGrup=G=>{const e=TA.mod.yontem;TA.mod.yontem='grup';const y=modSecim(G).yontem;TA.mod.yontem=e;return y};
function modPanel(){const G=agG(),a=TA.mod,V=agir('t:mod'),s=modSecim(G),sec=modGrupMu(G)?'grup':a.yontem;const L=[['louvain','modCalcUndir'],...(G.yonlu?[['dlouvain','modCalcDir'],['leiden','modCalcLeiden']]:[['leiden','modCalcLeidenU']])],ad=k=>t(L.find(x=>x[0]===k)[1]);
  const sol=`<label class="block"><span class="flex items-center gap-1 font-semibold">${esc(t('modCalc'))}${ip('modHesap')}</span><select class="select select-sm w-full mt-1" id="tmY"><option value="grup" ${sec==='grup'?'selected':''}>${esc(t('modAsGroups',ad(sec==='grup'?s.yontem:modSecimGrup(G))))}</option>${L.map(([k,x])=>`<option value="${k}" ${k===sec?'selected':''}>${esc(t(x))}</option>`).join('')}</select></label>
    ${s.infomap?uyari(t('modInfomap')):''}
    ${G.agirlikli?`<label class="flex items-center gap-2"><input type="checkbox" class="checkbox checkbox-sm" id="tmA" ${s.agirlik?'checked':''}>${esc(t('modUseWeights'))}${ip('modAgirlik')}</label>`:''}
    ${permSec('tmP',[50,100,200],a.perm)}${calisBtn(false)}<p class="text-xs text-base-content/65">${esc(t('modNoteRuns',sayi(MODTEST_KOSU),sayi(s.gamma,2)))}</p>`;
  const sag=V?`<div class="overflow-x-auto"><table class="stablo"><thead><tr><th></th><th class="n">${esc(t('observed'))}</th><th class="n">${esc(t('randMean'))}</th><th class="n">${esc(t('sdShort'))}</th><th class="n">z</th><th class="n">p (≥)</th></tr></thead><tbody><tr><td>${esc(t('modularity'))} Q</td><td class="n font-semibold">${sayi(V.gozlenen,3)}</td><td class="n">${sayi(V.ort,3)}</td><td class="n">${sayi(V.sd,3)}</td><td class="n">${V.z==null?'-':sayi(V.z,2)}</td><td class="n">${pYaz(V.pUst)}</td></tr></tbody></table></div>
    <p class="text-sm text-base-content/70 mt-2">${V.yontem?`<b>${esc(modAd(V))}</b>. `:''}${esc(modNull(V))}. ${esc(t('permutations'))}: ${sayi(V.R)}</p><p class="text-sm text-base-content/75 max-w-3xl">${esc(modYorum(V))}</p>`:intro('mod');
  return {sol,sag,bagla:()=>{$('#tmP').onchange=e=>{TA.mod.perm=+e.target.value};const y=$('#tmY');if(y)y.onchange=()=>{TA.mod.yontem=y.value;ciz()};const w=$('#tmA');if(w)w.onchange=()=>{TA.mod.agirlik=w.checked;ciz()};$('#tCalis2').onclick=()=>testCalistir('mod',il=>modulerlikTesti(agG(),{perm:TA.mod.perm,...modSecim(),ilerleme:il}))}}}
function modYorum(V){return t(V.pUst<0.05?'modSig':'modNone',sayi(V.gozlenen,3),sayi(V.ort,3),V.z==null?'-':sayi(V.z,2),pMetin(V.pUst))}
const intro=k=>`<div class="text-sm text-base-content/70 space-y-3 max-w-2xl">${ga('testGiris',k)||''}</div>`;
/* ---------- sekme ---------- */
function cizTest(){const p=P();const k=$('#s-test');if(!p.dugumler.length||!p.iliskiler.length){k.innerHTML=`<div class="max-w-5xl mx-auto px-4 sm:px-8 py-8 w-full">${bolumBas('tabTests','testSekme',t('testsLead'))}${agYok()}</div>`;bagla();return}
  if(!TEST_SEC.includes(S.testSec))S.testSec='qap';const s=S.testSec;const P_={qap:qapPanel,cug:cugPanel,dugum:dugumPanel,asort:asortPanel,mod:modPanel,saglam:saglamPanel}[s]();
  k.innerHTML=`<div class="max-w-6xl mx-auto px-4 sm:px-8 py-8 w-full space-y-6">${bolumBas('tabTests','testSekme',t('testsLead'))}
    <div class="flex flex-wrap gap-1" role="tablist">${TEST_SEC.map(x=>`<button role="tab" class="btn btn-sm ${x===s?'btn-primary':'btn-ghost border-base-300'}" aria-selected="${x===s}" data-tsec="${x}"><span>${esc(t('test_'+x))}</span></button>`).join('')}</div>
    <p class="text-sm text-base-content/75 max-w-3xl -mt-2">${esc(t('testQ_'+s))}</p>
    <section class="grid lg:grid-cols-[22rem_minmax(0,1fr)] gap-8"><div class="space-y-4 text-sm">${P_.sol}<progress class="progress progress-primary w-full ${QAP_CALISIYOR?'':'hidden'}" id="tIl" value="0" max="1"></progress></div>
      <div class="space-y-6 min-w-0">${formulKutu(s==='mod'&&agG().yonlu&&modSecim().yontem!=='louvain'?'modYonlu':s)}${P_.sag}</div></section></div>`;
  bagla();P_.bagla();$$('[data-tsec]').forEach(b=>b.onclick=()=>{S.testSec=b.dataset.tsec;ciz()})}
/* ---------- sonuçların sağlamlığı ---------- */
const cpHesap=G=>{const c=P().cekirdek;return c.yontem==='yuruyus'?cekirdekYuruyus(G,{alfa:c.alfa,kapsam:c.kapsam,tekrar:1}):cekirdekCevre(G,{cpYoksay:c.cpYoksay,baslangic:G.n<=300?25:10})};
const SAGLAM_CUMLE=[.95,.8];/* "çok az", "bir ölçüde", "belirgin" ayrımının sınırları (yalnız anlatım için) */
function saglamPanel(){const G=agG(),a=TA.saglam,V=agir('t:saglam');const az=G.m<10||G.n<5;
  const sol=`${permSec('tsP',[20,50,100,200],a.perm,'robRuns','saglamSay')}${calisBtn(az)}<p class="text-xs text-base-content/65">${esc(az?t('robSmall'):t('robNote',sayi(a.perm)))}</p>`;
  const h=x=>x==null?'-':`<b>${sayi(x.ort,2)}</b> <span class="text-base-content/60 text-xs">${sayi(x.alt,2)}</span>`,h1=x=>x==null?'-':sayi(x,2);
  const satirlar=(L,f)=>[...V.olc.flatMap(k=>[[olcuAd(k),t('robRank'),'saglamSira',L.map(x=>f(x.rho[k]))],['',t('robTop',sayi(V.K)),'saglamIlk',L.map(x=>f(x.ust[k]))]]),[t('core'),'Jaccard','saglamCek',L.map(x=>f(x.cek))],[t('communities'),'NMI','nmi',L.map(x=>f(x.top))]];
  const tablo=(L,bas,f)=>`<div class="overflow-x-auto"><table class="stablo"><thead><tr><th></th><th></th>${bas.map(b=>`<th class="n">${b}</th>`).join('')}</tr></thead><tbody>${satirlar(L,f).map(([a,b,k,h_])=>`<tr><td class="font-medium">${esc(a)}</td><td class="text-xs text-base-content/70"><span class="inline-flex items-center gap-0.5">${esc(b)}${a||!V.olc.length?ip(k):''}</span></td>${h_.map(x=>`<td class="n">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  let sag=intro('saglam');if(V){sag=`<p class="text-base max-w-3xl">${esc(saglamYorum(V))}</p><div><h3 class="font-bold flex items-center gap-1">${esc(t('robRandom'))}${ip('saglamRastgele')}</h3><p class="text-xs text-base-content/65 mb-2">${esc(t('robCell'))}</p>${tablo(V.rastgele,V.rastgele.map(x=>esc(t('robMissing',yuzde0(x.oran),sayi(x.silinen)))),h)}</div>
    <div><div class="flex items-center mb-1"><h3 class="font-bold mr-auto">${esc(t('robChart'))}</h3><button class="btn btn-xs" id="tsPng">PNG</button></div><div class="grafik max-w-2xl">${saglamSvg(V)||''}</div></div>
    ${V.esik.length?`<div><h3 class="font-bold flex items-center gap-1 mb-2">${esc(t('robThreshold'))}${ip('saglamEsik')}</h3>${tablo(V.esik,V.esik.map(x=>esc(t('robDropped',yuzde0(x.oran)))+`<br><span class="font-normal text-xs">${esc(t('robWeight',sayi(x.esik,Number.isInteger(x.esik)?0:2)))}</span>`),h1)}</div>`:''}
    ${V.siklik?`<div><h3 class="font-bold flex items-center gap-1 mb-2">${esc(t('robCoreFreq'))}${ip('saglamSiklik')}</h3>${saglamSiklikHtml(V,G)}</div>`:''}<p class="text-sm text-base-content/70">${esc(t('robRuns'))}: ${sayi(V.R)}; n = ${sayi(V.n)}, m = ${sayi(V.m)}</p>`}
  return {sol,sag,bagla:()=>{$('#tsP').onchange=e=>{TA.saglam.perm=+e.target.value;ciz()};const b=$('#tsPng');if(b)b.onclick=()=>grafikPng(saglamSvg(V),'saglamlik');
    $('#tCalis2').onclick=()=>testCalistir('saglam',il=>{const T=P().topluluk;return saglamlikTesti(agG(),{c0:agCp()?.cekirdek,t0:agTop()?.c,perm:TA.saglam.perm,yolAgirlik:P().yolAgirlik,cekirdek:G=>{const C=cpHesap(G);return C?C.cekirdek:null},topluluk:G=>toplulukBul(G,{gamma:T.cozunurluk,tekrar:5,yontem:T.yontem}).c,ilerleme:il})})}}}
const yuzde0=v=>S.dil==='tr'?'%'+sayi(v*100):sayi(v*100)+'%';
function saglamSvg(V){const pal=STILLER.dergi.palet;return grafikSvg({seriler:V.olc.map((k,z)=>({ad:olcuAd(k),noktalar:[[0,1],...V.rastgele.filter(x=>x.rho[k]).map(x=>[x.oran*100,x.rho[k].ort])],tur:'cizgi',renk:pal[z%8],kesik:z>3})),xAd:t('robX'),yAd:'Spearman ρ',aciklamaSag:true,W:720,H:400,x0:0,y1:1,sayiYaz:v=>sayi(v,2)})}
/* çekirdek üyeliği: çekirdekte olanlar ve denemelerin en az onda birinde çekirdeğe girenler */
const saglamSiklik=V=>V.siklik.map((x,i)=>({i,x,c:V.cekirdek[i]===1})).filter(z=>z.c||z.x>=.1).sort((a,b)=>b.x-a.x||b.c-a.c);
function saglamSiklikHtml(V,G){const L=saglamSiklik(V);return `<div class="overflow-x-auto max-h-80"><table class="stablo"><thead><tr><th>${esc(t('nodeName'))}</th><th>${esc(t('robNow'))}</th><th class="n">${esc(t('robShare'))}</th></tr></thead><tbody>${L.slice(0,60).map(z=>`<tr><td>${esc(G.ad[z.i])}</td><td>${esc(z.c?t('core'):t('periphery'))}</td><td class="n">${yuzde0(z.x)}</td></tr>`).join('')}</tbody></table></div>`}
function saglamYorum(V){const x=V.rastgele.find(z=>z.oran===.1);const d=v=>v==null?null:v>=SAGLAM_CUMLE[0]?0:v>=SAGLAM_CUMLE[1]?1:2;const L=V.olc.filter(k=>x.rho[k]);if(!L.length)return '';const s=L.slice().sort((a,b)=>x.rho[a].ort-x.rho[b].ort),en=s[0],iyi=s[s.length-1];
  const C=[t('robY'+d(x.rho[en].ort),sayi(V.R),olcuAd(en),sayi(x.rho[en].ort,2),olcuAd(iyi),sayi(x.rho[iyi].ort,2))];if(x.cek)C.push(t('robYc',yuzde0(x.cek.ort)));if(x.top)C.push(t('robYt',sayi(x.top.ort,2)));return C.join(' ')}
