import { useState } from 'react'

// ==========================================
// 1. KOMPONEN NAVBAR
// ==========================================
function Navbar() {
  return (
    <nav style={{
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      padding: '20px 40px',
      backgroundColor: 'rgba(0, 0, 0, 0.4)', 
      backdropFilter: 'blur(5px)'
    }}>
      <div style={{ color: 'white', fontWeight: 'bold', fontSize: '20px' }}>
        ⛪ GEREJA KITA
      </div>
      <div style={{ display: 'flex', gap: '20px' }}>
        <a href="#" style={{ color: 'white', textDecoration: 'none' }}>Beranda</a>
        <a href="#" style={{ color: 'white', textDecoration: 'none' }}>Tentang Kami</a>
        <a href="#" style={{ color: 'white', textDecoration: 'none' }}>Jadwal Ibadah</a>
        <a href="#" style={{ color: 'white', textDecoration: 'none' }}>Kontak</a>
      </div>
    </nav>
  );
}

// ==========================================
// 2. KOMPONEN SLIDER
// ==========================================
function Slider() {
  const dataSlider = [
    {
      judul: "Selamat Datang di Rumah Tuhan",
      subjudul: "Mari beribadah dan bertumbuh bersama dalam iman."
    },
    {
      judul: "Ibadah Perayaan Paskah 2026",
      subjudul: "Saksikan jadwal lengkap dan rangkaian acaranya di sini."
    },
    {
      judul: "Mari Berbagi Kasih",
      subjudul: "Salurkan persembahan dan donasi Anda melalui menu digital."
    }
  ];

  const [indeksAktif, setIndeksAktif] = useState(0);

  const slideBerikutnya = () => {
    if (indeksAktif < dataSlider.length - 1) {
      setIndeksAktif(indeksAktif + 1);
    } else {
      setIndeksAktif(0);
    }
  };

  const slideSebelumnya = () => {
    if (indeksAktif > 0) {
      setIndeksAktif(indeksAktif - 1);
    } else {
      setIndeksAktif(dataSlider.length - 1);
    }
  };

  return (
    <div style={{ textAlign: 'center', color: 'white', padding: '60px 20px' }}>
      <h1 style={{ fontSize: '36px', marginBottom: '10px' }}>
        {dataSlider[indeksAktif].judul}
      </h1>
      <p style={{ fontSize: '18px', color: '#e0e0e0', marginBottom: '30px' }}>
        {dataSlider[indeksAktif].subjudul}
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
        <button onClick={slideSebelumnya} style={gayaTombol}>◀ Kiri</button>
        <button onClick={slideBerikutnya} style={gayaTombol}>Kanan ▶</button>
      </div>
    </div>
  );
}

const gayaTombol = {
  padding: '10px 20px',
  backgroundColor: 'white',
  border: 'none',
  borderRadius: '20px',
  cursor: 'pointer',
  fontWeight: 'bold'
};

// ==========================================
// 3. KOMPONEN KARTU JADWAL (DARI KODE SEBELUMNYA)
// ==========================================
function KartuJadwal({ namaIbadah, jam, lokasi }) {
  return (
    <div style={{
      border: '1px solid #e0e0e0',
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '15px',
      backgroundColor: '#f9f9f9',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    }}>
      <h3 style={{ color: '#2c3e50', margin: '0 0 10px 0' }}>{namaIbadah}</h3>
      <p style={{ margin: '5px 0', color: '#7f8c8d' }}>⏰ Waktu: {jam} WIB</p>
      <p style={{ margin: '5px 0', color: '#7f8c8d' }}>📍 Lokasi: {lokasi}</p>
    </div>
  )
}

// ==========================================
// 4. SATU-SATUNYA FUNGSI UTAMA (DEFAULT EXPORT)
// ==========================================
export default function App() {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', margin: 0, padding: 0 }}>
      
      {/* HEADER DENGAN NAVBAR & SLIDER */}
      <header style={{
        backgroundImage: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("https://images.unsplash.com/photo-1438032005730-c779502df39b?q=80&w=1200")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        height: '70vh', 
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between'
      }}>
        <Navbar />
        <Slider />
        <div></div> {/* Penyeimbang posisi */}
      </header>

      {/* KONTEN UTAMA: JADWAL IBADAH */}
      <main style={{ maxWidth: '600px', margin: '40px auto', padding: '0 20px' }}>
        <h2 style={{ color: '#34495e', borderBottom: '2px solid #34495e', paddingBottom: '10px' }}>
          Jadwal Ibadah Hari Minggu
        </h2>
        
        <KartuJadwal namaIbadah="Ibadah Umum 1" jam="06:00" lokasi="Gedung Utama Sanctuary" />
        <KartuJadwal namaIbadah="Ibadah Anak (Sekolah Minggu)" jam="08:30" lokasi="Aula Serbaguna lt. 2" />
        <KartuJadwal namaIbadah="Ibadah Remaja & Pemuda" jam="16:00" lokasi="Gedung Utama Sanctuary" />
      </main>

    </div>
  );
}