// Sabatday AI - Asisten Informasi First-Party Website
// 100% membaca data langsung dari DOM website & CMS live (/api/cms), tanpa data eksternal.

import { getCMSData, syncFromBackend } from './cms-store.js';

(function () {
  let cachedSiteMeta = null;
  let hasSyncedBackend = false;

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

  function extractSiteMetaFromDoc(doc) {
    const nameEl = doc.querySelector('.nav-logo-name');
    const mapsDetails = [...doc.querySelectorAll('#maps .map-detail-text')];
    let address = '';
    let phone = '';

    mapsDetails.forEach((el) => {
      const label = (el.querySelector('strong')?.textContent || '').toLowerCase();
      const val = (el.querySelector('span')?.textContent || '').trim();
      if (label.includes('alamat') && val) address = val;
      if (label.includes('telepon') && val) phone = val;
    });

    if (!address || !phone) {
      const footerContacts = [...doc.querySelectorAll('footer .footer-contact-item')];
      footerContacts.forEach((item) => {
        const spans = item.querySelectorAll('span');
        const icon = (spans[0]?.textContent || '').trim();
        const text = (spans[1]?.textContent || '').trim();
        if (icon.includes('📍') && !address) address = text;
        if (icon.includes('📞') && !phone) phone = text;
      });
    }

    const mapsLink = doc.querySelector('#maps a.btn-primary')?.getAttribute('href') || '';
    const tagline = (doc.querySelector('footer .footer-desc')?.textContent || '').trim();

    return {
      name: (nameEl?.textContent || '').trim(),
      address,
      phone,
      mapsLink,
      tagline
    };
  }

  async function ensureFirstPartyData() {
    if (!hasSyncedBackend) {
      hasSyncedBackend = true;
      await syncFromBackend().catch(() => {});
    }

    if (!cachedSiteMeta || (!cachedSiteMeta.address && !cachedSiteMeta.phone)) {
      const currentMeta = extractSiteMetaFromDoc(document);
      if (currentMeta.address && currentMeta.phone) {
        cachedSiteMeta = currentMeta;
      } else {
        try {
          const res = await fetch('/index.html', { cache: 'no-cache' });
          if (res.ok) {
            const html = await res.text();
            const parsedDoc = new DOMParser().parseFromString(html, 'text/html');
            const homeMeta = extractSiteMetaFromDoc(parsedDoc);
            cachedSiteMeta = {
              name: currentMeta.name || homeMeta.name,
              address: currentMeta.address || homeMeta.address,
              phone: currentMeta.phone || homeMeta.phone,
              mapsLink: currentMeta.mapsLink || homeMeta.mapsLink,
              tagline: currentMeta.tagline || homeMeta.tagline
            };
          }
        } catch {
          cachedSiteMeta = currentMeta;
        }
      }
    }

    return {
      cms: getCMSData(),
      site: cachedSiteMeta || extractSiteMetaFromDoc(document)
    };
  }

  function initSabatdayAI() {
    if (document.querySelector('.sabatday-ai-trigger')) return;

    const initialMeta = extractSiteMetaFromDoc(document);
    const churchDisplayName = initialMeta.name || 'Website Gereja';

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
            <div class="sabatday-ai-status">Asisten Informasi Website</div>
          </div>
        </div>
        <button class="sabatday-ai-close" aria-label="Tutup Chat">✕ Tutup</button>
      </div>

      <div class="sabatday-ai-messages" id="ai-messages">
        <div class="ai-msg bot">
          <strong>Sabatday AI:</strong><br>
          Halo! Saya <strong>Sabatday AI</strong>. Saya hanya membaca dan menjawab informasi resmi yang tersedia langsung di website <strong>${escapeHtml(churchDisplayName)}</strong>. Ada yang ingin Anda ketahui? 🌿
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
      ensureFirstPartyData();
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

    window.addEventListener('cms-data-synced', () => { hasSyncedBackend = true; });
    window.addEventListener('cms-data-updated', () => { hasSyncedBackend = true; });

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
        <span>Sabatday AI sedang membaca data website</span>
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

    async function handleUserMessage(userText, promptType = null) {
      appendMessage('user', escapeHtml(userText));
      showTypingIndicator();

      const { cms, site } = await ensureFirstPartyData();
      removeTypingIndicator();
      const botResponse = getAIResponse(userText.toLowerCase(), promptType, cms, site);
      appendMessage('bot', botResponse);
    }

    function getAIResponse(query, promptType, cms, site) {
      const churchName = site.name || `${cms?.hero?.title || ''} ${cms?.hero?.titleSpan || ''}`.trim();
      const words = tokenize(query);

      const replyAyat = () => {
        const heroVerse = cms?.hero?.verse || '';
        const bulletinVerse = cms?.buletin?.verse ? `${cms.buletin.verse} (${cms.buletin.verseRef || ''})` : '';
        return `📖 <strong>Ayat di Website ${escapeHtml(churchName)}:</strong><br>
        • <em>${escapeHtml(heroVerse)}</em>
        ${bulletinVerse ? `<br>• <strong>Ayat Buletin Sabat:</strong> <em>${escapeHtml(bulletinVerse)}</em>` : ''}`;
      };

      const replyJadwal = (matched = []) => {
        const jadwal = cms?.jadwal || [];
        const target = matched.length > 0 ? matched : jadwal;
        const list = target
          .map((j) => `• <strong>${escapeHtml(j.name)}:</strong> ${escapeHtml(j.day)}, ${escapeHtml(j.time)} (${escapeHtml(j.location)})${j.theme ? `<br><span style="font-size:12px; color:#94a3b8;">Tema: ${escapeHtml(j.theme)}</span>` : ''}`)
          .join('<br>');
        return `⛪ <strong>Jadwal Kebaktian ${escapeHtml(churchName)}:</strong><br>${list || 'Belum ada jadwal tersedia.'}`;
      };

      const replyBuletin = (matched = []) => {
        const programs = cms?.buletin?.programs || [];
        const b = cms?.buletin || {};
        const targetPrograms = matched.length > 0 ? matched : programs;
        const listHtml = targetPrograms
          .map((p) => {
            const verseText = (p.verseText || p.detail || '').trim();
            return `• <strong>${escapeHtml(p.name || p.title)}:</strong> ${escapeHtml(p.person || p.desc)}${verseText ? `<div style="margin:6px 0 8px; padding:8px 10px; border-left:2px solid #c9a84c; background:rgba(255,255,255,0.06); border-radius:6px; font-size:12.5px; white-space:pre-line; color:#e2e8f0;">${escapeHtml(verseText)}</div>` : ''}`;
          })
          .join('<br>');
        return `📋 <strong>${escapeHtml(b.title || 'Buletin Kebaktian Sabat')}</strong><br>
        <span style="font-size:12px; color:#94a3b8;">${escapeHtml(b.date || '')} • Tema: <em>${escapeHtml(b.theme || '')}</em></span><br><br>
        ${listHtml || 'Belum ada susunan acara.'}<br><br>
        <a href="BuletinAcara.html" style="color: #60a5fa; font-size: 13px; text-decoration: underline;">📄 Lihat Susunan Acara Lengkap</a>`;
      };

      const replyPengurus = (matched = []) => {
        const pengurus = cms?.pengurus || [];
        const list = (matched.length > 0 ? matched : pengurus)
          .map((p) => `• <strong>${escapeHtml(p.name)}</strong> — ${escapeHtml(p.role)}${p.desc ? `<br><span style="font-size:12px; color:#94a3b8;">${escapeHtml(p.desc)}</span>` : ''}`)
          .join('<br>');
        return `👥 <strong>Majelis & Pengurus ${escapeHtml(churchName)}:</strong><br>${list}`;
      };

      const replyArtikel = (matched = []) => {
        const artikel = cms?.artikel || window.ARTICLES || [];
        const items = (matched.length > 0 ? matched : artikel).slice(0, 3);
        if (items.length === 0) return null;
        const cards = items
          .map((a) => `• <strong>${escapeHtml(a.title)}</strong> <em>(${escapeHtml(a.category)})</em><br><span style="font-size:12px; color:#cbd5e1;">${escapeHtml(a.description)}</span><br><a href="artikel-detail.html?slug=${encodeURIComponent(a.slug)}" style="color:#60a5fa; font-size:12px; text-decoration:underline;">📖 Baca selengkapnya</a>`)
          .join('<br><br>');
        return `📜 <strong>Artikel & Renungan di Website:</strong><br><br>${cards}`;
      };

      const replyPembangunan = () => {
        const pem = cms?.pembangunan || {};
        return `🏗️ <strong>${escapeHtml(pem.title || 'Program Pembangunan')}</strong><br>
        ${escapeHtml(pem.desc || '')}<br><br>
        • <strong>Target Dana:</strong> ${escapeHtml(pem.targetDana || '-')}<br>
        • <strong>Terkumpul:</strong> ${escapeHtml(pem.terkumpulDana || '-')}<br>
        • <strong>Rekening:</strong> ${escapeHtml(pem.bankName || '-')} — <strong>${escapeHtml(pem.bankAccount || '-')}</strong> (a.n. ${escapeHtml(pem.bankOwner || '-')})`;
      };

      const replyGaleri = () => {
        const galeri = cms?.galeri || [];
        const sliderTitle = cms?.sliderSection?.title || 'Kegiatan Gereja';
        const sliderItems = (cms?.slider || []).map((s) => `• ${escapeHtml(s.title)}`).join('<br>');
        const galeriList = galeri
          .map((g) => `• <strong>${escapeHtml(g.title)}</strong> (${escapeHtml(g.badge)} • ${escapeHtml(g.date)})`)
          .join('<br>');
        return `📸 <strong>${escapeHtml(sliderTitle)}:</strong><br>${sliderItems ? `${sliderItems}<br><br>` : ''}<strong>Galeri Kegiatan:</strong><br>${galeriList}<br><br><a href="Kegiatan.html" style="color: #60a5fa; font-size: 13px; text-decoration: underline;">🖼️ Buka Halaman Kegiatan</a>`;
      };

      const replyLokasi = () => {
        const addr = site.address || cms?.hero?.sub || '-';
        const phone = site.phone || '-';
        const mapsAnchor = site.mapsLink
          ? `<br><br><a href="${escapeHtml(site.mapsLink)}" target="_blank" style="color:#60a5fa; font-size:13px; text-decoration:underline;">🗺️ Buka di Google Maps</a>`
          : '';
        return `📍 <strong>Lokasi & Kontak ${escapeHtml(churchName)}:</strong><br>
        ${escapeHtml(addr)}<br><br>
        📞 <strong>Telepon / WhatsApp:</strong> ${escapeHtml(phone)}${mapsAnchor}`;
      };

      // A. Jika user klik tombol chip, langsung arahkan tepat ke topik tersebut
      if (promptType) {
        if (promptType === 'ayat') return replyAyat();
        if (promptType === 'jadwal') return replyJadwal();
        if (promptType === 'lagu') return replyBuletin();
        if (promptType === 'pengurus') return replyPengurus();
        if (promptType === 'renungan') return replyArtikel() || 'Belum ada artikel tersedia.';
        if (promptType === 'pembangunan') return replyPembangunan();
        if (promptType === 'lokasi') return replyLokasi();
      }

      // B. Sapaan ringan
      if (/^(halo|hai|hi|hello|shalom|selamat pagi|selamat siang|selamat sore|selamat malam|selamat sabat|terima kasih|makasih|thanks)[!.\s]*$/i.test(query.trim())) {
        return `Shalom! 👋 Saya <strong>Sabatday AI</strong>.<br>Silakan tanyakan informasi seputar <strong>${escapeHtml(churchName)}</strong> yang ada di website ini (jadwal ibadah, buletin Sabat, pengurus, renungan, pembangunan, atau lokasi).`;
      }

      // C. Deteksi intent spesifik terlebih dahulu (sebelum pencarian isi artikel)
      if (query.includes('lokasi') || query.includes('alamat') || query.includes('dimana') || query.includes('di mana') || query.includes('kontak') || query.includes('telepon') || query.includes('whatsapp') || query.includes('maps')) {
        return replyLokasi();
      }

      if (query.includes('minta doa') || query.includes('didoakan') || /\bdoa\b/.test(query)) {
        return `🙏 <strong>Permohonan Doa:</strong><br>
        Anda dapat mengirimkan pokok doa melalui formulir <strong>"Minta Didoakan"</strong> di bagian bawah (Footer) website ini agar dapat diterima dan didoakan oleh pengurus jemaat.`;
      }

      if (query.includes('jadwal') || query.includes('kebaktian') || query.includes('ibadah') || query.includes('vesper') || query.includes('rabu') || query.includes('jumat') || query.includes('jam berapa')) {
        const jadwal = cms?.jadwal || [];
        const matchedJadwal = words.length > 0
          ? jadwal.filter((j) => words.some((w) => (j.name || '').toLowerCase().includes(w) || (j.day || '').toLowerCase().includes(w)))
          : [];
        return replyJadwal(matchedJadwal);
      }

      if (query.includes('pembangunan') || query.includes('renovasi') || query.includes('lift') || query.includes('donasi') || query.includes('dana') || query.includes('rekening') || query.includes('bank') || query.includes('transfer')) {
        return replyPembangunan();
      }

      if (query.includes('pengurus') || query.includes('majelis') || query.includes('pendeta') || query.includes('ketua jemaat') || query.includes('pelayan')) {
        const pengurus = cms?.pengurus || [];
        const matchedPeng = words.length > 0
          ? pengurus.filter((p) => words.some((w) => (p.name || '').toLowerCase().includes(w) || (p.role || '').toLowerCase().includes(w)))
          : [];
        return replyPengurus(matchedPeng);
      }

      if (query.includes('buletin') || query.includes('susunan acara') || query.includes('acara') || query.includes('lagu') || query.includes('pujian') || query.includes('petugas') || query.includes('khotbah') || query.includes('pengkhotbah') || query.includes('follow the bible') || query.includes('ayat inti') || query.includes('ayat bersahutan') || query.includes('bersahutan') || query.includes('mission')) {
        const programs = cms?.buletin?.programs || [];
        const matchedProg = words.length > 0
          ? programs.filter((p) =>
              words.some((w) =>
                (p.name || p.title || '').toLowerCase().includes(w) ||
                (p.person || p.desc || '').toLowerCase().includes(w) ||
                (p.verseText || p.detail || '').toLowerCase().includes(w)
              )
            )
          : [];
        return replyBuletin(matchedProg);
      }

      if (query.includes('ayat') || query.includes('firman') || query.includes('matius') || query.includes('keluaran')) {
        return replyAyat();
      }

      if (query.includes('galeri') || query.includes('foto') || query.includes('kegiatan') || query.includes('acara gereja')) {
        return replyGaleri();
      }

      if (query.includes('tentang') || query.includes('profil') || query.includes('gereja ini')) {
        return `✝ <strong>${escapeHtml(churchName)}</strong><br>
        ${escapeHtml(cms?.hero?.tag || '')} — ${escapeHtml(cms?.hero?.sub || '')}<br><br>
        ${escapeHtml(site.tagline || '')}`;
      }

      if (query.includes('renungan') || query.includes('artikel') || query.includes('roh nubuat') || query.includes('sekolah sabat')) {
        return replyArtikel() || 'Belum ada artikel tersedia.';
      }

      // D. Pencarian fuzzy ke nama pengurus, petugas buletin, dan isi artikel
      const pengurus = cms?.pengurus || [];
      const matchedPengurus = words.length > 0
        ? pengurus.filter((p) => words.some((w) => (p.name || '').toLowerCase().includes(w) || (p.role || '').toLowerCase().includes(w)))
        : [];
      if (matchedPengurus.length > 0) return replyPengurus(matchedPengurus);

      const programs = cms?.buletin?.programs || [];
      const matchedPrograms = words.length > 0
        ? programs.filter((p) => words.some((w) => (p.name || p.title || '').toLowerCase().includes(w) || (p.person || p.desc || '').toLowerCase().includes(w)))
        : [];
      if (matchedPrograms.length > 0) return replyBuletin(matchedPrograms);

      const artikel = cms?.artikel || window.ARTICLES || [];
      const matchedArtikel = words.length > 0
        ? artikel.filter((a) =>
            words.some((w) =>
              (a.title || '').toLowerCase().includes(w) ||
              (a.category || '').toLowerCase().includes(w) ||
              (a.description || '').toLowerCase().includes(w) ||
              (a.ayatInti || '').toLowerCase().includes(w) ||
              (a.content || '').toLowerCase().includes(w)
            )
          )
        : [];
      if (matchedArtikel.length > 0) return replyArtikel(matchedArtikel);

      // E. Pertanyaan di luar konten website -> Tolak dengan sopan
      return `Maaf, saya tidak bisa membantumu untuk pertanyaan tersebut. 🙏<br><br>
      Saya hanya dapat menjawab informasi yang tersedia di website <strong>${escapeHtml(churchName)}</strong>. Silakan pilih salah satu topik di bawah ini:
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
