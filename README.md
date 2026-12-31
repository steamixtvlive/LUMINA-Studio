# LUMİNA Studio

[Hazır Model Mağazası](http://127.0.0.1:5148/studio.html) · [Ana sayfa](http://127.0.0.1:5148/) · [Türkçe tanıtım](http://127.0.0.1:5148/#tanitim) · [Kataloğun tamamı](evidence/catalog.jpg)

Windows'ta **Baslat.cmd** dosyasına çift tıkla. Açılan pencereyi çalışma boyunca açık tut. Adres 127.0.0.1 ile başlar ve bu bilgisayarda çalışır. Node.js 22.12+ ve WebGL 2 destekli güncel Edge veya Chrome gerekir. Hazır derleme dist klasöründedir. Siteyi internete yüklemedik.

## İlk deneme

1. [Emma](http://127.0.0.1:5148/studio.html?model=emma_casual) ile başla. Sağda Gömlek ve Gülümse'yi seç. Altta Yürüme'yi oynat. Tutup sürükleyerek dön, tekerlekle yaklaş.
2. [Elena](http://127.0.0.1:5148/studio.html?model=Ada) için Yüz ve vücut bölümünden Burun'u dene. Kamera yaklaşır. Saç ve kıyafet çekmecelerinden seçim yap. Koşma ve zıplamayı alttaki şeritte bulabilirsin.
3. [Spectral GT RS](http://127.0.0.1:5148/studio.html?model=Spectral) üzerinde kapıları ve kaputu hareket ettir. [Bahçeli ev](http://127.0.0.1:5148/studio.html?model=Suburban) için Parça seç bölümünü aç. Cephe veya kapıyı seçerek rengini değiştir. [Küçük Tokyo](http://127.0.0.1:5148/studio.html?model=LittlestTokyo) ile hareketli şehir sahnesini incele.
4. **Paketler** başka bir model açar. **Geçmiş** her çalışmanın önizlemesini saklar. Tarayıcı, kullanıcı profili veya adres değişirse yerel geçmiş görünmeyebilir. Tarayıcı verilerini temizlemeden önce **Kaydet** ile .lumina dosyanı indir. **Proje aç** ile devam edebilirsin.

## Dosya seçimi

| Amaç | Biçim |
| --- | --- |
| Düzenlemeye geri dönmek | .lumina kaynak modeli ve düzenleme ayarlarını içerir. |
| İskeletli ve hareketli aktarım | GLB önerilir. glTF 2.0 da desteklenir. Sonuç kaynak modelin verilerine ve hedef uygulamaya bağlıdır. |
| Tek poz veya baskı | OBJ, FBX ve STL sabit geometri aktarır. Doku, iskelet ve animasyon taşınmaz. |
| Fotoğraf gibi paylaşmak | Kamera düğmesi bir PNG kaydeder. |
| Kendi modelini açmak | GLB, glTF, OBJ veya STL seç. glTF için BIN ve resim dosyalarını da birlikte seç. OBJ yalnızca geometriyle açılır. |

İçe aktarılan ana dosya için boyut sınırı 192 MB, .lumina projesi için 450 MB. Tüm modeller aynı anda yüklenmez. Özellikle yol ve bahçesiyle 679 bin üçgenli evin açılışı bilgisayara göre daha uzun sürebilir.

## Neler var?

Yerel mağazada 282 doğrulanmış GLB bulunur. Ayrıca yüksek üçgen sayılı, dokulu ve CC0 kayıtlı 2.224 kart ilk tıklamada CDN'den yüklenir. Otomobil seçkisinde 156, kıyafet seçkisinde 160 ve insan seçkisinde 118 ayrı kart vardır. Saç çekmecesinde 112, kıyafet çekmecesinde 117 hazır varyant bulunur. İnsanlar paketinde yüz ve cilt gibi tutarsız çekmeceler kaldırıldı. Standart duruşu korumak için uzak Figür kartları İnsanlar paketine karıştırılmaz. Bu sayıların bir bölümü renk, kesim ve görünüm varyantıdır. Basit kutu yerine dokulu varlıklar tercih edildi. Tam yol ağları ve bağımsız harita koleksiyonu eklenmedi. Katalogdaki adetler her kategori kartında görünür. Bu sürüm hazır 3D varlık düzenler. Fotoğraftan yeni model üretmez.

Ten, kıyafet, ifade, hareket ve yüz seçenekleri seçilen modelin iskeleti ve yüz verileriyle sınırlıdır. Deniz'in burun ve çene seçenekleri yapısaldır. Emma gibi karakterlerde burun ayarı mimik üzerinden çalışır. Cilt dokusu hazır yüzeyin ayrıntısını değiştirir. Aksiyon bölümündeki silah tutma ve atış, geçici aksesuarla yapılan önizlemelerdir ve dosyaya eklenmez.

Tanıtım 68 saniyedir. Onaylı kurmaca Türkçe erkek sesi, hafif müzik ve Türkçe altyazı içerir. Sahne akışı 15 bölüm ve 68 saniyedir. Unity ve Unreal Engine için GLB aktarım yolu anlatılır. Bu uygulamalarda ve Blender'da ayrıca açılış testi yapılmadı. GPT 6.3 Astra sahnesinde GLB dışa aktarma akışı gösterilir. Model tarifinin sohbet zincirinden Three.js stüdyosuna aktarılması ürün metni olarak açıklanır. Resmî logo ve doğrudan model aktarım köprüsü bu yerel sürümde doğrulanmış bir bağlantı değildir.

Her kartın bilgi bölümündeki kaynak ve kullanım koşullarına bak. [Kaynak belgeleri](public/licenses/) model bazındadır. Modelin lisansı, sanatçı adı ve marka koşulları kendi çalışmanı dağıtırken de önemli olabilir.

## Doğrulama

- [282 yerel modelin denetim kaydı](evidence/verified.json) ile [glTF raporu](evidence/catalog-audit.json) eşleştirildi. [Görüntüler](evidence/turns/) perspektif, ön, arka, sol, sağ, üst ve alt sırasındadır. Dosyalar açıldı, konum ve dönüş değiştirildi, uygun yüzeyler renklendirildi, proje kaydı geri yüklendi, GLB tekrar açıldı. Konum ve klip sayısı kontrol edildi.
- Kaynak dosyalarda 0 doğrulama hatası ve 277 dosyada uyarı var. Uyarılar normal haritası için teğetlerin görüntüleyicide hesaplanması ve iskeletli parçaların sahne ağacındaki konumu ile ilgili. Bir programdan diğerine gölgeleme ve dönüşlerde fark olabilir. Tüm görsel ayrıntılar elle incelenmedi.
- [Arayüz ve video testi](evidence/production.json) ile [beş biçimde yeniden açma testi](evidence/studio.json) ayrı yürütüldü. Beş biçimin hepsi Emma ile denendi. [Örnek proje](evidence/Avatar.lumina) ve [örnek GLB](evidence/Avatar.glb) doğrudan kullanılabilir.

## Geliştirme

Hazır sürüm için Baslat.cmd yeterlidir. Kaynaktan derlemek için proje klasöründe aşağıdaki komutları sırayla çalıştır.

~~~sh
npm.cmd ci
npm.cmd run lint
npm.cmd run check
npm.cmd run build
npm.cmd test
~~~

Geliştirme için aynı adreste başka sunucu açık değilken npm.cmd run dev komutunu kullan. Tarayıcı testleri yerel Edge kullanır. Yeni bir modelin yedi açılı kontrolü için örneğin node tools/packcheck.mjs Suburban çalıştır. Bazı katalog hazırlama ve video araçları ayrı ham kaynakları ve ilk işlem günlüklerini kullanır. Siteyi açmak veya derlemek için bu araçlar gerekmez.


## Bilgi sayfaları

Ana sayfadaki footer; Hakkında, Model kütüphanesi, Formatlar, Unity, Unreal Engine, GPT 6.3 Astra, SSS, İletişim, Gizlilik, Çerezler, Kullanım koşulları ve Sistem durumu sayfalarına gider. İletişim formu FormSubmit ile çalışır ve alıcı adresini arayüzde göstermez.

