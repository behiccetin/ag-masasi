# Ağ Masası: hesapların doğrulanması

Bu belge, araçtaki hesapların neyle karşılaştırıldığını ve ne bulunduğunu gösterir. Buradaki bütün sayılar 1.6.0 sürümünün koduyla, 29 Aralık 2026'da yapılan çalıştırmalardan alınmıştır. Sınamalar bu depodaki `test` klasöründedir, herkes yineleyebilir.

Kullanılan yazılımlar: Python 3.13, NetworkX 3.7, igraph 1.0.0, SciPy 1.18.1, scikit-learn 1.9.1, NumPy 2.5.3, Node.js 22.24.

## Özet

| Hesap | Neyle karşılaştırıldı | Kaç karşılaştırma | Sonuç | Betik |
|---|---|---|---|---|
| Derece, güç, arasındalık, yakınlık, harmonik, özvektör, PageRank, HITS, k-çekirdek, kümelenme, Burt kısıtlaması ve etkin büyüklük | NetworkX, rastgele 24 ağ (yönlü, yönsüz, ağırlıklı, parçalı) | Alttaki satırla birlikte 690 | Fark yok | `cekirdek_dogrula.py` |
| Yoğunluk, geçişlilik, karşılıklılık, uzaklık, çap, bileşen, kesme noktası, köprü, derece uyumu, triad sayımı, modülerlik, NMI, E-I, omurga, düğüm çıkarma, QAP korelasyonu, MRQAP katsayıları ve R² | NetworkX, igraph ve NumPy | 690'ın içinde | Fark yok | `cekirdek_dogrula.py` |
| Çekirdek-çevre, kesikli model (Borgatti ve Everett) | Bütün olası bölmeleri deneyen kaba kuvvet | 30 ağ | En iyi çözüm 30 ağın hepsinde bulundu | `cp_dogrula.py` |
| Çekirdek-çevre, yürüyüş profili (Della Rossa, Dercole ve Piccardi) | Tanımdan yazılan ikinci uygulama, kuramsal uç değerler, makaledeki değerler | 85 | 85'i de tuttu | `yuruyus_dogrula.py` |
| Yönlü modülerlik, yönlü Louvain, Leiden, Infomap | NetworkX ve igraph | 21 | 21'i de tuttu | `yonlu_dogrula.py` |
| Permütasyon testlerinde p değeri, (b + 1) / (R + 1) | Tanımdan hesap | 35 | 35'i de tuttu | `pdeger.js` |
| Topluluk yapısının anlamlılığı | Korunan dereceler, kurgulanmış topluluklar, topluluğu olmayan 200 ağ | 12 | 12'si de tuttu | `modtest_node.js` |
| Sonuçların sağlamlığı, yılların karşılaştırılması, ad temizleme | NetworkX, SciPy, scikit-learn ve tanımdan yazılan Python kodu | 5.450 | Fark yok | `yeni_dogrula.py` |

## Ayrıntılar

### Merkezilik ve ağ ölçüleri

Ağırlıklı arasındalıkta eşit uzunluktaki yollar kayan nokta hatası yüzünden farklı görünebilir. Bu yüzden karşılaştırmada uzaklıklar kesirli sayılarla hesaplanmıştır.

Yakınlık merkeziliği yönlü ağda **çıkış** yönündeki uzaklıklarla ve Wasserman ve Faust düzeltmesiyle hesaplanır. NetworkX'in varsayılanı giriş yönüdür. Karşılaştırma için NetworkX'e ağın tersi verilmiştir. Başka yazılımla farklı bir yakınlık değeri bulursanız önce bu ayara bakın.

### Çekirdek-çevre

Yürüyüş profili için üç denetim yapılmıştır.

1. **Tanımdan ikinci uygulama:** durağan dağılım doğrusal denklemle çözülmüş, her adımda bütün adaylar yeniden hesaplanmıştır.
2. **Uç değerler:** yıldız ağda C = 1, tam ağda C = 0.
3. **Makaledeki değerler:**

| Ağ | Makale | Ağ Masası |
|---|---|---|
| Erdős-Rényi ortalaması | 0,490 | 0,485 |
| Barabási-Albert ortalaması | 0,668 | 0,666 |
| Karate (ağırlıksız) | 0,709 | 0,709 ile 0,714 arası, eşitliklerin nasıl bozulduğuna göre |

Güçlü bağlı olmayan yönlü ağlarda özgün yöntem tanımlı değildir. Ağ Masası burada 0,15 olasılıklı rastgele atlama kullanır. Bu bir uyarlamadır, makalede ayrıca belirtilmelidir. Rapordaki yöntem metni bunu yazar.

### Topluluklar

Louvain, Leiden ve Infomap rastgele başlangıç kullanır. İki yazılımın aynı bölmeyi bulması beklenmez, bu yüzden bölmenin niteliği karşılaştırılmıştır.

- Verilen bir bölme için modülerlik değeri NetworkX ile aynıdır.
- Infomap'in kod uzunluğu yönsüz üç ağda igraph'ınkine 0,02 bitten yakın ya da ondan kısadır.
- Yönlü üç ağda Infomap bölmesinin igraph bölmesiyle benzerliği (NMI) 0,88 ile 1,00 arasındadır.
- Yönlü ağda Infomap kod uzunluğu (L) igraph'ınkiyle **aynı değildir**. Bulunan topluluklar benzer olsa da değer yazılımlar arasında ayrışır. Yönlü ağda L değerini başka yazılımın L değeriyle karşılaştırmayın.

### Topluluk testi: yanlış alarm oranı

Topluluğu olmayan 200 rastgele ağda test kaç kez yanlışlıkla "anlamlı" (p < 0,05) diyor? Beklenen %5'tir.

| Yöntem | Yanlış alarm |
|---|---|
| Louvain | 10 / 200 (%5,0) |
| Louvain, ağırlıklı | 10 / 200 (%5,0) |
| Leiden, ağırlıklı | 10 / 200 (%5,0) |
| Yönlü Louvain | 13 / 200 (%6,5) |

### Sonuçların sağlamlığı

- Zayıf bağların atıldığı basamaklar rastgele değildir. Bunlar 16 ağda Python ile birebir yeniden hesaplanmıştır: ölçüler NetworkX, sıra korelasyonu SciPy, NMI scikit-learn ile. PageRank korelasyonunda 0,002, ötekilerde 0,000001 fark payı kullanılmıştır.
- Rastgele silme için 400 denemenin ortalaması, Python'da bağımsız yapılan 1.500 denemenin ortalamasıyla karşılaştırılmıştır. Üç silme oranında da fark, standart hatanın dört katının altındadır.

Bu doğrulama yazılırken bir hata bulundu ve 1.6.0 yayımlanmadan düzeltildi. Kayan nokta yuvarlaması, gerçekte eşit olan arasındalık değerlerini farklı sıralara koyabiliyordu. Artık değerler sıralanmadan önce on anlamlı basamağa yuvarlanır. Aynı düzeltme Ölçüler sekmesindeki Spearman tablosunda da yapıldı.

### Yılların karşılaştırılması ve ad temizleme

- 20 projede üçer ağ: sıralar, bağı olan düğümlerle yoğunluk, karşılıklılık, geçişlilik, yeni ve kopan bağlar, Jaccard ve NMI.
- Harf farkı uzaklığı 3.000 ad çiftinde ikinci bir uygulamayla aynı sonucu verdi.
- 60 rastgele birleştirmede bütün bağ ağırlıkları, silinen iç bağlar ve özellikler bağımsız hesapla aynı çıktı.

## Neler doğrulanmadı?

- Küçük dünya katsayısı σ için ayrı bir yazılımla karşılaştırma yapılmadı.
- Çizimlerin görünüşü otomatik olarak yalnız belirli kurallarla (ölçek, yer, eksik öğe) sınanır.
- Sınamalar en çok birkaç yüz düğümlü ağlarda yapıldı. Binlerce düğümlü ağlarda aynı kod çalışır ama bu boyutta karşılaştırma yapılmadı.

## Kendiniz yinelemek için

```
npm install
pip install numpy scipy scikit-learn networkx igraph
python3 test/cekirdek_dogrula.py
python3 test/cp_dogrula.py
python3 test/yonlu_dogrula.py
python3 test/yuruyus_dogrula.py
python3 test/yeni_dogrula.py
node test/pdeger.js
node test/modtest_node.js
```

Hata bulursanız GitHub'da bildirin: https://github.com/behiccetin/ag-masasi/issues

---

# Verification of the calculations (English summary)

All figures come from runs of the 1.6.0 code on 29 December 2026, with NetworkX 3.7, igraph 1.0.0, SciPy 1.18.1 and scikit-learn 1.9.1. The scripts are in the `test` folder.

| Calculation | Compared with | Result |
|---|---|---|
| Centralities, whole-network measures, triad census, modularity, NMI, E-I, backbone, QAP correlation, MRQAP coefficients | NetworkX, igraph, NumPy on 24 random networks | 690 comparisons, no differences |
| Discrete core-periphery model | Brute force on 30 networks | Optimum found in all 30 |
| Random walk core-periphery profile | Second implementation, theoretical limits, published values | 85 of 85 checks |
| Directed modularity, directed Louvain, Leiden, Infomap | NetworkX, igraph | 21 of 21 checks |
| Permutation p values | Definition | 35 of 35 checks |
| Community significance test | Preserved degrees, planted communities, 200 networks without communities | 12 of 12 checks, false alarms 5.0% to 6.5% |
| Robustness of results, comparison of years, merging of names | NetworkX, SciPy, scikit-learn, independent Python code | 5,450 comparisons, no differences |

Known differences from other software: closeness uses outgoing distances in directed networks, while NetworkX uses incoming distances by default. The Infomap code length in directed networks is not the same as in igraph, even where the communities are similar. The small-world coefficient σ was not compared with other software, and no comparison was made on networks with thousands of nodes.
