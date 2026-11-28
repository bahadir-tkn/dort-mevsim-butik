# Varlık ve bilgi listesi

Son kontrol: 28 Kasım 2026. Sitede kullanılan her bilginin ve görselin kaynağı, ve işletmeden istenecek eksikler.

## Bilgiler

| Bilgi | Kaynak | Durum |
| :--- | :--- | :--- |
| Ad: Dört Mevsim Butik | Bahadır'ın mesajı + Instagram kullanıcı adı | Kullanıldı |
| Adres: Sırabademler Mah. 14 Eylül Cad., Sude Çeyiz yanı, Karacabey/Bursa | Bahadır'ın mesajı (28.11.2026) | Kullanıldı. Posta kodu ve kapı numarası yok, eklenmedi. |
| Instagram: @dortmevsimbutik16 | Bahadır'ın mesajı | Kullanıldı. Profil bu oturumdan açılamadı (Instagram otomatik erişimi engelliyor), bio içeriği doğrulanamadı. |
| Telefon, WhatsApp | Yok | **Eklenmedi.** "Sor" düğmeleri Instagram mesajını açar ve hazır mesajı panoya kopyalar. Numara gelince `assets/js/site.js` içindeki `WHATSAPP = ""` satırına yazılması yeterli; düğmeler WhatsApp'a geçer. |
| Çalışma saatleri | Yok | **Eklenmedi.** Açık/kapalı göstergesi bu yüzden yok. |
| Google Haritalar kaydı | Yok | "Yol tarifi" bağlantısı adresle arama yapar; işletmenin Haritalar kaydı bağlantısı gelince değiştirilmeli. |
| Ürün açıklamaları | Fotoğraflardan | Yalnızca fotoğrafta görüneni anlatır. Ürün adı, fiyat, beden veya stok bilgisi değildir. |

## Fotoğraflar

Kaynak: depodaki `fotograflar/` klasörü (commit a824b73, "Add high-res product photos from @dortmevsimbutik16"). Dosya adlarındaki kod, Instagram gönderi kodu; büyük görselde "Gönderiyi Instagram'da gör" bağlantısı bu koddan üretilir. Görseller 4:5'e kırpıldı, 600 ve 1200 px JPEG + WebP olarak `assets/img/` altına kondu. Renk ve içerik değiştirilmedi.

| No | Dosya (assets/img) | Kaynak | 2. kare |
| :-- | :--- | :--- | :--- |
| 01 | siyah-kapitone-ceket | 01_DesFC05EfIR slide2 | slide1 |
| 02 | bej-pelus-ceket | 07_DeH8SYeiPJQ slide1 | slide2 |
| 03 | cizgili-fermuarli-ceket | post_04_DesFHYbRf_9 (640 px, üstteki fiyat çıkartması kırpıldı) | yok |
| 04 | sari-cizgili-sweatshirt | 02_DesE2KNEe6z slide1 | slide2 |
| 05 | lacivert-esofman-takimi | 03_DesEiFNEbqw slide2 | slide1 |
| 06 | askida-cizgili-sweatshirtler | post_10_DeH8YLnov_e (640 px) | yok |
| 07 | krem-dantel-gomlek | 08_Db5rTsHCnjN slide1 | slide2 |
| 08 | siyah-firfirli-bluz | 09_Db5rJDMCrph slide1 | yok (slide2'de Instagram arayüzü görünüyor) |
| 09 | kirmizi-cizgili-kazak | 06_DesEScCka8R slide1 | slide2 |
| 10 | ekose-ceket | post_03_DesFKbvxRvk (640 px) | yok |
| 11 | kahverengi-cizgili-kazak | 05_DesEXKCEb3O slide1 | slide2 |
| 12 | lacivert-cizgili-kazak | 04_DesEfLKkasW slide1 | slide2 |

Kullanılmayanlar: diğer `post_*` dosyaları (640 px, düşük çözünürlük). İstenirse askıya eklenebilir.

**Not:** Fotoğrafların bir kısmı toptancı/üretici çekimine benziyor (stüdyo, sokak çekimi). İşletmenin kendi çekimi değilse kullanım izni teyit edilmeli.

## Logo

Depoda logo yok. Sitede logo yerine yazı (Fraunces) ile "Dört Mevsim" ve dokuma etiket görünümünde "butik" kullanıldı. Favicon logo değil, ahşap askı çizimi (`favicon.svg`). Paylaşım görseli `og-dortmevsim.jpg` bu yazı + 09 numaralı fotoğraftan (kırmızı çizgili kazak) üretildi.

## Eksik (işletmeden istenecek tek liste)

1. WhatsApp ve/veya telefon numarası.
2. Çalışma saatleri (gün gün).
3. Logo (varsa; vektör veya en az 1000 px PNG).
4. Google Haritalar kaydı bağlantısı.
5. Mağaza dış cephe ve iç fotoğrafları.
6. Fotoğrafların kullanım izni (özellikle tedarikçi çekimleri).
7. Gerçek kategoriler (filtre istenirse).
8. Yayın adresi (alan adı veya GitHub Pages). Canonical, og:url ve paylaşım görseli adresi buna göre doldurulacak.

## Yazı tipleri

| Dosya | Kaynak | Lisans |
| :--- | :--- | :--- |
| `assets/fonts/fraunces-*.woff2` | Fontsource `@fontsource-variable/fraunces` 5.3.0. Türkçe karakterlere indirildi, SOFT=100 ve WONK=0 sabitlendi, ağırlık 400–700 (fontTools) | SIL OFL 1.1 (`OFL-Fraunces.txt`) |
| `assets/fonts/hanken*.woff2` | Fontsource `@fontsource-variable/hanken-grotesk` (Ayfa Moda deposundan), Türkçe karakterlere indirildi | SIL OFL 1.1 (`OFL-HankenGrotesk.txt`) |
