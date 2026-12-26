// Kar fırtınasında görüş, hissedilen soğuk ve durma mesafesi. Birimler: m, s, °C, g; rüzgâr m/s (yerden 10 m yüksekte).
export const G = 9.81, GOZ = 1.2, SINIR = 3000; // GOZ: küçük araba sürücüsünün göz yüksekliği (m); SINIR: görüş formülünün denendiği en uzun mesafe (m)
const DUSME = 1.2; // yağan kar tanesinin düşme hızı (m/s)
export const YOLLAR = { kuru: ['Kuru asfalt', 0.7], islak: ['Islak asfalt', 0.5], kar: ['Karla kaplı', 0.3], buz: ['Buzlu', 0.1] };
export const kmh = v => v * 3.6, ms = v => v / 3.6;

// Sıcaklık düzeltmesi: −1 °C ve altında tam, 2 °C'de sıfır (kar yapışkanlaşıp savrulmaz, yağmura döner)
export const sicaklikPayi = t => Math.max(0, Math.min(1, (2 - t) / 3));

// Göz hizasındaki havada kar yoğunluğu (g/m³): yağan kar + yerden savrulan kar.
// kar: cm/saat; 1 cm taze karı 1 mm su sayıyorum (1 kg/m²). taze: yerde savrulacak kar var mı
export function yogunluk(ruzgar, kar, taze, z = GOZ) {
  const yagan = kar * 1000 / 3600 / DUSME;
  const savrulan = taze && ruzgar > 0 ? 18 * Math.pow(z / 0.15, -0.35 / (0.4 * 0.036 * ruzgar)) : 0;
  return yagan + savrulan;
}
// Uçuşan kar akısı (g/m²/s). Rüzgârsız havada da kar düştüğü için hıza düşme hızını da katıyorum
export const aki = (ruzgar, kar, taze, t, z = GOZ) => yogunluk(ruzgar, kar, taze, z) * Math.hypot(ruzgar, DUSME) * sicaklikPayi(t);
// Görüş mesafesi (m): log10(görüş) = −0,773·log10(akı) + 2,845
export const gorus = a => (a > 0 ? 10 ** (2.845 - 0.773 * Math.log10(a)) : Infinity);
export const havaGorus = h => gorus(aki(h.ruzgar, h.kar, h.taze, h.t));

export function gorusAdi(m) {
  return m < 50 ? 'Beyaz körlük' : m < 100 ? 'Çok tehlikeli' : m < 200 ? 'Tehlikeli' : m < 500 ? 'Zayıf' : m < 1000 ? 'Azalmış' : 'Açık';
}
// d metredeki koyu bir cismin kalan karşıtlığı (0–1); görüş mesafesinde %5'e iner, göz daha azını seçemez
export const karsitlik = (d, g) => (g === Infinity ? 1 : Math.pow(0.05, d / g));

// Hissedilen sıcaklık (Kanada ve ABD'nin ortak formülü)
export function hissedilen(t, ruzgar) {
  const v = kmh(ruzgar);
  if (v < 5) return t + (-1.59 + 0.1345 * t) / 5 * v;
  const k = v ** 0.16; return 13.12 + 0.6215 * t - 11.37 * k + 0.3965 * t * k;
}
// Açık tenin donma süresi; Kanada Çevre Bakanlığı'nın basamakları
export function donma(his, t) {
  his = Math.round(his);
  if (t > 0) return { sure: 'Donmaz', risk: 0, not: 'hava sıfırın üstünde' };
  if (his <= -55) return { sure: '2 dakikadan az', risk: 5, not: 'dışarı çıkma' };
  if (his <= -48) return { sure: '2–5 dakika', risk: 4, not: 'yüzünü tamamen kapat' };
  if (his <= -40) return { sure: '5–10 dakika', risk: 3, not: 'yüzünü kapat' };
  if (his <= -28) return { sure: '10–30 dakika', risk: 2, not: 'burnuna ve kulaklarına bak' };
  if (his <= -10) return { sure: 'Uzun sürede', risk: 1, not: 'kalın giyin, kuru kal' };
  return { sure: 'Risk düşük', risk: 0, not: 'üşütür ama kolay dondurmaz' };
}

// Durma mesafesi: tepki yolu + fren yolu
export const durma = (v, mu, tepki) => ({ tepki: v * tepki, fren: v * v / (2 * mu * G), toplam: v * tepki + v * v / (2 * mu * G) });
// d metre içinde durabilen en yüksek hız (m/s)
export function guvenliHiz(d, mu, tepki) { if (d === Infinity) return Infinity; const a = mu * G; return a * (Math.sqrt(tepki * tepki + 2 * d / a) - tepki); }
// Fren d metre kala başlarsa engele çarpma hızı (m/s); durabilirse 0
export const carpma = (v, mu, d) => Math.sqrt(Math.max(0, v * v - 2 * mu * G * d));
