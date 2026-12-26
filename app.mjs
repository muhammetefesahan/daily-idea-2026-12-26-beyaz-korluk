import { G, SINIR, YOLLAR, kmh, ms, aki, gorus, havaGorus, gorusAdi, karsitlik, hissedilen, donma, durma, guvenliHiz, carpma } from './core.mjs';

const $ = id => document.getElementById(id);
const say = (n, k = 0) => n.toLocaleString('tr-TR', { minimumFractionDigits: k, maximumFractionDigits: k }).replace('-', '−');
// ad: rüzgâr km/sa, kar cm/saat, sıcaklık, yerde taze kar, zemin
const HAZIR = { '🌨️ Lapa lapa': [4, 3, -1, false, 'kar'], '💨 Yer tipisi': [60, 0, -10, true, 'kar'], '❄️ Tipi': [55, 2, -6, true, 'kar'], '⚪ Beyaz körlük': [85, 3, -12, true, 'buz'] };
const HAMLE = 1.4;
let h, sur = null;

const metre = g => (g > SINIR ? '3 km+' : g >= 1000 ? `${say(g / 1000, 1)} km` : `${say(g)} m`);
const hava = () => ({ ruzgar: ms(+$('ruzgar').value), kar: +$('kar').value, t: +$('sicak').value, taze: $('taze').checked });
const mu = () => YOLLAR[$('zemin').value][1];

function yaz() {
  h = hava(); const g = havaGorus(h), yagmur = h.t >= 2 && h.kar > 0, v = +$('hiz').value, tepki = +$('tepki').value;
  $('ruzgarY').textContent = `${$('ruzgar').value} km/sa`; $('karY').textContent = h.kar ? `${say(h.kar, h.kar % 1 ? 1 : 0)} cm/saat` : 'yağmıyor';
  $('sicakY').textContent = `${say(h.t)} °C`; $('tepkiY').textContent = `${say(tepki, 1)} sn`; $('hizY').textContent = `${v} km/sa`; $('kamyonY').textContent = `${$('kamyon').value} m ileride`;
  // görüş
  $('gorus').textContent = yagmur ? '?' : metre(g); $('gorusAd').textContent = yagmur ? 'Yağmur' : gorusAdi(g);
  const gh = havaGorus({ ...h, ruzgar: h.ruzgar * HAMLE });
  $('gorusNot').textContent = yagmur ? 'bu sıcaklıkta kar yağmura döner; bu hesap yağmuru bilmiyor' : g > SINIR ? 'görüş; kar bunu kısıtlamıyor' : `görüş · ani esintide ${metre(gh)}`;
  // hız
  const d = $('dar').checked ? g / 2 : g, gv = Math.floor(kmh(guvenliHiz(d, mu(), tepki))), serbest = gv > 130;
  $('guvenli').textContent = yagmur ? '?' : g < 50 ? 'Yola çıkma' : serbest ? 'Sınır yok' : `${gv} km/sa`;
  $('guvenliNot').textContent = yagmur ? 'yağmurda görüşü hesaplamıyorum' : g < 50 ? `yoldaysan güvenli bir yerde dur; kâğıt üstünde sınır ${gv} km/sa` : serbest ? 'görüş hızını kısıtlamıyor; trafik sınırına uy' : 'en çok bu hızda gördüğün yere kadar durursun';
  const du = durma(ms(v), mu(), tepki), en = Math.max(du.toplam, Math.min(d, du.toplam * 1.6)) * 1.04;
  $('serit').innerHTML = `<i class="tp" style="width:${du.tepki / en * 100}%"></i><i class="fr" style="width:${du.fren / en * 100}%"></i>${d < en ? `<u style="left:${d / en * 100}%"></u>` : ''}`;
  const kalan = d - du.tepki, cv = Math.round(kmh(carpma(ms(v), mu(), Math.max(0, kalan))));
  $('hizNot').innerHTML = `Bu hızda durmak için <b>${say(du.toplam)} m</b> gerekiyor: ${say(du.tepki)} m frene basana kadar, ${say(du.fren)} m frenle. ` + (yagmur ? '' : d === Infinity || du.toplam <= d ? 'Gördüğün yere kadar durabiliyorsun.' : `Görebildiğin yer ${say(d)} m; orada bir araç dursa ona <b>${cv} km/sa</b> hızla çarparsın.`);
  // soğuk
  const his = hissedilen(h.t, h.ruzgar), don = donma(his, h.t);
  $('soguk').innerHTML = [[`${say(his)}°`, 'hissedilen'], [don.sure, 'açık ten donar'], [`${say(his - h.t)}°`, 'rüzgârın payı']].map(([a, b], i) => `<div><b>${a}</b><span>${i === 1 ? (don.risk ? b + '; ' : '') + don.not : b}</span></div>`).join('');
  for (const b of $('hazir').children) { const [r, k, t, z, y] = HAZIR[b.dataset.ad]; b.setAttribute('aria-pressed', r === +$('ruzgar').value && k === h.kar && t === h.t && z === h.taze && y === $('zemin').value); }
  if (!sur) $('sonuc').textContent = 'Aşağıdaki çubukla kamyonu uzaklaştır, karın içinde nerede kaybolduğunu gör.', $('sonuc').className = 'sonuc';
  egri(g); ciz();
}

// ---------- Rüzgâr–görüş eğrisi (dikey eksen katlı) ----------
function egri(g) {
  const X = v => 52 + v / 120 * 492, Y = m => 248 - Math.log10(Math.max(10, Math.min(SINIR, m)) / 10) / Math.log10(300) * 226;
  const yol = kar => { let s = ''; for (let v = 0; v <= 120; v += 2) { const m = gorus(aki(ms(v), kar, h.taze, h.t)); s += `${v ? 'L' : 'M'}${X(v).toFixed(1)},${Y(m).toFixed(1)}`; } return s; };
  $('egri').innerHTML = [[10, '10 m'], [30, '30 m'], [100, '100 m'], [300, '300 m'], [1000, '1 km'], [3000, '3 km']].map(([m, a]) => `<line x1="52" x2="544" y1="${Y(m)}" y2="${Y(m)}" stroke="#3a1a1e"/><text x="46" y="${Y(m) + 4}" text-anchor="end">${a}</text>`).join('')
    + [0, 30, 60, 90, 120].map(v => `<text x="${X(v)}" y="266" text-anchor="middle">${v}</text>`).join('') + '<text x="298" y="284" text-anchor="middle">rüzgâr (km/sa)</text>'
    + `<rect x="52" y="${Y(50)}" width="492" height="${Y(10) - Y(50)}" fill="#fff1d2" opacity=".07"/><text x="60" y="${Y(10) - 8}">beyaz körlük: 50 m altı</text>`
    + `<path d="${yol(h.kar)}" fill="none" stroke="#ffcf3a" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(kmh(h.ruzgar))}" cy="${Y(g)}" r="7" fill="#ffcf3a" stroke="#0d0709" stroke-width="2"/>`;
  let esik = null; for (let v = 0; v <= 200 && esik === null; v++) if (havaGorus({ ...h, ruzgar: ms(v) }) < 50) esik = v;
  $('egriNot').textContent = esik === null || esik > 120 ? 'Bu havada rüzgâr 120 km/sa hıza çıksa da görüş 50 metrenin altına inmiyor.' : `Bu havada görüş, ${esik} km/sa rüzgârda 50 metrenin altına iniyor. ${h.kar ? '' : 'Gökten hiç kar yağmıyor; hepsi yerden savrulan kar.'}`;
}

// ---------- Sürücünün gözünden yol ----------
const c = $('tuval').getContext('2d'), W = 960, H = 600, UFUK = 262, F = 760, SIS = [207, 214, 221];
const karis = (renk, k) => `rgb(${renk.map((r, i) => Math.round(SIS[i] + (r - SIS[i]) * k)).join()})`;
const tane = Array.from({ length: 420 }, () => ({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7 }));
let gecen = 0, zaman = 0;
const tekduze = matchMedia('(prefers-reduced-motion: reduce)').matches;

function ciz() {
  const g = havaGorus(h), k = d => karsitlik(d, g), P = (x, y, d) => [W / 2 + x * F / d, UFUK - (y - 1.2) * F / d];
  const uzak = sur ? sur.d : +$('kamyon').value;
  c.fillStyle = `rgb(${SIS.join()})`; c.fillRect(0, 0, W, H);
  if (g > SINIR) { const s = c.createLinearGradient(0, 0, 0, UFUK); s.addColorStop(0, '#9fb6cc'); s.addColorStop(1, '#cfd6dd'); c.fillStyle = s; c.fillRect(0, 0, W, UFUK); }
  // zemin ve yol: uzaktan yakına ince şeritler
  const YOL = { kuru: [70, 72, 78], islak: [52, 56, 64], kar: [168, 176, 186], buz: [140, 160, 178] }[$('zemin').value];
  for (let y = UFUK + 1; y < H; y += 2) {
    const d = 1.2 * F / (y - UFUK), a = k(d);
    c.fillStyle = karis([238, 242, 246], a); c.fillRect(0, y, W, 2);
    const [x1] = P(-5.5, 0, d), [x2] = P(3.5, 0, d); c.fillStyle = karis(YOL, a); c.fillRect(x1, y, x2 - x1, 2);
    if ((d + gecen) % 12 < 4) { const [m1] = P(-1.1, 0, d), [m2] = P(-0.95, 0, d); c.fillStyle = karis([250, 250, 250], a); c.fillRect(m1, y, m2 - m1, 2); }
  }
  // cisimler: 25 metrede bir kar direği ve kamyon, uzaktan yakına
  const cisim = []; for (let d = 25 - gecen % 25; d < Math.min(600, g * 1.2); d += 25) if (d > 3) cisim.push([d, 'direk']);
  if (uzak > 1.5) cisim.push([uzak, 'kamyon']); cisim.sort((a, b) => b[0] - a[0]);
  for (const [d, tur] of cisim) {
    const a = k(d), kutu = (x, y, w, b, renk) => { const [sx, sy] = P(x, y + b, d); c.fillStyle = karis(renk, a); c.fillRect(sx, sy, w * F / d, b * F / d); };
    if (tur === 'direk') for (const x of [-6.6, 4.4]) for (let i = 0; i < 5; i++) kutu(x, i * 0.5, 0.14, 0.5, i % 2 ? [250, 250, 250] : [200, 40, 30]);
    else { kutu(-0.05, 0.9, 2.5, 2.7, [120, 38, 34]); kutu(0.05, 1, 1.12, 2.45, [150, 50, 44]); kutu(1.23, 1, 1.12, 2.45, [150, 50, 44]); kutu(-0.05, 0.6, 2.5, 0.3, [40, 34, 38]); kutu(0.1, 0, 0.5, 0.75, [26, 24, 28]); kutu(1.8, 0, 0.5, 0.75, [26, 24, 28]); kutu(0, 0.65, 0.35, 0.2, [230, 30, 24]); kutu(2.05, 0.65, 0.35, 0.2, [230, 30, 24]); }
  }
  // uçuşan taneler
  const akis = aki(h.ruzgar, h.kar, h.taze, h.t), n = Math.min(tane.length, Math.round(90 * Math.log10(1 + akis * 12))), iz = h.ruzgar * 1.5;
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round';
  for (let i = 0; i < n; i++) { const t = tane[i], x = ((t.x + zaman * h.ruzgar * 0.045 * t.z) % 1.1) * W, y = ((t.y + zaman * (0.1 + 0.004 * h.ruzgar) * t.z) % 1.05) * H; c.lineWidth = 1 + 2.4 * t.z; c.beginPath(); c.moveTo(x, y); c.lineTo(x - iz * t.z - 0.1, y - 2 * t.z); c.stroke(); }
  $('etiket').textContent = sur ? `${Math.round(kmh(sur.v))} km/sa` : uzak > g ? `Kamyon ${uzak} m ileride: görünmüyor` : `Kamyon ${uzak} m ileride`;
}

// ---------- Sürüş denemesi ----------
function basla() {
  const v = ms(+$('hiz').value), g = Math.min(havaGorus(h), 400);
  sur = { v, d: g * 1.15 + v * (1.5 + Math.random() * 3.5), fren: null, bas: v, g: havaGorus(h) };
  kilit(true); $('sonuc').className = 'sonuc'; $('sonuc').textContent = 'Gidiyorsun… Kamyonu görünce fren yap!';
}
function kilit(k) { $('basla').hidden = k; $('fren').hidden = !k; $('kamyonL').hidden = k; for (const e of document.querySelectorAll('.sag input, .sag select, .sag button')) e.disabled = k; }
function fren() { if (sur && sur.fren === null) { sur.fren = sur.d; $('sonuc').textContent = 'Fren!'; } }
function bitir(carpti) {
  const s = sur, hiz = Math.round(kmh(s.v)), gor = s.g > 400 ? null : s.g;
  $('kamyon').value = Math.max(10, Math.round(s.d / 5) * 5);
  const erken = s.fren !== null && gor && s.fren > gor;
  let y;
  if (carpti) y = s.fren === null ? `<b>Çarptın.</b> Frene hiç basmadın; hızın ${hiz} km/sa idi.` : `<b>Çarptın.</b> Kamyona ${say(s.fren)} m kala fren yaptın ama ${hiz} km/sa hızla vurdun.`;
  else y = `<b>Durdun!</b> Kamyona ${say(s.d, s.d < 10 ? 1 : 0)} m kaldı. Frene ${say(s.fren)} m kala bastın.`;
  if (erken) y += ' Kamyon daha görünmüyordu; erken bastın.';
  else if (gor && s.fren !== null) y += ` Kamyon görünür olduktan ${say((gor - s.fren) / s.bas, 1)} sn sonra bastın.`;
  sur = null; kilit(false); yaz(); $('sonuc').innerHTML = y; $('sonuc').className = 'sonuc ' + (carpti ? 'kotu' : 'iyi'); $('basla').textContent = '🔁 Yeniden dene';
}
function ilerle(dt) {
  const s = sur; if (!s) return;
  const yol = s.fren === null ? s.v * dt : Math.min(s.v * dt, s.v * s.v / (2 * mu() * G));
  if (yol >= s.d) { if (s.fren !== null) s.v = carpma(s.v, mu(), s.d); s.d = 0; return bitir(true); }
  if (s.fren !== null) s.v = Math.max(0, s.v - mu() * G * dt);
  s.d -= yol; gecen += yol;
  if (s.v === 0) bitir(false);
}
let son = 0;
function kare(t) {
  const dt = Math.min(0.1, (t - son) / 1000 || 0); son = t;
  if (!tekduze) zaman += dt;
  if (sur) for (let i = 0; i < 5 && sur; i++) ilerle(dt / 5);
  if (sur || !tekduze) ciz();
  requestAnimationFrame(kare);
}

// ---------- Düğmeler ----------
for (const [k, [ad]] of Object.entries(YOLLAR)) $('zemin').add(new Option(ad, k));
function sec(ad) { const [r, k, t, z, y] = HAZIR[ad]; $('ruzgar').value = r; $('kar').value = k; $('sicak').value = t; $('taze').checked = z; $('zemin').value = y; yaz(); }
for (const ad of Object.keys(HAZIR)) { const b = document.createElement('button'); b.className = 'ikinci'; b.textContent = ad; b.dataset.ad = ad; b.addEventListener('click', () => sec(ad)); $('hazir').append(b); }
for (const id of ['ruzgar', 'kar', 'sicak', 'taze', 'zemin', 'tepki', 'hiz', 'dar', 'kamyon']) $(id).addEventListener('input', yaz);
$('basla').addEventListener('click', () => { basla(); $('fren').focus({ preventScroll: true }); $('tuval').scrollIntoView({ block: 'nearest' }); });
$('fren').addEventListener('pointerdown', fren); $('fren').addEventListener('click', fren);
addEventListener('keydown', e => { if (sur && e.code === 'Space') { e.preventDefault(); fren(); } });

sec('❄️ Tipi'); requestAnimationFrame(kare);
