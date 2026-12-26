# ❄️ Beyaz Körlük

![Beyaz Körlük bilgisayarda](ekran.png)

![Beyaz Körlük telefonda](ekran-telefon.png)

Tipide yol bir anda yok olur; buna beyaz körlük deniyor. Ben bu havada kaç metre görüldüğünü, kaçla gidersem zamanında durabileceğimi ve dışarıda kalırsam tenimin ne kadar sürede donacağını hesaplayan bir araç yaptım. Yolu da sürücünün gözünden çiziyor.

## Ben nasıl kullanıyorum?

1. `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor.
2. **Hava** kartında hazır bir hava seçiyorum (lapa lapa, yer tipisi, tipi, beyaz körlük) ya da rüzgârı, karı ve sıcaklığı kendim ayarlıyorum.
3. **Direksiyondan** kartında yolda duran kamyonu uzaklaştırıp karın içinde nerede kaybolduğunu görüyorum.
4. **Sürüp dene** deyince araba gidiyor; kamyonu görür görmez FREN'e ya da boşluk tuşuna basıyorum. Durduysam kaç metre kaldığını, çarptıysam hızımı yazıyor.
5. **Kaçla gidilir?** kartı yolun durumuna ve tepki süreme göre en yüksek güvenli hızı, tepki ve fren yolumu gösteriyor.
6. **Rüzgâr artınca görüş** eğrisi, bu havada görüşün hangi rüzgârda 50 metrenin altına indiğini söylüyor.

## Ben içeride ne yaptım?

- **Havadaki kar:** gökten yağan kar ile yerden savrulan karı ayrı ayrı topluyorum. Savrulan kar rüzgârla çok hızlı artıyor ve yere yaklaştıkça yoğunlaşıyor. Sürücünün göz yüksekliğini 1,2 m aldım. Katsayılar Japonya Meteoroloji Dairesi'nin [Sokkō Jihō dergisindeki yazıdan](https://www.jma.go.jp/jma/kishou/books/sokkou/90/vol90_7.pdf), sıcaklık düzeltmesi [bir sonraki ciltten](https://www.jma.go.jp/jma/kishou/books/sokkou/91/vol91_2.pdf).
- **Görüş:** Matsuzawa ve Takeuchi'nin 2002'de yayımladığı formül: log(görüş) = −0,773·log(akı) + 2,845. [Makalenin](https://doi.org/10.5331/seppyo.64.77) Japonca metni 0,773, İngilizce özeti 0,733 yazıyor. Ben ana metindeki sayıyı kullandım.
- **Çizim:** her cismin rengi uzaklaştıkça sisin rengine karışıyor; görüş mesafesinde karşıtlığı %5'e iniyor.
- **Güvenli hız:** tepki yolu ile fren yolunun toplamını görüş mesafesine eşitliyorum. Tutunma katsayıları kuru yolda 0,7, ıslakta 0,5, karda 0,3, buzda 0,1.
- **Soğuk:** hissedilen sıcaklık Kanada ile ABD'nin ortak formülünden, donma süreleri [Kanada Çevre Bakanlığı'nın basamaklarından](https://www.canada.ca/en/services/environment/weather/severeweather/wind-chill-index.html).
- **Tek dosya:** `index.html`, `sayfa.html`, `style.css`, `core.mjs` ve `app.mjs` dosyalarından `node yap.mjs` ile üretiliyor.

## Ben neyi kontrol ettim?

`node test.mjs` 10 kontrol yapıyor:

- Hissedilen sıcaklık, Kanada'nın resmî tablosundaki 66 hücrede en çok 0,62 derece farkla tutuyor; tablo tam sayıya yuvarlanmış.
- Makaledeki iki sonuç çıkıyor: savrulan kar yokken saatte 5 mm yağış rüzgârsız havada görüşü 100 metrenin altına indirmiyor, 8,4 m/s rüzgârda 200 metrenin altına indiriyor.
- Güvenli hızda durma mesafesi tam görüş kadar; adım adım fren benzetimi de aynı yerde duruyor.
- Rüzgâr ya da kar artınca görüş hiçbir ayarda artmıyor.

Tarayıcıda oyunu altı ayrı hız, yol ve fren anıyla oynatıp sonucu elle yaptığım hesapla karşılaştırdım; en büyük fark 1 km/sa.

## Ben ne öğrendim?

- Hiç kar yağmazken bile 60 km/sa rüzgâr yerdeki taze karı savurup görüşü 89 metreye indiriyor. Rüzgârsız lapa lapa karda ise görüş 600 metreyi geçiyor.
- 70 km/sa hızla kuru yolda 57 metrede durulur, karda 93 metre, buzda 222 metre gerekir.

Benim sınırlarım var:

- Bu bir eğitim aracı; yola çıkma kararı için resmî hava ve yol uyarılarına bakmak gerekir.
- Görüş saatlik ortalama gibi düşünülmeli. Gerçek tipide birkaç saniyede çok değişir; "ani esinti" değeri rüzgârı 1,4 katına çıkaran benim varsayımım.
- Bütün araziyi açık, düz ve taze karlı sayıyorum. Ağaç, bina, eski ve donmuş kar savrulmayı azaltır.
- Yağmuru, sisi ve geceyi hesaplamıyorum.
- 1 cm karı 1 mm su sayıyorum; ıslak kar daha ağırdır.
- Tutunma katsayıları yaklaşık; lastik ve buzun sıcaklığı bunları çok değiştirir.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 26 Aralık 2026 saat 06.02 Türkiye vaktinde [Trends24 dünya listesine](https://trends24.in/) baktım. İlk sırada "Josh Allen" vardı. On birinci sırada Japonca "ホワイトアウト" (beyaz körlük), otuz üçüncü sırada "吹き溜まり" (rüzgârın yığdığı kar), kırk birinci sırada "不要不急の外出" (acil olmayan sokağa çıkma) vardı. Benim fikrim buradan çıktı. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben aynı anda [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 15 repo arasında ilk sıradaki repo "bugün 950 yıldız" almıştı. Projeme zorla eklemedim. Bu liste bütün GitHub'ın kesin sıralaması değildir.

Ben [Reddit r/popular Top/Today listesine](https://www.reddit.com/r/popular/top/?t=day) de bakmak istedim ama ulaşamadım. 06.02'de denedim; Reddit isteğimi 403 hatasıyla geri çevirdi. Bu yüzden bugün Reddit'in ilk sırasını yazamıyorum.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
