# BLOOM — AKTİF PROJE DURUMU (12.12.2026)

- Tek aktif oyun: ALPHA 30.68 UI44 (kalıcı ses motoru; UI25 görsel referans). iOS ve Android geliştirmeleri yalnızca bu sürüm üzerinden devam eder.
- BLOOM MEMORY, Layers ve diğer deneysel projeler iptal edildi. Aşağıdaki geçmiş kayıtlar arşiv niteliğindedir; bekleyen deneysel talepler geçersizdir.
- Kullanıcı 150/150 seviyeyi sorunsuz tamamladığını teyit etti.
- Kullanıcı beyanı: 2034 normal + 114 Sophia = 2148 fotoğraf. Sophia final mekanizması kullanıcı tarafından çalışır olarak teyit edildi; güncel sürümde 150 seviye regresyon testi bekliyor.
- Mevcut buzlu tasarım ve oyun mekaniği korunacak.
- Yalnızca bloom-12-test dalında çalış; main dalına dokunma, eski sürümlere dönme, fotoğrafları gereksiz yeniden yükleme.
- GitHub işlemlerini doğrudan yap; önce bu dosyayı oku, her çalışma sonunda güncelle.
- Safari: https://notsea753.github.io/Bloom-iOS/www/bloom-alpha30-68.html?ui=44
- Görsel ve özellik geliştirmeleri UI19 itibarıyla donduruldu. Yalnızca teknik düzeltmeler ve yayın hazırlığı yapılacak. Canlı yayın ve native build yeniden test edilmedi.

---

## Geçmiş kayıtlar (arşiv)

# BLOOM — proje devam kaydı

- Repo: notsea753/Bloom-iOS
- Çalışma dalı: bloom-12-test. main üzerinde işlem yapma.
- Kullanıcının son referans sürümü: ALPHA 30.68.
- Doğru Safari giriş dosyası: www/bloom-alpha30-68.html; iframe: www/bloom-alpha30-68-game.html. İkisi de GitHub'da doğrulandı. www/index.html eski sürümdür; güncel oyun olarak kullanma.
- Safari: https://notsea753.github.io/Bloom-iOS/www/bloom-alpha30-68.html (dosya doğrulandı, cihaz testi bekliyor).
- GitHub Pages bloom-12-test / root üzerinden aktif (kullanıcı ekran görüntüsü).
- 2034 sıralı puzzle görseli www/assets/bloom10 altında mevcut. Eski app.js ve index.html 150'den 2034'e güncellendi; bu değişikliklerin ALPHA 30.68'e uygulanmış olduğu varsayılmamalı. Doğru oyun dosyasını incele.
- Yeni ikon doğru dala yüklendi; iOS build entegrasyonu doğrulanmadı.
- image-review arşivini silme; paket dışında tutma planı henüz uygulanmadı.
- TestFlight/Codemagic yeni build ve gerçek cihaz testi henüz doğrulanmadı.
- Kullanıcı terminal komutu veya rutin onay istemiyor; mümkün olan işleri doğrudan GitHub üzerinden yap. Önce doğru sürümü doğrula. Her çalışma sonunda bu dosyayı güncelle.
- Öncelik: ALPHA 30.68 Safari testi, ardından doğru sürümün ikon/görsel entegrasyonu ve TestFlight.

## Son güncelleme
- ALPHA 30.68 oyun dosyasında ARCHIVE_COUNT=2034 doğrulandı.
- BLOOM-AppIcon.png ve icon-1024.png aynı yeni görsel. Codemagic iOS ikon adımı 1024x1024 opak PNG üretecek şekilde güncellendi.
- Codemagic iOS ve Android iş akışları eski 30.22 yerine 30.68 seçiyor; eski alpha HTML, image-review ve boşluklu iki classic dosyası yalnızca build çalışma kopyasından çıkarılıyor. Git arşivi korunuyor.
- Commit 283092ce464cd037ef0882f0d232f3be17cb2347. Build henüz çalıştırılmadı. Codemagic bloom-ios-test / bloom-12-test başlatılmalı. TestFlight yükleme ve cihaz testi bekliyor.

- Codemagic www-release hatası aa8de46 commit ile mevcut prepare-ios-release.py çağrılarak düzeltildi; kullanıcı build yeşil bildirdi. Cihaz ekranında seviye 42 buz teması görüldü. Seviye başlığı yukarı alındı, ortalandı ve koyu lacivert kalın yazı CSS ile uygulandı. Görsel doğrulama bekliyor.

- Zafer ekranına hareketli konfeti, logo parlaması ve kart hareketi eklendi (ea8122c). Geçici QA yıldız kısayolu tek dokunuşla tamamlanabilir fotoğrafları ve yeni açılan setleri reklamsız çözer; yayın öncesi normal yıldız davranışı geri getirilmeli. Cihaz testi bekliyor.

- Yeni kutlama logosu www/ice-victory-logo.PNG (büyük harf uzantı) yüklendi, zafer ekranına animasyonlu görsel olarak bağlandı ve prepare-ios-release.py paket listesine eklendi. Commit 3276218; cihaz görünümü henüz doğrulanmadı.

- 11.12.2026 devam kontrolü: bloom-12-test HEAD 3e3df3b üzerinden proje kaydı okundu; güncel oyun HTML dosyasında ice-victory-logo.PNG referansı ve ARCHIVE_COUNT=2034 yeniden doğrulandı. 3276218 paket listesi değişikliği kontrol edildi. Yeni cihaz testi/build sonucu alınmadı; oyun kodu değiştirilmedi.

- Seviye 55 cihaz ekranı geri bildirimi: üst desteler ve kapalı kart arkaları fazla parlak. ALPHA 30.68 CSS üzerinde turkuaz görsele %33 koyu mavi-turkuaz katman, mat kenar ve gölge uygulandı (fc082f5). Cihaz doğrulaması bekliyor. Tebrikler animasyonlarının görünmediği de bildirildi; Reduce Motion olası neden, henüz doğrulanmadı veya değiştirilmedi.

- 11.12.2026: yatay ekran düzeni bozulduğu bildirildi. Codemagic iOS workflow içinde cap sync sonrasında Info.plist portrait-only (iPhone/iPad) ve UIRequiresFullScreen yapılandırması eklendi (4f178c0). Safari ve Android değiştirilmedi. Yeni iOS build ve cihaz testi bekliyor.

- Safari Layers denemesi: ayrı www/bloom-layers.html ve www/bloom-layers-game.html dosyaları eklendi (f4fd7b7, accaa51). Mevcut ALPHA giriş ve oyun dosyaları değiştirilmedi. Pages yayın doğrulaması ve cihaz testi bekliyor.

- Layers: birleşmiş kartlarda yatay turkuaz çizgi bildirildi. updateBorders kenar mantığını ezen !important alt gölge kaldırıldı (ab4882a / d8ae523). Safari iframe v2; cihaz doğrulaması bekliyor.

- Layers V3: ilk dağıtım iki aşamaya ayrıldı; kapalı kartlar 70ms aralıkla 320ms ölçek animasyonu, 160ms bekleme, 90ms dalga aralıklı flip. İlk yerleşimde mevcut card-deal ve card-land sesleri eklendi. Sonraki açılışlar aynı. 293032a / ad28836; JS sözdizimi kontrolü geçti, cihaz ve ses doğrulaması bekliyor.

- Layers V4: kullanıcı referansına göre CSS turkuaz seviye rozeti, kavisli etiket, çift çerçeve, yıldızlar ve açık renk büyük sayı eklendi (8da0551 / bf68a1d). Safari v4; cihazda yerleşim doğrulaması bekliyor.

- Layers V5: kullanıcı orijinal buz çerçevesini korumak istedi. V4 ek rozet CSS kaldırıldı; yalnızca seviye etiketi ve sayı tipografisi değiştirildi, koyu lacivert korundu (488b6b9 / c74bfe5). Safari v5, cihaz doğrulaması bekliyor.

- Layers V6: V5 farkı kullanıcıya görünmedi. Orijinal çerçeve korunarak yalnızca seviye yazılarına turkuaz dolgu, koyu kontur, kabartma gölge ve daha büyük sayı uygulandı (9167a99 / acfc229). Safari v6; yayın ve cihaz doğrulaması bekliyor.


## Layers V7 — 2026-12-11
Safari test branch: uploaded 11 PNG assets verified; level label and dynamic digits use images, centered in existing ice frame. Gameplay unchanged. Device visual test pending. Experimental branch mirror pending.

- 11.12.2026 devam kontrolü: HEAD 33ab559 doğrulandı. ALPHA 30.68 oyun HTML dosyasında ARCHIVE_COUNT=2034 ve ice-victory-logo.PNG referansı mevcut. Layers giriş iframe v7 doğrulandı. Pages canlı yayın, yeni build ve gerçek cihaz sonucu henüz doğrulanmadı. Oyun kodu değiştirilmedi.

- Layers V8: cihazda seviye 1 ve 38 etiketi üstten kesiliyor. Orijinal buz çerçevesi ve PNG görselleri korunarak toolbar içinde tam yükseklikli, iç boşluklu yerleşim eklendi. Önbellek ihtimaline karşı ayrı www/bloom-layers-v8.html ve www/bloom-layers-v8-game.html, PNG v8 sorguları oluşturuldu (8c97886 / 3cd20b3). ALPHA 30.68 ve V7 değişmedi. Pages ve cihaz doğrulaması bekliyor.

- Layers V8 cihaz ekran görüntüsü (seviye 38): yeni PNG kurdele ve rakamlar görünür, üstten kesilme giderilmiş, orijinal buz çerçevesi korunmuş. Görsel değerlendirme: kurdele küçük, rakamlar arası boşluk geniş, açık zeminde kontrast düşük. Sonraki tasarım ayarı kullanıcı tercihi bekliyor.

- Layers V9: kullanıcı onayıyla kurdele CSS ölçüleri %50 artırıldı, rakamlar negatif yatay margin ile yaklaştırıldı, CSS filtreleriyle turkuaz kontrast güçlendirildi. Orijinal buz çerçevesi, oyun mekaniği ve ALPHA 30.68 korunuyor. Ayrı www/bloom-layers-v9.html ve www/bloom-layers-v9-game.html oluşturuldu (c2ae85f / e6fcd20). Pages ve cihaz görsel doğrulaması bekliyor.

- Pages run 711 failed: artifact 1175272023 bytes, deploy timeout. User switched Pages source to GitHub Actions. Custom workflow .github/workflows/bloom-pages.yml (52e050c) publishes www excluding image-review and old alpha/layers HTML, retains ALPHA 30.68 and V9, checks package <1 GB. No repository files deleted; deployment and device verification pending.

- Custom Pages run 2 (48793986474): package size check and upload succeeded; deployment stuck syncing_files and timed out at 10 minutes. Workflow timeout raised to 30 minutes (cfe5da4). No game files changed or deleted. Retry outcome pending.

- User ended Layers experiment and returned to ALPHA 30.68 as sole active game. Six Layers entry/game HTML files (V1–V7 shared pair, V8 pair, V9 pair) deleted from bloom-12-test; history retained. Pages workflow publishes ALPHA 30.68 only, excludes retired badge PNGs (still in repository pending full dependency audit). ALPHA entry and game verified unchanged, ARCHIVE_COUNT=2034. main untouched. Pages deployment pending; size/timeout issue not yet resolved. Older backups and image-review not deleted due to incomplete inventory.

- User authorized removal of unused files. All 11 Layers badge PNGs deleted. Pages now stages the existing iOS runtime allowlist via prepare-ios-release.py, preserving original Safari HTML pair and 2034 puzzle images (895a1a6). Full repository inventory unavailable via connector; other legacy files remain in Git but outside Pages package. Package size and live deployment pending verification. main untouched.

- 11.12.2026 17:04 TRT devam kontrolü: HEAD c3dd9dc, ALPHA 30.68 oyun kodunda ARCHIVE_COUNT=2034 ve ice-victory-logo.PNG referansı doğrulandı. Pages workflow runtime allowlist, 1 GB sınırı ve 30 dakika deployment timeout doğrulandı. Run #26 (48797940144) in_progress; canlı yayın ve gerçek cihaz testi henüz doğrulanmadı. Oyun kodu ve main değiştirilmedi.

- 11.12.2026: kullanıcı 11 seviye PNG dosyasını www/ altına yükledi (de3d9e5). ALPHA 30.68 üst seviye göstergesi PNG etiket ve dinamik rakamlara geçirildi; orijinal buz çerçevesi korunarak toolbar içinde ortalandı. Paket allowlist güncellendi (2ce6b4d / 116d119). ARCHIVE_COUNT=2034 ve kutlama logosu referansı korundu. Pages build, JS kontrolü ve gerçek cihaz görsel doğrulaması bekliyor. main değiştirilmedi.

- 11.12.2026 cihaz ekranı: PNG seviye göstergesi çalışıyor; kurdele küçük, rakam büyük ve parlak. Kurdele alanı %32→48, rakam alanı %62→46.5, rakamlara brightness(.36) saturate(1.65) uygulandı. Mevcut ALPHA HTML çifti kullanıldı, iframe ui=2; görseller yeniden yüklenmedi. Cihaz ve Pages doğrulaması bekliyor.

- 11.12.2026 seviye 38 cihaz geri bildirimi: UI2 rakamlar gri, kurdele hâlâ küçük. UI3 PNG rakam alfa maskesi ile sabit #142e40 koyu lacivert-turkuaz, rakam alanı %35, kurdele alanı %56 ve görsel yüksekliği %120. Orijinal buz çerçevesi ve mevcut görseller korundu, iframe ui=3. Pages ve cihaz doğrulaması bekliyor.

- 11.12.2026 UI3 cihaz ekranı: kurdele daha iyi fakat yatay genişlik artırılmalı; rakam alt kenara yakın ve lacivert renk beğenilmedi. UI4 kurdele scaleX(1.2), rakam translateY(-4px), PNG alfa maskesi rengi #328b98 (kurdeleye yakın tahmini turkuaz). Mevcut HTML çifti ve PNG dosyaları korundu; iframe ui=4. Pages ve cihaz doğrulaması bekliyor.

- 11.12.2026: kullanıcı 149. seviyeyi cihazda kilitlenmeden geçtiğini bildirdi. ALPHA 30.68 UI5: MAX_LEVEL=150, kayıt okuma/yazma üst sınırı, son zafer ekranında BLOOM TAMAMLANDI ve sonraki seviye butonu gizli, iki next handler korumalı, sonraki seviye görsel ön yüklemesi durduruldu. ice-header.webp üzerine %22 aynı renk ailesinde mat katman uygulandı. PNG ve oyun mekanikleri korundu. Cihaz ve yayın doğrulaması bekliyor.

- 11.12.2026: Kullanıcı 150 seviyenin tamamını sorunsuz tamamladığını bildirdi. Gerçek cihaz uçtan uca ilerleme testi başarılı (kullanıcı beyanı). Final ekranında 151'e geçişin engellendiği ayrıca teyit edilmeli. Görsel arşivi ilk 150 seviyede 24 tekrar içeriyor.

- BLOOM MEMORY TEST 1: separate www/bloom-memory.html prototype, eight existing archive photos, 16 cards, four initial hints, consecutive four-piece match, wrong tap reduces hints to minimum one, gravity refill. Pages-only publication added; ALPHA 30.68 and native package unchanged. Device and deployment verification pending.

- 11.12.2026 20:57 TRT: MEMORY TEST 1 HTML ve Pages workflow kopyalama adımı doğrulandı. b68cc687 commit için Pages run 48841758455 in_progress; canlı URL erişim kontrolü araç hatası nedeniyle sonuçsuz, Safari cihaz testi bekliyor. ALPHA 30.68 UI5, main ve görsel arşivi değiştirilmedi. Kullanıcı 150 seviyenin tamamını sorunsuz oynadığını teyit etti. Oyun kodu değiştirilmedi.

- MEMORY TEST 2 (7315bc3): ALPHA ice assets reused, full-width board with viewport-height rectangular cards, four deck strips and footer. Refill selects maximally diverse four-card subsets from remaining 16 cards subject to at least one complete photo remaining on board; randomizes chosen subset. Initial four hints and eight-photo goal unchanged. Pages workflow ignores status-only pushes (70ad9dc); previous run 48841758455 cancelled, replacement run 48841960247 was in progress before changes. Safari v2 and device verification pending; ALPHA, main and archive unchanged.

## MEMORY — bekleyen tasarım notları (11.12.2026)
Kullanıcı talebi: henüz oyun kodu değiştirme veya yeni test sayfası oluşturma; tüm fikirler toplandıktan sonra tek sürümde uygula.
1. Her tamamlanan puzzle sonrası yeni kartlar düştüğünde tüm oyun alanını rastgele yeniden karıştır.
2. Her zaman en az üç rastgele kart açık kalsın.
3. Bölüm geçiş ekranlarını kaldır; kısa BÖLÜM 2, BÖLÜM 3 vb. bildirimi ile kesintisiz ilerleme.
4. İpucu açık bir kartın aynı fotoğrafa ait kapalı parçasını kalıcı açsın; ilk ipucunda dört açık kart.
5. Yıldız tüm kartları üç saniye açık göstersin, sonra önceki açık/kapalı durumlarına dönsün.
Öneriler (henüz kullanıcı onayı yok): üç açık kart mümkünse farklı fotoğraflardan ve en az biri tamamlanabilir gruptan; yanlış seçim kalıcı açık kartları kapatmasın; kısa birleşme animasyonu; bölüm ve tahta durumunu kaydet. Şimdilik süre/can/puan ekleme önerilmiyor. Oyun kodu, ALPHA, main ve arşiv değiştirilmedi.

- MEMORY TEST 3 (f70ac279): kullanıcı tüm önerileri onayladı, tahta yeniden karıştırma iptal. Üç kalıcı açık kart (mümkünse farklı gruplar ve tamamlanabilir gruptan en az bir kart), yanlış seçimde kalıcı kartlar korunur, ipucu eş parçayı kalıcı açar, yıldız 3 saniye tüm kartları gösterir ve önceki duruma döner. Sekiz fotoğraf sonrası otomatik yeni bölüm, 1.1 sn bildirim, tam fotoğraf ölçek/parlama önizlemesi, localStorage bölüm/tahta/havuz/açık kart kaydı. Son dört fotoğrafta havuz bitince tahta küçülür; sonraki bölümde 16 kart yeniden gelir. Geçici seçim zinciri kaydedilmez. Mevcut MEMORY HTML güncellendi, ALPHA/main/arşiv değişmedi. Safari v3, JS ve cihaz testi henüz doğrulanmadı.

- MEMORY TEST 4 (2467cd1): 16 kart kapalı düşer, tüm tahta karışır, görseller yüklenince 3 sn açılır, tek hedef parça açık kalır ve diğer üç parça aranır. Yanlış seçim doğru parçaları korur. Tamamlanınca dört yeni parça kapalı düşer, tüm tahta yeniden karışır ve döngü sürer. Her 8 fotoğrafta yalnızca bölüm bildirimi; tahta boşalmaz. 2034 arşiv görseli sırayla kullanılır, sonunda başa döner (test tercihi). İpucu ve yıldız korunur, ilerleme kaydedilir. ALPHA/main/arşiv değişmedi. Safari v4, gerçek cihaz ve JS çalışma testi bekliyor.

## MEMORY TEST 4 sonrası bekleyen revizyonlar
- Kullanıcı talebi: henüz uygulama veya yeni test sayfası oluşturma; tüm revizyonlar toplandıktan sonra birlikte uygula.
- Tamamlanan puzzle tam fotoğraf olarak ortaya geldiğinde 'Albüme at' ve 'Kapat' seçenekleri gösterilsin. Oyuncu beğendiği fotoğrafları mevcut albüm sekmesine ekleyebilsin. Kapat ile oyuna devam edilsin. Albüm entegrasyonu henüz uygulanmadı.

- TEST 5 bekleyen UI talebi: Albüme at ve Kapat tuşları düz/basit görünmesin; BLOOM buz temasına uygun kabartmalı fiziksel düğme görünümü ve dokununca içeri çökme, bırakınca geri yükselme animasyonu olsun. Henüz uygulanmadı.

- TEST 5 düzeltmesi: fotoğraf önizlemesinde 'Kapat' yerine 'Devam' yazacak. İki kabartmalı tuş: 'Albüme At' ve 'Devam'. Devam oyuna döndürür. Albüme At fotoğrafı kaydeder; devam için ayrı tuş kullanılması önerilen davranıştır. Henüz uygulanmadı.

- TEST 5 bekleyen mekanik: üç yanlış kart seçiminde bir önceki resme geri dönülsün. Geri dönüşün tahta/ilerleme ayrıntıları henüz netleşmedi.
- Kullanıcı görsel geri bildirimi: mevcut fotoğraflar aynı renk/temada, ayırt etmek zor. MEMORY fotoğrafları yenilenmeli; aynı tahtadaki dört fotoğrafın renk, konu ve kompozisyon kontrastı yüksek olmalı. Mevcut ALPHA arşivi korunacak; yeni koleksiyon kapsamı henüz belirlenmedi. Kod değişikliği yok.

- TEST 5 bekleyen kesin kural: başlangıç hedef parçası ve doğru bulunan tüm eş parçalar açık/seçili kalır; yanlış seçim yalnızca bir hata hakkı tüketir, doğru zinciri sıfırlamaz veya parçaları ayırmaz. Yanlış kart tekrar kapanır. Üçüncü hatada önceki puzzle'a dönüş kuralı geçerlidir. Henüz uygulanmadı.

- 12.12.2026: Kullanıcı tahta arkası fotoğraflarına dönmek istedi. ALPHA 30.68 içinde Sophia arka plan altyapısı mevcut; son CSS kuralı ::before katmanını kapatıyor. Görsel uç dosyaları kontrol edildi; tam envanter ve paket doğrulaması bekliyor. Oyun kodu değiştirilmedi.

- 12.12.2026 UI6: Sophia arka planı yeniden etkinleştirildi; normal puzzle dağıtımı korunur. Son normal puzzle sonrası 1.2 sn buz çözülmesi, ardından mevcut tahta boyutunda karışık Sophia parçaları, mevcut grup sürükleme/birleştirme motoru. Zafer yalnızca final puzzle sonrası. QA yıldızı normal aşama sonunda durur; ikinci dokunuş finali çözer. Oyun commit c7161805. Safari iframe ui=6. JS çalışma testi, Pages ve cihaz doğrulaması bekliyor. Fotoğraf yüklenmedi, main değişmedi.

- Kullanıcı UI6 değişikliklerinin çalıştığını teyit etti. Celebration Lab 01 bağımsız görsel prototipi: www/bloom-celebration-lab01.html; PixiJS 8.9.2 CDN, WebGL, Sophia 01, 170 parçacık, tekrar oynat. UI6 oyun kodu değişmedi. CDN bağlantısı, Pages yayını ve Safari cihaz testi bekliyor; üretim için yerel paketleme gerekli.

- Celebration Lab 01 Safari 404: Pages staging copy list omitted prototype. Added HTML to .github/workflows/bloom-pages.yml; deployment pending. UI6 and native packaging unchanged.

- UI7: mevcut zafer düzeni, süre/hamle sayaçları, kayan galeri ve oyun motoru korunarak PixiJS WebGL şeffaf katmanı eklendi. Mevcut tebrikler PNG sprite olarak salınır, büyür ve döner; 100 parçacık ve ışık huzmeleri. CDN yüklenemezse mevcut CSS kutlama korunur. Safari/Pages ve cihaz doğrulaması bekliyor; üretim için yerel PixiJS gerekli.

- UI7 Pages run 48976643576 successful; user sees unchanged victory screen. UI8 adds visible diagnostic for CDN, WebGL, texture, reduced motion and errors; iframe ui=8. Game mechanics unchanged. Deployment and device result pending.

- UI9: user confirmed PixiJS works with Reduce Motion off. Removed diagnostic badge; reduced motion now renders static ribbon, rays and 18 static particles via PixiJS; normal mode unchanged. Gallery unchanged pending separate accessibility review. CDN and Pages/device verification pending.

- UI10: board PixiJS overlay, edge glints and subtle shimmer, new connection bursts, Sophia 1150ms procedural ice shard/crack overlay within existing 1200ms transition. Reduced motion static edges only. Existing victory uses separate PixiJS context; same library shared if loaded. No shader/refraction simulation yet. Gameplay rules unchanged; runtime and Pages/device tests pending.

- User confirmed UI10 effects work. UI11 adds CSS crystal glints and press response, star/hint pulse, Canvas 2D 650ms outgoing ice transition before existing next-level handler. Reduced motion bypasses motion. No gameplay changes intended; deployment/device verification pending. Opening screen and audio/haptics not changed.

- User confirmed UI11 visually. Combined UI12/13: WebGL procedural Voronoi refraction/frost shader over Sophia reveal only, existing 1200ms timing and fallback preserved; completion crystal frame, shadow depth and CSS light sweep within existing 1300ms. No actual 3D geometry or persistent board shader. Reduced motion skips shader animation. Pages/device and shader compilation on target pending.

- User approved UI13. UI14 modifies entry wrapper only: existing logo and Sophia assets retained, Canvas 2D crystal particles and logo light sweep during actual loading, 280ms ready fade, reduced motion immediate reveal. No artificial minimum loading time. Game file unchanged. Pages/device verification pending.

- UI14 optional preview=1 holds loading screen until at least 6 seconds after initialization, only after real game readiness. Normal link unchanged; deployment pending.

- UI14 preview not visually confirmed; user chose to continue. UI15 refines existing Web Audio correct/photo-complete tones, adds synthesized filtered ice crack and chimes at Sophia reveal plus 25ms vibration on supported browsers. Existing settings/music preserved; iOS Safari vibration unsupported, native haptics not implemented. Pages and listening/device tests pending.

- UI16 header polish after user video: remove individual rectangular shine pseudo-elements and click box-shadow animation, add shared soft radial light behind toolbar icons and shape-following filter pulse. Reduced motion static. Board and game rules unchanged. Root cause inferred, device verification pending; performance optimization deferred.

- UI17 uses standalone WebGL header canvas (not shared Pixi context), existing ice header and three icon textures, alpha masked shader highlights, texture distortion and Sophia thaw pulse, 30fps cap and reduced motion static. Existing DOM controls and level art retained. Level-specific crystallization not implemented. GPU/device/Pages verification pending.

- UI18 only puzzle board: reuse existing Pixi Graphics context, exposed edge layered bevel highlights and moving glints, 720ms new connection seam light, skip moving/hidden pieces, static reduced motion, board ticker maxFPS 30. No new texture refraction shader; simulated optical depth via vector strokes. Menu/gallery/header unchanged. Device/Pages/performance verification pending.

- UI19 card deal/land sounds strengthened; initialDeal already invokes sounds, but iframe reload can lose Web Audio unlock. Parent wrapper retains a gesture-unlocked audio context and synthesizes deal/land/flip fallback only when child audio is unavailable and sound setting enabled. No animation timing changes. Safari gesture policy and live deployment unverified.

- UI20 technical only: board Pixi ticker stopped while victory visible or document hidden; header RAF cancelled in same conditions; pagehide releases board/header/thaw GPU resources (BFCache preserved); reduced motion skips unused thaw context. No visual feature changes. Runtime performance and device regression pending. Offline Pixi, native haptics, photo cache and release QA remain.

- UI21 technical fix for reported transparency/board lines during drag: opaque tile backing, normal blend, dragged tiles above Pixi overlay (90 vs 80), disable drag filters and skip dragged tiles in GPU bevel pass; clear drag class on render. No gameplay changes. Root cause hypothesis and Safari validation pending.

- UI22 user requested removal of confusing traveling square ice highlights. Removed traveling edge segments, animated edge brightness and diagonal board sweep; static bevels, connection bursts and Sophia thaw retained. Device and deployment verification pending.

- UI23 entry-only: removed loading logo CSS drop shadows and entrance brightness filter; original logo image, timing, other effects and UI22 game code unchanged. Preview via &preview=1. Original image baked-in shadow not inspected; device and deployment verification pending.

- UI24: video shows rectangular light band behind loading logo; removed canvas gradient fillRect covering top 9–32% of screen. Logo WebP has alpha flag; actual pixel transparency not verified. Particles and original assets retained. Device and deployment verification pending.

- UI25: removed entire static GPU tile bevel drawing loop at user request; original thin tile borders, connected seam rules, temporary connection effects and board frame retained. Reduces per-frame DOM reads and drawing. Deployment and device verification pending.

- UI26: board Pixi ticker wakes on join, seam, thaw, resize and visibility restore; stops after effects expire. Outer frame brightness fixed at prior mean .10 to allow idle rendering stop. Header/victory unchanged. No new features. Device regression and measured performance pending.

- UI27: header GPU draw interval 66ms (~15fps maximum), cache element geometry until resize/visibility change, reduced-motion single render refreshed on asset load and settings change, fix undefined GLSL negative-base pow. No new features. Device smoothness, measured performance and deployment pending.

- UI28: current level preload limited to three concurrent workers; removed duplicate eager photo warmup; next-level prefetch sequential, cancellable between requests on hidden/pagehide. Browser cache retained; no photo changes. Loading speed and memory measurement pending.

- UI29: pin pixi.js 8.9.2 npm dependency, stage dist/pixi.min.js and LICENSE under vendor in shared iOS/Android/Pages release script, Pages installs dependencies before staging, active game uses local URL. No package lock existed. Build requires npm network at build time, native runtime no CDN required; Safari full offline not implemented. Build and device verification pending.

- UI30: reuse card noise buffers per duration in game and parent, clear game caches on context reset, avoid child effects context when sound muted, suspend parent fallback on hidden and close on non-BFCache pagehide. Existing music uses separate player; device audio recovery and sound toggles need testing. Parent resume on next gesture. No new features.

- UI31: existing vibration events use parent Capacitor Haptics plugin on native platforms (already declared dependency), LIGHT/MEDIUM impact by existing duration, 45ms rate limit, browser navigator.vibrate fallback when native unavailable, respect setting and visibility. No new gameplay events. Native plugin registration and device behavior pending build/test; Safari iOS cannot verify native haptics.

- UI32: host iframe constrained to dynamic viewport and safe area, board fit uses visible viewport and coalesced resize callbacks, short screens permit victory/settings scrolling. Device safe-area behavior and layout regression not verified. No new features.

- UI33: victory ticker capped 30fps and paused when hidden, BFCache restores victory, stale async errors ignored, particle references cleared; board initialization guarded against page disposal; header image callbacks detached on disposal. No new features. Runtime regression and memory profiling pending.

- UI34: validate legacy progress, mirror completed-level checkpoint to versioned localStorage record, recover highest valid level, record final completion separately without changing existing level-150 replay behavior. Both writes independently attempted. Same-origin localStorage backup is not cloud backup and cannot survive storage deletion; mid-level board state not saved. Device regression pending.

- UI35: add Node VM regression for actual level plan, photo permutation, Sophia bounds and progress recovery; shared packaging runs test and rejects empty assets. Removed obsolete game source rewrite from packaging. Tests are data-level, not interactive gameplay; CI execution pending.

- UI36: optional --production gate in shared packaging rejects QA auto-solve, unlimited test rewards and simulated ads. Existing Pages/Codemagic test workflows intentionally remain test mode; production workflow must explicitly pass --production. QA normal scan bounded to NORMAL_TOTAL, internal errors logged instead of displayed. UI35 Pages run 48989802221 was in progress when checked. Store release remains blocked pending removal/replacement of test features and device verification.

- UI36 verification: Pages run 48989959088 completed successfully; logs confirm PASS for 150 level plans, 2148 photo IDs, Sophia range and progress recovery. Package 2213 files, 663833906 bytes. Native builds, actual gameplay and device performance still pending.

- UI37: user reported deal sounds work after next level but pickup/swap silent until settings opened. Reuse persistent parent AudioContext for all effects, initialize unlocked from running state, retry unlock on play, detach child gains/listener without closing shared context. Safari/device and deployment verification pending.

- UI38: UI37 Pages run 48991146844 succeeded but user reports movement audio still absent. Move full effects engine into persistent wrapper; iframe delegates play/configure/unlock, standalone fallback retained. Parent owns gains and lifecycle across level navigation. Device and CI verification pending.

- UI38 verification: Pages run 48991748825 completed successfully. User confirmed level-transition sound issue resolved in Safari. Keep persistent audio engine; native audio lifecycle and full gameplay regression remain pending. Next: 36 additional Sophia images (user supplied), native iOS/Android verification and release preparation.

- User deferred 36 additional Sophia images until later; proceed with UI38 native TestFlight and Android debug APK using existing 2148 images. Codemagic workflows bloom-ios-test and bloom-android-test inspected; manual build initiation required, no native build started from chat. iOS upload configured without automatic TestFlight distribution or App Store submission.

- User reports iOS Codemagic build green but TestFlight update not visible. YAML verified submit_to_testflight false; App Store Connect upload/processing and tester assignment not yet verified. No build configuration changed pending diagnosis.

- UI39: native screenshot shows oversized header, low controls and clipped deck artwork. Wrapper already reserves safe areas; remove duplicate embedded header top padding and banner bottom inset, compact toolbar to 48–58 CSS px, 44px touch targets, center level digits and fit deck art. Existing board fit reallocates freed vertical space. Native cause is inferred from CSS, device verification and CI pending. No photo or mechanic changes.

- UI40: user confirmed home-screen web app enlarges puzzle cards. Keep UI39 toolbar/deck heights and board fit; reduce visible icons to 30px within 44px touch targets, shrink level display to 76%, remove label stretch, replace compressed closed-deck artwork with compact CSS ice gradient/frame. Flight card artwork unchanged. PWA storage appears separate (level 1 screenshot); no progress migration performed. CI and visual device verification pending.

- UI41: user approved smaller toolbar icons but rejected level label/number alignment. Replace visible PNG label and masked digits with centered CSS text (13px label, 23px number from existing aria-label), retain underlying level logic, header height, icons, decks and board. Device visual check and CI pending.

- UI42: confirmed header WebGL overlay z-index 3 above toolbar text/icons, with refracted header texture and icon-sized viewports. Disable header-only GPU initialization to isolate blur; retain static ice artwork, increase level label 13 to 15px and slightly lift level group. Board and other effects unchanged. Actual blur cause and device appearance pending verification; CI pending.

- UI43: user landscape screenshot shows stretched tiles and crisp UI42 header. Web wrapper hides iframe in landscape and displays bilingual rotate-to-portrait notice without reloading game. Existing iOS Codemagic portrait lock retained; Android workflow now sets MainActivity screenOrientation portrait after cap sync. Web deployment and native build/device verification pending.

- UI44: user requests original level ribbon and numeral artwork after noticing similar iOS top-region blur in ChatGPT. Restore PNG ribbon and masked numeral artwork with compact centered sizing (52% label, 35% digits, slight upward offset). Keep small icons, static header, board size, decks, audio and portrait safeguards. Blur origin not conclusively verified; CI and device visual check pending.

- 13.12.2026: Kullanıcı web sitesi hazırlığını başlattı. Bağımsız bloom-web-preview.html (71e2c6a) ve Pages kopyalama adımı (fff0878) eklendi. TR/EN ana sayfa, mevcut görseller, UI44 oyun bağlantısı ve temsili reklam alanı. Mevcut oyun/native/main değişmedi. Önizleme: https://notsea753.github.io/Bloom-iOS/bloom-web-preview.html . Yayın ve cihaz testi bekliyor; gerçek reklam, QA temizliği, Cloudflare ve alan adı henüz yok.

- 13.12.2026: Kullanıcı kararı: yalnızca web sürümüne odaklan; iOS ve Android native geliştirme, build ve mağaza yayınlarını beklemeye al. Cloudflare Pages test adresi https://bloom-game-1wk.pages.dev/ ; kullanıcı ekran görüntüleri ana sayfa ve UI44 oyun görsellerinin açıldığını doğruluyor. Cloudflare build komutuna npm install ve www-release/index.html dosyasının bloom-alpha30-68.html adıyla kopyalanması eklendi; kullanıcı ekranında dört build/deploy aşaması başarılı. Web öncelikleri: masaüstü/tablet uyumu, oyun içi test reklamlarının kaldırılması, site dışı değil oyun alanı dışındaki reklam yerleşimi, performans ve kayıt testleri, ticari yayın hazırlığı. Native kodlar korunacak. Gerçek reklam, özel alan adı ve R2 henüz kurulmadı; uzun süreli test bekliyor.

- WEB V2 (4b9d0c4): yalnızca bloom-web-preview.html değişti. ?play=1&web=2 ile responsive dış oyun kabuğu, ana sayfaya dönüş, geniş ekranlarda temsili yan reklam alanları, aynı origin iframe yüklenmelerinde test bannerını görünmez/sıfır yükseklik yapma ve resize ile mevcut fit hesabını tetikleme. UI44 wrapper/game ve native dosyaları değiştirilmedi. Cloudflare otomatik yayın ve mobil/masaüstü, seviye geçişi, ses, kayıt testleri bekliyor. Test ödülleri ve QA kısayolu halen mevcut; gerçek reklam yok.


- 13.12.2026 Web portal: bloom-web-preview.html redesigned as RESİMBULMACA.COM, current loading-logo.webp, TR/EN, working search/category filters, BLOOM test game only, existing web play wrapper preserved. No external games or live ads yet. Cloudflare Pages temporary URL https://bloom-game-1wk.pages.dev/; user confirmed previous game loaded. Purchased resimbulmaca.com DNS activation pending per user; GameMonetize account opened, website registration pending. Deployment and device verification pending. Native/game/main untouched.

- 14.12.2026: resimbulmaca.com Cloudflare active after removal of third registrar NS; custom domain connected and portal visible on user screenshot. GameMonetize website registered; ads.txt root file added with two supplied records. Cloudflare build command must copy ads.txt to _site/ads.txt; live verification and provider approval pending. Game/native unchanged.


- 14.12.2026 Web4: resimbulmaca.com aktif; kullanıcı mobil ve masaüstü BLOOM temel oynanışını doğruladı. GameMonetize ads.txt VERIFIED, yayıncı onayı bekliyor (ekran görüntüsü). Hero Rescue Puzzle (Codo Studio) resmi iframe ve thumbnail ile Bulmaca kataloğuna eklendi, 4:3 harici oyun alanı; commit 3ef772d8. BLOOM ve native dosyalar değişmedi. Cloudflare canlı yayın ve harici oyun cihaz testi, reklam geliri doğrulaması bekliyor.

- Web5: kullanıcı genel oyun portalı istedi, BLOOM hero kaldırıldı; 7 resmi GameMonetize mobil uyumlu olarak listelenen oyun eklendi, toplam 9. JS sözdizimi kontrolü geçti. Hero Rescue çalışıyor ancak kullanıcı yoğun reklam bildirdi. Yeni oyunlar ve thumbnail canlı test edilmedi; yayıncı onayı bekliyor. BLOOM/native değişmedi.

- Web6: official GameMonetize JSON feed used to add 21 games across eight categories, total 30 cards. JS syntax and card count checked. Individual live gameplay, ads and Cloudflare deployment pending. BLOOM/native unchanged.

- Web7: user requested puzzle focus and 2048. Original gabrielecirulli/2048 master HTML/CSS/10 JS files and MIT license fetched, bundled inline via iframe srcdoc (no Cloudflare build change), font import and unused icon links removed, basic Turkish UI, license retained, no ad SDK. 31 cards, 2048 first. JS syntax checked; browser gameplay/storage and deployment pending. Existing external games and BLOOM unchanged.

- Web8: user requested removal of all ad-supported games. Removed 29 GameMonetize cards and playback routes, kept BLOOM and self-hosted 2048 only. No external provider URLs remain in portal HTML; JS syntax checked. ads.txt and placeholder ad areas retained; BLOOM test features unchanged. Cloudflare deployment and device verification pending.

- Web9: added PtPrashantTripathi/PuzzleGame MIT sliding puzzle, inline CSS and original Puzzle/Timer/GameUI classes, removed analytics and URL cheat entry, Turkish controls, license retained. Three games total. Syntax checked, live/device tests pending. Sudoku and minesweeper MIT candidates require dependency review; not added. BLOOM unchanged.
