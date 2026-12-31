import fs from 'node:fs'
const cues=[
['00:00.000','00:04.450','Bir karakter seç ve LUMINA Stüdyo’da kendi tarzını oluşturmaya başla.'],
['00:04.450','00:08.900','Mağazayı aç. Model galerisine göz at ve ilhamını bul.'],
['00:08.900','00:13.350','LUMINA Stüdyo, modelini incelemen için sade ve akıcı bir çalışma alanı sunar.'],
['00:13.350','00:17.800','Bir önizleme seç, modeli her açıdan gör ve düzenlemeye geç.'],
['00:17.800','00:22.250','Saçını seç. Hazır saç modellerine bak ve beğendiğini uygula.'],
['00:22.250','00:26.700','Kamera yüzüne yaklaşır, ayrıntıları daha rahat inceleyebilirsin.'],
['00:26.700','00:31.150','Kıyafetini değiştir. Seçenekleri aç, uyumlu görünümü tek dokunuşla dene.'],
['00:31.150','00:35.600','Yürüme hareketini oynat ve karakteri akıcı biçimde önizle.'],
['00:35.600','00:40.050','Otomobil kategorisini aç ve kaliteli aracı seç.'],
['00:40.050','00:44.500','Yüzey rengini değiştir, ışığı ve materyali sahnede kontrol et.'],
['00:44.500','00:48.950','Bir ev seç, kapıyı ve yüzeyi düzenle, sahneni tamamla.'],
['00:48.950','00:53.400','Geçmişe dönerek yarım bıraktığın çalışmayı kaldığın yerden aç.'],
['00:53.400','00:57.850','Çalışmanı kaydet ve projen için uygun biçimde dışa aktar.'],
['00:57.850','00:62.300','GLB dosyanı Unity gibi araçlara taşı ve sahnende kullan.'],
['00:62.300','00:68.000','GPT 6.3 Astra ile tarifini geliştir, sohbet zincirinden Three.js sahnesine aktar. LUMINA, fikrini gerçeğe taşır.']
]
fs.writeFileSync('public/tr.vtt','WEBVTT\n\n'+cues.map(([a,b,t])=>a+' --> '+b+'\n'+t+'\n').join('\n'))

