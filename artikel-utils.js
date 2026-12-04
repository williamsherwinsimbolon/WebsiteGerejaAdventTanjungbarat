(function () {
  const categoryPages = {
    'renungan-pagi': 'artikel-renungan-pagi.html',
    'sekolah-sabat': 'artikel-sekolah-sabat.html',
    'roh-nubuat': 'artikel-roh-nubuat.html'
  };

  const getArticlesList = () => [...(window.ARTICLES || [])].sort((a, b) => new Date(b.date) - new Date(a.date));

  const formatDate = (date, dateLabel = '') => {
    if (dateLabel && String(dateLabel).trim()) return String(dateLabel).trim();
    if (!date) return '';
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return String(date);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(parsed);
  };

  const escapeHtml = (text = '') => text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');

  const inlineFormat = (text = '') => escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>');

  const articleUrl = (slug) => `artikel-detail.html?slug=${encodeURIComponent(slug)}`;

  const articleCard = (article) => `
    <a class="artikel-card" href="${articleUrl(article.slug)}">
      <div class="artikel-img">
        <img src="${article.thumbnail}" alt="${escapeHtml(article.title)}" loading="lazy" decoding="async">
      </div>
      <div class="artikel-body">
        <div class="artikel-cat">${article.category}</div>
        <h3 class="artikel-title">${article.title}</h3>
        <p class="artikel-excerpt">${article.description}</p>
        <div class="artikel-meta">
          <span class="artikel-author">${article.author}</span>
          <span class="artikel-date">${formatDate(article.date, article.dateLabel)}</span>
        </div>
      </div>
    </a>
  `;

  const renderArticleCards = (container, list) => {
    if (!container) return;
    const items = list || getArticlesList();
    container.innerHTML = items.map(articleCard).join('');
  };

  const renderCategoryPage = (categorySlug) => {
    const list = getArticlesList().filter((article) => article.categorySlug === categorySlug);
    const container = document.getElementById('category-articles');
    const count = document.getElementById('category-count');

    renderArticleCards(container, list);
    if (count) count.textContent = `${list.length} artikel tersedia`;
  };

  const parseMdx = (source) => source
    .replace(/^---[\s\S]*?---\s*/, '')
    .trim();

  const mdxToHtml = (source) => {
    const lines = parseMdx(source).split(/\r?\n/);
    const html = [];
    let listItems = [];

    const flushList = () => {
      if (!listItems.length) return;
      html.push(`<ul>${listItems.map((item) => `<li>${inlineFormat(item)}</li>`).join('')}</ul>`);
      listItems = [];
    };

    lines.forEach((line) => {
      const trimmed = line.trim();

      if (!trimmed) {
        flushList();
        return;
      }

      if (trimmed.startsWith('- ')) {
        listItems.push(trimmed.slice(2));
        return;
      }

      flushList();

      if (trimmed.startsWith('### ')) {
        html.push(`<h3>${inlineFormat(trimmed.slice(4))}</h3>`);
      } else if (trimmed.startsWith('## ')) {
        html.push(`<h2>${inlineFormat(trimmed.slice(3))}</h2>`);
      } else if (trimmed.startsWith('# ')) {
        html.push(`<h1>${inlineFormat(trimmed.slice(2))}</h1>`);
      } else if (trimmed.startsWith('> ')) {
        // Lewati kutipan ayat inline agar tidak ganda dengan section Bacaan Alkitab Hari Ini
        return;
      } else {
        html.push(`<p>${inlineFormat(trimmed)}</p>`);
      }
    });

    flushList();
    return html.join('');
  };

  const getRelatedArticles = (current) => getArticlesList()
    .filter((article) => article.slug !== current.slug)
    .map((article) => {
      const sameCategory = article.categorySlug === current.categorySlug ? 2 : 0;
      const sharedTags = (article.tags || []).filter((tag) => (current.tags || []).includes(tag)).length;
      return { article, score: sameCategory + sharedTags };
    })
    .sort((a, b) => b.score - a.score || new Date(b.article.date) - new Date(a.article.date))
    .slice(0, 3)
    .map((item) => item.article);

  const renderArticleDetail = async () => {
    const allArticles = getArticlesList();
    const slug = new URLSearchParams(window.location.search).get('slug') || allArticles[0]?.slug;
    const article = allArticles.find((item) => item.slug === slug);
    const content = document.getElementById('article-content');

    if (!article || !content) {
      if (content) content.innerHTML = '<p>Artikel tidak ditemukan.</p>';
      return;
    }

    document.title = `${article.title} - GMAHK Tanjung Barat`;
    const titleEl = document.getElementById('article-title');
    if (titleEl) titleEl.textContent = article.title;

    const descEl = document.getElementById('article-description');
    if (descEl) descEl.textContent = article.description;

    const catEl = document.getElementById('article-category');
    if (catEl) {
      catEl.textContent = article.category;
      catEl.href = categoryPages[article.categorySlug] || '#';
    }

    const authorEl = document.getElementById('article-author');
    if (authorEl) authorEl.textContent = article.author;

    const dateEl = document.getElementById('article-date');
    if (dateEl) dateEl.textContent = formatDate(article.date, article.dateLabel);

    const imgEl = document.getElementById('article-image');
    if (imgEl) {
      imgEl.src = article.thumbnail;
      imgEl.alt = article.title;
    }

    const intiSection = document.getElementById('article-inti-section');
    const intiTextEl = document.getElementById('article-inti-text');
    const intiRefEl = document.getElementById('article-inti-ref');
    if (intiSection && intiTextEl && intiRefEl) {
      if (article.ayatInti && String(article.ayatInti).trim()) {
        intiTextEl.textContent = article.ayatInti;
        intiRefEl.textContent = article.ayatIntiRef || '';
        intiRefEl.style.display = article.ayatIntiRef ? 'inline-block' : 'none';
        intiSection.style.display = 'block';
      } else {
        intiSection.style.display = 'none';
      }
    }

    const verseSection = document.getElementById('article-verse-section');
    const verseKickerEl = document.getElementById('article-verse-kicker');
    const verseTextEl = document.getElementById('article-verse-text');
    const verseRefEl = document.getElementById('article-verse-ref');
    if (verseSection && verseTextEl && verseRefEl) {
      let verseText = article.verse || '';
      let verseRef = article.verseRef || '';
      const verseLabel = article.verseLabel || '📖 Bacaan Alkitab Hari Ini';
      if (!verseText) {
        try {
          const rawCms = localStorage.getItem('gmahk_cms_data_v1');
          const cmsObj = rawCms ? JSON.parse(rawCms) : null;
          if (cmsObj?.hero?.verse) verseText = cmsObj.hero.verse;
        } catch {}
      }
      if (verseText) {
        if (verseKickerEl) verseKickerEl.textContent = verseLabel;
        verseTextEl.textContent = verseText;
        verseRefEl.textContent = verseRef;
        verseRefEl.style.display = verseRef ? 'inline-block' : 'none';
        verseSection.style.display = 'block';
      } else {
        verseSection.style.display = 'none';
      }
    }

    if (article.content) {
      content.innerHTML = mdxToHtml(article.content);
    } else if (article.mdx) {
      try {
        const response = await fetch(article.mdx);
        if (!response.ok) throw new Error('MDX not found');
        content.innerHTML = mdxToHtml(await response.text());
      } catch {
        content.innerHTML = `<p>${escapeHtml(article.description)}</p>`;
      }
    } else {
      content.innerHTML = `<p>${escapeHtml(article.description)}</p>`;
    }

    renderArticleCards(document.getElementById('related-articles'), getRelatedArticles(article));
  };

  window.articleSystem = {
    articleUrl,
    renderArticleCards,
    renderCategoryPage,
    renderArticleDetail,
    getLatestArticles: (limit = 3) => getArticlesList().slice(0, limit)
  };

  if (typeof window.renderCMSContent === 'function') {
    window.renderCMSContent();
  }
})();

