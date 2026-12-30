# Ağ Masası (Ag Masasi) / Network Desk

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.24262475.svg)](https://doi.org/10.5281/zenodo.24262475)

Sosyal ağ analizi için tarayıcıda çalışan, kurulumsuz, ücretsiz araç. Bağ listesini, komşuluk matrisini, iki modlu veriyi, kaynakça dosyasını ya da Gephi, Pajek, UCINET dosyalarını okur; merkezilik ölçülerini, toplulukları, çekirdek-çevre yapısını, aracıları, triad sayımını, küçük dünya ve dayanıklılık analizlerini, QAP ve MRQAP testlerini hesaplar; yayına hazır ağ şeklini ve yöntem bölümü taslağını Word raporu olarak verir. Tek bir HTML dosyasıdır; internet bağlantısı kullanmaz, veriler bilgisayardan çıkmaz.

A free, install-free, browser-based tool for social network analysis. It reads edge lists, adjacency matrices, two-mode data, bibliography exports and Gephi, Pajek or UCINET files; computes centrality, communities, core-periphery structure, brokerage, the triad census, small-world and robustness analyses, and QAP and MRQAP tests; and delivers a publication-ready network figure and a draft method section in a Word report. It is a single HTML file, works offline, and data never leave your computer.

## Yöntemler / Methods

**Düğüm ölçüleri / Node measures (17):** derece, giriş ve çıkış derecesi, güç, arasındalık (Brandes), yakınlık (Wasserman-Faust düzeltmesi), harmonik yakınlık, özvektör, PageRank, HITS merkez ve otorite puanları, çekirdek numarası, yerel kümelenme, Burt kısıtlaması ve etkin büyüklük.

**Ağ ölçüleri / Network measures (14):** yoğunluk, ortalama derece, bileşenler, ortalama uzaklık, çap, geçişlilik, ortalama kümelenme, karşılıklılık, derece uyumu, Freeman merkezileşmesi.

**Gruplar ve yapı / Groups and structure:** topluluklar (Louvain, yönlü Louvain/Leicht-Newman, Leiden, Infomap; çözünürlük, çok koşu, kararlılık), NMI, E-I endeksi ve permütasyon testi, kategorik ve sayısal uyum, Borgatti-Everett çekirdek-çevre modeli, yönlü ve ağırlıklı ağlar için rastgele yürüyüşe dayalı çekirdek-çevre profili (Della Rossa, Dercole ve Piccardi, 2013), kesme noktaları ve köprüler, triad ve diad sayımı, küçük dünya σ, hedefli ve rastgele düğüm kaybında dayanıklılık (R endeksi), eşitsizlik süzgeciyle omurga.

**Testler / Tests:** QAP korelasyonu, çift yarı kısmi permütasyonlu MRQAP, rastgele ağlarla karşılaştırma (koşullu tek biçimli çizge testi; yoğunluğu ya da derece dizisini koruyan), düğüm düzeyinde permütasyon testi (F ve η², Pearson r), asortativite testi (Newman), modülerliğin anlamlılığı (derece dizisini koruyan rastgele ağlarla, yönsüz ya da yönlü, ağırlıksız ya da ağırlıklı). Her testin formülü arayüzde gösterilir.

**Sonuçların sağlamlığı / Robustness of results:** bağların %5, %10 ve %20'si rastgele silinince ya da zayıf bağlar atılınca merkezilik sıralamaları, çekirdek ve topluluklar ne kadar değişiyor? How much do centrality rankings, the core and communities change when ties are missing at random or weak ties are dropped?

**Karşılaştırma / Comparison:** yılların ya da başka ilişkilerin düğüm sıraları, ağ düzeyi göstergeleri, çekirdeğe giren ve çıkan düğümler, ortak yerleşimli ve ortak ölçekli yan yana şekil (en çok altı bölüm), sıra değişimi grafiği, yılların oynatılması ve tek dosyalık HTML çıktısı. Node ranks, whole-network indicators, entries to and exits from the core, a side-by-side figure with common layout and scales, a rank chart, and playback of years with a single-file HTML export.

**Yoğunlaşma ve paylar / Concentration and shares:** ağırlıklı ağlarda Herfindahl-Hirschman endeksi (HHI), CR4 ve etkin sayı (ağ düzeyi), her düğümün alıcı ve tedarikçi yoğunlaşması, her bağın alıcı payı (buyer share) ve tedarikçi payı (supplier share). HHI, CR4 and the effective number at network level, buyer and supplier concentration of each node, and the buyer share and supplier share of each tie, for weighted networks.

**Veri temizleme / Data cleaning:** farklı yazılmış aynı adları (iki dilde ülke adları, harf ve noktalama farkı, sözcük sırası, baş harf) bulur ve onayla birleştirir. Finds differently spelled names of the same node and merges them with your approval.

## Çizim / Drawing

ForceAtlas2 ailesinden LinLog kuvvet yerleşimi (büyük ağlarda Barnes-Hut), çakışmayan etiket yerleşimi, grup alanları, sürüklenerek taşınabilen grup adları, sıkışık yerleri aynı şeklin altında büyüten büyütme kutuları, renk körlüğüne uygun palet, siyah-beyaz baskı için şekiller, dergi, sunum, poster ve koyu biçemler, kaydedilip başka projede kullanılabilen çizim şablonları, 600 dpi PNG, SVG ve etkileşimli HTML.

Şekillerdeki yazı tipi Arial benzeri (TeX Gyre Heros) ya da Times benzeri (TeX Gyre Termes) seçilebilir. Ayar paneli bölümlere ayrılmıştır, Temel görünüm en çok kullanılan ayarları gösterir, Ne için düğmeleri biçemi ve indirme boyutunu birlikte seçer. The typeface in figures can be Arial-like or Times-like. The settings panel is in sections, the basic view shows the settings used most, and the What for buttons choose the style and download size together.

## Diyagramlar / Diagrams

Aynı ağ on bir ayrı biçimde gösterilir: Sankey (akış diyagramı), chord diagram (kiriş diyagramı), arc diagram (yay diyagramı), hierarchical edge bundling (demetlenmiş çember), donut-chart nodes (halka düğümler), hive plot (eksenli ağ grafiği), ego network (ego ağı), Pusula (yön ve uzaklık), ribbon chart (şerit grafik), alluvial diagram (alüvyon diyagramı) ve double arc diagram (çift yay diyagramı). Her biri 600 dpi PNG ve SVG olarak iner. Yardımdaki "Hangi diyagramı seçmeliyim?" konusu soruya ve çalışma alanına göre öneri verir.

The same network in eleven other forms: Sankey, chord diagram, arc diagram, hierarchical edge bundling, donut-chart nodes, hive plot, ego network, Pusula (direction and distance), ribbon chart, alluvial diagram and double arc diagram. Each downloads as 600 dpi PNG and SVG. The help topic "Which diagram should I choose?" gives suggestions by question and by field.

## 3B sayfa / 3D page

Sürüm 2.0.0 ile gelen **Ağ Masası 3B** (`ag-masasi-3b.html`), açık olan ağı ayrı bir sayfada üç boyutlu gösterir ve sunum içindir. Yedi görünüm: dünya küresi, multilayer network (katmanlı ağ), merkezilik yüksekliği, two-mode network (iki katlı ağ), çekirdek ve çevre kabukları, grup küreleri ve 3D force-directed layout (3B kuvvet yerleşimi). Yıllar sırayla oynatılır, bir düğüme tıklayınca yalnız onun bağları kalır. Çıktılar: tek tıkla dönen PowerPoint slaytı (.pptx), video, 3B model (.glb), PNG ve internetsiz açılan HTML kopyası. Ağ sekmesindeki **3B sayfada aç** düğmesiyle açılır, veri tarayıcının içinde yalnız o sekmeye iletilir. 1.x sürümleriyle kaydedilen `.agm` dosyaları değişiklik gerekmeden açılır. Dönen slayt Microsoft 365 PowerPoint ile sınandı.

**Ağ Masası 3B** (`ag-masasi-3b.html`), new in version 2.0.0, shows the open network in three dimensions on a separate page meant for presentations. Seven views: globe, multilayer network, centrality height, two-mode network, core and periphery shells, group bubbles and 3D force-directed layout. Years can be played one after another, and clicking a node keeps only its ties. Exports: a rotating PowerPoint slide in one click (.pptx), video, 3D model (.glb), PNG and an HTML copy that opens offline. It opens from the **Open in the 3D page** button in the Network tab, and the data are passed inside the browser to that tab only. `.agm` files saved with 1.x versions open without any change. The rotating slide was tested with PowerPoint for Microsoft 365.

Hazır örnek ağların konuları yazarların yayımlanmış çalışmalarından seçildi (hurda demir, buğday, mermer, sofralık zeytin, gemi söküm). Ticaret örnekleri UN Comtrade verisiyle yeniden kuruldu (`ucboyut/comtrade/`), sayılar makalelerdeki sayılarla birebir aynı değildir. / The topics of the built-in samples come from the authors' published studies. The trade samples were rebuilt from UN Comtrade data and are not identical to the figures in the articles.

## Ağ üzerinde düzenleme ve kaydetme / Editing on the network and saving

Ağ sekmesinde bir düğüme tıklayınca açılan kartta düğümün adı ve özellikleri düzenlenir, yalnız o düğüme özel renk, boyut ve etiket verilir, bağ eklenir ya da silinir, düğüm silinir (Delete tuşu da çalışır). Bütün değişiklikler geri alınabilir; bağ eklenip silindiğinde öteki düğümler yerinde kalır. **Kaydet** (Ctrl+S) verileri ve çalışma ortamını (açık sekme, yakınlaştırma, seçili düğüm, sekme ayarları, hesaplanmış test sonuçları, son 30 geri alma adımı) tek bir `.agm` dosyasına indirir; dosya açılınca ya da sayfaya sürüklenince kalınan yerden sürülür. Eski `.ag.json` proje dosyaları da açılır.

Bir bağa tıklayınca bağ kartı açılır: ağırlık değiştirilir, o bağa özel kalınlık, renk ve çizgi türü (düz, kesikli, noktalı) verilir, yön çevrilir ya da bağ silinir; "Tüm bağlara uygula" bu bağın görünümünü bütün bağlara taşır. Sağ paneldeki Bağ bölümünde bütün bağlar için çizgi türü, renk, kalınlık aralığı (ör. 1 ile 12 px) ve yönlü ağlarda ok biçimi, boyu, konumu (uçta ya da bağın ortasında) ve yönü ayarlanır. Düğüm büyüklüğü de bir çap aralığına (ör. 10 ile 80 px ya da 100 ile 200 px) ölçeklenir. Bunlar bütün yerleşimlerde çalışır.

Clicking a node in the Network tab opens a card for editing its name and attributes, giving it its own colour, size and label, adding or deleting ties and deleting the node (the Delete key also works). All changes can be undone; other nodes keep their place when ties change. **Save** (Ctrl+S) downloads the data and the workspace (open tab, zoom, selected node, tab settings, computed test results, last 30 undo steps) as a single `.agm` file; opening it or dropping it on the page continues where you left off. Older `.ag.json` project files also open.

Clicking a tie opens a tie card: change its weight, give it its own width, colour and line type (solid, dashed, dotted), reverse its direction or delete it; "Apply to all ties" copies its look to every tie. In the Ties section of the right panel you set the line type, colour and width range (e.g. 1 to 12 px) for all ties and, in directed networks, the arrow shape, size, position (at the end or mid-tie) and direction. Node size can also be scaled to a diameter range (e.g. 10 to 80 px or 100 to 200 px). All of this works in every layout.

## Katmanlı yerleşim / Layered layout

Tedarik zinciri, üretim aşamaları ya da örgüt kademeleri gibi sıralı yapılar için düğümler sütunlara (ya da satırlara) dizilir. Katmanlar bağ yönünden kendiliğinden çıkarılabilir ya da Aşama, Katman gibi bir özellikle tanımlanır; katmanlar adlandırılır, sıralanır, yenisi eklenir ve düğümler kartlarından katmanlar arasında taşınır. Katman içindeki sıra, bağ kesişmelerini azaltmak için ağırlık merkezi yöntemiyle bulunur (Sugiyama vd., 1981). Örnek veri penceresindeki "Makarna tedarik zinciri" bu yerleşimi hazır olarak açar. Kendi verinizi aktarmak için içe aktarma penceresinde örnek bağ listesi ve örnek düğüm özellikleri dosyaları (CSV ve Excel) indirilebilir; adımlar Yardım'daki "Katmanlı ağ verisini içe aktarmak" başlığındadır. Kalabalık çizimler için düğüm büyüklüğü aralığı, düğümler arası boşluk ve "Üst üste binenleri ayır" düğmesi vardır.

For ordered structures such as supply chains, production stages or organisational levels, nodes are placed in columns (or rows). Layers can be derived from tie direction or defined with an attribute such as Stage or Layer; layers can be renamed, reordered and added, and nodes moved between layers from their cards. The order within a layer is found with the barycentre method to reduce crossings (Sugiyama et al., 1981). The "Pasta supply chain" example opens this layout ready to use. To import your own data, sample tie list and node attribute files (CSV and Excel) can be downloaded in the import window; the steps are under "Importing layered network data" in Help. For crowded drawings there are a node size range, space between nodes and a "Separate overlapping nodes" button.

## Harita ve bayraklar / Maps and flags

Düğümler dünya ya da kıta haritası üzerinde (ülkeler), herhangi bir ülkenin birinci düzey idari bölümleri üzerinde (Türkiye'de 81 il; adla ya da plaka numarasıyla eşleşme), enlem ve boylam özellikleriyle ya da kullanıcının yüklediği GeoJSON haritasıyla yerleştirilebilir. Ülke düğümleri bayraklarıyla gösterilebilir.

Nodes can be placed on a world or continent map (countries), on the first-level administrative divisions of any country, by latitude and longitude attributes, or on a GeoJSON map supplied by the user. Country nodes can be drawn with their flags.

## Örnek projeler / Sample projects

- **Küresel gemi söküm ağı / Global shipbreaking network:** NGO Shipbreaking Platform yıllık söküm listeleri (https://shipbreakingplatform.org/annual-lists/), 2014, 2017, 2020 ve 2023. Bağ, geminin asıl sahibinin ülkesinden söküldüğü ülkeye yönelir; ağırlık toplam gros tonajdır. Kurgu Filiz ve Çetin (2026, https://doi.org/10.1504/IJSTL.2026.151953) çalışmasından alınmıştır. Ülkesi bilinmeyen gemiler örnek ağa alınmaz, makaleyle karşılaştırma tablosunda ise makaledeki gibi sayılır. Bu tabloda 2014 ve 2017 ağlarının düğüm, bağ ve derece değerleri makaledeki Tablo 1 ve 2 ile örtüşür; 2020'de bir bağ fazladır, 2023'te makale ABD'yi iki farklı yazımla iki düğüm saymıştır.
- **Küresel hurda demir ticareti / Global scrap iron trade:** UN Comtrade, HS 7204, 2014, 2017, 2020 ve 2023, 100 milyon ABD doları ve üzeri ihracat akışları, ağırlık milyon ABD doları. Konu ve yöntem Çetin ve Filiz (2023, https://doi.org/10.30798/makuiibf.1097376) çalışmasındandır. Rusya 2023 için bildirim yapmadığından onun ihracatı alıcı ülkelerin ithalat bildirimlerinden alınmıştır. Veri 30.12.2026 tarihinde alınmıştır, sayılar makaledekilerle aynı değildir.
- **Bölümler arası akademik işbirliği:** kurgusal veri.
- **Makarna tedarik zinciri / Pasta supply chain:** kurgusal veri.

## Doğrulama / Verification

Hesaplar NetworkX, igraph, SciPy ve scikit-learn ile ya da tanımdan yazılan ikinci bir uygulamayla karşılaştırılmıştır. Hangi yöntemin neyle, kaç ağda sınandığı, bilinen farklar ve sınamaların nasıl yineleneceği **[DOGRULAMA.md](DOGRULAMA.md)** belgesindedir.

The calculations were compared with NetworkX, igraph, SciPy and scikit-learn, or with an independent second implementation. **[DOGRULAMA.md](DOGRULAMA.md)** describes what was tested against what, the known differences and how to repeat the tests (English summary included).

## Kullanım / Usage

- **Web'de aç / Open on the web:** https://behiccetin.github.io/ag-masasi/
- **İndir / Download:** `dist/ag-masasi.html` dosyasını indirip çift tıklayın; internet gerekmez. / Download and double-click; no internet needed.
- **3B sayfa / 3D page:** `ag-masasi-3b.html` dosyasını da indirip aynı klasöre koyun. / Download `ag-masasi-3b.html` too and keep it in the same folder.

Web sürümü de verileri yalnızca tarayıcınızda tutar. / The web version also keeps data in your browser only.

## Klasörler / Folders

| Klasör | İçerik |
|---|---|
| `sablon.html` | Arayüz iskeleti |
| `stil.css` | daisyUI 5 ve Tailwind 4 tema tanımları |
| `js/` | Uygulama kodu (`2-ag.js` hesap çekirdeği, `4-ciz.js` çizim motoru) |
| `diller/` | Dil dosyaları (topluluk katkısına açık) |
| `yazi/` | Gömülü yazı yüzleri (TeX Gyre Heros ve TeX Gyre Termes, GUST Font License) |
| `build.py` | Hepsini tek HTML dosyasında birleştirir (`dist/` ve `index.html`) |
| `ucboyut/` | 3B sayfanın kaynakları: `app.js`, `gorunum.js`, `pptx.js`, `derle.py` (three.js ile `ag-masasi-3b.html` dosyasını üretir), örnek veriler |

## Atıf / Citation

Ağ Masası'nı kullandıysanız lütfen kaynak gösterin. Araçtaki **Atıf** penceresi APA, İSNAD ve BibTeX biçimlerini verir.

Çetin, B., & Filiz, T. (2026). *Ağ Masası (Ag Masasi)* (Sürüm 2.1.0) [Bilgisayar yazılımı]. Zenodo. https://doi.org/10.5281/zenodo.25809136

Bütün sürümler için / For all versions: https://doi.org/10.5281/zenodo.24262475 (en yeni sürümü açar / resolves to the latest). Sürüm / Version 1.0.0: https://doi.org/10.5281/zenodo.24262476; 1.1.0: https://doi.org/10.5281/zenodo.24288366, 1.5.1: https://doi.org/10.5281/zenodo.25730152, 1.6.0: https://doi.org/10.5281/zenodo.25758129, 1.7.0: https://doi.org/10.5281/zenodo.25772636, 2.0.0: https://doi.org/10.5281/zenodo.25796141, 2.0.2: https://doi.org/10.5281/zenodo.25801198, 2.1.0: https://doi.org/10.5281/zenodo.25809136

## Lisans / License

Kod MIT Lisansı ile dağıtılır. Gömülü bileşenler:

- Yazı yüzleri: TeX Gyre Heros, TeX Gyre Heros Condensed ve TeX Gyre Termes (GUST Font License, `yazi/GUST-FONT-LICENSE.txt`)
- Haritalar: Natural Earth 1:50m ülkeler ve 1:10m birinci düzey idari bölümler (kamu malı), sadeleştirilmiş. Ülke çokgenleri [world-atlas](https://github.com/topojson/world-atlas) paketinden (ISC) `veri/dunya_uret.py` ile üretilir
- Bayraklar: flag-icons, Panayiotis Lipiridis (MIT, `yazi/FLAG-ICONS-LICENSE.txt`)
- 3B sayfa: [three.js](https://github.com/mrdoob/three.js) (MIT, `ucboyut/THREE-LICENSE.txt`), yalnız `ag-masasi-3b.html` içinde
- Örnek veri: NGO Shipbreaking Platform yıllık söküm listeleri (bu örneği kullananların Platform'a ve Filiz ve Çetin, 2026 çalışmasına atıf yapması rica olunur)

Öğr. Gör. Dr. Behiç ÇETİN (sistem mimarı ve geliştirici / system architect and developer) ve Dr. Taner FİLİZ (katkıda bulunan / contributor), Burdur Mehmet Akif Ersoy Üniversitesi.
