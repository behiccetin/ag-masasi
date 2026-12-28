/* p = (b + 1) / (R + 1) kuralının bütün testlerde uygulandığını denetler. node test/pdeger.js [json]
   AGM_KOK ile başka bir sürümün js klasörü gösterilebilir (karşılaştırma için); 'json' yazılırsa yalnız değerleri basar. */
const {H,ag}=require('./yuruyus_node.js');
(async()=>{const r=H.prng(4),n=24,blok=i=>i%3,D=[];let E=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j&&r()<(blok(i)===blok(j)?.55:.05))E.push([i,j,1+Math.floor(r()*5)]);
  const g=ag({n,yonlu:true,agirlikli:true,E});const mat=f=>{const M=new Float64Array(n*n);for(let i=0;i<n;i++)for(let j=0;j<n;j++)M[i*n+j]=f(i,j);return M};
  const A=mat(()=>0);E.forEach(([i,j,w])=>A[i*n+j]=w);const ayni=mat((i,j)=>blok(i)===blok(j)?1:0),gur=mat(()=>r());const kat=Array.from({length:n},(_,i)=>'g'+blok(i)),say=Array.from({length:n},(_,i)=>blok(i)*10+r()),der=g.out.map(L=>L.length),gurS=der.map(()=>r());
  const k=(ad,R,...p)=>p.forEach((x,i)=>D.push([ad+'.'+i,R,x]));
  let v=await H.qapKorelasyon(n,true,A,ayni,{perm:199});k('qap',199,v.pUst,v.pAlt,v.p);v=await H.qapKorelasyon(n,true,A,gur,{perm:199});k('qap2',199,v.pUst,v.pAlt,v.p);
  v=await H.mrqap(n,true,A,[ayni,gur],{perm:199});k('mrqap',199,...v.p);
  for(const m of ['um','derece']){v=await H.cugTesti(g,{perm:99,model:m});v.satir.filter(s=>s.pUst!=null).forEach(s=>k('cug-'+m+'-'+s.k,s.R,s.pUst,s.pAlt))}
  v=await H.dugumTesti(der,gurS,'sayi',{perm:199});k('dugum-r',199,v.pUst,v.pAlt,v.p);v=await H.dugumTesti(say,kat,'kat',{perm:199});k('dugum-F',199,v.p);
  v=await H.asortTesti(g,kat,'kat',{perm:199});k('asort',199,v.pUst,v.pAlt);v=H.eiEndeksi(g,kat,{perm:199});k('ei',199,v.pKucuk,v.pBuyuk);v=await H.modulerlikTesti(g,{perm:49,yontem:'leiden'});k('mod',49,v.pUst);
  if(process.argv[2]==='json'){console.log(JSON.stringify(D));return}
  let h=0;for(const [ad,R,p] of D){const b=p*(R+1)-1;const ok=p>=1/(R+1)-1e-12&&p<=1&&Math.abs(b-Math.round(b))<1e-6;if(!ok){h++;console.log('HATA',ad,R,p)}}
  console.log(`${D.length-h} / ${D.length} (en küçük değere ulaşan: ${D.filter(([,R,p])=>Math.abs(p-1/(R+1))<1e-12).length})`);process.exit(h?1:0)})();
