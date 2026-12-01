// Sabatday AI - Asisten Informasi Website GMAHK Tanjung Barat
// Hanya menjawab berdasarkan data resmi yang tersedia di website & CMS.

import { getCMSData, defaultCMSData } from './cms-store.js';

(function () {
  const CHURCH_INFO = {
    name: 'GMAHK Tanjung Barat',
    address: 'Jl. Raya Tj. Barat Gg. Remidi No.2, RT.3/RW.4, Tj. Bar., Kec. Jagakarsa, Kota Jakarta Selatan, DKI Jakarta 12530',
    phone: '+62 812-3456-7890'
  };

  function escapeHtml(text = '') {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function tokenize(text = '') {
    return String(text)
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3);
  }

  function initSabatdayAI() {
    if (document.querySelector('.sabatday-ai-trigger')) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'sabatday-ai-backdrop';

    const triggerBtn = document.createElement('button');
    triggerBtn.className = 'sabatday-ai-trigger';
    triggerBtn.setAttribute('aria-label', 'Buka Sabatday AI Assistant');
    triggerBtn.innerHTML = `
      <span style="font-size:16px;">✨</span>
      <span>Sabatday AI</span>
      <span class="sabatday-ai-badge">ONLINE</span>
    `;

    const modal = document.createElement('div');
    modal.className = 'sabatday-ai-modal';
    modal.innerHTML = `
      <div class="sabatday-ai-header">
        <div class="sabatday-ai-title">
          <div class="sabatday-ai-icon">✨</div>
          <div>
            <div class="sabatday-ai-name">Sabatday AI</div>
            <div class="sabatday-ai-status">Asisten Informasi Website Gereja</div>
          </div>
        </div>
        <button class="sabatday-ai-close" aria-label="Tutup Chat">✕ Tutup</button>
      </div>

      <div class="sabatday-ai-messages" id="ai-messages">
        <div class="ai-msg bot">
          <strong>Sabatday AI:</strong><br>
          Halo! Saya <strong>Sabatday AI</strong>. Saya hanya dapat membantu menjawab informasi yang tersedia di website <strong>GMAHK Tanjung Barat</strong>. Ada yang ingin Anda ketahui? 🌿
          <div class="ai-chips">
            <button class="ai-chip" data-prompt="ayat">📖 Ayat Sabat Hari Ini</button>
            <button class="ai-chip" data-prompt="jadwal">⛪ Jadwal Kebaktian</button>
            <button class="ai-chip" data-prompt="lagu">📋 Buletin & Acara</button>
            <button class="ai-chip" data-prompt="renungan">📜 Renungan & Artikel</button>
            <button class="ai-chip" data-prompt="pengurus">👥 Pengurus Jemaat</button>
            <button class="ai-chip" data-prompt="pembangunan">🏗️ Info Pembangunan</button>
            <button class="ai-chip" data-prompt="lokasi">📍 Lokasi & Kontak</button>
          </div>
        </div>
      </div>

      <form class="sabatday-ai-footer" id="ai-form">
        <input type="text" class="sabatday-ai-input" id="ai-input" placeholder="Tanyakan info yang ada di website gereja..." autocomplete="off">
        <button type="submit" class="sabatday-ai-send" aria-label="Kirim Pesan">➤</button>
      </form>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(triggerBtn);
    document.body.appendChild(modal);

    const closeBtn = modal.querySelector('.sabatday-ai-close');
    const form = modal.querySelector('#ai-form');
    const input = modal.querySelector('#ai-input');
    const messagesContainer = modal.querySelector('#ai-messages');

    function openModal() {
      modal.classList.add('active');
      backdrop.classList.add('active');
      triggerBtn.classList.add('hidden');
      setTimeout(() => input.focus(), 150);
    }

    function closeModal() {
      modal.classList.remove('active');
      backdrop.classList.remove('active');
      triggerBtn.classList.remove('hidden');
    }

    triggerBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) {
        closeModal();
      }
    });

    messagesContainer.addEventListener('click', (e) => {
      const chip = e.target.closest('.ai-chip');
      if (chip) {
        const promptType = chip.dataset.prompt;
        const text = chip.textContent.trim();
        handleUserMessage(text, promptType);
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      handleUserMessage(text);
    });

    function appendMessage(sender, htmlText) {
      const msgDiv = document.createElement('div');
      msgDiv.className = `ai-msg ${sender}`;
      msgDiv.innerHTML = htmlText;
      messagesContainer.appendChild(msgDiv);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function showTypingIndicator() {
      const typingDiv = document.createElement('div');
      typingDiv.className = 'typing-indicator';
      typingDiv.id = 'ai-typing';
      typingDiv.innerHTML = `
        <span>Sabatday AI sedang mencari di website</span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      `;
      messagesContainer.appendChild(typingDiv);
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    function removeTypingIndicator() {
      const typingDiv = document.getElementById('ai-typing');
      if (typingDiv) typingDiv.remove();
    }

    function handleUserMessage(userText, promptType = null) {
      appendMessage('user', escapeHtml(userText));
      showTypingIndicator();

      setTimeout(() => {
        removeTypingIndicator();
        const botResponse = getAIResponse(userText.toLowerCase(), promptType);
        appendMessage('bot', botResponse);
      }, 450);
    }

    function getWebsiteData() {
      try {
        return getCMSData() || defaultCMSData;
      } catch {
        return defaultCMSData;
      }
    }

    function getAIResponse(query, promptType) {
      const cms = getWebsiteData();
      const words = tokenize(query);

      // 1. Sapaan ringan
      if (!promptType && /^(halo|hai|hi|hello|shalom|selamat pagi|selamat siang|selamat sore|selamat malam|selamat sabat|terima kasih|makasih|thanks)[!.\s]*$/i.test(query.trim())) {
        return `Shalom! 👋 Saya <strong>Sabatday AI</strong>.<br>Silakan tanyakan informasi seputar <strong>${escapeHtml(CHURCH_INFO.name)}</strong> yang ada di website ini (jadwal ibadah, buletin Sabat, pengurus, renungan, pembangunan, atau lokasi).`;
      }

      // 2. Ayat / Firman utama di website
      if (promptType === 'ayat' || query.includes('ayat') || query.includes('firman') || query.includes('matius')) {
        const verse = cms?.hero?.verse || defaultCMSData.hero.verse;
        return `📖 <strong>Ayat Utama Website:</strong><br><em>${escapeHtml(verse)}</em>`;
      }

      // 3. Jadwal Kebaktian
      if (
        promptType === 'jadwal' ||
        query.includes('jadwal') ||
        query.includes('kebaktian') ||
        query.includes('ibadah') ||
        query.includes('vesper') ||
        query.includes('rabu') ||
        query.includes('jumat') ||
        query.includes('jam berapa')
      ) {
        const jadwal = cms?.jadwal || [];
        if (jadwal.length > 0) {
          const list = jadwal
            .map((j) => `• <strong>${escapeHtml(j.name)}:</strong> ${escapeHtml(j.day)}, ${escapeHtml(j.time)} (${escapeHtml(j.location)})`)
            .join('<br>');
          return `⛪ <strong>Jadwal Kebaktian ${escapeHtml(CHURCH_INFO.name)}:</strong><br>${list}`;
        }
      }

      // 4. Buletin & Susunan Acara Sabat (termasuk pencarian petugas)
      const programs = cms?.buletin?.programs || [];
      const matchedPrograms = words.length > 0
        ? programs.filter((p) =>
            words.some((w) =>
              (p.name || p.title || '').toLowerCase().includes(w) ||
              (p.person || p.desc || '').toLowerCase().includes(w)
            )
          )
        : [];

      if (
        promptType === 'lagu' ||
        query.includes('buletin') ||
        query.includes('susunan acara') ||
        query.includes('acara') ||
        query.includes('lagu') ||
        query.includes('pujian') ||
        query.includes('petugas') ||
        query.includes('khotbah') ||
        query.includes('follow the bible') ||
        query.includes('mission') ||
        matchedPrograms.length > 0
      ) {
        const b = cms?.buletin || defaultCMSData.buletin;
        const targetPrograms = matchedPrograms.length > 0 ? matchedPrograms : programs.slice(0, 6);
        const listHtml = targetPrograms
          .map((p) => `• <strong>${escapeHtml(p.name || p.title)}:</strong> ${escapeHtml(p.person || p.desc)}`)
          .join('<br>');
        return `📋 <strong>${escapeHtml(b.title || 'Buletin Kebaktian Sabat')}</strong><br>
        <span style="font-size:12px; color:#94a3b8;">${escapeHtml(b.date || '')} • Tema: <em>${escapeHtml(b.theme || '')}</em></span><br><br>
        ${listHtml}<br><br>
        <a href="BuletinAcara.html" style="color: #60a5fa; font-size: 13px; text-decoration: underline;">📄 Lihat Susunan Acara Lengkap</a>`;
      }

      // 5. Majelis & Pengurus Jemaat (termasuk pencarian nama/jabatan)
      const pengurus = cms?.pengurus || [];
      const matchedPengurus = words.length > 0
        ? pengurus.filter((p) =>
            words.some((w) =>
              (p.name || '').toLowerCase().includes(w) ||
              (p.role || '').toLowerCase().includes(w)
            )
          )
        : [];

      if (
        promptType === 'pengurus' ||
        query.includes('pengurus') ||
        query.includes('majelis') ||
        query.includes('pendeta') ||
        query.includes('ketua jemaat') ||
        query.includes('pelayan') ||
        matchedPengurus.length > 0
      ) {
        const list = (matchedPengurus.length > 0 ? matchedPengurus : pengurus)
          .map((p) => `• <strong>${escapeHtml(p.name)}</strong> — ${escapeHtml(p.role)}`)
          .join('<br>');
        return `👥 <strong>Majelis & Pengurus ${escapeHtml(CHURCH_INFO.name)}:</strong><br>${list}`;
      }

      // 6. Artikel & Renungan (Renungan Pagi, Sekolah Sabat, Roh Nubuat)
      const artikel = cms?.artikel || [];
      const matchedArtikel = words.length > 0
        ? artikel.filter((a) =>
            words.some((w) =>
              (a.title || '').toLowerCase().includes(w) ||
              (a.category || '').toLowerCase().includes(w) ||
              (a.description || '').toLowerCase().includes(w) ||
              (a.content || '').toLowerCase().includes(w)
            )
          )
        : [];

      if (
        promptType === 'renungan' ||
        query.includes('renungan') ||
        query.includes('artikel') ||
        query.includes('roh nubuat') ||
        query.includes('sekolah sabat') ||
        matchedArtikel.length > 0
      ) {
        const items = (matchedArtikel.length > 0 ? matchedArtikel : artikel).slice(0, 3);
        if (items.length > 0) {
          const cards = items
            .map((a) => `• <strong>${escapeHtml(a.title)}</strong> <em>(${escapeHtml(a.category)})</em><br><span style="font-size:12px; color:#cbd5e1;">${escapeHtml(a.description)}</span><br><a href="artikel-detail.html?slug=${encodeURIComponent(a.slug)}" style="color:#60a5fa; font-size:12px; text-decoration:underline;">📖 Baca selengkapnya</a>`)
            .join('<br><br>');
          return `📜 <strong>Artikel & Renungan di Website:</strong><br><br>${cards}`;
        }
      }

      // 7. Pembangunan & Donasi
      if (
        promptType === 'pembangunan' ||
        query.includes('pembangunan') ||
        query.includes('renovasi') ||
        query.includes('lift') ||
        query.includes('donasi') ||
        query.includes('dana') ||
        query.includes('rekening') ||
        query.includes('bank') ||
        query.includes('bca') ||
        query.includes('transfer')
      ) {
        const pem = cms?.pembangunan || defaultCMSData.pembangunan;
        return `🏗️ <strong>${escapeHtml(pem.title)}</strong><br>
        ${escapeHtml(pem.desc)}<br><br>
        • <strong>Target Dana:</strong> ${escapeHtml(pem.targetDana)}<br>
        • <strong>Terkumpul:</strong> ${escapeHtml(pem.terkumpulDana)}<br>
        • <strong>Rekening:</strong> ${escapeHtml(pem.bankName)} — <strong>${escapeHtml(pem.bankAccount)}</strong> (a.n. ${escapeHtml(pem.bankOwner)})`;
      }

      // 8. Galeri & Kegiatan Jemaat
      if (query.includes('galeri') || query.includes('foto') || query.includes('kegiatan')) {
        const galeri = cms?.galeri || [];
        if (galeri.length > 0) {
          const list = galeri
            .map((g) => `• <strong>${escapeHtml(g.title)}</strong> (${escapeHtml(g.badge)} • ${escapeHtml(g.date)})`)
            .join('<br>');
          return `📸 <strong>Dokumentasi & Kegiatan Jemaat:</strong><br>${list}<br><br><a href="Kegiatan.html" style="color: #60a5fa; font-size: 13px; text-decoration: underline;">🖼️ Buka Halaman Kegiatan</a>`;
        }
      }

      // 9. Lokasi & Kontak
      if (
        promptType === 'lokasi' ||
        query.includes('lokasi') ||
        query.includes('alamat') ||
        query.includes('dimana') ||
        query.includes('di mana') ||
        query.includes('kontak') ||
        query.includes('telepon') ||
        query.includes('whatsapp') ||
        query.includes('maps')
      ) {
        return `📍 <strong>Lokasi & Kontak ${escapeHtml(CHURCH_INFO.name)}:</strong><br>
        ${escapeHtml(CHURCH_INFO.address)}<br><br>
        📞 <strong>Telepon / WhatsApp:</strong> ${escapeHtml(CHURCH_INFO.phone)}`;
      }

      // 10. Permohonan Doa
      if (query.includes('doa') || query.includes('didoakan')) {
        return `🙏 <strong>Permohonan Doa:</strong><br>
        Anda dapat mengirimkan pokok doa melalui formulir <strong>"Minta Didoakan"</strong> di bagian bawah (Footer) website ini agar dapat diterima dan didoakan oleh pengurus jemaat.`;
      }

      // 11. Pertanyaan di luar konten website -> Tolak dengan sopan
      return `Maaf, saya tidak bisa membantumu untuk pertanyaan tersebut. 🙏<br><br>
      Saya hanya dapat menjawab informasi yang tersedia di website <strong>${escapeHtml(CHURCH_INFO.name)}</strong>. Silakan pilih salah satu topik di bawah ini:
      <div class="ai-chips">
        <button class="ai-chip" data-prompt="ayat">📖 Ayat Sabat</button>
        <button class="ai-chip" data-prompt="jadwal">⛪ Jadwal Ibadah</button>
        <button class="ai-chip" data-prompt="lagu">📋 Buletin & Acara</button>
        <button class="ai-chip" data-prompt="pengurus">👥 Pengurus</button>
        <button class="ai-chip" data-prompt="pembangunan">🏗️ Pembangunan</button>
        <button class="ai-chip" data-prompt="lokasi">📍 Lokasi & Kontak</button>
      </div>`;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSabatdayAI);
  } else {
    initSabatdayAI();
  }
})();
