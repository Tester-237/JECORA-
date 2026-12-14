const $ = id => document.getElementById(id);
let base = '';
let timer = null;

function loadIP() {
  let ip = '';
  try { ip = localStorage.getItem('jecora_ip') || ''; } catch (e) {}
  $('ip').value = ip;
  if (ip) connect(ip);
}

function connect(ip) {
  ip = ip.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!ip) return;
  base = 'http://' + ip;
  try { localStorage.setItem('jecora_ip', ip); } catch (e) {}
  clearInterval(timer);
  poll();
  wifiInfo();
  timer = setInterval(poll, 1500);
}

async function api(path, ms = 3000) {
  if (!base) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    const r = await fetch(base + path, { signal: ctrl.signal });
    clearTimeout(t);
    return await r.json();
  } catch (e) { return null; }
}

function render(s) {
  if (!s) {
    $('dot').className = 'dot';
    $('conn').textContent = base ? 'Terputus - cek IP / WiFi' : 'Belum terhubung';
    return;
  }
  $('dot').className = 'dot ok';
  $('conn').textContent = 'Terhubung ke ESP8266';
  $('ic').textContent = s.rain ? '🌧️' : '☀️';
  $('rs').textContent = s.rain ? 'Hujan Terdeteksi' : 'Tidak Hujan';
  $('raw').textContent = s.raw;
  $('bar').style.width = ((1023 - s.raw) / 1023 * 100) + '%';

  const auto = s.mode === 'auto';
  $('ma').className = auto ? 'on' : '';
  $('mm').className = auto ? '' : 'on';
  $('bo').disabled = $('bc').disabled = auto;
  $('bo').className = (!auto && !s.closed) ? 'on' : '';
  $('bc').className = (!auto && s.closed) ? 'on' : '';
  $('cv').textContent = s.closed ? 'TERTUTUP' : 'TERBUKA';
  $('hint').textContent = auto
    ? 'Penutup mengikuti sensor hujan secara otomatis.'
    : 'Kamu mengontrol penutup secara manual.';
}

const poll = async () => render(await api('/api/status'));
const act = async path => render(await api(path));

$('save').onclick = () => connect($('ip').value);
$('ma').onclick = () => act('/api/mode?m=auto');
$('mm').onclick = () => act('/api/mode?m=manual');
$('bo').onclick = () => act('/api/cover?s=open');
$('bc').onclick = () => act('/api/cover?s=close');


async function wifiInfo() {
  const w = await api('/api/wifi');
  $('wst').textContent = !w ? 'Belum terhubung ke ESP'
    : w.connecting ? 'Menyambung...'
    : w.connected ? 'Tersambung ke "' + w.ssid + '" (IP ' + w.ip + ')'
    : 'ESP belum tersambung ke WiFi router';
  return w;
}

$('scan').onclick = async () => {
  $('scan').disabled = true; $('wst').textContent = 'Memindai WiFi...';
  const list = await api('/api/wifi/scan', 12000);
  $('scan').disabled = false;
  if (!list) { $('wst').textContent = 'Scan gagal, cek koneksi ke ESP'; return; }
  list.sort((a, b) => b.rssi - a.rssi);
  $('wl').innerHTML = '';
  list.forEach(n => {
    const o = document.createElement('option');
    o.value = n.ssid; o.label = n.ssid + (n.open ? '' : ' 🔒') + ' (' + n.rssi + ' dBm)';
    $('wl').appendChild(o);
  });
  $('wst').textContent = list.length + ' WiFi ditemukan - ketuk kolom nama untuk memilih';
  $('ssid').focus();
};

$('wgo').onclick = async () => {
  const ssid = $('ssid').value.trim();
  if (!ssid) { $('wst').textContent = 'Isi nama WiFi dulu'; return; }
  const r = await api('/api/wifi/connect?ssid=' + encodeURIComponent(ssid) +
                      '&pass=' + encodeURIComponent($('wpass').value));
  if (!r) { $('wst').textContent = 'Gagal mengirim ke ESP'; return; }
  $('wst').textContent = 'Menyambung ke "' + ssid + '"...';
  let n = 0;
  const t = setInterval(async () => {
    n++;
    const w = await api('/api/wifi');
    if (w && !w.connecting) {
      clearInterval(t);
      if (w.connected && w.ssid === ssid) {
        $('wst').textContent = 'Berhasil! IP baru: ' + w.ip;
        $('ip').value = w.ip; connect(w.ip);
      } else {
        $('wst').textContent = 'Gagal tersambung (cek password). ESP kembali ke WiFi sebelumnya.';
      }
    } else if (n > 12) {
      clearInterval(t);
      $('wst').textContent = 'Koneksi terputus karena pindah WiFi. Cari IP baru di Serial Monitor, atau sambungkan HP ke WiFi "JECORA" lalu pakai IP 192.168.4.1.';
    }
  }, 2000);
};

setInterval(() => { if (base) wifiInfo(); }, 10000);
loadIP();
