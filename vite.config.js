import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { localApiPlugin } from './local-api-server.js'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    localApiPlugin()
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
        vouter: resolve(__dirname, 'vouter.html'),
        kegiatan: resolve(__dirname, 'Kegiatan.html'),
        buletin: resolve(__dirname, 'BuletinAcara.html'),
        artikelDetail: resolve(__dirname, 'artikel-detail.html'),
        artikelRenunganPagi: resolve(__dirname, 'artikel-renungan-pagi.html'),
        artikelSekolahSabat: resolve(__dirname, 'artikel-sekolah-sabat.html'),
        artikelRohNubuat: resolve(__dirname, 'artikel-roh-nubuat.html'),
      },
    },
  },
})



