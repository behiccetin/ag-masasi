#!/usr/bin/env python3
"""Ağ Masası 3B derleyici: ucboyut/ içindeki app.js (three.js ile birlikte) + sablon.html + veri.json -> ag-masasi-3b.html
Gereken: npm install (three, esbuild). Sürüm numarası js/1-temel.js içindeki SURUM değeridir."""
import json,os,re,subprocess
B=os.path.dirname(os.path.abspath(__file__));K=os.path.dirname(B)
oku=lambda p:open(os.path.join(B,p),encoding='utf-8').read()
SURUM=re.search(r"const SURUM='([^']+)'",open(os.path.join(K,'js','1-temel.js'),encoding='utf-8').read()).group(1)
subprocess.run(['npx','esbuild',os.path.join(B,'app.js'),'--bundle','--minify','--format=iife','--target=es2020','--legal-comments=inline','--charset=utf8','--log-level=warning','--outfile='+os.path.join(B,'paket.js')],cwd=K,check=True)
kod=oku('paket.js');os.remove(os.path.join(B,'paket.js'));assert '</script' not in kod.lower()
V=json.loads(oku('veri.json'));V['surum']=SURUM
veri=json.dumps(V,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
s=oku('sablon.html');assert s.count('/*VERI*/')==1 and s.count('/*KOD*/')==1
s=s.replace('/*VERI*/',veri).replace('/*KOD*/',kod)
open(os.path.join(K,'ag-masasi-3b.html'),'w',encoding='utf-8').write(s)
print('3B sayfa:',SURUM,'| boyut:',round(len(s.encode())/1024),'KB')
