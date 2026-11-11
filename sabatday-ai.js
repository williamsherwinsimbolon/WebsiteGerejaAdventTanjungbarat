// Sabatday AI - Interactive Church AI Assistant Component

(function () {
  function initSabatdayAI() {
    if (document.querySelector('.sabatday-ai-trigger')) return;

    // 1. Create Backdrop
    const backdrop = document.createElement('div');
    backdrop.className = 'sabatday-ai-backdrop';

    // 2. Create Floating Button
    const triggerBtn = document.createElement('button');
    triggerBtn.className = 'sabatday-ai-trigger';
    triggerBtn.setAttribute('aria-label', 'Buka Sabatday AI Assistant');
    triggerBtn.innerHTML = `
      <span style="font-size:16px;">✨</span>
      <span>Sabatday AI</span>
      <span class="sabatday-ai-badge">ONLINE</span>
    `;

    // 3. Create Modal Window
    const modal = document.createElement('div');
    modal.className = 'sabatday-ai-modal';
    modal.innerHTML = `
      <div class="sabatday-ai-header">
        <div class="sabatday-ai-title">
          <div class="sabatday-ai-icon">✨</div>
          <div>
            <div class="sabatday-ai-name">Sabatday AI</div>
            <div class="sabatday-ai-status">Asisten Rohani Digital</div>
          </div>
        </div>
        <button class="sabatday-ai-close" aria-label="Tutup Chat">✕ Tutup</button>
      </div>

      <div class="sabatday-ai-messages" id="ai-messages">
        <div class="ai-msg bot">
          <strong>Sabatday AI:</strong><br>
          Halo! Saya <strong>Sabatday AI</strong>, asisten rohani digital GMAHK Tanjung Barat. Ada yang bisa saya bantu hari ini? 🌿
          <div class="ai-chips">
            <button class="ai-chip" data-prompt="ayat">📖 Ayat Sabat Hari Ini</button>
            <button class="ai-chip" data-prompt="jadwal">⛪ Jadwal Kebaktian</button>
            <button class="ai-chip" data-prompt="lagu">🎵 Lagu Pujian Sabat Ini</button>
            <button class="ai-chip" data-prompt="renungan">📜 Renungan Pagi</button>
            <button class="ai-chip" data-prompt="lokasi">📍 Lokasi & Kontak</button>
          </div>
        </div>
      </div>

      <form class="sabatday-ai-footer" id="ai-form">
        <input type="text" class="sabatday-ai-input" id="ai-input" placeholder="Tanyakan firman, jadwal, atau permohonan doa..." autocomplete="off">
        <button type="submit" class="sabatday-ai-send" aria-label="Kirim Pesan">➤</button>
      </form>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(triggerBtn);
    document.body.appendChild(modal);

    // 4. Elements & Event Listeners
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

    // Handle Prompts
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
        <span>Sabatday AI sedang mengetik</span>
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
      appendMessage('user', userText);
      showTypingIndicator();

      setTimeout(() => {
        removeTypingIndicator();
        const botResponse = getAIResponse(userText.toLowerCase(), promptType);
        appendMessage('bot', botResponse);
      }, 650);
    }

    function getCMSStoreData() {
      try {
        const raw = localStorage.getItem('gmahk_cms_data_v1');
        if (raw) return JSON.parse(raw);
      } catch (err) {
        console.warn('Gagal membaca CMS data dari Sabatday AI', err);
      }
      return null;
    }

    function getAIResponse(query, promptType) {
      const cms = getCMSStoreData();

      if (promptType === 'ayat' || query.includes('ayat') || query.includes('firman') || query.includes('alkitab')) {
        const verse = (cms && cms.hero && cms.hero.verse) 
          ? cms.hero.verse 
          : '"Sebab Aku ini mengetahui rancangan-rancangan apa yang ada pada-Ku mengenai kamu, demikianlah firman TUHAN, yaitu rancangan damai sejahtera dan bukan rancangan kecelakaan, untuk memberikan kepadamu hari depan yang penuh harapan." — Jeremia 29:11';
        return `📖 <strong>Ayat Sabat Hari Ini:</strong><br>
        <em>${verse}</em>`;
      }

      if (promptType === 'jadwal' || query.includes('jadwal') || query.includes('jam') || query.includes('waktu') || query.includes('sabat')) {
        if (cms && cms.jadwal && cms.jadwal.length > 0) {
          const list = cms.jadwal.map(j => `• <strong>${j.name}:</strong> ${j.day}, ${j.time} (${j.location})`).join('<br>');
          return `⛪ <strong>Jadwal Kebaktian GMAHK Tanjung Barat:</strong><br>${list}<br><br>Selamat beribadah bersama kami! 😊`;
        }
        return `⛪ <strong>Jadwal Kebaktian GMAHK Tanjung Barat:</strong><br>
        • <strong>Sekolah Sabat:</strong> Sabtu, 08:30 WIB<br>
        • <strong>Kebaktian Khotbah:</strong> Sabtu, 11:00 WIB<br>
        • <strong>Pemuda Advent (PA):</strong> Sabtu, 16:00 WIB<br>
        • <strong>Kebaktian Doa Rabuan:</strong> Rabu, 19:00 WIB<br><br>
        Selamat beribadah bersama kami! 😊`;
      }

      if (promptType === 'lagu' || query.includes('lagu') || query.includes('pujian') || query.includes('sing') || query.includes('buletin') || query.includes('acara')) {
        if (cms && cms.buletin && cms.buletin.programs && cms.buletin.programs.length > 0) {
          const programs = cms.buletin.programs.slice(0, 5).map(p => `• <strong>${p.name || p.title}:</strong> ${p.person || p.desc}`).join('<br>');
          return `🎵 <strong>Program Pelayanan & Pujian (${cms.buletin.title || 'Buletin Sabat'}):</strong><br>
          Tema: <em>"${cms.buletin.theme || 'Bertumbuh Dalam Firman'}"</em><br><br>
          ${programs}<br><br>
          <a href="BuletinAcara.html" style="color: #60a5fa; font-size: 13px; text-decoration: underline;">📄 Buka Susunan Acara Lengkap di Buletin</a>`;
        }
        return `🎵 <strong>Program Pelayanan & Lagu Pujian Sabat Ini:</strong><br>
        • <strong>Follow The Bible:</strong> Bpk. Yuvandri (Kejadian 5:1-24)<br>
        • <strong>Lagu Pujian Special:</strong> Orang Muda Advent & Remidian Chorale<br>
        • <strong>Pemimpin Khotbah:</strong> Bpk. Jufari Raranta`;
      }

      if (promptType === 'renungan' || query.includes('renungan') || query.includes('bacaan') || query.includes('pagi') || query.includes('artikel')) {
        if (cms && cms.artikel && cms.artikel.length > 0) {
          const latest = cms.artikel[0];
          return `📜 <strong>Renungan Terbaru: ${latest.title}</strong><br>
          <em>"${latest.description}"</em><br><br>
          <a href="artikel-detail.html?slug=${encodeURIComponent(latest.slug)}" style="color: #60a5fa; font-size: 13px; text-decoration: underline;">📖 Baca Renungan Selengkapnya</a>`;
        }
        return `📜 <strong>Renungan Singkat Sabatday AI:</strong><br>
        <em>"Ketika kita menyerahkan langkah pertama di pagi hari kepada Tuhan melalui doa, hati kita akan dipenuhi dengan kedamaian dan hikmat yang melampaui segala akal."</em><br><br>
        Tuhan memberkati aktivitas Anda hari ini! ✨`;
      }

      if (promptType === 'lokasi' || query.includes('lokasi') || query.includes('alamat') || query.includes('kontak') || query.includes('telepon')) {
        return `📍 <strong>Lokasi & Kontak Gereja:</strong><br>
        GMAHK Tanjung Barat<br>
        Jl. Raya Tj. Barat Gg. Remidi No.2, RT.3/RW.4, Jagakarsa, Jakarta Selatan.<br><br>
        📞 <strong>WhatsApp / Telp:</strong> +62 812-3456-7890`;
      }

      if (query.includes('doa') || query.includes('minta doa')) {
        return `🙏 <strong>Permohonan Doa:</strong><br>
        Kami siap mendoakan pergumulan dan ucapan syukur Anda. Anda dapat menuliskan pokok doa di form bagian paling bawah website (Footer) atau menghubungi majelis gereja kami. Tuhan mendengar setiap doa Anda! ❤️`;
      }

      // Default smart response
      return `✨ Terima kasih atas pesan Anda! Sebagai <strong>Sabatday AI</strong>, saya selalu siap mendampingi perjalanan rohani Anda di GMAHK Tanjung Barat.<br><br>
      Ada informasi lain yang ingin Anda ketahui?
      <div class="ai-chips">
        <button class="ai-chip" data-prompt="ayat">📖 Ayat Sabat</button>
        <button class="ai-chip" data-prompt="jadwal">⛪ Jadwal Ibadah</button>
        <button class="ai-chip" data-prompt="lagu">🎵 Lagu Pujian</button>
        <button class="ai-chip" data-prompt="lokasi">📍 Lokasi Gereja</button>
      </div>`;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSabatdayAI);
  } else {
    initSabatdayAI();
  }
})();
