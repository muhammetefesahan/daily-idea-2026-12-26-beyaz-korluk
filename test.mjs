import assert from 'node:assert/strict';
import { G, YOLLAR, kmh, ms, sicaklikPayi, yogunluk, aki, gorus, havaGorus, gorusAdi, karsitlik, hissedilen, donma, durma, guvenliHiz, carpma } from './core.mjs';
let sayac = 0;
const kontrol = (ad, f) => { try { f(); sayac++; } catch (e) { console.error('✗ ' + ad); throw e; } };
const yakin = (a, b, pay, m) => assert.ok(Math.abs(a - b) <= pay, `${m || ''} ${a} ≠ ${b}`);

// Kanada Çevre Bakanlığı'nın bugünkü hissedilen sıcaklık tablosu: satır rüzgâr (km/sa), sütun 0…−50 °C
const TABLO = `10 -3 -9 -15 -21 -27 -33 -39 -45 -51 -57 -63
20 -5 -12 -18 -24 -30 -37 -43 -49 -56 -62 -68
30 -6 -13 -20 -26 -33 -39 -45 -52 -59 -65 -72
40 -7 -14 -21 -27 -34 -41 -48 -54 -61 -68 -74
50 -8 -15 -22 -29 -35 -42 -49 -56 -63 -69 -76
60 -9 -16 -23 -30 -36 -43 -50 -57 -64 -71 -78`.split('\n').map(s => s.split(' ').map(Number));
let hucre = 0;
kontrol('hissedilen sıcaklık resmî tablonun 66 hücresinde yuvarlama payı içinde aynı', () => {
  for (const [v, ...s] of TABLO) s.forEach((b, i) => { yakin(hissedilen(-5 * i, ms(v)), b, 0.65, `${v} km/sa, ${-5 * i}°`); hucre++; });
  assert.equal(hucre, 66);
});
kontrol('rüzgârsız havada hissedilen gerçek sıcaklık; 5 km/sa sınırında sıçrama yok', () => {
  for (let t = -40; t <= 0; t += 5) { assert.equal(hissedilen(t, 0), t); yakin(hissedilen(t, ms(4.999)), hissedilen(t, ms(5)), 0.6); }
});
kontrol('görüş formülü: elle hesaplanan noktalar', () => {
  yakin(gorus(1), 699.8, 0.1); yakin(gorus(10), 118.0, 0.1); yakin(gorus(100), 19.9, 0.1); assert.equal(gorus(0), Infinity);
  // 15 m/s, yağış yok: 18·8^(−0,35/(0,4·0,036·15)) = 0,6194 g/m³
  yakin(yogunluk(15, 0, true), 0.6194, 0.0005); assert.equal(yogunluk(15, 0, false), 0);
  yakin(yogunluk(0, 3.6 * 1.2, true), 1, 1e-9); // 4,32 cm/saat → 1,2 g/m²/s ÷ 1,2 m/s
});
kontrol('Matsuzawa ve Takeuchi 2002: savrulan kar yokken saatte 5 mm yağış rüzgârsız havada 100 m altına indirmiyor, 8,4 m/s rüzgârda 200 m altına indiriyor', () => {
  for (const v of [0, 2, 4]) assert.ok(havaGorus({ ruzgar: v, kar: 5, taze: false, t: -5 }) > 100);
  assert.ok(havaGorus({ ruzgar: 8.4, kar: 5, taze: false, t: -5 }) < 200);
});
kontrol('sıcaklık düzeltmesi −1 ile 2 derece arasında düz iniyor', () => {
  assert.deepEqual([-20, -1, 0.5, 2, 8].map(sicaklikPayi), [1, 1, 0.5, 0, 0]);
  assert.equal(havaGorus({ ruzgar: 20, kar: 5, taze: true, t: 3 }), Infinity);
});
kontrol('rüzgâr ve kar arttıkça görüş hiç artmıyor; yere yakın yer daha beter', () => {
  for (const taze of [true, false]) for (let t = -20; t <= 1; t += 3) for (let k = 0; k <= 8; k++) for (let v = 0; v < 34; v++) {
    const g = havaGorus({ ruzgar: v, kar: k, taze, t });
    assert.ok(havaGorus({ ruzgar: v + 1, kar: k, taze, t }) <= g); assert.ok(havaGorus({ ruzgar: v, kar: k + 1, taze, t }) < g);
    if (taze && v > 5) assert.ok(aki(v, k, taze, t, 0.5) > aki(v, k, taze, t, 2.5));
  }
});
kontrol('karşıtlık görüş mesafesinde yüzde 5', () => { yakin(karsitlik(80, 80), 0.05, 1e-12); assert.equal(karsitlik(0, 80), 1); assert.equal(karsitlik(500, Infinity), 1); });
kontrol('güvenli hızda durma mesafesi tam görüş kadar; adım adım benzetim de aynı yerde duruyor', () => {
  for (const [, mu] of Object.values(YOLLAR)) for (const d of [15, 50, 120, 600]) for (const tepki of [0.7, 1.5, 2.5]) {
    const v = guvenliHiz(d, mu, tepki); yakin(durma(v, mu, tepki).toplam, d, 1e-6);
    let x = v * tepki, h = v; const dt = 0.001; while (h > 0) { x += h * dt; h -= mu * G * dt; } yakin(x, d, 0.1);
  }
  yakin(durma(ms(90), 0.3, 1.5).toplam, 143.7, 0.1); // 37,5 + 106,2
});
kontrol('çarpma hızı: durabiliyorsa sıfır, fren yolu yoksa aynı hız, arada enerji hesabı', () => {
  assert.equal(carpma(20, 0.3, 200), 0); assert.equal(carpma(20, 0.3, 0), 20); yakin(kmh(carpma(ms(90), 0.3, 50)), 65.5, 0.1);
});
kontrol('donma basamakları resmî sınırlarda değişiyor', () => {
  assert.deepEqual([-9, -10, -27, -28, -39, -40, -47, -48, -54, -55].map(h => donma(h, -5).risk), [0, 1, 1, 2, 2, 3, 3, 4, 4, 5]);
  assert.equal(donma(-12, 1).sure, 'Donmaz');
  assert.deepEqual([49, 50, 100, 200, 500, 1000].map(gorusAdi), ['Beyaz körlük', 'Çok tehlikeli', 'Tehlikeli', 'Zayıf', 'Azalmış', 'Açık']);
});

console.log(`${sayac} kontrol geçti (${hucre} tablo hücresi).`);

// index.html tek dosya ve kaynaklarla güncel mi (çift tıklayınca çalışsın diye)
{
  const { uret } = await import('./yap.mjs');
  const { readFileSync } = await import('node:fs');
  const h = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  if (h !== uret()) throw new Error('index.html eski: node yap.mjs çalıştır');
  if (/<script[^>]+src=/.test(h) || /href="style\.css"/.test(h)) throw new Error('index.html ayrı dosya yüklüyor');
  console.log('index.html tek dosya ve güncel.');
}
