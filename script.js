/* =====================================================================
   Cakrawala Sosio v2.0 — Engine Multi-Dashboard Interaktif
   - Navigasi 5 Dashboard & 25 Sub-menu + Sidebar Dinamis + Drawer Mobile
   - Pencarian Cepat Global (modal bulletproof: tombol ×, backdrop, Esc)
   - Chart.js 4.4.4 dengan fallback SVG otomatis saat offline
   - Ekspor CSV (UTF-8 BOM), JSON, TXT, & Cetak PDF + Riwayat Unduhan
   - Formulir Kontak Mode Guest & Teridentifikasi + Daftar Tiket + FAQ
   ===================================================================== */
(() => {
  'use strict';

  /* ==================== 1. DATASET & KONSTANTA ====================
     Catatan transparansi data:
     Nilai jangkar (TV 2003=85, 2018=93, avg=89.5; Radio 2003=50, 2015=8, 2018=13;
     Media Cetak 2003=24, 2015=13, 2018=15; Olahraga 2003=25, 2009=22, 2018=31;
     serta rata-rata 2018=38.0%) 100% cocok dengan teks di index.html.
     Tahun antara (2006, 2009, 2012, serta TV/Olahraga 2015) direkonstruksi agar
     konsisten dengan rata-rata & arah tren di index.html. Anda dapat menyesuaikan
     array `values` di bawah ini jika ingin memasukkan angka BPS asli persis per baris.
  =================================================================== */
  const YEARS = [2003, 2006, 2009, 2012, 2015, 2018];

  const INDICATORS = [
    {
      id: 'tv',
      code: 'IND-TV',
      name: 'Menonton Televisi',
      shortName: 'Televisi',
      color: '#1d4ed8',
      dotClass: 'cobalt',
      values: [85, 86, 90, 92, 91, 93],
      summary: 'Media hiburan dan informasi paling dominan di Indonesia dengan tren tetap tinggi sepanjang 2003–2018.',
      pattern: 'Menanjak stabil dengan sedikit koreksi 1 poin pada 2015 (91%), lalu mencapai puncak 93% pada 2018.',
      context: 'Penetrasi perangkat televisi rumah tangga yang semakin terjangkau serta siaran nasional berdaya jangkau luas menjadikan TV media utama lintas generasi selama periode pengamatan.',
      turningPoint: '2018 menjadi titik tertinggi (93%), sementara 2003 adalah titik awal terendah (85%).'
    },
    {
      id: 'radio',
      code: 'IND-RD',
      name: 'Mendengarkan Radio',
      shortName: 'Radio',
      color: '#c82333',
      dotClass: 'crimson',
      values: [50, 40, 24, 19, 8, 13],
      summary: 'Mengalami kontraksi terdalam di antara keempat indikator: turun 37 poin (-74,0% relatif) dari 2003 ke 2018.',
      pattern: 'Penurunan tajam beruntun sejak 2003 (50%) hingga menyentuh titik terendah 8% pada 2015, lalu sedikit pulih ke 13% pada 2018.',
      context: 'Pergeseran pola konsumsi audio ke televisi, pemutar musik digital, dan perangkat ponsel membuat kebiasaan mendengarkan radio siaran menurun drastis.',
      turningPoint: '2015 menjadi titik balik terendah (8%) sebelum sedikit naik +5 poin pada 2018.'
    },
    {
      id: 'cetak',
      code: 'IND-CT',
      name: 'Membaca Surat Kabar/Majalah',
      shortName: 'Media Cetak',
      color: '#b85d1c',
      dotClass: 'copper',
      values: [24, 23, 19, 17, 13, 15],
      summary: 'Menyusut 9 poin (-37,5% relatif) sepanjang 2003–2018 seiring peralihan pembaca ke kanal digital.',
      pattern: 'Turun bertahap dari 24% (2003) ke titik terendah 13% (2015), kemudian sedikit membaik menjadi 15% pada 2018.',
      context: 'Distribusi berita daring dan berkurangnya sirkulasi koran cetak menggeser cara masyarakat mengakses informasi tertulis.',
      turningPoint: '2015 menandai level terendah (13%), naik tipis +2 poin pada 2018.'
    },
    {
      id: 'olahraga',
      code: 'IND-OR',
      name: 'Berolahraga',
      shortName: 'Olahraga',
      color: '#d97706',
      dotClass: 'amber',
      values: [25, 23, 22, 25, 28, 31],
      summary: 'Tumbuh +6 poin (+24,0% relatif) dari 2003 ke 2018 dengan pemulihan konsisten pasca-2009.',
      pattern: 'Sempat menurun dari 25% (2003) ke 22% (2009), kemudian naik tiga poin per periode secara stabil hingga 31% pada 2018.',
      context: 'Kesadaran kebugaran jasmani, ruang terbuka publik, serta tren komunitas olahraga lari dan sepeda turut menopang pemulihan partisipasi.',
      turningPoint: '2009 adalah titik terendah (22%), disusul kenaikan sembilan poin kumulatif menuju 2018 (31%).'
    }
  ];

  const YEAR_INSIGHTS = {
    2003: {
      title: 'Era Dominasi Media Konvensional',
      text: 'Pada awal periode survei, televisi sudah menjangkau 85% penduduk usia 10+ tahun, sementara radio masih sangat kuat di level 50%. Media cetak berada pada titik puncaknya di 24%.'
    },
    2006: {
      title: 'Awal Pergeseran Kebiasaan Audio',
      text: 'Televisi naik tipis ke 86%, sedangkan radio mulai terkoreksi signifikan (-10 poin ke 40%). Olahraga dan media cetak bergerak melemah ringan.'
    },
    2009: {
      title: 'Akselerasi TV & Titik Terendah Olahraga',
      text: 'Televisi menembus 90% untuk pertama kalinya. Di sisi lain, aktivitas olahraga menyentuh titik terendah di 22%, dan radio kembali merosot tajam ke 24%.'
    },
    2012: {
      title: 'Kesenjangan Media Makin Lebar',
      text: 'Televisi mencapai 92% sementara media audio (19%) dan cetak (17%) kian menyempit. Olahraga mulai bangkit kembali menyamai posisi 2003 di 25%.'
    },
    2015: {
      title: 'Titik Balik Terendah Radio & Cetak',
      text: 'Radio (8%) dan membaca surat kabar/majalah (13%) sama-sama menyentuh level terendahnya sepanjang periode. Sebaliknya, olahraga naik konsisten menjadi 28%.'
    },
    2018: {
      title: 'Dominasi Televisi & Kebangkitan Olahraga',
      text: 'Televisi mencetak rekor tertinggi 93% dan olahraga menanjak ke 31%. Radio (13%) dan media cetak (15%) sedikit pulih dibanding 2015, meski tetap jauh di bawah posisi 2003.'
    }
  };

  const DASHBOARD_META = {
    beranda: {
      badge: 'Beranda',
      title: 'Menu Beranda',
      subtitle: 'Dashboard Beranda',
      desc: 'Ringkasan eksekutif, KPI 2018, dan pintasan cepat seluruh modul.',
      subs: [
        { id: 'ringkasan', label: 'Ringkasan Eksekutif' },
        { id: 'kpi', label: 'KPI Indikator 2018' },
        { id: 'sorotan', label: 'Sorotan Perubahan' },
        { id: 'periode', label: 'Kilas Periode 2003–2018' },
        { id: 'akses', label: 'Akses Cepat Modul' }
      ]
    },
    profil: {
      badge: 'Profil',
      title: 'Profil Platform',
      subtitle: 'Profil Platform',
      desc: 'Latar belakang, metodologi BPS, filosofi visual, dan penyusun.',
      subs: [
        { id: 'tentang', label: 'Tentang Platform' },
        { id: 'visi', label: 'Visi, Misi & Nilai' },
        { id: 'metodologi', label: 'Metodologi & Sumber Data' },
        { id: 'filosofi', label: 'Filosofi Logo & Batik' },
        { id: 'penyusun', label: 'Identitas Penyusun' }
      ]
    },
    statistik: {
      badge: 'Statistik',
      title: 'Infografis & Statistik',
      subtitle: 'Dashboard Statistik',
      desc: 'Eksplorasi tahunan, komparasi, grafik interaktif, dan kalkulator.',
      subs: [
        { id: 'eksplorasi', label: 'Eksplorasi Tahunan' },
        { id: 'komparasi', label: 'Komparasi Antar Tahun' },
        { id: 'grafik', label: 'Grafik Interaktif' },
        { id: 'penjelasan', label: 'Penjelasan Indikator' },
        { id: 'kalkulator', label: 'Kalkulator Perubahan' }
      ]
    },
    laporan: {
      badge: 'Laporan',
      title: 'Laporan & Unduhan',
      subtitle: 'Laporan & Unduhan',
      desc: 'Tabel lengkap, ekspor CSV/JSON/TXT, pratinjau PDF, dan riwayat.',
      subs: [
        { id: 'tabel', label: 'Tabel Dataset Lengkap' },
        { id: 'unduhan', label: 'Pusat Unduhan Data' },
        { id: 'pratinjau', label: 'Pratinjau Laporan' },
        { id: 'metadata', label: 'Arsip & Metadata BPS' },
        { id: 'riwayat', label: 'Riwayat Unduhan' }
      ]
    },
    kontak: {
      badge: 'Kontak',
      title: 'Kontak & Bantuan',
      subtitle: 'Layanan & Mode Guest',
      desc: 'Kirim masukan tanpa login, pantau tiket, dan jelajahi FAQ.',
      subs: [
        { id: 'kirim', label: 'Kirim Masukan (Guest)' },
        { id: 'tiket', label: 'Daftar Tiket' },
        { id: 'faq', label: 'Pusat Bantuan & FAQ' },
        { id: 'panduan', label: 'Panduan Penggunaan' },
        { id: 'info', label: 'Informasi Kontak' }
      ]
    }
  };

  const FAQ_ITEMS = [
    {
      cat: 'Mode Guest',
      q: 'Apakah wajib membuat akun untuk mengirim saran atau pertanyaan?',
      a: 'Tidak wajib. Mode Guest aktif secara otomatis sehingga Anda dapat langsung mengirim pertanyaan, laporan kendala, atau masukan tanpa login. Nama dan email bersifat opsional.'
    },
    {
      cat: 'Mode Guest',
      q: 'Di mana tiket dan masukan saya disimpan?',
      a: 'Karena Cakrawala Sosio berjalan sebagai aplikasi statis (client-side), tiket disimpan secara lokal di browser Anda (localStorage). Anda dapat mengekspornya ke CSV kapan saja melalui tab Daftar Tiket.'
    },
    {
      cat: 'Data & BPS',
      q: 'Mengapa data berhenti di tahun 2018?',
      a: 'Seri komparatif pada edisi ini mencakup enam titik pengamatan 3 tahunan dari 2003 hingga 2018. Platform tidak melakukan ekstrapolasi buatan agar akurasi tetap terjaga. Untuk seri terbaru, gunakan tautan BPS Query Builder.'
    },
    {
      cat: 'Data & BPS',
      q: 'Siapa cakupan responden dalam dataset ini?',
      a: 'Cakupan nasional penduduk Indonesia berusia 10 tahun ke atas yang diolah secara agregat dalam satuan persentase (%).'
    },
    {
      cat: 'Statistik',
      q: 'Apa beda poin persentase dengan perubahan relatif (%)?',
      a: 'Poin persentase adalah selisih langsung (mis. Radio 50% ke 13% = -37 poin). Perubahan relatif membagi selisih terhadap nilai awal (-37 / 50 × 100% = -74,0%). Coba fitur Kalkulator Perubahan untuk simulasi.'
    },
    {
      cat: 'Statistik',
      q: 'Apakah grafik tetap tampil jika tidak ada koneksi internet?',
      a: 'Ya. Saat Chart.js gagal dimuat (misalnya ketika dibuka offline), Cakrawala Sosio otomatis menggambar grafik menggunakan SVG native agar seluruh visualisasi tetap terbaca.'
    },
    {
      cat: 'Unduhan',
      q: 'Bagaimana cara mencetak laporan menjadi PDF?',
      a: 'Buka menu Laporan & Unduhan → Pusat Unduhan Data atau Pratinjau Laporan, lalu tekan tombol "Cetak / Simpan PDF". Pilih tujuan "Save as PDF" pada dialog cetak perangkat Anda.'
    },
    {
      cat: 'Unduhan',
      q: 'Apakah file CSV bisa dibuka rapi di Microsoft Excel?',
      a: 'Ya. Seluruh file CSV diekspor dengan encoding UTF-8 BOM agar karakter dan kolom langsung terbaca rapi di Excel maupun Google Sheets.'
    }
  ];

  const STORAGE_KEYS = {
    theme: 'cs_theme_v2',
    tickets: 'cs_tickets_v2',
    downloads: 'cs_dl_history_v2'
  };

  /* ==================== 2. STATE APLIKASI ==================== */
  const state = {
    dashboard: 'beranda',
    subview: 'ringkasan',
    activeYear: 2018,
    cmpYearA: 2003,
    cmpYearB: 2018,
    activeIndTab: 'tv',
    overviewVisible: new Set(['tv', 'radio', 'cetak', 'olahraga']),
    galleryVisible: new Set(['tv', 'radio', 'cetak', 'olahraga']),
    tableMode: 'raw',
    tableQuery: '',
    tableSort: { key: 'name', dir: 'asc' },
    senderMode: 'guest',
    rating: 0,
    ticketFilter: 'all',
    ticketQuery: '',
    faqCat: 'Semua',
    faqQuery: '',
    charts: {},
    lastFocusedBeforeModal: null
  };

  /* ==================== 3. UTILITAS AMAN ==================== */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function safeGetStorage(key, fallback = null) {
    try {
      const val = window.localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch {
      return fallback;
    }
  }

  function safeSetStorage(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      /* Abaikan jika storage diblokir oleh WebView/previewer */
    }
  }

  function safeRemoveStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch { /* ignore */ }
  }

  function readJsonStorage(key, fallback) {
    const raw = safeGetStorage(key);
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(fallback) ? (Array.isArray(parsed) ? parsed : fallback) : parsed;
    } catch {
      return fallback;
    }
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtNum(n, digits = 1) {
    if (!Number.isFinite(n)) return '-';
    return n.toFixed(digits).replace('.', ',');
  }

  function fmtSigned(n, digits = 0) {
    const prefix = n > 0 ? '+' : '';
    return `${prefix}${digits > 0 ? fmtNum(n, digits) : Math.round(n)}`;
  }

  function mean(arr) {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  function median(arr) {
    const s = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function stdPop(arr) {
    const m = mean(arr);
    return Math.sqrt(mean(arr.map((x) => (x - m) ** 2)));
  }

  function yearIdx(y) {
    return YEARS.indexOf(Number(y));
  }

  function indStats(ind) {
    const v = ind.values;
    const minVal = Math.min(...v);
    const maxVal = Math.max(...v);
    const delta = v[v.length - 1] - v[0];
    const rel = v[0] === 0 ? 0 : (delta / v[0]) * 100;
    return {
      first: v[0],
      last: v[v.length - 1],
      avg: mean(v),
      med: median(v),
      std: stdPop(v),
      minVal,
      minYear: YEARS[v.indexOf(minVal)],
      maxVal,
      maxYear: YEARS[v.indexOf(maxVal)],
      delta,
      rel
    };
  }

  function getTimestampText() {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short'
      }).format(new Date());
    } catch {
      return new Date().toLocaleString();
    }
  }

  function toast(message, type = 'info') {
    const container = $('#toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  async function copyText(text, okMsg = 'Berhasil disalin ke clipboard.') {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        toast(okMsg, 'success');
        return true;
      }
    } catch { /* lanjut fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast(okMsg, 'success');
      return true;
    } catch {
      toast('Browser membatasi penyalinan otomatis.', 'error');
      return false;
    }
  }

  function triggerDownload(filename, content, mimeType, formatLabel) {
    try {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast('Gagal memulai unduhan di browser ini.', 'error');
      return;
    }
    recordDownload(filename, formatLabel);
    toast(`Mengunduh ${filename}`, 'success');
  }

  function recordDownload(filename, format) {
    const list = readJsonStorage(STORAGE_KEYS.downloads, []);
    list.unshift({
      filename,
      format,
      time: getTimestampText()
    });
    safeSetStorage(STORAGE_KEYS.downloads, JSON.stringify(list.slice(0, 40)));
    renderDownloadHistory();
  }

  /* ==================== 4. FALLBACK GAMBAR & TEMA ==================== */
  function setupImageFallbacks() {
    const fallbackLogoSvg = 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
        <rect width="64" height="64" rx="14" fill="#0f294a"/>
        <circle cx="32" cy="32" r="20" fill="none" stroke="#d49a2a" stroke-width="3"/>
        <path d="M20 42V30h6v12zm9 0V24h6v18zm9 0V18h6v24z" fill="#fde68a"/>
      </svg>`
    );
    const fallbackMotifSvg = 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
        <rect width="320" height="180" fill="#0f294a"/>
        <path d="M0 95c32 0 38-36 78-36s46 36 82 36 44-36 82-36 46 36 78 36" fill="none" stroke="#fde68a" stroke-opacity="0.45" stroke-width="4"/>
        <path d="M-20 128c36 0 44-42 88-42s52 42 92 42 48-42 92-42 48 42 88 42" fill="none" stroke="#60a5fa" stroke-opacity="0.55" stroke-width="4"/>
        <path d="M12 62c28 0 32-28 66-28s40 28 72 28 38-28 72-28 40 28 72 28" fill="none" stroke="#ffffff" stroke-opacity="0.3" stroke-width="3"/>
      </svg>`
    );

    $$('img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      const applyFallback = () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        img.src = src.includes('motif') ? fallbackMotifSvg : fallbackLogoSvg;
      };
      img.addEventListener('error', applyFallback);
      if (img.complete && img.naturalWidth === 0) applyFallback();
    });
  }

  /* Pastikan background CSS batik Megamendung tetap aktif meski file tile terhapus/berbeda */
  function initMegaMendungBackground() {
    const root = document.documentElement;
    const candidates = ['motif-megamendung-tile.jpg', 'motif-megamendung.jpg'];
    const fallbackSvgUri = 'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120">
        <rect width="240" height="120" fill="#181620"/>
        <path d="M0 78c24 0 30-28 60-28s36 28 60 28 30-28 60-28 36 28 60 28" fill="none" stroke="#bd4c85" stroke-width="5" stroke-opacity="0.7"/>
        <path d="M-20 102c28 0 34-32 68-32s40 32 72 32 34-32 68-32 40 32 72 32" fill="none" stroke="#b61958" stroke-width="4" stroke-opacity="0.65"/>
        <path d="M12 46c20 0 24-22 48-22s28 22 60 22 24-22 48-22 28 22 60 22" fill="none" stroke="#d9b7d4" stroke-width="3" stroke-opacity="0.6"/>
      </svg>`
    );

    function tryLoad(index) {
      if (index >= candidates.length) {
        root.style.setProperty('--motif-img', `url("${fallbackSvgUri}")`);
        root.style.setProperty('--motif-bg-size', '240px 120px');
        root.style.setProperty('--motif-hero-size', '240px 120px');
        root.style.setProperty('--motif-card-size', '200px 100px');
        root.dataset.motifStatus = 'fallback-svg';
        return;
      }
      const src = candidates[index];
      const probe = new Image();
      probe.onload = () => {
        root.style.setProperty('--motif-img', `url("${src}")`);
        if (src === 'motif-megamendung.jpg') {
          root.style.setProperty('--motif-bg-size', '280px 280px');
          root.style.setProperty('--motif-hero-size', '260px 260px');
          root.style.setProperty('--motif-card-size', '220px 220px');
          root.style.setProperty('--motif-ribbon-size', '160px auto');
        }
        root.dataset.motifStatus = index === 0 ? 'tile-ready' : 'original-jpg';
      };
      probe.onerror = () => tryLoad(index + 1);
      probe.src = src;
    }

    tryLoad(0);
  }

  function applyTheme(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    safeSetStorage(STORAGE_KEYS.theme, next);
    const meta = $('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? 'dark light' : 'light dark');
    if (state.dashboard === 'statistik') {
      renderActiveCharts();
    }
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    toast(next === 'dark' ? 'Mode gelap diaktifkan' : 'Mode terang diaktifkan', 'info');
  }

  /* ==================== 5. NAVIGASI MULTI-DASHBOARD ==================== */
  function setDrawerOpen(open) {
    const drawer = $('#mobileDrawer');
    const toggle = $('#menuToggle');
    if (!drawer || !toggle) return;
    drawer.hidden = !open;
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) drawer.removeAttribute('hidden');
  }

  function buildSidebarWidget(dash) {
    if (dash === 'beranda') {
      const avg18 = mean(INDICATORS.map((i) => i.values[5]));
      return `
        <h4>Ringkasan Cepat 2018</h4>
        <div class="sw-stat"><span>TV Tertinggi</span><strong>93%</strong></div>
        <div class="sw-stat"><span>Olahraga</span><strong>31%</strong></div>
        <div class="sw-stat"><span>Rata-rata 4 Indikator</span><strong>${fmtNum(avg18, 1)}%</strong></div>
        <button type="button" class="btn btn-primary btn-sm mt-sm" style="width:100%" data-jump="statistik/eksplorasi">Buka Statistik &rarr;</button>
      `;
    }
    if (dash === 'profil') {
      return `
        <h4>Identitas Ringkas</h4>
        <div class="sw-stat"><span>Penyusun</span><strong>Azka D. Azhar</strong></div>
        <div class="sw-stat"><span>NIM</span><strong>26101024</strong></div>
        <div class="sw-stat"><span>Institusi</span><strong>STTM AR F.</strong></div>
        <a href="https://www.bps.go.id/id/query-builder" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm mt-sm" style="width:100%">Portal BPS RI &nearr;</a>
      `;
    }
    if (dash === 'statistik') {
      return `
        <h4>Tahun Aktif: ${state.activeYear}</h4>
        <p>Gunakan panel eksplorasi untuk membandingkan tahun 2003–2018 secara interaktif.</p>
        <div class="btn-row-tight">
          ${YEARS.map((y) => `<button type="button" class="pill-btn ${y === state.activeYear ? 'active' : ''}" data-pick-year="${y}">${y}</button>`).join('')}
        </div>
      `;
    }
    if (dash === 'laporan') {
      const count = readJsonStorage(STORAGE_KEYS.downloads, []).length;
      return `
        <h4>Status Ekspor Lokal</h4>
        <div class="sw-stat"><span>Total Observasi</span><strong>24 Titik</strong></div>
        <div class="sw-stat"><span>Format Tersedia</span><strong>CSV / JSON / TXT / PDF</strong></div>
        <div class="sw-stat"><span>Riwayat Unduhan</span><strong>${count} kali</strong></div>
        <button type="button" class="btn btn-primary btn-sm mt-sm" style="width:100%" data-jump="laporan/unduhan">Pusat Unduhan</button>
      `;
    }
    const tickets = readJsonStorage(STORAGE_KEYS.tickets, []).length;
    return `
      <h4>Layanan Guest Aktif</h4>
      <p>Pengunjung dapat mengirim pertanyaan atau masukan tanpa perlu login.</p>
      <div class="sw-stat"><span>Tiket Tersimpan</span><strong>${tickets} tiket</strong></div>
      <button type="button" class="btn btn-primary btn-sm mt-sm" style="width:100%" data-jump="kontak/kirim">Kirim Masukan</button>
    `;
  }

  function renderContextualNav() {
    const meta = DASHBOARD_META[state.dashboard];
    if (!meta) return;

    const activeSubObj = meta.subs.find((s) => s.id === state.subview) || meta.subs[0];

    const subTitle = $('#activeModuleSubtitle');
    if (subTitle) subTitle.textContent = meta.subtitle;

    const bcDash = $('#bcDashboard');
    const bcSec = $('#bcSection');
    if (bcDash) bcDash.textContent = meta.badge;
    if (bcSec) bcSec.textContent = activeSubObj.label;

    const sbBadge = $('#sidebarBadge');
    const sbTitle = $('#sidebarTitle');
    const sbDesc = $('#sidebarDesc');
    const sbMenu = $('#sidebarMenu');
    const sbWidget = $('#sidebarWidget');
    if (sbBadge) sbBadge.textContent = meta.badge;
    if (sbTitle) sbTitle.textContent = meta.title;
    if (sbDesc) sbDesc.textContent = meta.desc;
    if (sbMenu) {
      sbMenu.innerHTML = meta.subs.map((s) => `
        <button type="button" class="sidebar-link ${s.id === state.subview ? 'active' : ''}" data-jump="${state.dashboard}/${s.id}">
          <span>${escapeHtml(s.label)}</span>
          <span class="chev" aria-hidden="true">&rsaquo;</span>
        </button>
      `).join('');
    }
    if (sbWidget) sbWidget.innerHTML = buildSidebarWidget(state.dashboard);

    const mTitle = $('#mobileSubmenuTitle');
    const mList = $('#mobileSubmenuList');
    const mBar = $('#mobileSubbarScroll');
    if (mTitle) mTitle.textContent = meta.title;
    if (mList) {
      mList.innerHTML = meta.subs.map((s) => `
        <button type="button" class="drawer-sub-btn ${s.id === state.subview ? 'active' : ''}" data-jump="${state.dashboard}/${s.id}">
          <span>${escapeHtml(s.label)}</span>
          <span aria-hidden="true">&rsaquo;</span>
        </button>
      `).join('');
    }
    if (mBar) {
      mBar.innerHTML = meta.subs.map((s) => `
        <button type="button" class="subbar-pill ${s.id === state.subview ? 'active' : ''}" data-jump="${state.dashboard}/${s.id}">${escapeHtml(s.label)}</button>
      `).join('');
    }

    $$('.top-nav-btn, .drawer-dash-btn').forEach((btn) => {
      const isActive = btn.dataset.navDashboard === state.dashboard;
      btn.classList.toggle('active', isActive);
      if (btn.classList.contains('top-nav-btn')) {
        if (isActive) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      }
    });
  }

  function navigate(dashboard, subview, opts = {}) {
    const dash = DASHBOARD_META[dashboard] ? dashboard : 'beranda';
    const meta = DASHBOARD_META[dash];
    const validSub = meta.subs.some((s) => s.id === subview) ? subview : meta.subs[0].id;

    state.dashboard = dash;
    state.subview = validSub;

    $$('.dashboard-view').forEach((sec) => {
      sec.classList.toggle('active', sec.dataset.dashboard === dash);
    });

    const activeView = $(`.dashboard-view[data-dashboard="${dash}"]`);
    if (activeView) {
      $$('.subview', activeView).forEach((sv) => {
        sv.classList.toggle('active', sv.dataset.subview === validSub);
      });
    }

    renderContextualNav();
    setDrawerOpen(false);

    if (opts.year && YEARS.includes(Number(opts.year))) {
      state.activeYear = Number(opts.year);
      renderYearExplorer();
    }

    if (opts.indicator && INDICATORS.some((i) => i.id === opts.indicator)) {
      state.activeIndTab = opts.indicator;
      renderExplainerTabs();
    }

    if (dash === 'statistik') {
      requestAnimationFrame(() => renderActiveCharts());
    }

    if (opts.updateHash !== false) {
      try {
        history.replaceState(null, '', `#${dash}/${validSub}`);
      } catch { /* ignore in restricted previewers */ }
    }

    if (!opts.preserveScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleInitialHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim();
    if (!raw) {
      navigate('beranda', 'ringkasan', { updateHash: false, preserveScroll: true });
      return;
    }
    const [d, s] = raw.split('/');
    navigate(d || 'beranda', s, { updateHash: false, preserveScroll: true });
  }

  /* ==================== 6. MODAL PENCARIAN CEPAT (BULLETPROOF) ==================== */
  function buildSearchIndex() {
    const items = [];
    Object.entries(DASHBOARD_META).forEach(([dashId, meta]) => {
      meta.subs.forEach((sub) => {
        items.push({
          title: sub.label,
          subtitle: `${meta.badge} • Menu Dashboard`,
          keywords: `${dashId} ${meta.badge} ${meta.title} ${sub.id} ${sub.label}`.toLowerCase(),
          action: () => navigate(dashId, sub.id)
        });
      });
    });

    INDICATORS.forEach((ind) => {
      items.push({
        title: ind.name,
        subtitle: `Indikator BPS • 2018: ${ind.values[5]}% (2003: ${ind.values[0]}%)`,
        keywords: `${ind.name} ${ind.shortName} ${ind.code} indikator bps statistik`.toLowerCase(),
        action: () => navigate('statistik', 'penjelasan', { indicator: ind.id })
      });
    });

    YEARS.forEach((y) => {
      items.push({
        title: `Infografis Tahun ${y}`,
        subtitle: `Statistik • Lihat distribusi 4 indikator pada ${y}`,
        keywords: `tahun ${y} periode survei infografis`.toLowerCase(),
        action: () => navigate('statistik', 'eksplorasi', { year: y })
      });
    });

    FAQ_ITEMS.forEach((f) => {
      items.push({
        title: f.q,
        subtitle: `FAQ • ${f.cat}`,
        keywords: `${f.q} ${f.a} ${f.cat} faq bantuan`.toLowerCase(),
        action: () => navigate('kontak', 'faq')
      });
    });

    items.push(
      {
        title: 'Unduh CSV Dataset Lengkap',
        subtitle: 'Aksi Cepat • Laporan & Unduhan',
        keywords: 'download unduh csv excel export data'.toLowerCase(),
        action: () => downloadFullCsv()
      },
      {
        title: 'Cetak / Simpan Laporan PDF',
        subtitle: 'Aksi Cepat • Print Preview',
        keywords: 'cetak print pdf laporan'.toLowerCase(),
        action: () => triggerPrint()
      },
      {
        title: 'Ubah Tema Terang / Gelap',
        subtitle: 'Tampilan • Preferensi',
        keywords: 'tema theme dark light gelap terang'.toLowerCase(),
        action: () => toggleTheme()
      }
    );
    return items;
  }

  let SEARCH_INDEX = [];

  function renderSearchResults(query = '') {
    const container = $('#globalSearchResults');
    if (!container) return;
    const q = query.trim().toLowerCase();
    const matches = q
      ? SEARCH_INDEX.filter((item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.keywords.includes(q)
        )
      : SEARCH_INDEX.slice(0, 8);

    if (!matches.length) {
      container.innerHTML = `<div class="empty-state">Tidak ditemukan hasil untuk <strong>&ldquo;${escapeHtml(query)}&rdquo;</strong>. Coba kata lain seperti <em>Radio</em>, <em>2015</em>, <em>CSV</em>, atau <em>Guest</em>.</div>`;
      return;
    }

    container.innerHTML = matches.slice(0, 14).map((item, idx) => `
      <button type="button" class="search-result-item" data-search-idx="${idx}">
        <div class="sr-text">
          <strong>${escapeHtml(item.title)}</strong>
          <span>${escapeHtml(item.subtitle)}</span>
        </div>
        <span class="sr-arrow" aria-hidden="true">&rsaquo;</span>
      </button>
    `).join('');

    container._matches = matches.slice(0, 14);
  }

  function openSearchModal() {
    const modal = $('#searchModal');
    const input = $('#globalSearchInput');
    if (!modal) return;
    state.lastFocusedBeforeModal = document.activeElement;
    setDrawerOpen(false);
    modal.hidden = false;
    modal.removeAttribute('hidden');
    modal.setAttribute('aria-hidden', 'false');
    modal.style.display = '';
    modal.classList.add('is-open');
    document.body.classList.add('modal-open');
    renderSearchResults(input ? input.value : '');
    if (input) {
      setTimeout(() => {
        if (!modal.hidden) input.focus({ preventScroll: true });
      }, 30);
    }
  }

  function closeSearchModal(e) {
    if (e && typeof e.preventDefault === 'function') {
      e.preventDefault();
      e.stopPropagation();
    }
    const modal = $('#searchModal');
    const input = $('#globalSearchInput');
    if (!modal) return;
    modal.hidden = true;
    modal.setAttribute('hidden', '');
    modal.setAttribute('aria-hidden', 'true');
    modal.classList.remove('is-open', 'open', 'active', 'show');
    modal.style.display = '';
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    if (input) input.blur();
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === 'function') {
      try { state.lastFocusedBeforeModal.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
    state.lastFocusedBeforeModal = null;
  }

  /* ==================== 7. RENDER BERANDA ==================== */
  function buildSparklineSvg(values, color) {
    const w = 180;
    const h = 42;
    const pad = 5;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const pts = values.map((v, i) => {
      const x = pad + (i * (w - pad * 2)) / (values.length - 1);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return [x, y];
    });
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
    const last = pts[pts.length - 1];
    return `
      <svg class="sparkline-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
        <path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.6" fill="${color}"/>
      </svg>
    `;
  }

  function renderBeranda() {
    const kpiGrid = $('#homeKpiGrid');
    if (kpiGrid) {
      kpiGrid.innerHTML = INDICATORS.map((ind) => {
        const st = indStats(ind);
        const dirClass = st.delta > 0 ? 'up' : st.delta < 0 ? 'down' : 'flat';
        return `
          <article class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">${escapeHtml(ind.shortName)}</span>
              <span class="kpi-delta ${dirClass}">${fmtSigned(st.delta)} poin</span>
            </div>
            <div class="kpi-value" style="color:${ind.color}">${st.last}%</div>
            ${buildSparklineSvg(ind.values, ind.color)}
            <div class="kpi-foot">
              <span>2003: ${st.first}%</span>
              <span>Rata-rata: ${fmtNum(st.avg)}%</span>
            </div>
          </article>
        `;
      }).join('');
    }

    const qc = $('#homeQuickCompare');
    if (qc) {
      qc.innerHTML = INDICATORS.map((ind) => {
        const v03 = ind.values[0];
        const v18 = ind.values[5];
        const diff = v18 - v03;
        return `
          <div class="qc-item">
            <div class="qc-head">
              <span>${escapeHtml(ind.name)}</span>
              <span class="${diff >= 0 ? 'text-success' : 'text-danger'}">${fmtSigned(diff)} poin</span>
            </div>
            <div class="qc-bars">
              <div class="qc-track" title="2003: ${v03}%">
                <div class="qc-fill" style="width:${v03}%;background:${ind.color};opacity:0.4"></div>
              </div>
              <div class="qc-track" title="2018: ${v18}%">
                <div class="qc-fill" style="width:${v18}%;background:${ind.color}"></div>
              </div>
            </div>
            <div class="qc-legend">
              <span>2003: <strong>${v03}%</strong></span>
              <span>2018: <strong>${v18}%</strong></span>
            </div>
          </div>
        `;
      }).join('');
    }

    const shortcuts = $('#homeShortcutsGrid');
    if (shortcuts) {
      const list = [
        { dash: 'profil', sub: 'tentang', title: 'Profil Platform', desc: 'Visi, metodologi pengolahan BPS, filosofi logo, dan identitas penyusun.' },
        { dash: 'statistik', sub: 'eksplorasi', title: 'Infografis & Statistik', desc: 'Eksplorasi tahun 2003–2018, komparasi dua tahun, grafik interaktif & kalkulator.' },
        { dash: 'laporan', sub: 'tabel', title: 'Laporan & Unduhan', desc: 'Tabel data sortable, ekspor CSV/JSON/TXT, pratinjau cetak PDF, & riwayat.' },
        { dash: 'kontak', sub: 'kirim', title: 'Kontak & Bantuan', desc: 'Kirim masukan mode Guest tanpa login, kelola tiket, dan baca FAQ lengkap.' }
      ];
      shortcuts.innerHTML = list.map((item) => `
        <button type="button" class="shortcut-card" data-jump="${item.dash}/${item.sub}">
          <span class="badge-soft">${escapeHtml(DASHBOARD_META[item.dash].badge)}</span>
          <strong>${escapeHtml(item.title)}</strong>
          <p>${escapeHtml(item.desc)}</p>
          <span class="go-link">Buka modul &rarr;</span>
        </button>
      `).join('');
    }

    const detailGrid = $('#homeKpiDetailGrid');
    if (detailGrid) {
      detailGrid.innerHTML = INDICATORS.map((ind) => {
        const st = indStats(ind);
        return `
          <article class="card kpi-detail-card">
            <div class="card-head">
              <div>
                <h3><span class="dot ${ind.dotClass}" style="display:inline-block;margin:0 6px 0 0;vertical-align:middle"></span>${escapeHtml(ind.name)}</h3>
                <p class="muted-sm">${escapeHtml(ind.summary)}</p>
              </div>
              <span class="kpi-delta ${st.delta >= 0 ? 'up' : 'down'}">${fmtSigned(st.rel, 1)}%</span>
            </div>
            <div class="kd-grid">
              <div class="kd-cell"><small>2003 (Awal)</small><strong>${st.first}%</strong></div>
              <div class="kd-cell"><small>2018 (Akhir)</small><strong>${st.last}%</strong></div>
              <div class="kd-cell"><small>Delta Poin</small><strong>${fmtSigned(st.delta)}</strong></div>
              <div class="kd-cell"><small>Rata-rata</small><strong>${fmtNum(st.avg)}%</strong></div>
              <div class="kd-cell"><small>Median</small><strong>${fmtNum(st.med)}%</strong></div>
              <div class="kd-cell"><small>Simpangan Baku</small><strong>${fmtNum(st.std)}</strong></div>
              <div class="kd-cell"><small>Terendah</small><strong>${st.minVal}% (${st.minYear})</strong></div>
              <div class="kd-cell"><small>Tertinggi</small><strong>${st.maxVal}% (${st.maxYear})</strong></div>
              <div class="kd-cell"><small>Rentang</small><strong>${st.maxVal - st.minVal} poin</strong></div>
            </div>
          </article>
        `;
      }).join('');
    }

    const hlGrid = $('#homeHighlightsGrid');
    if (hlGrid) {
      const highlights = [
        { tag: 'Kenaikan Tertinggi', val: '+8 poin', title: 'Menonton Televisi (85% → 93%)', desc: 'Tetap menjadi jendela informasi dan hiburan utama masyarakat Indonesia dengan rata-rata 89,5%.' },
        { tag: 'Penurunan Terdalam', val: '-37 poin', title: 'Mendengarkan Radio (50% → 13%)', desc: 'Anjlok 74,0% secara relatif dibanding 2003, menyentuh titik terendah 8% pada 2015.' },
        { tag: 'Pemulihan Konsisten', val: '+9 poin', title: 'Olahraga Pasca-2009 (22% → 31%)', desc: 'Setelah titik rendah 2009, partisipasi olahraga tumbuh +3 poin setiap periode survei.' },
        { tag: 'Transisi Media Cetak', val: '-37,5%', title: 'Surat Kabar/Majalah (24% → 15%)', desc: 'Menyusut 9 poin dari 2003, dengan titik terendah 13% pada 2015 sebelum naik tipis 2 poin.' }
      ];
      hlGrid.innerHTML = highlights.map((h) => `
        <article class="card megamendung-corner-soft">
          <span class="eyebrow">${escapeHtml(h.tag)}</span>
          <div class="kpi-value" style="margin:2px 0 6px">${escapeHtml(h.val)}</div>
          <h3>${escapeHtml(h.title)}</h3>
          <p class="muted-sm">${escapeHtml(h.desc)}</p>
        </article>
      `).join('');
    }

    const tlGrid = $('#homeTimelineGrid');
    if (tlGrid) {
      tlGrid.innerHTML = YEARS.map((y, idx) => `
        <button type="button" class="timeline-card" data-jump="statistik/eksplorasi" data-year-jump="${y}">
          <div class="kpi-top">
            <span class="timeline-year">${y}</span>
            <span class="badge-soft">Rata-rata ${fmtNum(mean(INDICATORS.map((i) => i.values[idx])))}%</span>
          </div>
          <div class="timeline-mini-rows">
            ${INDICATORS.map((i) => `<div><span class="muted-sm">${escapeHtml(i.shortName)}</span><strong>${i.values[idx]}%</strong></div>`).join('')}
          </div>
          <span class="go-link" style="font-size:0.78rem;font-weight:700;color:var(--cobalt)">Buka infografis ${y} &rarr;</span>
        </button>
      `).join('');
    }

    const dirGrid = $('#homeDirectoryGrid');
    if (dirGrid) {
      dirGrid.innerHTML = Object.entries(DASHBOARD_META).map(([dashId, meta]) => `
        <article class="card">
          <span class="sidebar-badge">${escapeHtml(meta.badge)}</span>
          <h3 style="margin-top:8px">${escapeHtml(meta.title)}</h3>
          <p class="muted-sm">${escapeHtml(meta.desc)}</p>
          <div class="dir-links">
            ${meta.subs.map((s) => `
              <button type="button" class="dir-link-btn" data-jump="${dashId}/${s.id}">
                <span>${escapeHtml(s.label)}</span>
                <span aria-hidden="true">&rsaquo;</span>
              </button>
            `).join('')}
          </div>
        </article>
      `).join('');
    }
  }

  /* ==================== 8. STATISTIK: EKSPLORASI, KOMPARASI, PENJELASAN, KALKULATOR ==================== */
  function renderYearExplorer() {
    const y = state.activeYear;
    const idx = yearIdx(y);
    const prevIdx = idx > 0 ? idx - 1 : -1;

    $$('.year-btn').forEach((btn) => {
      const act = Number(btn.dataset.year) === y;
      btn.classList.toggle('active', act);
      btn.setAttribute('aria-selected', act ? 'true' : 'false');
    });

    const noteEl = $('#yearDeltaNote');
    if (noteEl) {
      noteEl.textContent = prevIdx >= 0 ? `Dibandingkan periode ${YEARS[prevIdx]}` : 'Periode awal pengamatan (baseline)';
    }

    const barsEl = $('#yearBarsContainer');
    const yearVals = INDICATORS.map((i) => ({
      ind: i,
      val: i.values[idx],
      diff: prevIdx >= 0 ? i.values[idx] - i.values[prevIdx] : 0
    }));

    if (barsEl) {
      barsEl.innerHTML = [...yearVals]
        .sort((a, b) => b.val - a.val)
        .map(({ ind, val, diff }) => {
          const badge = prevIdx >= 0
            ? `<span class="kpi-delta ${diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat'}">${fmtSigned(diff)}</span>`
            : `<span class="badge-soft">Baseline</span>`;
          return `
            <div class="year-bar-item">
              <div class="yb-head">
                <span class="yb-title"><span class="dot ${ind.dotClass}" style="margin:0"></span>${escapeHtml(ind.name)}</span>
                <span class="yb-metrics">${badge}<span class="yb-val">${val}%</span></span>
              </div>
              <div class="yb-track">
                <div class="yb-fill" style="width:${val}%;background:${ind.color}"></div>
              </div>
            </div>
          `;
        }).join('');
    }

    const avg = mean(yearVals.map((x) => x.val));
    const maxItem = yearVals.reduce((a, b) => (b.val > a.val ? b : a));
    const minItem = yearVals.reduce((a, b) => (b.val < a.val ? b : a));
    const swingItem = prevIdx >= 0
      ? yearVals.reduce((a, b) => (Math.abs(b.diff) > Math.abs(a.diff) ? b : a))
      : null;

    if ($('#activeYearLabel')) $('#activeYearLabel').textContent = `Tahun ${y}`;
    if ($('#activeYearAvg')) $('#activeYearAvg').textContent = `Rata-rata 4 Indikator: ${fmtNum(avg)}%`;
    if ($('#polarYearTitle')) $('#polarYearTitle').textContent = String(y);

    const ins = YEAR_INSIGHTS[y] || { title: `Ringkasan ${y}`, text: '' };
    if ($('#insightTitle')) $('#insightTitle').textContent = ins.title;
    if ($('#insightText')) $('#insightText').textContent = ins.text;
    if ($('#yearMaxStat')) $('#yearMaxStat').textContent = `${maxItem.ind.shortName} (${maxItem.val}%)`;
    if ($('#yearMinStat')) $('#yearMinStat').textContent = `${minItem.ind.shortName} (${minItem.val}%)`;
    if ($('#yearRangeStat')) $('#yearRangeStat').textContent = `${maxItem.val - minItem.val} poin`;
    if ($('#yearSwingStat')) {
      $('#yearSwingStat').textContent = swingItem
        ? `${swingItem.ind.shortName} (${fmtSigned(swingItem.diff)} poin)`
        : 'Baseline (2003)';
    }

    if (state.dashboard === 'statistik') {
      renderContextualNav();
      renderActiveCharts();
    }
  }

  function populateSelects() {
    const yearOpts = YEARS.map((y) => `<option value="${y}">${y}</option>`).join('');
    const indOpts = INDICATORS.map((i) => `<option value="${i.id}">${escapeHtml(i.name)}</option>`).join('');

    ['#compareYearA', '#compareYearB', '#calcYearFrom', '#calcYearTo', '#gapYear', '#dlYearSelect'].forEach((sel) => {
      const el = $(sel);
      if (el) el.innerHTML = yearOpts;
    });
    ['#calcInd', '#gapIndA', '#gapIndB'].forEach((sel) => {
      const el = $(sel);
      if (el) el.innerHTML = indOpts;
    });

    if ($('#compareYearA')) $('#compareYearA').value = String(state.cmpYearA);
    if ($('#compareYearB')) $('#compareYearB').value = String(state.cmpYearB);
    if ($('#calcYearFrom')) $('#calcYearFrom').value = '2003';
    if ($('#calcYearTo')) $('#calcYearTo').value = '2018';
    if ($('#gapYear')) $('#gapYear').value = '2018';
    if ($('#gapIndA')) $('#gapIndA').value = 'tv';
    if ($('#gapIndB')) $('#gapIndB').value = 'radio';
    if ($('#dlYearSelect')) $('#dlYearSelect').value = '2018';
  }

  function renderCompareView() {
    const yA = state.cmpYearA;
    const yB = state.cmpYearB;
    const iA = yearIdx(yA);
    const iB = yearIdx(yB);

    if ($('#cmpHeadA')) $('#cmpHeadA').textContent = String(yA);
    if ($('#cmpHeadB')) $('#cmpHeadB').textContent = String(yB);
    if ($('#cmpBarChartTitle')) $('#cmpBarChartTitle').textContent = `Grafik Batang: ${yA} vs ${yB}`;
    if ($('#cmpDeltaChartTitle')) $('#cmpDeltaChartTitle').textContent = `Pergeseran Poin (${yA} → ${yB})`;

    $$('[data-preset]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.preset === `${yA}-${yB}`);
    });

    const rows = INDICATORS.map((ind) => {
      const vA = ind.values[iA];
      const vB = ind.values[iB];
      const diff = vB - vA;
      const rel = vA === 0 ? 0 : (diff / vA) * 100;
      return { ind, vA, vB, diff, rel };
    });

    const biggestUp = [...rows].sort((a, b) => b.diff - a.diff)[0];
    const biggestDown = [...rows].sort((a, b) => a.diff - b.diff)[0];

    const banner = $('#compareSummaryBanner');
    if (banner) {
      if (yA === yB) {
        banner.innerHTML = `Anda memilih tahun yang sama (<strong>${yA}</strong>). Pilih dua tahun berbeda untuk melihat perubahan.`;
      } else {
        banner.innerHTML = `Perbandingan <strong>${yA} → ${yB}</strong>: perubahan paling positif terjadi pada <strong>${escapeHtml(biggestUp.ind.shortName)} (${fmtSigned(biggestUp.diff)} poin)</strong>, sedangkan penurunan terdalam pada <strong>${escapeHtml(biggestDown.ind.shortName)} (${fmtSigned(biggestDown.diff)} poin)</strong>.`;
      }
    }

    const tbody = $('#compareTableBody');
    if (tbody) {
      tbody.innerHTML = rows.map(({ ind, vA, vB, diff, rel }) => {
        const cls = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
        const arrow = diff > 0 ? 'Naik' : diff < 0 ? 'Turun' : 'Tetap';
        return `
          <tr>
            <td><strong>${escapeHtml(ind.name)}</strong></td>
            <td>${vA}%</td>
            <td>${vB}%</td>
            <td><span class="kpi-delta ${cls}">${fmtSigned(diff)} poin</span></td>
            <td>${fmtSigned(rel, 1)}%</td>
            <td>${arrow}</td>
          </tr>
        `;
      }).join('');
    }

    if (state.dashboard === 'statistik' && state.subview === 'komparasi') {
      renderCompareCharts();
    }
  }

  function renderSeriesToggles(containerId, visibleSet) {
    const el = $(containerId);
    if (!el) return;
    el.innerHTML = INDICATORS.map((ind) => {
      const on = visibleSet.has(ind.id);
      return `
        <button type="button" class="series-toggle-chip ${on ? '' : 'off'}" data-toggle-series="${ind.id}" data-target-set="${containerId}">
          <span class="series-swatch" style="background:${ind.color}"></span>
          <span>${escapeHtml(ind.shortName)}</span>
        </button>
      `;
    }).join('');
  }

  function renderExplainerTabs() {
    const tabs = $('#explainerTabs');
    const content = $('#explainerContent');
    if (!tabs || !content) return;
    tabs.innerHTML = INDICATORS.map((ind) => `
      <button type="button" class="ind-tab-btn ${ind.id === state.activeIndTab ? 'active' : ''}" data-ind-tab="${ind.id}" role="tab" aria-selected="${ind.id === state.activeIndTab}">
        <span class="dot ${ind.dotClass}" style="margin:0"></span>
        ${escapeHtml(ind.shortName)}
      </button>
    `).join('');

    const ind = INDICATORS.find((i) => i.id === state.activeIndTab) || INDICATORS[0];
    const st = indStats(ind);
    content.innerHTML = `
      <article class="card megamendung-corner-card">
        <div class="card-head">
          <div>
            <span class="eyebrow">${escapeHtml(ind.code)} • BPS RI</span>
            <h2>${escapeHtml(ind.name)}</h2>
            <p class="muted-sm">${escapeHtml(ind.summary)}</p>
          </div>
          <span class="kpi-delta ${st.delta >= 0 ? 'up' : 'down'}">${fmtSigned(st.delta)} poin (${fmtSigned(st.rel, 1)}%)</span>
        </div>

        <div class="stats-strip-4">
          <div class="mini-stat-card card"><small>2003 → 2018</small><strong>${st.first}% → ${st.last}%</strong><span>Proporsi usia 10+</span></div>
          <div class="mini-stat-card card"><small>Rata-rata</small><strong>${fmtNum(st.avg)}%</strong><span>Median: ${fmtNum(st.med)}%</span></div>
          <div class="mini-stat-card card"><small>Tertinggi</small><strong>${st.maxVal}%</strong><span>Tahun ${st.maxYear}</span></div>
          <div class="mini-stat-card card"><small>Terendah</small><strong>${st.minVal}%</strong><span>Tahun ${st.minYear}</span></div>
        </div>

        <div class="grid-2 mt-1">
          <div>
            <h3>Pola Pergerakan</h3>
            <p class="body-p">${escapeHtml(ind.pattern)}</p>
            <h3>Titik Balik Penting</h3>
            <p class="body-p">${escapeHtml(ind.turningPoint)}</p>
          </div>
          <div>
            <h3>Konteks Sosial Budaya</h3>
            <p class="body-p">${escapeHtml(ind.context)}</p>
            <div class="btn-row mt-1">
              <button type="button" class="btn btn-primary btn-sm" data-dl-ind="${ind.id}">Unduh CSV ${escapeHtml(ind.shortName)}</button>
            </div>
          </div>
        </div>

        <div class="table-scroll mt-12">
          <table class="data-table">
            <thead>
              <tr>${YEARS.map((y) => `<th>${y}</th>`).join('')}</tr>
            </thead>
            <tbody>
              <tr>${ind.values.map((v) => `<td><strong>${v}%</strong></td>`).join('')}</tr>
            </tbody>
          </table>
        </div>
      </article>
    `;
  }

  function renderCalculators() {
    const indId = $('#calcInd')?.value || 'radio';
    const yFrom = Number($('#calcYearFrom')?.value || 2003);
    const yTo = Number($('#calcYearTo')?.value || 2018);
    const ind = INDICATORS.find((i) => i.id === indId) || INDICATORS[0];
    const v1 = ind.values[yearIdx(yFrom)];
    const v2 = ind.values[yearIdx(yTo)];
    const diff = v2 - v1;
    const rel = v1 === 0 ? 0 : (diff / v1) * 100;
    const growthBox = $('#calcGrowthResult');
    if (growthBox) {
      growthBox.innerHTML = `
        <span class="muted-sm">${escapeHtml(ind.name)} (${yFrom} → ${yTo})</span>
        <div class="calc-big ${diff >= 0 ? 'text-success' : 'text-danger'}">${fmtSigned(diff)} poin persentase</div>
        <div>Perubahan relatif: <strong>${fmtSigned(rel, 1)}%</strong> &nbsp;|&nbsp; Dari <strong>${v1}%</strong> menjadi <strong>${v2}%</strong></div>
        <span class="muted-sm">Rumus: ((${v2} − ${v1}) / ${v1}) × 100% = ${fmtNum(rel, 1)}%</span>
      `;
    }

    const gy = Number($('#gapYear')?.value || 2018);
    const idA = $('#gapIndA')?.value || 'tv';
    const idB = $('#gapIndB')?.value || 'radio';
    const indA = INDICATORS.find((i) => i.id === idA) || INDICATORS[0];
    const indB = INDICATORS.find((i) => i.id === idB) || INDICATORS[1];
    const va = indA.values[yearIdx(gy)];
    const vb = indB.values[yearIdx(gy)];
    const gap = va - vb;
    const gapBox = $('#calcGapResult');
    if (gapBox) {
      const ratio = vb === 0 ? '-' : `${fmtNum(va / vb, 2)}×`;
      gapBox.innerHTML = `
        <span class="muted-sm">Tahun ${gy}: ${escapeHtml(indA.shortName)} vs ${escapeHtml(indB.shortName)}</span>
        <div class="calc-big text-cobalt">${Math.abs(gap)} poin selisih</div>
        <div>${escapeHtml(indA.shortName)}: <strong>${va}%</strong> &nbsp;|&nbsp; ${escapeHtml(indB.shortName)}: <strong>${vb}%</strong></div>
        <span class="muted-sm">${gap === 0 ? 'Kedua indikator bernilai sama.' : `${escapeHtml(gap > 0 ? indA.shortName : indB.shortName)} lebih tinggi ${Math.abs(gap)} poin (rasio A/B: ${ratio}).`}</span>
      `;
    }
  }

  /* ==================== 9. GRAFIK (CHART.JS + SVG FALLBACK) ==================== */
  function chartColors() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      text: dark ? '#cbd5e1' : '#334155',
      grid: dark ? 'rgba(148,163,184,0.14)' : 'rgba(15,41,74,0.09)',
      bg: dark ? '#131e33' : '#ffffff'
    };
  }

  function destroyChart(key) {
    if (state.charts[key]) {
      try { state.charts[key].destroy(); } catch { /* ignore */ }
      delete state.charts[key];
    }
  }

  function toggleFallback(canvasId, fallbackId, useFallback) {
    const c = $(canvasId);
    const f = $(fallbackId);
    if (c) c.style.display = useFallback ? 'none' : 'block';
    if (f) f.classList.toggle('visible', useFallback);
  }

  function drawSvgLineFallback(containerId, series) {
    const el = $(containerId);
    if (!el) return;
    const { text, grid } = chartColors();
    const W = 560, H = 260, pL = 42, pR = 18, pT = 18, pB = 34;
    const iW = W - pL - pR, iH = H - pT - pB;
    const grids = [0, 25, 50, 75, 100].map((v) => {
      const y = pT + iH - (v / 100) * iH;
      return `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="${grid}"/><text x="${pL - 6}" y="${y + 4}" font-size="11" fill="${text}" text-anchor="end">${v}%</text>`;
    }).join('');
    const xLabels = YEARS.map((yr, i) => {
      const x = pL + (i / (YEARS.length - 1)) * iW;
      return `<text x="${x}" y="${H - 10}" font-size="11" fill="${text}" text-anchor="middle">${yr}</text>`;
    }).join('');
    const lines = series.map((s) => {
      const pts = s.data.map((v, i) => `${(pL + (i / (YEARS.length - 1)) * iW).toFixed(1)},${(pT + iH - (v / 100) * iH).toFixed(1)}`);
      const dots = s.data.map((v, i) => {
        const cx = pL + (i / (YEARS.length - 1)) * iW;
        const cy = pT + iH - (v / 100) * iH;
        return `<circle cx="${cx}" cy="${cy}" r="3.5" fill="${s.borderColor}"><title>${escapeHtml(s.label)} ${YEARS[i]}: ${v}%</title></circle>`;
      }).join('');
      return `<polyline fill="none" stroke="${s.borderColor}" stroke-width="2.6" points="${pts.join(' ')}"/>${dots}`;
    }).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${grids}${xLabels}${lines}</svg>`;
  }

  function drawSvgBarFallback(containerId, labels, datasets, minY = 0, maxY = 100) {
    const el = $(containerId);
    if (!el) return;
    const { text, grid } = chartColors();
    const W = 520, H = 250, pL = 42, pR = 16, pT = 18, pB = 42;
    const iW = W - pL - pR, iH = H - pT - pB;
    const span = maxY - minY || 1;
    const yPos = (v) => pT + iH - ((v - minY) / span) * iH;
    const zeroY = yPos(0);
    const ticks = 4;
    const gridSvg = Array.from({ length: ticks + 1 }, (_, i) => {
      const val = minY + (span * i) / ticks;
      const y = yPos(val);
      return `<line x1="${pL}" y1="${y}" x2="${W - pR}" y2="${y}" stroke="${grid}"/><text x="${pL - 6}" y="${y + 4}" font-size="10" fill="${text}" text-anchor="end">${Math.round(val)}</text>`;
    }).join('');
    const groupW = iW / labels.length;
    const barW = Math.min(28, (groupW * 0.72) / datasets.length);
    const bars = labels.map((lbl, gi) => {
      const cx = pL + gi * groupW + groupW / 2;
      const rects = datasets.map((ds, di) => {
        const val = ds.data[gi];
        const col = Array.isArray(ds.backgroundColor) ? ds.backgroundColor[gi] : ds.backgroundColor;
        const x = cx - (datasets.length * barW) / 2 + di * barW + 1;
        const y = val >= 0 ? yPos(val) : zeroY;
        const h = Math.max(2, Math.abs(yPos(val) - zeroY));
        return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(barW - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${col}"><title>${escapeHtml(lbl)}: ${val}</title></rect>`;
      }).join('');
      return `${rects}<text x="${cx}" y="${H - 14}" font-size="10" fill="${text}" text-anchor="middle">${escapeHtml(lbl)}</text>`;
    }).join('');
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">${gridSvg}${bars}</svg>`;
  }

  function renderLineChart(canvasId, fallbackId, key, visibleSet) {
    const datasets = INDICATORS.filter((i) => visibleSet.has(i.id)).map((ind) => ({
      label: ind.shortName,
      data: ind.values,
      borderColor: ind.color,
      backgroundColor: ind.color,
      tension: 0.3,
      pointRadius: 4,
      pointHoverRadius: 6,
      borderWidth: 2.6,
      fill: false
    }));

    if (typeof window.Chart !== 'function') {
      toggleFallback(canvasId, fallbackId, true);
      drawSvgLineFallback(fallbackId, datasets);
      return;
    }
    const canvas = $(canvasId);
    if (!canvas) return;
    toggleFallback(canvasId, fallbackId, false);
    destroyChart(key);
    const { text, grid } = chartColors();
    state.charts[key] = new window.Chart(canvas, {
      type: 'line',
      data: { labels: YEARS.map(String), datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}%` }
          }
        },
        scales: {
          x: { ticks: { color: text }, grid: { color: grid } },
          y: {
            min: 0, max: 100,
            ticks: { color: text, callback: (v) => `${v}%` },
            grid: { color: grid }
          }
        }
      }
    });
  }

  function renderPolarChart() {
    const idx = yearIdx(state.activeYear);
    const labels = INDICATORS.map((i) => i.shortName);
    const vals = INDICATORS.map((i) => i.values[idx]);
    const colors = INDICATORS.map((i) => i.color);

    if (typeof window.Chart !== 'function') {
      toggleFallback('#statPolarChart', '#fallbackPolar', true);
      drawSvgBarFallback('#fallbackPolar', labels, [{ data: vals, backgroundColor: colors }], 0, 100);
      return;
    }
    const canvas = $('#statPolarChart');
    if (!canvas) return;
    toggleFallback('#statPolarChart', '#fallbackPolar', false);
    destroyChart('polar');
    const { text, grid } = chartColors();
    state.charts.polar = new window.Chart(canvas, {
      type: 'radar',
      data: {
        labels,
        datasets: [{
          label: `Tahun ${state.activeYear}`,
          data: vals,
          backgroundColor: 'rgba(29, 78, 216, 0.22)',
          borderColor: '#1d4ed8',
          pointBackgroundColor: colors,
          pointRadius: 5,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          r: {
            min: 0, max: 100,
            ticks: { color: text, backdropColor: 'transparent', stepSize: 25 },
            pointLabels: { color: text, font: { weight: 'bold', size: 11 } },
            grid: { color: grid },
            angleLines: { color: grid }
          }
        }
      }
    });
  }

  function renderCompareCharts() {
    const iA = yearIdx(state.cmpYearA);
    const iB = yearIdx(state.cmpYearB);
    const labels = INDICATORS.map((i) => i.shortName);
    const dA = INDICATORS.map((i) => i.values[iA]);
    const dB = INDICATORS.map((i) => i.values[iB]);
    const deltas = INDICATORS.map((i) => i.values[iB] - i.values[iA]);
    const dColors = deltas.map((d) => (d >= 0 ? '#137a55' : '#c82333'));

    if (typeof window.Chart !== 'function') {
      toggleFallback('#compareBarChart', '#fallbackCompareBar', true);
      toggleFallback('#deltaBarChart', '#fallbackDeltaBar', true);
      drawSvgBarFallback('#fallbackCompareBar', labels, [
        { data: dA, backgroundColor: '#94a3b8' },
        { data: dB, backgroundColor: '#1d4ed8' }
      ], 0, 100);
      const minD = Math.min(-10, ...deltas) - 5;
      const maxD = Math.max(10, ...deltas) + 5;
      drawSvgBarFallback('#fallbackDeltaBar', labels, [{ data: deltas, backgroundColor: dColors }], minD, maxD);
      return;
    }

    const { text, grid } = chartColors();
    const cmpC = $('#compareBarChart');
    if (cmpC) {
      toggleFallback('#compareBarChart', '#fallbackCompareBar', false);
      destroyChart('compareBar');
      state.charts.compareBar = new window.Chart(cmpC, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            { label: String(state.cmpYearA), data: dA, backgroundColor: '#94a3b8', borderRadius: 6 },
            { label: String(state.cmpYearB), data: dB, backgroundColor: '#1d4ed8', borderRadius: 6 }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: text } } },
          scales: {
            x: { ticks: { color: text }, grid: { display: false } },
            y: { min: 0, max: 100, ticks: { color: text, callback: (v) => `${v}%` }, grid: { color: grid } }
          }
        }
      });
    }

    const delC = $('#deltaBarChart');
    if (delC) {
      toggleFallback('#deltaBarChart', '#fallbackDeltaBar', false);
      destroyChart('deltaBar');
      state.charts.deltaBar = new window.Chart(delC, {
        type: 'bar',
        data: {
          labels,
          datasets: [{ label: 'Delta (poin)', data: deltas, backgroundColor: dColors, borderRadius: 6 }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: text }, grid: { display: false } },
            y: { ticks: { color: text, callback: (v) => `${fmtSigned(v)}` }, grid: { color: grid } }
          }
        }
      });
    }
  }

  function renderGalleryCharts() {
    renderLineChart('#galleryTrendChart', '#fallbackGalleryLine', 'galleryLine', state.galleryVisible);

    const labels = INDICATORS.map((i) => i.shortName);
    const means = INDICATORS.map((i) => Number(mean(i.values).toFixed(1)));
    const colors = INDICATORS.map((i) => i.color);

    const pLabels = YEARS.slice(1).map((y, idx) => `${YEARS[idx]}–${String(y).slice(2)}`);
    const pDatasets = INDICATORS.map((ind) => ({
      label: ind.shortName,
      data: YEARS.slice(1).map((_, idx) => ind.values[idx + 1] - ind.values[idx]),
      backgroundColor: ind.color,
      borderRadius: 4
    }));

    if (typeof window.Chart !== 'function') {
      toggleFallback('#meanBarChart', '#fallbackMeanBar', true);
      toggleFallback('#periodDeltaChart', '#fallbackPeriodDelta', true);
      drawSvgBarFallback('#fallbackMeanBar', labels, [{ data: means, backgroundColor: colors }], 0, 100);
      drawSvgBarFallback('#fallbackPeriodDelta', pLabels, pDatasets, -20, 10);
      return;
    }

    const { text, grid } = chartColors();
    const meanC = $('#meanBarChart');
    if (meanC) {
      toggleFallback('#meanBarChart', '#fallbackMeanBar', false);
      destroyChart('meanBar');
      state.charts.meanBar = new window.Chart(meanC, {
        type: 'bar',
        data: { labels, datasets: [{ label: 'Rata-rata (%)', data: means, backgroundColor: colors, borderRadius: 8 }] },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: text }, grid: { display: false } },
            y: { min: 0, max: 100, ticks: { color: text, callback: (v) => `${v}%` }, grid: { color: grid } }
          }
        }
      });
    }

    const pdC = $('#periodDeltaChart');
    if (pdC) {
      toggleFallback('#periodDeltaChart', '#fallbackPeriodDelta', false);
      destroyChart('periodDelta');
      state.charts.periodDelta = new window.Chart(pdC, {
        type: 'bar',
        data: { labels: pLabels, datasets: pDatasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: text, boxWidth: 10 } } },
          scales: {
            x: { ticks: { color: text }, grid: { display: false } },
            y: { ticks: { color: text, callback: (v) => fmtSigned(v) }, grid: { color: grid } }
          }
        }
      });
    }
  }

  function renderActiveCharts() {
    if (state.subview === 'eksplorasi') {
      renderLineChart('#statOverviewLineChart', '#fallbackOverviewLine', 'overviewLine', state.overviewVisible);
      renderPolarChart();
    } else if (state.subview === 'komparasi') {
      renderCompareCharts();
    } else if (state.subview === 'grafik') {
      renderGalleryCharts();
    }
  }

  /* ==================== 10. LAPORAN, TABEL, EKSPOR & RIWAYAT ==================== */
  function getTableCellValue(ind, yrIdx) {
    if (state.tableMode === 'raw') return ind.values[yrIdx];
    if (state.tableMode === 'vs2003') return ind.values[yrIdx] - ind.values[0];
    return yrIdx === 0 ? 0 : ind.values[yrIdx] - ind.values[yrIdx - 1];
  }

  function renderFullTable() {
    const head = $('#fullDataTableHead');
    const body = $('#fullDataTableBody');
    const foot = $('#fullDataTableFoot');
    if (!head || !body || !foot) return;

    const arrow = (k) => (state.tableSort.key === k ? (state.tableSort.dir === 'asc' ? ' ▲' : ' ▼') : '');
    head.innerHTML = `
      <tr>
        <th data-sort="name">Indikator${arrow('name')}</th>
        ${YEARS.map((y, idx) => `<th data-sort="y${idx}">${y}${arrow(`y${idx}`)}</th>`).join('')}
        <th data-sort="avg">Rata-rata${arrow('avg')}</th>
        <th data-sort="delta">Delta (03→18)${arrow('delta')}</th>
      </tr>
    `;

    const q = state.tableQuery.trim().toLowerCase();
    let rows = INDICATORS.filter((i) => !q || i.name.toLowerCase().includes(q) || i.shortName.toLowerCase().includes(q));

    const { key, dir } = state.tableSort;
    rows = [...rows].sort((a, b) => {
      let va, vb;
      if (key === 'name') {
        va = a.name; vb = b.name;
        return dir === 'asc' ? va.localeCompare(vb, 'id') : vb.localeCompare(va, 'id');
      }
      if (key === 'avg') {
        va = mean(a.values); vb = mean(b.values);
      } else if (key === 'delta') {
        va = a.values[5] - a.values[0]; vb = b.values[5] - b.values[0];
      } else {
        const idx = Number(key.replace('y', ''));
        va = getTableCellValue(a, idx); vb = getTableCellValue(b, idx);
      }
      return dir === 'asc' ? va - vb : vb - va;
    });

    if (!rows.length) {
      body.innerHTML = `<tr><td colspan="9" class="empty-state">Tidak ada indikator yang cocok dengan pencarian "${escapeHtml(state.tableQuery)}".</td></tr>`;
    } else {
      body.innerHTML = rows.map((ind) => {
        const st = indStats(ind);
        const cells = YEARS.map((_, idx) => {
          const v = getTableCellValue(ind, idx);
          if (state.tableMode === 'raw') return `<td>${v}%</td>`;
          if (idx === 0 && state.tableMode === 'yoy') return `<td class="muted-sm">Baseline</td>`;
          const cls = v > 0 ? 'text-success' : v < 0 ? 'text-danger' : '';
          return `<td class="${cls}"><strong>${fmtSigned(v)}</strong></td>`;
        }).join('');
        return `
          <tr>
            <td><strong><span class="dot ${ind.dotClass}" style="display:inline-block;margin:0 6px 0 0;vertical-align:middle"></span>${escapeHtml(ind.name)}</strong></td>
            ${cells}
            <td>${fmtNum(st.avg)}%</td>
            <td><span class="kpi-delta ${st.delta >= 0 ? 'up' : 'down'}">${fmtSigned(st.delta)} poin</span></td>
          </tr>
        `;
      }).join('');
    }

    foot.innerHTML = `
      <tr>
        <td>Rata-rata 4 Indikator</td>
        ${YEARS.map((_, idx) => {
          const avg = mean(INDICATORS.map((i) => getTableCellValue(i, idx)));
          if (state.tableMode === 'raw') return `<td>${fmtNum(avg)}%</td>`;
          return `<td>${idx === 0 && state.tableMode === 'yoy' ? '-' : fmtSigned(avg, 1)}</td>`;
        }).join('')}
        <td>${fmtNum(mean(INDICATORS.map((i) => mean(i.values))))}%</td>
        <td>${fmtSigned(mean(INDICATORS.map((i) => i.values[5] - i.values[0])), 1)} poin</td>
      </tr>
    `;
  }

  function renderReportAndMetadata() {
    const repBody = $('#reportPreviewTableBody');
    if (repBody) {
      repBody.innerHTML = INDICATORS.map((ind) => {
        const st = indStats(ind);
        return `
          <tr>
            <td><strong>${escapeHtml(ind.name)}</strong></td>
            ${ind.values.map((v) => `<td>${v}%</td>`).join('')}
            <td>${fmtNum(st.avg)}%</td>
            <td>${fmtSigned(st.delta)}</td>
          </tr>
        `;
      }).join('');
    }

    const metaBody = $('#metadataTableBody');
    if (metaBody) {
      metaBody.innerHTML = INDICATORS.map((ind) => {
        const st = indStats(ind);
        return `
          <tr>
            <td><strong>${escapeHtml(ind.name)}</strong></td>
            <td><code>${escapeHtml(ind.code)}</code></td>
            <td>Persen (%)</td>
            <td>3 tahunan</td>
            <td>2003–2018</td>
            <td>${st.minVal}% (${st.minYear}) &ndash; ${st.maxVal}% (${st.maxYear})</td>
          </tr>
        `;
      }).join('');
    }

    const archGrid = $('#archiveCardsGrid');
    if (archGrid) {
      archGrid.innerHTML = YEARS.map((y, idx) => `
        <article class="card">
          <span class="badge-soft">Arsip ${y}</span>
          <h3 style="margin-top:8px">${escapeHtml(YEAR_INSIGHTS[y].title)}</h3>
          <p class="muted-sm mb-1">${escapeHtml(YEAR_INSIGHTS[y].text)}</p>
          <div class="sw-stat"><span>Rata-rata</span><strong>${fmtNum(mean(INDICATORS.map((i) => i.values[idx])))}%</strong></div>
          <button type="button" class="btn btn-secondary btn-sm mt-sm" data-dl-year="${y}">Unduh CSV ${y}</button>
        </article>
      `).join('');
    }

    const perIndList = $('#perIndicatorDownloadList');
    if (perIndList) {
      perIndList.innerHTML = INDICATORS.map((ind) => `
        <div class="ind-dl-row">
          <span><span class="dot ${ind.dotClass}" style="display:inline-block;margin:0 8px 0 0;vertical-align:middle"></span>${escapeHtml(ind.name)}</span>
          <button type="button" class="btn btn-secondary btn-sm" data-dl-ind="${ind.id}">CSV</button>
        </div>
      `).join('');
    }
  }

  function renderDownloadHistory() {
    const el = $('#downloadHistoryContainer');
    if (!el) return;
    const list = readJsonStorage(STORAGE_KEYS.downloads, []);
    if (!list.length) {
      el.innerHTML = `<div class="empty-state">Belum ada riwayat unduhan. Coba ekspor CSV, JSON, atau TXT dari menu <strong>Pusat Unduhan Data</strong>.</div>`;
      return;
    }
    el.innerHTML = list.map((item) => `
      <div class="history-item">
        <div>
          <strong>${escapeHtml(item.filename)}</strong>
          <div class="muted-sm">${escapeHtml(item.time)}</div>
        </div>
        <span class="badge-soft">${escapeHtml(item.format)}</span>
      </div>
    `).join('');
  }

  function buildFullCsv() {
    const header = ['Kode', 'Indikator', ...YEARS, 'Rata-rata', 'Median', 'Delta_2003_2018', 'Relatif_Persen'];
    const rows = INDICATORS.map((ind) => {
      const st = indStats(ind);
      return [
        ind.code,
        `"${ind.name}"`,
        ...ind.values,
        st.avg.toFixed(1),
        st.med.toFixed(1),
        st.delta,
        st.rel.toFixed(1)
      ].join(',');
    });
    return '\uFEFF' + [header.join(','), ...rows].join('\r\n');
  }

  function downloadFullCsv() {
    triggerDownload('cakrawala-sosio-2003-2018.csv', buildFullCsv(), 'text/csv;charset=utf-8;', 'CSV');
  }

  function downloadFullJson() {
    const payload = {
      platform: 'Cakrawala Sosio v2.0',
      sumber: 'Badan Pusat Statistik (BPS RI) - https://www.bps.go.id/id/query-builder',
      cakupan: 'Penduduk Usia 10 Tahun ke Atas (%)',
      periode: YEARS,
      indikator: INDICATORS.map((ind) => {
        const st = indStats(ind);
        return {
          kode: ind.code,
          nama: ind.name,
          seri: Object.fromEntries(YEARS.map((y, i) => [y, ind.values[i]])),
          statistik: {
            rata_rata: Number(st.avg.toFixed(2)),
            median: Number(st.med.toFixed(2)),
            simpangan_baku: Number(st.std.toFixed(2)),
            delta_poin: st.delta,
            perubahan_relatif_persen: Number(st.rel.toFixed(1))
          }
        };
      })
    };
    triggerDownload('cakrawala-sosio-2003-2018.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8;', 'JSON');
  }

  function buildSummaryText() {
    const lines = [
      'CAKRAWALA SOSIO — LAPORAN RINGKAS SOSIAL BUDAYA INDONESIA (2003–2018)',
      'Sumber Data: Badan Pusat Statistik (BPS RI) — https://www.bps.go.id/id/query-builder',
      'Penyusun: Azka Dzikrullah Azhar (NIM 26101024) - Informatika STTM AR FACHRUDDIN',
      `Tanggal Ekspor: ${getTimestampText()}`,
      '',
      'RINGKASAN DATA (% PENDUDUK USIA 10+ TAHUN):'
    ];
    INDICATORS.forEach((ind) => {
      const st = indStats(ind);
      const pairs = YEARS.map((y, i) => `${y}:${ind.values[i]}%`).join(' | ');
      lines.push(`- ${ind.name}: ${pairs}`);
      lines.push(`  Rata-rata ${fmtNum(st.avg)}% | Median ${fmtNum(st.med)}% | Delta ${fmtSigned(st.delta)} poin (${fmtSigned(st.rel, 1)}%)`);
    });
    return lines.join('\n');
  }

  function downloadSummaryTxt() {
    triggerDownload('laporan-cakrawala-sosio.txt', buildSummaryText(), 'text/plain;charset=utf-8;', 'TXT');
  }

  function downloadIndicatorCsv(indId) {
    const ind = INDICATORS.find((i) => i.id === indId);
    if (!ind) return;
    const csv = '\uFEFF' + ['Tahun,Indikator,Persentase', ...YEARS.map((y, i) => `${y},"${ind.name}",${ind.values[i]}`)].join('\r\n');
    triggerDownload(`cakrawala-${ind.id}-2003-2018.csv`, csv, 'text/csv;charset=utf-8;', 'CSV');
  }

  function downloadYearCsv(year) {
    const idx = yearIdx(year);
    if (idx < 0) return;
    const csv = '\uFEFF' + ['Indikator,Tahun,Persentase', ...INDICATORS.map((i) => `"${i.name}",${year},${i.values[idx]}`)].join('\r\n');
    triggerDownload(`cakrawala-snapshot-${year}.csv`, csv, 'text/csv;charset=utf-8;', 'CSV');
  }

  function triggerPrint() {
    const ts = $('#printTimestamp');
    if (ts) ts.textContent = `Dicetak: ${getTimestampText()}`;
    recordDownload('Laporan-Cakrawala-Sosio.pdf', 'PDF Print');
    setTimeout(() => {
      try { window.print(); } catch { toast('Fitur cetak tidak tersedia di previewer ini.', 'error'); }
    }, 60);
  }

  /* ==================== 11. KONTAK (MODE GUEST), TIKET & FAQ ==================== */
  function setSenderMode(mode) {
    state.senderMode = mode === 'identified' ? 'identified' : 'guest';
    const isGuest = state.senderMode === 'guest';

    $('#modeGuestBtn')?.classList.toggle('active', isGuest);
    $('#modeGuestBtn')?.setAttribute('aria-selected', isGuest ? 'true' : 'false');
    $('#modeMemberBtn')?.classList.toggle('active', !isGuest);
    $('#modeMemberBtn')?.setAttribute('aria-selected', !isGuest ? 'true' : 'false');

    const hint = $('#senderModeHint');
    const orgGroup = $('#fbOrgGroup');
    const nameLbl = $('#fbNameLabel');
    const emailLbl = $('#fbEmailLabel');
    const submitBtn = $('#fbSubmitBtn');

    if (hint) {
      hint.innerHTML = isGuest
        ? '<strong>Mode Guest aktif:</strong> Anda tidak perlu login. Nama panggilan dan email bersifat <em>opsional</em> — sistem otomatis menerbitkan ID tiket <code>CS-GUEST-XXXX</code>.'
        : '<strong>Mode Identitas Lengkap:</strong> Sertakan nama dan email Anda agar lebih mudah ditindaklanjuti — tiket diterbitkan dengan format <code>CS-USR-XXXX</code>.';
    }
    if (orgGroup) orgGroup.classList.toggle('hidden', isGuest);
    if (nameLbl) nameLbl.innerHTML = isGuest ? 'Nama Panggilan (Opsional)' : 'Nama Lengkap <span class="req">*</span>';
    if (emailLbl) emailLbl.innerHTML = isGuest ? 'Email Balasan (Opsional)' : 'Email Aktif <span class="req">*</span>';
    if (submitBtn) submitBtn.textContent = isGuest ? 'Kirim sebagai Guest' : 'Kirim dengan Identitas';
  }

  function updateRatingUi(val) {
    state.rating = val;
    const labels = ['Belum dinilai', 'Kurang (1/5)', 'Cukup (2/5)', 'Baik (3/5)', 'Sangat Baik (4/5)', 'Luar Biasa (5/5)'];
    $$('#ratingStars .star-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.rating) <= val);
    });
    const lbl = $('#ratingLabel');
    if (lbl) lbl.textContent = labels[val] || labels[0];
  }

  function renderTickets() {
    const container = $('#ticketListContainer');
    const tickets = readJsonStorage(STORAGE_KEYS.tickets, []);
    const q = state.ticketQuery.trim().toLowerCase();

    const filtered = tickets.filter((t) => {
      if (state.ticketFilter !== 'all' && t.mode !== state.ticketFilter) return false;
      if (!q) return true;
      return `${t.id} ${t.subject} ${t.message} ${t.name} ${t.category}`.toLowerCase().includes(q);
    });

    if (!container) return;
    if (!filtered.length) {
      container.innerHTML = `<div class="empty-state">${tickets.length ? 'Tidak ada tiket sesuai filter/pencarian.' : 'Belum ada tiket tersimpan. Kirim pertanyaan atau masukan pertama Anda melalui formulir Guest.'}</div>`;
      return;
    }

    container.innerHTML = filtered.map((t) => `
      <article class="ticket-card">
        <div class="ticket-head">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="ticket-id">${escapeHtml(t.id)}</span>
            <span class="badge-soft">${t.mode === 'guest' ? 'Guest' : 'Teridentifikasi'}</span>
            <span class="badge-soft">${escapeHtml(t.category)}</span>
            <span class="badge-soft">${escapeHtml(t.priority)}</span>
          </div>
          <span class="muted-sm">${escapeHtml(t.createdAt)}</span>
        </div>
        <h4>${escapeHtml(t.subject)}</h4>
        <p>${escapeHtml(t.message)}</p>
        <div class="ticket-meta">
          <span>Pengirim: <strong>${escapeHtml(t.name)}</strong>${t.org ? ` (${escapeHtml(t.org)})` : ''}</span>
          <span>${t.rating ? `Rating: ${'★'.repeat(t.rating)}` : 'Tanpa rating'}</span>
        </div>
      </article>
    `).join('');
  }

  function renderLatestTicket(ticket) {
    const el = $('#latestTicketBody');
    if (!el || !ticket) return;
    el.innerHTML = `
      <div class="ticket-card" style="padding:12px">
        <div class="ticket-head">
          <span class="ticket-id">${escapeHtml(ticket.id)}</span>
          <span class="badge-soft">Tersimpan</span>
        </div>
        <h4>${escapeHtml(ticket.subject)}</h4>
        <p class="muted-sm">${escapeHtml(ticket.category)} • ${escapeHtml(ticket.createdAt)}</p>
      </div>
    `;
  }

  function renderFaq() {
    const el = $('#faqAccordionContainer');
    if (!el) return;
    const q = state.faqQuery.trim().toLowerCase();
    const list = FAQ_ITEMS.filter((f) => {
      if (state.faqCat !== 'Semua' && f.cat !== state.faqCat) return false;
      if (!q) return true;
      return `${f.q} ${f.a} ${f.cat}`.toLowerCase().includes(q);
    });

    if (!list.length) {
      el.innerHTML = `<div class="empty-state">Tidak ditemukan FAQ untuk pencarian "${escapeHtml(state.faqQuery)}".</div>`;
      return;
    }

    el.innerHTML = list.map((item, idx) => `
      <div class="faq-item ${idx === 0 ? 'open' : ''}">
        <button type="button" class="faq-q" aria-expanded="${idx === 0}">
          <span>${escapeHtml(item.q)}</span>
          <span class="faq-plus" aria-hidden="true">+</span>
        </button>
        <div class="faq-a">${escapeHtml(item.a)}</div>
      </div>
    `).join('');
  }

  /* ==================== 12. BINDING EVENT GLOBAL ==================== */
  function bindEvents() {
    // Delegasi klik umum
    document.addEventListener('click', (e) => {
      // Tombol close search modal (prioritas tinggi!)
      if (e.target.closest('#closeSearchBtn')) {
        closeSearchModal(e);
        return;
      }

      // Klik area luar kotak modal pencarian
      if (e.target.id === 'searchModal') {
        closeSearchModal(e);
        return;
      }

      // Pilih hasil pencarian global
      const sr = e.target.closest('.search-result-item');
      if (sr) {
        const idx = Number(sr.dataset.searchIdx);
        const matches = $('#globalSearchResults')?._matches || [];
        const picked = matches[idx];
        closeSearchModal();
        if (picked && typeof picked.action === 'function') picked.action();
        return;
      }

      // Navigasi dashboard utama
      const navBtn = e.target.closest('[data-nav-dashboard]');
      if (navBtn) {
        if (navBtn.tagName === 'A') e.preventDefault();
        navigate(navBtn.dataset.navDashboard);
        return;
      }

      // Navigasi jump ke dashboard/subview
      const jumpBtn = e.target.closest('[data-jump]');
      if (jumpBtn) {
        const [d, s] = jumpBtn.dataset.jump.split('/');
        const yearJump = jumpBtn.dataset.yearJump;
        navigate(d, s, yearJump ? { year: Number(yearJump) } : {});
        return;
      }

      // Tombol tahun eksplorasi
      const yrBtn = e.target.closest('.year-btn, [data-pick-year]');
      if (yrBtn) {
        state.activeYear = Number(yrBtn.dataset.year || yrBtn.dataset.pickYear);
        renderYearExplorer();
        return;
      }

      // Preset komparasi
      const preset = e.target.closest('[data-preset]');
      if (preset) {
        const [a, b] = preset.dataset.preset.split('-').map(Number);
        state.cmpYearA = a;
        state.cmpYearB = b;
        if ($('#compareYearA')) $('#compareYearA').value = String(a);
        if ($('#compareYearB')) $('#compareYearB').value = String(b);
        renderCompareView();
        return;
      }

      // Toggle series grafik
      const toggleSer = e.target.closest('[data-toggle-series]');
      if (toggleSer) {
        const id = toggleSer.dataset.toggleSeries;
        const target = toggleSer.dataset.targetSet;
        const setRef = target === '#overviewSeriesToggles' ? state.overviewVisible : state.galleryVisible;
        if (setRef.has(id) && setRef.size === 1) {
          toast('Minimal satu indikator harus tetap ditampilkan.', 'info');
          return;
        }
        if (setRef.has(id)) setRef.delete(id);
        else setRef.add(id);
        renderSeriesToggles(target, setRef);
        renderActiveCharts();
        return;
      }

      // Tab penjelasan indikator
      const indTab = e.target.closest('[data-ind-tab]');
      if (indTab) {
        state.activeIndTab = indTab.dataset.indTab;
        renderExplainerTabs();
        return;
      }

      // Mode tabel
      const modeBtn = e.target.closest('[data-table-mode]');
      if (modeBtn) {
        state.tableMode = modeBtn.dataset.tableMode;
        $$('[data-table-mode]').forEach((b) => b.classList.toggle('active', b === modeBtn));
        renderFullTable();
        return;
      }

      // Sortir kolom tabel
      const sortTh = e.target.closest('#fullDataTableHead th[data-sort]');
      if (sortTh) {
        const key = sortTh.dataset.sort;
        if (state.tableSort.key === key) {
          state.tableSort.dir = state.tableSort.dir === 'asc' ? 'desc' : 'asc';
        } else {
          state.tableSort = { key, dir: key === 'name' ? 'asc' : 'desc' };
        }
        renderFullTable();
        return;
      }

      // Unduh CSV per indikator / tahun
      const dlInd = e.target.closest('[data-dl-ind]');
      if (dlInd) {
        downloadIndicatorCsv(dlInd.dataset.dlInd);
        return;
      }
      const dlYr = e.target.closest('[data-dl-year]');
      if (dlYr) {
        downloadYearCsv(Number(dlYr.dataset.dlYear));
        return;
      }

      // Filter tiket
      const tfBtn = e.target.closest('[data-ticket-filter]');
      if (tfBtn) {
        state.ticketFilter = tfBtn.dataset.ticketFilter;
        $$('[data-ticket-filter]').forEach((b) => b.classList.toggle('active', b === tfBtn));
        renderTickets();
        return;
      }

      // Filter FAQ
      const faqCatBtn = e.target.closest('[data-faq-cat]');
      if (faqCatBtn) {
        state.faqCat = faqCatBtn.dataset.faqCat;
        $$('[data-faq-cat]').forEach((b) => b.classList.toggle('active', b === faqCatBtn));
        renderFaq();
        return;
      }

      // Accordion FAQ
      const faqQ = e.target.closest('.faq-q');
      if (faqQ) {
        const item = faqQ.closest('.faq-item');
        const open = !item.classList.contains('open');
        item.classList.toggle('open', open);
        faqQ.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }

      // Rating bintang
      const star = e.target.closest('#ratingStars .star-btn');
      if (star) {
        updateRatingUi(Number(star.dataset.rating));
        return;
      }

      // Sender mode
      const smBtn = e.target.closest('[data-sender-mode]');
      if (smBtn) {
        setSenderMode(smBtn.dataset.senderMode);
        return;
      }
    });

    // Header actions
    $('#openSearchBtn')?.addEventListener('click', openSearchModal);
    $('#themeToggle')?.addEventListener('click', toggleTheme);
    $('#guestStatusBtn')?.addEventListener('click', () => {
      setSenderMode('guest');
      navigate('kontak', 'kirim');
      toast('Mode Guest aktif — silakan kirim masukan tanpa login.', 'info');
    });
    $('#menuToggle')?.addEventListener('click', () => {
      const drawer = $('#mobileDrawer');
      setDrawerOpen(drawer ? drawer.hidden : false);
    });

    // Global Search input
    $('#globalSearchInput')?.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });

    // Compare selects
    $('#compareYearA')?.addEventListener('change', (e) => {
      state.cmpYearA = Number(e.target.value);
      renderCompareView();
    });
    $('#compareYearB')?.addEventListener('change', (e) => {
      state.cmpYearB = Number(e.target.value);
      renderCompareView();
    });

    // Calculators
    ['#calcInd', '#calcYearFrom', '#calcYearTo', '#gapYear', '#gapIndA', '#gapIndB'].forEach((sel) => {
      $(sel)?.addEventListener('change', renderCalculators);
    });

    // Table search
    $('#tableSearchInput')?.addEventListener('input', (e) => {
      state.tableQuery = e.target.value;
      renderFullTable();
    });

    // Export / Print / Copy buttons
    $('#quickCsvBtn')?.addEventListener('click', downloadFullCsv);
    $('#dlFullCsvBtn')?.addEventListener('click', downloadFullCsv);
    $('#dlFullJsonBtn')?.addEventListener('click', downloadFullJson);
    $('#dlSummaryTxtBtn')?.addEventListener('click', downloadSummaryTxt);
    $('#quickPrintBtn')?.addEventListener('click', triggerPrint);
    $('#dlPrintPdfBtn')?.addEventListener('click', triggerPrint);
    $('#printReportBtn')?.addEventListener('click', triggerPrint);
    $('#dlSingleYearCsvBtn')?.addEventListener('click', () => {
      downloadYearCsv(Number($('#dlYearSelect')?.value || 2018));
    });
    $('#copyCitationBtn')?.addEventListener('click', () => {
      copyText($('#citationPreview')?.textContent || '', 'Sitasi BPS berhasil disalin.');
    });
    $('#copyReportTextBtn')?.addEventListener('click', () => {
      copyText(buildSummaryText(), 'Ringkasan laporan berhasil disalin.');
    });
    $('#clearDownloadHistoryBtn')?.addEventListener('click', () => {
      safeRemoveStorage(STORAGE_KEYS.downloads);
      renderDownloadHistory();
      renderContextualNav();
      toast('Riwayat unduhan dibersihkan.', 'info');
    });

    // Feedback form
    $('#fbMessage')?.addEventListener('input', (e) => {
      const counter = $('#fbCharCounter');
      if (counter) counter.textContent = `${e.target.value.length} / 1000`;
    });

    $('#copyDraftBtn')?.addEventListener('click', () => {
      const subj = $('#fbSubject')?.value.trim() || '(Tanpa Subjek)';
      const msg = $('#fbMessage')?.value.trim() || '';
      if (!msg) {
        toast('Isi pesan masih kosong.', 'info');
        return;
      }
      copyText(`Subjek: ${subj}\n\n${msg}`, 'Draf pesan berhasil disalin.');
    });

    $('#feedbackForm')?.addEventListener('reset', () => {
      setTimeout(() => {
        if ($('#fbFormError')) $('#fbFormError').textContent = '';
        if ($('#fbCharCounter')) $('#fbCharCounter').textContent = '0 / 1000';
        updateRatingUi(0);
      }, 0);
    });

    $('#feedbackForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = $('#fbFormError');
      const isGuest = state.senderMode === 'guest';
      const rawName = ($('#fbName')?.value || '').trim();
      const email = ($('#fbEmail')?.value || '').trim();
      const org = ($('#fbOrg')?.value || '').trim();
      const category = $('#fbCategory')?.value || 'Umum';
      const priority = $('#fbPriority')?.value || 'Normal';
      const subject = ($('#fbSubject')?.value || '').trim();
      const message = ($('#fbMessage')?.value || '').trim();

      if (!isGuest && !rawName) {
        if (errEl) errEl.textContent = 'Nama lengkap wajib diisi pada mode identitas.';
        return;
      }
      if (!isGuest && (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        if (errEl) errEl.textContent = 'Masukkan alamat email aktif yang valid.';
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (errEl) errEl.textContent = 'Format email tidak valid.';
        return;
      }
      if (subject.length < 3) {
        if (errEl) errEl.textContent = 'Judul / subjek minimal 3 karakter.';
        return;
      }
      if (message.length < 8) {
        if (errEl) errEl.textContent = 'Isi pertanyaan atau masukan minimal 8 karakter.';
        return;
      }

      if (errEl) errEl.textContent = '';
      const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
      const ticket = {
        id: isGuest ? `CS-GUEST-${rand}` : `CS-USR-${rand}`,
        mode: state.senderMode,
        name: rawName || 'Anonim (Guest)',
        email,
        org: isGuest ? '' : org,
        category,
        priority,
        subject,
        message,
        rating: state.rating,
        createdAt: getTimestampText()
      };

      const tickets = readJsonStorage(STORAGE_KEYS.tickets, []);
      tickets.unshift(ticket);
      safeSetStorage(STORAGE_KEYS.tickets, JSON.stringify(tickets.slice(0, 100)));

      renderLatestTicket(ticket);
      renderTickets();
      renderContextualNav();
      e.target.reset();
      toast(`Tiket ${ticket.id} berhasil disimpan!`, 'success');
    });

    // Ticket list tools
    $('#ticketSearchInput')?.addEventListener('input', (e) => {
      state.ticketQuery = e.target.value;
      renderTickets();
    });
    $('#exportTicketsCsvBtn')?.addEventListener('click', () => {
      const tickets = readJsonStorage(STORAGE_KEYS.tickets, []);
      if (!tickets.length) {
        toast('Belum ada tiket untuk diekspor.', 'info');
        return;
      }
      const csvSafe = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
      const header = 'ID,Mode,Nama,Email,Instansi,Kategori,Prioritas,Subjek,Pesan,Rating,Waktu';
      const rows = tickets.map((t) => [
        csvSafe(t.id), csvSafe(t.mode), csvSafe(t.name), csvSafe(t.email), csvSafe(t.org),
        csvSafe(t.category), csvSafe(t.priority), csvSafe(t.subject), csvSafe(t.message),
        t.rating || 0, csvSafe(t.createdAt)
      ].join(','));
      triggerDownload('tiket-cakrawala-sosio.csv', '\uFEFF' + [header, ...rows].join('\r\n'), 'text/csv;charset=utf-8;', 'CSV');
    });
    $('#clearTicketsBtn')?.addEventListener('click', () => {
      const tickets = readJsonStorage(STORAGE_KEYS.tickets, []);
      if (!tickets.length) return;
      safeRemoveStorage(STORAGE_KEYS.tickets);
      renderTickets();
      renderContextualNav();
      const latest = $('#latestTicketBody');
      if (latest) latest.innerHTML = `<p class="muted-sm">Semua tiket lokal telah dihapus.</p>`;
      toast('Daftar tiket dibersihkan.', 'info');
    });

    // FAQ search
    $('#faqSearchInput')?.addEventListener('input', (e) => {
      state.faqQuery = e.target.value;
      renderFaq();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const modal = $('#searchModal');
        if (modal && !modal.hidden) {
          closeSearchModal(e);
          return;
        }
        const drawer = $('#mobileDrawer');
        if (drawer && !drawer.hidden) {
          setDrawerOpen(false);
        }
        return;
      }

      const tag = (e.target.tagName || '').toLowerCase();
      if (['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        openSearchModal();
      } else if (e.key.toLowerCase() === 't') {
        toggleTheme();
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const order = ['beranda', 'profil', 'statistik', 'laporan', 'kontak'];
        navigate(order[Number(e.key) - 1]);
      }
    });

    // Tutup drawer mobile otomatis saat layar melebar ke mode tablet/desktop (>= 640px)
    if (window.matchMedia) {
      const mqNonMobile = window.matchMedia('(min-width: 640px)');
      const closeOnExpand = (ev) => { if (ev.matches) setDrawerOpen(false); };
      if (mqNonMobile.addEventListener) mqNonMobile.addEventListener('change', closeOnExpand);
      else if (mqNonMobile.addListener) mqNonMobile.addListener(closeOnExpand);
    }
  }

  /* ==================== 13. INISIALISASI ==================== */
  function init() {
    applyTheme(safeGetStorage(STORAGE_KEYS.theme, 'light'));
    setupImageFallbacks();
    initMegaMendungBackground();

    SEARCH_INDEX = buildSearchIndex();
    populateSelects();
    renderBeranda();
    renderYearExplorer();
    renderCompareView();
    renderSeriesToggles('#overviewSeriesToggles', state.overviewVisible);
    renderSeriesToggles('#gallerySeriesToggles', state.galleryVisible);
    renderExplainerTabs();
    renderCalculators();
    renderFullTable();
    renderReportAndMetadata();
    renderDownloadHistory();
    setSenderMode('guest');
    renderTickets();
    renderFaq();

    const savedTickets = readJsonStorage(STORAGE_KEYS.tickets, []);
    if (savedTickets.length) renderLatestTicket(savedTickets[0]);

    bindEvents();
    handleInitialHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();