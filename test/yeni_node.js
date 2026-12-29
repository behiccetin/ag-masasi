/* 1.6.0 hesaplarını (sağlamlık, karşılaştırma, ad temizleme) Python doğrulaması için çalıştırır; stdin: {is, ...}, stdout: JSON */
const fs=require('fs'),vm=require('vm');const KOK=__dirname+'/..';
const ctx={console,Math,Array,Object,Set,Map,Number,String,RegExp,isFinite,isNaN,JSON,Infinity,NaN,Float64Array,Int32Array,Uint8Array,ArrayBuffer,Promise,setTimeout,Intl,S:{dil:'tr',ver:1},COG:{ix:null,ulke:new Map()},t:k=>k,gunlukEkle(){},document:{createElement:()=>({getContext:()=>({})})}};vm.createContext(ctx);
const oku=f=>fs.readFileSync(KOK+'/js/'+f+'.js','utf8'),tem=oku('1-temel');const al=(a,b)=>tem.slice(tem.indexOf(a),tem.indexOf(b));
const an=oku('5-analiz'),kr=oku('6j-karsilastir'),ha=oku('4b-harita');const satir=(m,ad)=>m.split('\n').find(x=>x.startsWith(ad));
vm.runInContext(tem.match(/function prng[^\n]*/)[0]+'\n'+al('function sayiOku','/* ====================== KALICI')+tem.match(/function katla[^\n]*/)[0]+'\nconst P=()=>globalThis.PR;function konumTasiyarak(p,f){return f()}\n'+
 ['2-ag','2b-test','2c-yonlu-topluluk','2d-cekirdek-yuruyus','2e-saglamlik'].map(oku).join('\n')+'\n'+satir(ha,'const yerKatla')+'\nconst ulkeBul=a=>globalThis.ULKE[yerKatla(a)]||null;\n'+satir(an,'const jaccard')+'\n'+satir(kr,'function karsSira')+'\n'+kr.slice(kr.indexOf('function karsGosterge'),kr.indexOf('const KARS_SATIR'))+kr.slice(kr.indexOf('function karsTopluluk'),kr.indexOf('/* çekirdek üyeliği: 1'))+
 oku('6i-ad-temizleme').split('/* ---------- Pencere')[0]+';this.__={agKur,saglamlikTesti,bagAltAgi,saglamHesap,cekirdekCevre,toplulukBul,olcumler,karsSira,karsGosterge,karsTopluluk,adAdaylari,adUzaklik,dugumBirlestir,adBirlestirUygula,nmi};',ctx);
const H=ctx.__,g=JSON.parse(fs.readFileSync(0,'utf8'));ctx.ULKE=g.ulke||{};
const proje=g=>({dugumler:Array.from({length:g.n},(_,i)=>({id:'d'+i,ad:(g.ad||[])[i]??'d'+i,oz:(g.oz||[])[i]||{}})),ozellikler:g.ozellikler||[],yonlu:g.yonlu,agirlikli:g.agirlikli!==false,iliskiler:g.L.map((E,k)=>({id:'r'+k,ad:'r'+k,kenarlar:E.map(([a,b,w])=>['d'+a,'d'+b,w??1])})),aktif:'r0',gorsel:{},topluluk:{adlar:[]},gunluk:[]});
(async()=>{const p=proje(g);ctx.PR=p;let o;
 if(g.is==='saglam'){const G=H.agKur(p,'r0');const cek=G=>{const c=H.cekirdekCevre(G);return c?c.cekirdek:null},top=G=>H.toplulukBul(G,{tekrar:5}).c;const V=await H.saglamlikTesti(G,{perm:g.perm,cekirdek:cek,topluluk:top});
   /* her eşik için kalan bağlar ve onlarla bulunan çekirdek ile topluluk */const alt=V.esik.map(e=>{const ix=G.E.map((x,i)=>i).filter(i=>G.E[i].w>=e.esik),K=H.bagAltAgi(G,ix);return {E:K.E,cek:cek(K),top:top(K),D:H.saglamHesap(K,false)}});o={V,E:G.E,alt,cek:cek(G),top:top(G),D:H.saglamHesap(G,false)}}
 else if(g.is==='kars'){const VL=p.iliskiler.map(r=>{const G=H.agKur(p,r.id);return {id:r.id,G,R:H.olcumler(G,{}),T:H.toplulukBul(G,{tekrar:5}),C:H.cekirdekCevre(G),var_:G.U.map(L=>L.length>0)}});o={sira:VL.map(V=>H.karsSira(V.R.D[g.olcu],V.var_)),gos:VL.map((V,z)=>H.karsGosterge(V,z?VL[z-1]:null)),T:VL.map(V=>V.T.c),C:VL.map(V=>V.C&&V.C.cekirdek),E:VL.map(V=>V.G.E),K:H.karsTopluluk(VL)}}
 else if(g.is==='uzaklik')o=g.cift.map(([a,b,s])=>H.adUzaklik(a,b,s));
 else if(g.is==='aday')o=H.adAdaylari(p).map(x=>({ids:x.ids.map(i=>+i.slice(1)),neden:x.neden,guclu:x.guclu}));
 else if(g.is==='birlestir'){const R=H.adBirlestirUygula(p,g.secim.map(s=>({ids:s.ids.map(i=>'d'+i),ad:s.ad})));o={R,kalan:p.dugumler.map(d=>+d.id.slice(1)),ad:p.dugumler.map(d=>d.ad),oz:p.dugumler.map(d=>d.oz),E:p.iliskiler.map(r=>r.kenarlar.map(([a,b,w])=>[+a.slice(1),+b.slice(1),w]))}}
 console.log(JSON.stringify(o))})();
