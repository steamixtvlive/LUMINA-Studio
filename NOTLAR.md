# LUMİNA Studio mimari kararları

Yerel tarayıcı, Three.js ve Vite kullanılır. Mevcut boş çalışma alanına yeni proje eklendi. Ücretli servis, hesap, ağdan yüklenen çalışma zamanı veya sunucu veritabanı gerekmez. Katalog, literaller ve GLB içeriğinden çıkarılan envanter ile tanımlanır. İçe aktarılan dosyalar yerel IndexedDB içinde tutulur. Kullanıcı kaynağına lisans atfedilmez.

Proje sahne ağacının, kamera ve ışıkların, seçimlerin ve materyal değişikliklerinin verisini taşır. GLB kaynakları değiştirilmez. Dışa aktarımda kaynak tamponları tekrar kodlanmadan birleştirilir. Bu sayede normal, UV, morf hedefleri, kemik ağırlıkları ve klip kanalları Three.js nesnelerinden yeniden tahmin edilmez. Yerel .lumina kaydı, aktif proje kaynaklarını ZIP içinde taşır.

Son sürümde kullanıcı bir ana modeli düzenler. Paket değişiminde bağımsız kayıt ve önizleme saklanır. Aksesuar, saç ve giysi seçenekleri modelin sunduğu iskelet ve malzemelere bağlıdır. Farklı gövdelerde otomatik kıyafet uyarlaması yapılmaz. WebGL2 desteği, tarayıcı depolama sınırı ve ekran kartı belleği kullanılabilecek modelleri etkiler. Yere düşme denemesinde fiziksel sınırlar için kutu yaklaşımı kullanılır. Güncel kapsam ve testler [kullanım kılavuzunda](README.md) bulunur.

