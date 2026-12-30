"""Eski sınamalar Ağ sekmesindeki ayarlara doğrudan tıklar. 2.1.0'dan beri panel bölümleri ilk açılışta kapalı geldiği için
bu modül her sayfa açılışından ve yenilemeden sonra "Tüm ayarlar, bütün bölümler açık" seçimini yapar (kullanıcının bunu bir kez seçmiş olması gibi).
Panelin varsayılan davranışını t20.py sınar ve bu modülü kullanmaz."""
from playwright.sync_api import Page
_KOD="(()=>{try{if(typeof ayarPanelHepsi==='function')ayarPanelHepsi()}catch(e){}})()"
_g=Page.goto;_r=Page.reload
def _goto(self,*a,**k):
    x=_g(self,*a,**k)
    try:self.evaluate(_KOD)
    except Exception:pass
    return x
def _reload(self,*a,**k):
    x=_r(self,*a,**k)
    try:self.evaluate(_KOD)
    except Exception:pass
    return x
Page.goto=_goto;Page.reload=_reload
