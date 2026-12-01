-- ============================================================================
-- Seed Data Awal CMS Website GMAHK Tanjung Barat
-- Diambil dari data/cms-data.json
-- Aman dijalankan ulang (tidak menimpa data jika record 'main' sudah ada)
-- ============================================================================

insert into public.cms_data (id, data)
values (
  'main',
  $cms_json$
{
  "hero": {
    "tag": "✝ Gereja Masehi Advent Hari Ketujuh",
    "title": "GMAHK",
    "titleSpan": "Tanjung Barat",
    "sub": "Jakarta Selatan",
    "verse": "\"Berbahagialah orang yang miskin di hadapan Allah, karena merekalah yang empunya Kerajaan Surga.\" — Matius 5:3"
  },
  "slider": [
    {
      "img": "image1.jpeg",
      "alt": "GMAHK Tanjung Barat - Adventurer Day",
      "title": "Perayaan Adventurer Day 2026"
    },
    {
      "img": "image2.jpeg",
      "alt": "GMAHK Tanjung Barat - Kegiatan Jemaat",
      "title": "Kegiatan Persekutuan Jemaat"
    }
  ],
  "jadwal": [
    {
      "id": 1,
      "day": "📅 Sabtu",
      "name": "Sekolah Sabat",
      "theme": "Bertumbuh Dalam Firman & Imannya",
      "time": "08:30 WIB",
      "location": "Gedung Utama"
    },
    {
      "id": 2,
      "day": "📅 Sabtu",
      "name": "Kebaktian Khotbah",
      "theme": "Pengharapan Yang Hidup di Dalam Kristus",
      "time": "11:00 WIB",
      "location": "Gedung Utama"
    },
    {
      "id": 3,
      "day": "📅 Sabtu",
      "name": "Pemuda Advent",
      "theme": "Orang Muda Yang Berani Bersaksi",
      "time": "16:00 WIB",
      "location": "Gedung Utama"
    },
    {
      "id": 4,
      "day": "📅 Rabu",
      "name": "Kebaktian Rabu Malam",
      "theme": "Kekuatan Doa Persekutuan Jemaat",
      "time": "19:00 WIB",
      "location": "Gedung Utama"
    },
    {
      "id": 5,
      "day": "📅 Jumat",
      "name": "Vesper / Doa Malam",
      "theme": "Menyambut Sabat Dengan Hati Kudus",
      "time": "19:00 WIB",
      "location": "Gedung Utama"
    }
  ],
  "pengurus": [
    {
      "id": 1,
      "name": "Pdt. Rudianto Pasaribu",
      "role": "Pendeta Jemaat",
      "desc": "Melayani sebagai pendeta jemaat GMAHK Tanjung Barat sejak tahun 2026.",
      "img": "/uploads/1794364276989-Pdt__Rudianto.jpg"
    },
    {
      "id": 2,
      "name": "Bpk Welliam Sinuhaji",
      "role": "Ketua Jemaat",
      "desc": "Ketua Jemaat Tanjung barat tahun 2026.",
      "img": "/uploads/1794364450357-Screenshot_2026-11-11_at_09_33_50.png"
    },
    {
      "id": 3,
      "name": "Bpk Octav Hutagalung",
      "role": "Ketua Jemaat",
      "desc": "Ketua Jemaat Tanjung barat tahun 2026.",
      "img": "/uploads/1794364689761-Screenshot_2026-11-11_at_09_33_50.png"
    },
    {
      "id": 4,
      "name": "Bpk Jhonsong Limbong",
      "role": "Ketua Jemaat",
      "desc": "Ketua Jemaat Tanjung barat tahun 2026.",
      "img": "https://media.licdn.com/dms/image/v2/C4E03AQF7ESv_0rtXzQ/profile-displayphoto-shrink_200_200/profile-displayphoto-shrink_200_200/0/1516863620107?e=2147483647&v=beta&t=H-jqE7pYNmWgyAxFTLQsWf2JI_x2F_2n4z_Ein9LN3w"
    },
    {
      "id": 5,
      "name": "Bpk Jufari Raranta",
      "role": "Ketua Jemaat",
      "desc": "Ketua Jemaat Tanjung barat tahun 2026.",
      "img": "jufari.png"
    }
  ],
  "galeri": [
    {
      "id": 1,
      "img": "https://news.unai.edu/wp-content/uploads/2023/08/IMG_9074-Enhanced-NR-scaled-1.jpg",
      "badge": "Kebaktian",
      "title": "Kebaktian Sabat Jemaat",
      "date": "2026-05-16"
    },
    {
      "id": 2,
      "img": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800",
      "badge": "Pemuda",
      "title": "Pemuda Outreach & Pelayanan",
      "date": "2026-04-20"
    },
    {
      "id": 3,
      "img": "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800",
      "badge": "Sekolah Sabat",
      "title": "Diskusi Sekolah Sabat Dewasa",
      "date": "2026-04-10"
    }
  ],
  "buletin": {
    "heroImg": "https://images.unsplash.com/photo-1438032005730-c779502df39b?q=80&w=1200",
    "kicker": "Buletin Kebaktian Sabat",
    "title": "Datanglah Dengan Hati Yang Menyembah",
    "date": "Sabat, 17 Mei 2026 - GMAHK Tanjung Barat",
    "verse": "\"Ingatlah dan kuduskanlah hari Sabat.\"",
    "verseRef": "Keluaran 20:8",
    "theme": "Bertumbuh Dalam Firman",
    "themeDesc": "Kita berkumpul untuk belajar, melayani, dan menerima kekuatan baru dari Tuhan.",
    "programs": [
      {
        "name": "Follow The Bible",
        "person": "Bpk. Yuvandri - Kejadian 5:1-24"
      },
      {
        "name": "Pemimpin Sekolah Sabat",
        "person": "Bpk. Jhonsong Limbong"
      },
      {
        "name": "Ayat Inti dan Doa",
        "person": "Bpk. Surung Simanjuntak"
      },
      {
        "name": "Bacaan Mission",
        "person": "Sdr. Gabby Limbong"
      },
      {
        "name": "Penginjilan Perorangan",
        "person": "Ibu Simatupang"
      },
      {
        "name": "Lagu Pujian",
        "person": "Orang Muda"
      },
      {
        "name": "Pembangunan",
        "person": "Bpk. Tekjon Naibaho"
      },
      {
        "name": "Pemimpin Acara Khotbah",
        "person": "Bpk. Jufari Raranta"
      },
      {
        "name": "Doa Permohonan",
        "person": "Bpk. Michael Pola"
      },
      {
        "name": "Lagu Pujian",
        "person": "Remidian Chorale"
      }
    ]
  },
  "artikel": [
    {
      "slug": "pagi-yang-dimulai-dengan-doa",
      "title": "Pagi Yang Dimulai Dengan Doa",
      "date": "2026-05-19",
      "author": "Tim Renungan GMAHK Tanjung Barat",
      "thumbnail": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=900",
      "category": "Renungan Pagi",
      "categorySlug": "renungan-pagi",
      "description": "Renungan singkat tentang menyerahkan langkah pertama hari ini kepada Tuhan.",
      "content": "Setiap pagi adalah kesempatan baru yang Tuhan berikan bagi kita. Saat kita terbangun dari tidur, langkah terbaik yang dapat kita ambil adalah berlutut dan menyerahkan seluruh rencana hari ini kepada Tuhan.\n\n### Mengapa Doa Pagi Begitu Penting?\n1. **Menyelaraskan Hati Dengan Kehendak Tuhan**: Doa pagi menolong pikiran kita tetap tenang menghadapi kesibukan.\n2. **Kekuatan Di Tengah Pergumulan**: Firman Tuhan berjanji bahwa rahmat-Nya selalu baru setiap pagi.\n\n> \"Sebab firman-Mu adalah pelita bagi kakiku dan terang bagi jalanku.\" — Mazmur 119:105",
      "tags": [
        "doa",
        "iman",
        "pagi"
      ]
    },
    {
      "slug": "tenang-di-tengah-hari-yang-padat",
      "title": "Tenang Di Tengah Hari Yang Padat",
      "date": "2026-05-12",
      "author": "Tim Renungan GMAHK Tanjung Barat",
      "thumbnail": "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=900",
      "category": "Renungan Pagi",
      "categorySlug": "renungan-pagi",
      "description": "Belajar menjaga hati tetap teduh saat tanggung jawab mulai terasa penuh.",
      "content": "Di tengah kesibukan kerja dan tuntutan hidup sehari-hari, sering kali kedamaian di hati kita terganggu. Namun Alkitab mengajarkan agar kita tetap tenang dan percaya pada tuntunan Tuhan.\n\n## Menjaga Kedamaian Hati\n- Berdoa sejenak di sela aktivitas.\n- Mengingat kasih dan penyertaan Tuhan sepanjang hari.",
      "tags": [
        "damai",
        "doa",
        "pengharapan"
      ]
    },
    {
      "slug": "sekolah-sabat-yang-menghidupkan-firman",
      "title": "Sekolah Sabat Yang Menghidupkan Firman",
      "date": "2026-05-18",
      "author": "Departemen Sekolah Sabat",
      "thumbnail": "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=900",
      "category": "Sekolah Sabat",
      "categorySlug": "sekolah-sabat",
      "description": "Mengapa diskusi Sekolah Sabat menolong jemaat bertumbuh bersama dalam firman.",
      "content": "Diskusi Sekolah Sabat bukan sekadar membaca pelajaran minggu ini, melainkan wadah persekutuan untuk saling menguatkan iman.",
      "tags": [
        "alkitab",
        "diskusi",
        "kelas"
      ]
    },
    {
      "slug": "belajar-alkitab-dengan-hati-yang-terbuka",
      "title": "Belajar Alkitab Dengan Hati Yang Terbuka",
      "date": "2026-05-11",
      "author": "Departemen Sekolah Sabat",
      "thumbnail": "https://images.unsplash.com/photo-1519682337058-a94d519337bc?w=900",
      "category": "Sekolah Sabat",
      "categorySlug": "sekolah-sabat",
      "description": "Sikap sederhana yang membuat pelajaran Alkitab menjadi lebih hidup dan praktis.",
      "content": "Ketika kita membuka Alkitab dengan kerendahan hati, Roh Kudus akan membimbing kita memahami kebenaran firman Tuhan.",
      "tags": [
        "alkitab",
        "belajar",
        "sabat"
      ]
    },
    {
      "slug": "roh-nubuat-dan-hidup-yang-setia",
      "title": "Roh Nubuat Dan Hidup Yang Setia",
      "date": "2026-05-17",
      "author": "Departemen Roh Nubuat",
      "thumbnail": "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900",
      "category": "Roh Nubuat",
      "categorySlug": "roh-nubuat",
      "description": "Mengenal peran tulisan Roh Nubuat dalam membimbing kehidupan rohani sehari-hari.",
      "content": "Tulisan Roh Nubuat memberikan nasihat praktis yang menuntun jemaat Advent untuk hidup setia dan bersiap menyambut kedatangan Tuhan.",
      "tags": [
        "roh nubuat",
        "kesetiaan",
        "pelayanan"
      ]
    },
    {
      "slug": "membaca-nasihat-dengan-kasih",
      "title": "Membaca Nasihat Dengan Kasih",
      "date": "2026-05-10",
      "author": "Departemen Roh Nubuat",
      "thumbnail": "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=900",
      "category": "Roh Nubuat",
      "categorySlug": "roh-nubuat",
      "description": "Cara membaca nasihat rohani agar menuntun kepada pertumbuhan, bukan sekadar pengetahuan.",
      "content": "Membaca nasihat rohani dengan kasih membuat hati kita lembut dan siap diajar untuk mengalami pertumbuhan rohani sejati.",
      "tags": [
        "nasihat",
        "kasih",
        "pertumbuhan"
      ]
    }
  ],
  "pembangunan": {
    "title": "Renovasi Gedung Utama & Lift Jemaat",
    "desc": "Renovasi total gedung kebaktian utama untuk kenyamanan ibadah jemaat.",
    "targetDana": "Rp 120.000.000",
    "terkumpulDana": "Rp 76.800.000",
    "progressText": "Mari bersama membangun rumah Tuhan",
    "bankName": "Bank BCA",
    "bankAccount": "123-456-7890",
    "bankOwner": "GMAHK Tanjung Barat",
    "images": [
      {
        "img": "image3.jpeg",
        "alt": "Renovasi Gedung Utama & Lift Jemaat"
      },
      {
        "img": "Image 4.jpeg",
        "alt": "Proses pembangunan rumah Tuhan"
      },
      {
        "img": "Image 5.jpeg",
        "alt": "Kebersamaan jemaat dalam pembangunan"
      }
    ]
  }
}
$cms_json$::jsonb
)
on conflict (id) do nothing;
