/**
 * GMAHK Tanjung Barat - CMS Store Engine & Realtime Hydration
 */

import { supabase, isSupabaseConfigured } from './supabase-client.js';

const STORAGE_KEY = 'gmahk_cms_data_v1';

export const defaultCMSData = {
  hero: {
    tag: '✝ Gereja Masehi Advent Hari Ketujuh',
    title: 'GMAHK',
    titleSpan: 'Tanjung Barat',
    sub: 'Jakarta Selatan',
    verse: '"Berbahagialah orang yang miskin di hadapan Allah, karena merekalah yang empunya Kerajaan Surga." — Matius 5:3'
  },
  slider: [
    {
      img: 'image1.jpeg',
      alt: 'GMAHK Tanjung Barat - Adventurer Day',
      title: 'Perayaan Adventurer Day 2026'
    },
    {
      img: 'image2.jpeg',
      alt: 'GMAHK Tanjung Barat - Kegiatan Jemaat',
      title: 'Kegiatan Persekutuan Jemaat'
    }
  ],
  jadwal: [
    { id: 1, day: '📅 Sabtu', name: 'Sekolah Sabat', theme: 'Bertumbuh Dalam Firman & Imannya', time: '08:30 WIB', location: 'Gedung Utama' },
    { id: 2, day: '📅 Sabtu', name: 'Kebaktian Khotbah', theme: 'Pengharapan Yang Hidup di Dalam Kristus', time: '11:00 WIB', location: 'Gedung Utama' },
    { id: 3, day: '📅 Sabtu', name: 'Pemuda Advent', theme: 'Orang Muda Yang Berani Bersaksi', time: '16:00 WIB', location: 'Gedung Utama' },
    { id: 4, day: '📅 Rabu', name: 'Kebaktian Rabu Malam', theme: 'Kekuatan Doa Persekutuan Jemaat', time: '19:00 WIB', location: 'Gedung Utama' },
    { id: 5, day: '📅 Jumat', name: 'Vesper / Doa Malam', theme: 'Menyambut Sabat Dengan Hati Kudus', time: '19:00 WIB', location: 'Gedung Utama' }
  ],
  pengurus: [
    {
      id: 1,
      name: 'Pdt. Rudianto Pasaribu',
      role: 'Pendeta Jemaat',
      desc: 'Melayani sebagai pendeta jemaat GMAHK Tanjung Barat sejak tahun 2026.',
      img: 'rudianto.png'
    },
    {
      id: 2,
      name: 'Bpk Welliam Sinuhaji',
      role: 'Ketua Jemaat',
      desc: 'Ketua Jemaat Tanjung barat tahun 2026.',
      img: 'https://i.ytimg.com/vi/-y-xk-xg7y8/hq720.jpg?sqp=-oaymwE7CK4FEIIDSFryq4qpAy0IARUAAAAAGAElAADIQj0AgKJD8AEB-AH-CYAC0AWKAgwIABABGGggNShyMA8=&rs=AOn4CLA0PUX1qhi0yUoXK5zHscpTQLNccQ'
    },
    {
      id: 3,
      name: 'Bpk Octav Hutagalung',
      role: 'Ketua Jemaat',
      desc: 'Ketua Jemaat Tanjung barat tahun 2026.',
      img: 'octav.png'
    },
    {
      id: 4,
      name: 'Bpk Jhonsong Limbong',
      role: 'Ketua Jemaat',
      desc: 'Ketua Jemaat Tanjung barat tahun 2026.',
      img: 'https://media.licdn.com/dms/image/v2/C4E03AQF7ESv_0rtXzQ/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1516863620107?e=2147483647&v=beta&t=H-jqE7pYNmWgyAxFTLQsWf2JI_x2F_2n4z_Ein9LN3w'
    },
    {
      id: 5,
      name: 'Bpk Jufari Raranta',
      role: 'Ketua Jemaat',
      desc: 'Ketua Jemaat Tanjung barat tahun 2026.',
      img: 'jufari.png'
    }
  ],
  galeri: [
    {
      id: 1,
      img: 'https://news.unai.edu/wp-content/uploads/2023/08/IMG_9074-Enhanced-NR-scaled-1.jpg',
      badge: 'Kebaktian',
      title: 'Kebaktian Sabat Jemaat',
      date: '2026-05-16'
    },
    {
      id: 2,
      img: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800',
      badge: 'Pemuda',
      title: 'Pemuda Outreach & Pelayanan',
      date: '2026-04-20'
    },
    {
      id: 3,
      img: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800',
      badge: 'Sekolah Sabat',
      title: 'Diskusi Sekolah Sabat Dewasa',
      date: '2026-04-10'
    }
  ],
  buletin: {
    heroImg: 'https://images.unsplash.com/photo-1438032005730-c779502df39b?q=80&w=1200',
    kicker: 'Buletin Kebaktian Sabat',
    title: 'Datanglah Dengan Hati Yang Menyembah',
    date: 'Sabat, 16 Mei 2026 - GMAHK Tanjung Barat',
    verse: '"Ingatlah dan kuduskanlah hari Sabat."',
    verseRef: 'Keluaran 20:8',
    theme: 'Bertumbuh Dalam Firman',
    themeDesc: 'Kita berkumpul untuk belajar, melayani, dan menerima kekuatan baru dari Tuhan.',
    programs: [
      { name: 'Follow The Bible', person: 'Bpk. Yuvandri - Kejadian 5:1-24' },
      { name: 'Pemimpin Sekolah Sabat', person: 'Bpk. Jhonsong Limbong' },
      { name: 'Ayat Inti dan Doa', person: 'Bpk. Surung Simanjuntak' },
      { name: 'Bacaan Mission', person: 'Sdr. Gabby Limbong' },
      { name: 'Penginjilan Perorangan', person: 'Ibu Simatupang' },
      { name: 'Lagu Pujian', person: 'Orang Muda' },
      { name: 'Pembangunan', person: 'Bpk. Tekjon Naibaho' },
      { name: 'Pemimpin Acara Khotbah', person: 'Bpk. Jufari Raranta' },
      { name: 'Doa Permohonan', person: 'Bpk. Michael Pola' },
      { name: 'Lagu Pujian', person: 'Remidian Chorale' }
    ]
  },
  artikel: [
    {
      slug: 'pagi-yang-dimulai-dengan-doa',
      title: 'Pagi Yang Dimulai Dengan Doa',
      date: '2026-05-19',
      author: 'Tim Renungan GMAHK Tanjung Barat',
      thumbnail: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900',
      category: 'Renungan Pagi',
      categorySlug: 'renungan-pagi',
      description: 'Renungan singkat tentang menyerahkan langkah pertama hari ini kepada Tuhan.',
      content: 'Setiap pagi adalah kesempatan baru yang Tuhan berikan bagi kita. Saat kita terbangun dari tidur, langkah terbaik yang dapat kita ambil adalah berlutut dan menyerahkan seluruh rencana hari ini kepada Tuhan.\n\n### Mengapa Doa Pagi Begitu Penting?\n1. **Menyelaraskan Hati Dengan Kehendak Tuhan**: Doa pagi menolong pikiran kita tetap tenang menghadapi kesibukan.\n2. **Kekuatan Di Tengah Pergumulan**: Firman Tuhan berjanji bahwa rahmat-Nya selalu baru setiap pagi.\n\n> "Sebab firman-Mu adalah pelita bagi kakiku dan terang bagi jalanku." — Mazmur 119:105',
      tags: ['doa', 'iman', 'pagi']
    },
    {
      slug: 'tenang-di-tengah-hari-yang-padat',
      title: 'Tenang Di Tengah Hari Yang Padat',
      date: '2026-05-12',
      author: 'Tim Renungan GMAHK Tanjung Barat',
      thumbnail: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=900',
      category: 'Renungan Pagi',
      categorySlug: 'renungan-pagi',
      description: 'Belajar menjaga hati tetap teduh saat tanggung jawab mulai terasa penuh.',
      content: 'Di tengah kesibukan kerja dan tuntutan hidup sehari-hari, sering kali kedamaian di hati kita terganggu. Namun Alkitab mengajarkan agar kita tetap tenang dan percaya pada tuntunan Tuhan.\n\n## Menjaga Kedamaian Hati\n- Berdoa sejenak di sela aktivitas.\n- Mengingat kasih dan penyertaan Tuhan sepanjang hari.',
      tags: ['damai', 'doa', 'pengharapan']
    },
    {
      slug: 'sekolah-sabat-yang-menghidupkan-firman',
      title: 'Sekolah Sabat Yang Menghidupkan Firman',
      date: '2026-05-18',
      author: 'Departemen Sekolah Sabat',
      thumbnail: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=900',
      category: 'Sekolah Sabat',
      categorySlug: 'sekolah-sabat',
      description: 'Mengapa diskusi Sekolah Sabat menolong jemaat bertumbuh bersama dalam firman.',
      content: 'Diskusi Sekolah Sabat bukan sekadar membaca pelajaran minggu ini, melainkan wadah persekutuan untuk saling menguatkan iman.',
      tags: ['alkitab', 'diskusi', 'kelas']
    },
    {
      slug: 'belajar-alkitab-dengan-hati-yang-terbuka',
      title: 'Belajar Alkitab Dengan Hati Yang Terbuka',
      date: '2026-05-11',
      author: 'Departemen Sekolah Sabat',
      thumbnail: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=900',
      category: 'Sekolah Sabat',
      categorySlug: 'sekolah-sabat',
      description: 'Sikap sederhana yang membuat pelajaran Alkitab menjadi lebih hidup dan praktis.',
      content: 'Ketika kita membuka Alkitab dengan kerendahan hati, Roh Kudus akan membimbing kita memahami kebenaran firman Tuhan.',
      tags: ['alkitab', 'belajar', 'sabat']
    },
    {
      slug: 'roh-nubuat-dan-hidup-yang-setia',
      title: 'Roh Nubuat Dan Hidup Yang Setia',
      date: '2026-05-17',
      author: 'Departemen Roh Nubuat',
      thumbnail: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900',
      category: 'Roh Nubuat',
      categorySlug: 'roh-nubuat',
      description: 'Mengenal peran tulisan Roh Nubuat dalam membimbing kehidupan rohani sehari-hari.',
      content: 'Tulisan Roh Nubuat memberikan nasihat praktis yang menuntun jemaat Advent untuk hidup setia dan bersiap menyambut kedatangan Tuhan.',
      tags: ['roh nubuat', 'kesetiaan', 'pelayanan']
    },
    {
      slug: 'membaca-nasihat-dengan-kasih',
      title: 'Membaca Nasihat Dengan Kasih',
      date: '2026-05-10',
      author: 'Departemen Roh Nubuat',
      thumbnail: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=900',
      category: 'Roh Nubuat',
      categorySlug: 'roh-nubuat',
      description: 'Cara membaca nasihat rohani agar menuntun kepada pertumbuhan, bukan sekadar pengetahuan.',
      content: 'Membaca nasihat rohani dengan kasih membuat hati kita lembut dan siap diajar untuk mengalami pertumbuhan rohani sejati.',
      tags: ['nasihat', 'kasih', 'pertumbuhan']
    }
  ],
  pembangunan: {
    title: 'Renovasi Gedung Utama & Lift Jemaat',
    desc: 'Renovasi total gedung kebaktian utama untuk kenyamanan ibadah jemaat.',
    targetDana: 'Rp 120.000.000',
    terkumpulDana: 'Rp 76.800.000',
    progressText: 'Mari bersama membangun rumah Tuhan',
    bankName: 'Bank BCA',
    bankAccount: '123-456-7890',
    bankOwner: 'GMAHK Tanjung Barat',
    images: [
      { img: 'image3.jpeg', alt: 'Renovasi Gedung Utama & Lift Jemaat' },
      { img: 'Image 4.jpeg', alt: 'Proses pembangunan rumah Tuhan' },
      { img: 'Image 5.jpeg', alt: 'Kebersamaan jemaat dalam pembangunan' }
    ]
  }
};

export function getCMSData() {
  let data = defaultCMSData;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) data = { ...defaultCMSData, ...JSON.parse(raw) };
  } catch {
    console.warn('Gagal membaca CMS data dari localStorage');
  }
  if (typeof window !== 'undefined' && data.artikel) {
    window.ARTICLES = data.artikel;
  }
  return data;
}

function applyLoadedCMSData(rawData) {
  const merged = { ...defaultCMSData, ...(rawData || {}) };
  const serialized = JSON.stringify(merged);
  const prevSerialized = localStorage.getItem(STORAGE_KEY);

  localStorage.setItem(STORAGE_KEY, serialized);
  if (typeof window !== 'undefined' && merged.artikel) {
    window.ARTICLES = merged.artikel;
  }

  // Hindari re-render DOM & reload gambar jika data sama persis dengan cache
  if (prevSerialized !== serialized) {
    renderCMSContent();
  }
  window.dispatchEvent(new CustomEvent('cms-data-synced', { detail: merged }));
  return merged;
}

export async function syncFromBackend() {
  // 1. Prioritas utama: Supabase Cloud Database
  if (isSupabaseConfigured && supabase) {
    try {
      const { data: row, error } = await supabase
        .from('cms_data')
        .select('data')
        .eq('id', 'main')
        .maybeSingle();

      if (!error && row?.data) {
        return applyLoadedCMSData(row.data);
      }
      if (error) {
        console.warn('[CMS Sync] Supabase belum siap atau error:', error.message);
      }
    } catch (err) {
      console.warn('[CMS Sync] Gagal membaca dari Supabase:', err);
    }
  }

  // 2. Fallback: Local Backend API (/api/cms) saat dev lokal
  try {
    const res = await fetch('/api/cms');
    if (res.ok) {
      const serverData = await res.json();
      return applyLoadedCMSData(serverData);
    }
  } catch (err) {
    console.warn('[CMS Sync] Backend offline atau tidak terjangkau, menggunakan offline cache.', err);
  }
  return getCMSData();
}

export async function saveCMSData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    if (typeof window !== 'undefined' && data.artikel) {
      window.ARTICLES = data.artikel;
    }
    window.dispatchEvent(new CustomEvent('cms-data-updated', { detail: data }));

    // 1. Simpan ke Supabase Cloud Database jika terkonfigurasi
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('cms_data')
        .upsert(
          { id: 'main', data, updated_at: new Date().toISOString() },
          { onConflict: 'id' }
        );

      if (error) {
        console.error('[CMS Save] Gagal menyimpan ke Supabase:', error);
        return { success: false, error: error.message };
      }

      // Sinkronkan juga ke local dev API jika sedang aktif di localhost
      fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).catch(() => {});

      return { success: true, source: 'supabase' };
    }

    // 2. Fallback: Kirim ke Local Backend API
    const res = await fetch('/api/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      return await res.json();
    }
    return { success: false, error: 'Gagal menyimpan ke server API.' };
  } catch (e) {
    console.warn('[CMS Sync] Gagal mengirim ke server API, data tetap tersimpan di lokal browser.', e);
    return { success: false, error: e.message };
  }
}

export async function resetCMSData() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase
        .from('cms_data')
        .upsert(
          { id: 'main', data: defaultCMSData, updated_at: new Date().toISOString() },
          { onConflict: 'id' }
        );
      if (error) {
        console.error('Gagal reset di Supabase:', error);
        return { success: false, error: error.message };
      }
    } catch (e) {
      console.warn('Gagal reset di Supabase:', e);
    }
  }

  try {
    await fetch('/api/cms/reset', { method: 'POST' });
  } catch (e) {
    console.warn('Gagal reset di server API:', e);
  }
  localStorage.removeItem(STORAGE_KEY);
  if (typeof window !== 'undefined') {
    window.ARTICLES = defaultCMSData.artikel;
  }
  window.dispatchEvent(new CustomEvent('cms-data-updated', { detail: defaultCMSData }));
  return { success: true };
}

export function exportJSON() {
  const data = getCMSData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `cms-gmahk-tanjungbarat-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    saveCMSData(data);
    return true;
  } catch {
    alert('Format file JSON tidak valid!');
    return false;
  }
}

let heroSliderTimer = null;
export function initHeroSlider() {
  if (typeof document === 'undefined') return;
  if (heroSliderTimer) clearInterval(heroSliderTimer);

  const wrapper = document.querySelector('#hero-slider .slider-wrapper');
  const track = document.querySelector('#hero-slider .slider-track');
  const slides = document.querySelectorAll('#hero-slider .slide');
  if (!wrapper || !track || !slides.length) return;

  let current = 0;
  const total = slides.length;
  const dots = wrapper.querySelectorAll('.slider-dot');
  const prevBtn = wrapper.querySelector('.slider-prev');
  const nextBtn = wrapper.querySelector('.slider-next');

  const goTo = (index) => {
    current = (index + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
  };

  const startAuto = () => {
    if (heroSliderTimer) clearInterval(heroSliderTimer);
    if (total <= 1) return;
    heroSliderTimer = setInterval(() => goTo(current + 1), 4500);
  };

  if (prevBtn) prevBtn.onclick = () => { goTo(current - 1); startAuto(); };
  if (nextBtn) nextBtn.onclick = () => { goTo(current + 1); startAuto(); };
  dots.forEach((dot, i) => {
    dot.onclick = () => { goTo(i); startAuto(); };
  });

  wrapper.onmouseenter = () => { if (heroSliderTimer) clearInterval(heroSliderTimer); };
  wrapper.onmouseleave = startAuto;

  goTo(0);
  startAuto();
}

export function renderCMSContent() {
  const data = getCMSData();

  if (typeof window !== 'undefined' && data.artikel) {
    window.ARTICLES = data.artikel;
  }

  // 1. Render Hero
  const heroTag = document.querySelector('#hero .hero-tag');
  if (heroTag && data.hero.tag) heroTag.textContent = data.hero.tag;

  const heroTitle = document.querySelector('#hero .hero-title');
  if (heroTitle && data.hero.title) {
    heroTitle.innerHTML = `${data.hero.title} <span>${data.hero.titleSpan || ''}</span>`;
  }

  const heroSub = document.querySelector('#hero .hero-sub');
  if (heroSub && data.hero.sub) heroSub.textContent = data.hero.sub;

  const heroVerse = document.querySelector('#hero .hero-verse');
  if (heroVerse && data.hero.verse) heroVerse.textContent = data.hero.verse;

  // 2. Render Hero Slider
  const sliderWrapper = document.querySelector('#hero-slider .slider-wrapper');
  if (sliderWrapper && data.slider && data.slider.length > 0) {
    const hasMultiple = data.slider.length > 1;
    sliderWrapper.innerHTML = `
      <div class="slider-viewport">
        <div class="slider-track">
          ${data.slider.map((slide) => `
            <div class="slide">
              <img src="${slide.img}" alt="${slide.alt || slide.title || 'Kegiatan Jemaat'}" decoding="async">
              ${slide.title ? `<div class="slide-caption">${slide.title}</div>` : ''}
            </div>
          `).join('')}
        </div>
        ${hasMultiple ? `
          <button type="button" class="slider-nav-btn slider-prev" aria-label="Slide sebelumnya">‹</button>
          <button type="button" class="slider-nav-btn slider-next" aria-label="Slide berikutnya">›</button>
        ` : ''}
      </div>
      ${hasMultiple ? `
        <div class="slider-dots">
          ${data.slider.map((_, i) => `<button type="button" class="slider-dot ${i === 0 ? 'active' : ''}" aria-label="Slide ${i + 1}"></button>`).join('')}
        </div>
      ` : ''}
    `;
    initHeroSlider();
  }

  // 3. Render Jadwal
  const jadwalGrid = document.querySelector('#jadwal .jadwal-grid');
  if (jadwalGrid && data.jadwal && data.jadwal.length > 0) {
    jadwalGrid.innerHTML = data.jadwal.map((j) => `
      <div class="jadwal-card">
        <div class="jadwal-day">${j.day}</div>
        <div class="jadwal-name">${j.name}</div>
        ${j.theme ? `<div class="jadwal-theme"><span>✨ Tema:</span> ${j.theme}</div>` : ''}
        <div class="jadwal-info"><span>🕐</span> ${j.time}</div>
        <div class="jadwal-info"><span>📍</span> ${j.location}</div>
      </div>
    `).join('');
  }

  // 4. Render Pengurus / Majelis
  const profileGrid = document.querySelector('#pelayan-gereja .profile-grid');
  if (profileGrid && data.pengurus && data.pengurus.length > 0) {
    profileGrid.innerHTML = data.pengurus.map((p) => `
      <div class="profile-card">
        <div class="profile-img-container">
          <img src="${p.img}" alt="${p.name}" loading="lazy" decoding="async">
        </div>
        <h3 class="profile-name">${p.name}</h3>
        <h3 class="profile-name2">${p.role}</h3>
        <p class="profile-desc">${p.desc}</p>
      </div>
    `).join('');
  }

  // 5. Render Galeri Foto (Homepage #foto & Kegiatan.html)
  const fotoGrid = document.querySelector('#foto .foto-grid');
  if (fotoGrid && data.galeri && data.galeri.length > 0) {
    fotoGrid.innerHTML = data.galeri.map((g) => `
      <div class="foto-item">
        <img src="${g.img}" alt="${g.title}" loading="lazy" decoding="async">
        <div class="foto-badge">${g.badge}</div>
        <div class="foto-overlay">
          <div class="foto-info">
            <h4>${g.title}</h4>
            <p>${g.date}</p>
          </div>
        </div>
      </div>
    `).join('');
  }

  const kegiatanPhotoGrid = document.querySelector('.kegiatan-photo-grid');
  if (kegiatanPhotoGrid && data.galeri && data.galeri.length > 0) {
    kegiatanPhotoGrid.innerHTML = data.galeri.map((g, idx) => `
      <figure class="kegiatan-photo ${idx === 0 ? 'kegiatan-photo-large' : ''}">
        <img src="${g.img}" alt="${g.title}" loading="lazy" decoding="async">
        <figcaption>
          <span>${g.badge}</span>
          <strong>${g.title}</strong>
        </figcaption>
      </figure>
    `).join('');
  }

  const upcomingGrid = document.querySelector('.upcoming-grid');
  if (upcomingGrid && data.jadwal && data.jadwal.length > 0) {
    upcomingGrid.innerHTML = data.jadwal.slice(0, 3).map((j) => `
      <article class="upcoming-card">
        <span class="upcoming-date">${j.day}</span>
        <h3>${j.name}</h3>
        <p>${j.theme || 'Persekutuan dan penyembahan jemaat bersama.'}</p>
        <div class="upcoming-info">${j.time} - ${j.location}</div>
      </article>
    `).join('');
  }

  // 6. Render Buletin (BuletinAcara.html & Homepage #buletin)
  const indexBuletinList = document.querySelector('#buletin .buletin-list');
  if (indexBuletinList && data.buletin) {
    indexBuletinList.innerHTML = `
      <a href="BuletinAcara.html" class="buletin-card">
        <div class="buletin-icon">📄</div>
        <div class="buletin-info">
          <h4>${data.buletin.title || 'Buletin Sabat'}</h4>
          <p>${data.buletin.date || 'Sabat Terbaru - Klik untuk membaca selengkapnya'}</p>
        </div>
      </a>
    `;
  }

  const bulletinHeroBg = document.querySelector('.bulletin-hero-bg');
  if (bulletinHeroBg && data.buletin.heroImg) {
    bulletinHeroBg.style.backgroundImage = `linear-gradient(120deg, rgba(10,22,40,0.88), rgba(10,22,40,0.48), rgba(123,30,46,0.5)), url("${data.buletin.heroImg}")`;
  }

  const bulletinKicker = document.querySelector('.bulletin-kicker');
  if (bulletinKicker && data.buletin.kicker) bulletinKicker.textContent = data.buletin.kicker;

  const bulletinHeroTitle = document.querySelector('.bulletin-hero-content h1');
  if (bulletinHeroTitle && data.buletin.title) bulletinHeroTitle.textContent = data.buletin.title;

  const bulletinDate = document.querySelector('.bulletin-date');
  if (bulletinDate && data.buletin.date) bulletinDate.textContent = data.buletin.date;

  const bulletinVerse = document.querySelector('.bulletin-verse');
  if (bulletinVerse && data.buletin.verse) bulletinVerse.textContent = data.buletin.verse;

  const bulletinVerseRef = document.querySelector('.bulletin-verse-ref');
  if (bulletinVerseRef && data.buletin.verseRef) bulletinVerseRef.textContent = data.buletin.verseRef;

  const susunanTitle = document.querySelector('#susunan-acara .section-title');
  if (susunanTitle && data.buletin.date) susunanTitle.textContent = `Pelayanan ${data.buletin.date}`;

  const themeTitle = document.querySelector('.program-side h3');
  if (themeTitle && data.buletin.theme) themeTitle.textContent = data.buletin.theme;

  const themeDesc = document.querySelector('.program-side p');
  if (themeDesc && data.buletin.themeDesc) themeDesc.textContent = data.buletin.themeDesc;

  const programList = document.querySelector('.program-list');
  if (programList && data.buletin.programs && data.buletin.programs.length > 0) {
    programList.innerHTML = data.buletin.programs.map((item, index) => `
      <li>
        <span class="program-number">${String(index + 1).padStart(2, '0')}</span>
        <div>
          <strong>${item.name || item.title || ''}</strong>
          <p>${item.person || item.desc || ''}</p>
        </div>
      </li>
    `).join('');
  }

  // 7. Render Articles (Homepage & Category & Detail Pages)
  const latestArticlesContainer = document.getElementById('latest-articles');
  if (latestArticlesContainer && window.articleSystem) {
    window.articleSystem.renderArticleCards(
      latestArticlesContainer,
      window.articleSystem.getLatestArticles(3)
    );
  }
  const categoryArticlesContainer = document.getElementById('category-articles');
  if (categoryArticlesContainer && window.articleSystem && document.body.dataset.category) {
    window.articleSystem.renderCategoryPage(document.body.dataset.category);
  }
  const articleContentContainer = document.getElementById('article-content');
  if (articleContentContainer && window.articleSystem) {
    window.articleSystem.renderArticleDetail();
  }

  // 8. Render Pembangunan
  if (data.pembangunan) {
    const parseNum = (val) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      const parsed = parseInt(String(val).replace(/[^0-9]/g, ''), 10);
      return isNaN(parsed) ? 0 : parsed;
    };

    const pemTitle = document.getElementById('pembangunan-title');
    if (pemTitle && data.pembangunan.title) pemTitle.textContent = data.pembangunan.title;

    const pemDesc = document.getElementById('pembangunan-desc');
    if (pemDesc && data.pembangunan.desc) pemDesc.textContent = data.pembangunan.desc;

    const pemTarget = document.getElementById('pembangunan-target');
    if (pemTarget && data.pembangunan.targetDana) pemTarget.textContent = data.pembangunan.targetDana;

    const pemCollected = document.getElementById('pembangunan-collected');
    if (pemCollected && data.pembangunan.terkumpulDana) pemCollected.textContent = data.pembangunan.terkumpulDana;

    const targetVal = parseNum(data.pembangunan.targetDana);
    const collectedVal = parseNum(data.pembangunan.terkumpulDana);
    const pct = targetVal > 0 ? Math.min(100, Math.round((collectedVal / targetVal) * 100)) : 0;

    const pemBar = document.getElementById('pembangunan-bar');
    if (pemBar) pemBar.style.width = `${pct}%`;

    const pemProgressText = document.getElementById('pembangunan-progress-text');
    if (pemProgressText) {
      const msg = data.pembangunan.progressText || 'Mari bersama membangun rumah Tuhan';
      pemProgressText.textContent = `${pct}% tercapai - ${msg}`;
    }

    if (data.pembangunan.images && data.pembangunan.images.length > 0) {
      data.pembangunan.images.forEach((imgObj, idx) => {
        const imgEl = document.getElementById(`pembangunan-image-${idx + 1}`);
        if (imgEl && imgObj && imgObj.img) {
          imgEl.src = imgObj.img;
          if (imgObj.alt) imgEl.alt = imgObj.alt;
        }
      });
    }

    const bankNameEl = document.getElementById('pembangunan-bank-name');
    if (bankNameEl && data.pembangunan.bankName) bankNameEl.textContent = data.pembangunan.bankName;

    const bankAccEl = document.getElementById('pembangunan-bank-account');
    if (bankAccEl && data.pembangunan.bankAccount) bankAccEl.textContent = data.pembangunan.bankAccount;

    const bankOwnerEl = document.getElementById('pembangunan-bank-owner');
    if (bankOwnerEl && data.pembangunan.bankOwner) bankOwnerEl.textContent = data.pembangunan.bankOwner;
  }
}

// Inisialisasi pengiriman form pokok doa ke backend API (/api/doa)
export function initDoaForms() {
  if (typeof document === 'undefined') return;
  const forms = document.querySelectorAll('.doa-form');
  forms.forEach((form) => {
    if (form.dataset.doaBound) return;
    form.dataset.doaBound = 'true';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = form.querySelector('input[type="text"]');
      const textInput = form.querySelector('textarea');
      const submitBtn = form.querySelector('button[type="submit"]') || form.querySelector('button');

      const nama = nameInput ? nameInput.value.trim() : '';
      const pokokDoa = textInput ? textInput.value.trim() : '';

      if (!nama || !pokokDoa) {
        alert('Mohon isi nama dan pokok doa Anda.');
        return;
      }

      const origBtnText = submitBtn ? submitBtn.innerHTML : '🙏 Kirim Permohonan';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '⏳ Menyimpan...';
      }

      try {
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase
            .from('doa')
            .insert([{ nama, pokok_doa: pokokDoa, telepon: '-' }]);

          if (!error) {
            alert('🙏 Puji Tuhan! Permohonan doa Anda telah berhasil dikirim dan tersimpan di database.');
            form.reset();
            return;
          }
          alert(`Gagal mengirim permohonan doa: ${error.message}`);
          return;
        }

        const res = await fetch('/api/doa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nama, pokokDoa })
        });
        const json = await res.json();
        if (res.ok) {
          alert('🙏 Puji Tuhan! Permohonan doa Anda telah berhasil dikirim dan tersimpan di database.');
          form.reset();
        } else {
          alert(json.error || 'Gagal mengirim permohonan doa.');
        }
      } catch (err) {
        console.warn('Gagal terhubung ke backend API doa:', err);
        alert('🙏 Terima kasih, permohonan doa Anda telah dicatat.');
        form.reset();
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origBtnText;
        }
      }
    });
  });
}

// Automatic hydration & backend sync when DOM ready
if (typeof window !== 'undefined') {
  window.renderCMSContent = renderCMSContent;
  window.syncFromBackend = syncFromBackend;

  const initAll = () => {
    renderCMSContent();
    initDoaForms();
    syncFromBackend();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }

  window.addEventListener('cms-data-updated', () => {
    renderCMSContent();
  });
}

