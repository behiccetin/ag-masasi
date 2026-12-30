"""PowerPoint'in kendi yazdığı boş bir sunudan (tek asıl slayt, tek boş düzen, tema) 3B sayfanın kullandığı
değişmez parçaları çıkarır. Kişisel bilgi taşıyan docProps parçaları alınmaz, sayfa kendisi yazar."""
import json,re,sys
K=sys.argv[1] if len(sys.argv)>1 else '/tmp/pp'
oku=lambda f:open(f'{K}/{f}',encoding='utf-8').read()
REL='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">%s</Relationships>'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships/'
rel=lambda L:REL%''.join(f'<Relationship Id="{i}" Type="{t}" Target="{h}"/>' for i,t,h in L)
asil=oku('ppt/slideMasters/slideMaster1.xml');asil,n=re.subn(r'<p:sldLayoutIdLst>.*?</p:sldLayoutIdLst>','<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>',asil);assert n==1
sunu=oku('ppt/presentation.xml');sunu,n=re.subn(r'<p:sldIdLst>.*?</p:sldIdLst>','<p:sldIdLst><p:sldId id="256" r:id="rId2"/></p:sldIdLst>',sunu);assert n==1
tur=''.join(f'<Override PartName="/{p}" ContentType="application/vnd.openxmlformats-{c}+xml"/>' for p,c in [('ppt/presentation.xml','officedocument.presentationml.presentation.main'),('ppt/slideMasters/slideMaster1.xml','officedocument.presentationml.slideMaster'),('ppt/slides/slide1.xml','officedocument.presentationml.slide'),('ppt/presProps.xml','officedocument.presentationml.presProps'),('ppt/viewProps.xml','officedocument.presentationml.viewProps'),('ppt/theme/theme1.xml','officedocument.theme'),('ppt/tableStyles.xml','officedocument.presentationml.tableStyles'),('ppt/slideLayouts/slideLayout1.xml','officedocument.presentationml.slideLayout'),('docProps/core.xml','package.core-properties'),('docProps/app.xml','officedocument.extended-properties')])
P={
 '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="glb" ContentType="model/gltf.binary"/><Default Extension="png" ContentType="image/png"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+tur+'</Types>',
 '_rels/.rels':rel([('rId1',R+'officeDocument','ppt/presentation.xml'),('rId2','http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties','docProps/core.xml'),('rId3',R+'extended-properties','docProps/app.xml')]),
 'ppt/presentation.xml':sunu,
 'ppt/_rels/presentation.xml.rels':rel([('rId1',R+'slideMaster','slideMasters/slideMaster1.xml'),('rId2',R+'slide','slides/slide1.xml'),('rId3',R+'presProps','presProps.xml'),('rId4',R+'viewProps','viewProps.xml'),('rId5',R+'theme','theme/theme1.xml'),('rId6',R+'tableStyles','tableStyles.xml')]),
 'ppt/presProps.xml':oku('ppt/presProps.xml'),'ppt/viewProps.xml':oku('ppt/viewProps.xml'),'ppt/tableStyles.xml':oku('ppt/tableStyles.xml'),'ppt/theme/theme1.xml':oku('ppt/theme/theme1.xml'),
 'ppt/slideMasters/slideMaster1.xml':asil,
 'ppt/slideMasters/_rels/slideMaster1.xml.rels':rel([('rId1',R+'slideLayout','../slideLayouts/slideLayout1.xml'),('rId2',R+'theme','../theme/theme1.xml')]),
 'ppt/slideLayouts/slideLayout1.xml':oku('ppt/slideLayouts/slideLayout7.xml'),
 'ppt/slideLayouts/_rels/slideLayout1.xml.rels':rel([('rId1',R+'slideMaster','../slideMasters/slideMaster1.xml')]),
 'ppt/slides/_rels/slide1.xml.rels':rel([('rId1',R+'slideLayout','../slideLayouts/slideLayout1.xml'),('rId2','http://schemas.microsoft.com/office/2017/06/relationships/model3d','../media/model3d1.glb'),('rId3',R+'image','../media/image1.png')]),
}
for k,v in P.items():
    assert 'Behi' not in v and 'ÇETİN' not in v,k
json.dump(P,open('pptx_parca.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(P),'parca',sum(map(len,P.values()))//1024,'KB')
