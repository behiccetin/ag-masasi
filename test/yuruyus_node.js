/* Çekirdek-çevre yürüyüş profilini çalıştırır; stdin: [{n, yonlu, agirlikli, E:[[a,b,w]], kapsam, tekrar}] ; stdout: sonuç listesi */
const fs=require('fs'),vm=require('vm');const KOK=process.env.AGM_KOK||__dirname+'/..';
const ctx={console,Math,Array,Object,Set,Map,Number,String,isFinite,isNaN,JSON,Infinity,NaN,Float64Array,Int32Array,Uint8Array,Promise,setTimeout,S:{dil:'tr'}};vm.createContext(ctx);
const tem=fs.readFileSync(KOK+'/js/1-temel.js','utf8');const al=(a,b)=>tem.slice(tem.indexOf(a),tem.indexOf(b));
vm.runInContext(tem.match(/function prng[^\n]*/)[0]+'\n'+al('function sayiOku','/* ====================== KALICI'),ctx);
vm.runInContext(['2-ag','2b-test','2c-yonlu-topluluk','2d-cekirdek-yuruyus'].map(f=>fs.readFileSync(KOK+'/js/'+f+'.js','utf8')).join('\n')+';this.__={agKur,cekirdekYuruyus,modulerlikTesti,rastgeleDerece,modulerlikYonlu,toplulukBul,prng,cugTesti,dugumTesti,asortTesti,eiEndeksi,qapKorelasyon,mrqap};',ctx);
const H=ctx.__;
const ag=g=>H.agKur({dugumler:Array.from({length:g.n},(_,i)=>({id:'d'+i,ad:'d'+i,oz:{}})),ozellikler:[],yonlu:g.yonlu,agirlikli:g.agirlikli!==false,iliskiler:[{id:'r0',ad:'r',kenarlar:g.E.map(([a,b,w])=>['d'+a,'d'+b,w??1])}],aktif:'r0'},'r0');
module.exports={H,ag};
if(require.main===module){const L=JSON.parse(fs.readFileSync(0,'utf8'));console.log(JSON.stringify(L.map(g=>H.cekirdekYuruyus(ag(g),{kapsam:g.kapsam,tekrar:g.tekrar}))))}
