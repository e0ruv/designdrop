(() => {
  'use strict';

  const DATA_URL = 'data/resources.json';
  const LS_BOOKMARKS = 'designdrop:bookmarks';
  const LS_BOOKMARKS_ONLY = 'designdrop:bookmarksOnly';

  const CATEGORIES = [
    { id: 'all', label: '전체' },
    { id: 'fonts', label: '무료 폰트' },
    { id: 'mockups', label: '목업·3D' },
    { id: 'icons', label: '아이콘·SVG' },
    { id: 'photos_textures', label: '사진·텍스처' },
    { id: 'tools', label: '컬러·툴' }
  ];

  const LICENSES = [
    { id: 'all', label: '전체' },
    { id: 'commercial_free', label: '상업 무료' },
    { id: 'open_source', label: '오픈소스' },
    { id: 'freemium', label: '무료 플랜' }
  ];

  const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.filter((c) => c.id !== 'all').map((c) => [c.id, c.label]));
  const LICENSE_LABEL = Object.fromEntries(LICENSES.filter((l) => l.id !== 'all').map((l) => [l.id, l.label]));

  const $ = (id) => document.getElementById(id);

  const els = {
    search: $('searchInput'),
    searchBox: document.querySelector('.search'),
    searchClear: $('searchClear'),
    heroStats: $('heroStats'),
    categoryPills: $('categoryPills'),
    licensePills: $('licensePills'),
    bookmarkToggle: $('bookmarkToggle'),
    bookmarkCount: $('bookmarkCount'),
    resultSummary: $('resultSummary'),
    grid: $('grid'),
    empty: $('empty'),
    emptyTitle: $('emptyTitle'),
    emptyDesc: $('emptyDesc'),
    resetFilters: $('resetFilters'),
    footerMeta: $('footerMeta'),
    footerNote: $('footerNote')
  };

  const state = {
    category: 'all',
    license: 'all',
    query: '',
    bookmarksOnly: false
  };

  let resources = [];
  let meta = null;
  let bookmarks = loadBookmarks();

  /* ---------- storage ---------- */

  function loadBookmarks() {
    try {
      const raw = localStorage.getItem(LS_BOOKMARKS);
      if (!raw) return new Set();
      const arr = JSON.parse(raw);
      return new Set(Array.isArray(arr) ? arr.filter((v) => typeof v === 'string') : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveBookmarks() {
    try {
      localStorage.setItem(LS_BOOKMARKS, JSON.stringify([...bookmarks]));
    } catch (_) { /* storage unavailable — keep in memory */ }
  }

  function loadBookmarksOnly() {
    try {
      return localStorage.getItem(LS_BOOKMARKS_ONLY) === '1';
    } catch (_) {
      return false;
    }
  }

  function saveBookmarksOnly() {
    try {
      localStorage.setItem(LS_BOOKMARKS_ONLY, state.bookmarksOnly ? '1' : '0');
    } catch (_) { /* ignore */ }
  }

  /* ---------- dom helpers ---------- */

  function svgUse(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', '#' + id);
    svg.appendChild(use);
    return svg;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function hostOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch (_) {
      return '';
    }
  }

  /* ---------- rendering ---------- */

  function normalized(r) {
    return {
      id: String(r.id),
      name: String(r.name),
      category: r.category,
      license: r.license,
      license_note: String(r.license_note || ''),
      summary: String(r.summary || ''),
      url: String(r.url),
      affiliate_url: r.affiliate_url || null,
      tags: Array.isArray(r.tags) ? r.tags.map(String) : [],
      verified_at: String(r.verified_at || ''),
      featured: Boolean(r.featured)
    };
  }

  function buildPillGroup(container, items, dataKey, onPick) {
    container.replaceChildren();
    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill';
      btn.dataset[dataKey] = item.id;
      btn.textContent = item.label;
      btn.setAttribute('aria-pressed', String(item.id === (dataKey === 'category' ? state.category : state.license)));
      btn.addEventListener('click', () => onPick(item.id));
      container.appendChild(btn);
    });
  }

  function syncPills() {
    els.categoryPills.querySelectorAll('.pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.category === state.category));
    });
    els.licensePills.querySelectorAll('.pill').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.license === state.license));
    });
    els.bookmarkToggle.setAttribute('aria-pressed', String(state.bookmarksOnly));
  }

  function bookmarkLabel(r) {
    return bookmarks.has(r.id) ? `${r.name} 북마크 해제` : `${r.name} 북마크`;
  }

  function createCard(r) {
    const card = el('article', 'card');
    card.dataset.id = r.id;
    card.dataset.category = r.category;
    card.dataset.license = r.license;

    const top = el('div', 'card-top');
    const metaBox = el('div', 'card-meta');
    metaBox.appendChild(el('span', 'card-cat', CATEGORY_LABEL[r.category] || r.category));
    if (r.featured) metaBox.appendChild(el('span', 'card-featured', '추천'));
    top.appendChild(metaBox);

    const bm = el('button', 'bookmark-btn');
    bm.type = 'button';
    bm.dataset.bookmark = r.id;
    bm.setAttribute('aria-pressed', String(bookmarks.has(r.id)));
    bm.setAttribute('aria-label', bookmarkLabel(r));
    bm.title = bookmarkLabel(r);
    bm.appendChild(svgUse('i-bookmark'));
    top.appendChild(bm);
    card.appendChild(top);

    const name = el('h3', 'card-name', r.name);
    const domain = hostOf(r.url);
    if (domain) name.appendChild(el('span', 'card-domain', domain));
    card.appendChild(name);

    card.appendChild(el('p', 'card-summary', r.summary));

    const lic = el('div', 'card-license');
    lic.appendChild(el('span', `badge badge-${r.license}`, LICENSE_LABEL[r.license] || r.license));
    lic.appendChild(el('p', 'license-note', r.license_note));
    card.appendChild(lic);

    if (r.tags.length) {
      const tags = el('ul', 'card-tags');
      r.tags.forEach((t) => tags.appendChild(el('li', '', '#' + t)));
      card.appendChild(tags);
    }

    const foot = el('div', 'card-foot');
    const href = r.affiliate_url || r.url;
    const link = el('a', 'card-link');
    link.href = /^https?:\/\//i.test(href) ? href : '#';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', `${r.name} 공식 사이트 열기 (새 창)`);
    link.appendChild(el('span', '', '사이트 방문'));
    link.appendChild(svgUse('i-arrow'));
    foot.appendChild(link);

    if (r.verified_at) {
      const verified = el('span', 'card-verified', `${r.verified_at} 확인`);
      verified.title = `${r.verified_at} 기준으로 라이선스 확인`;
      foot.appendChild(verified);
    }
    card.appendChild(foot);

    return card;
  }

  function filteredResources() {
    const q = state.query.trim().toLowerCase();
    return resources.filter((r) => {
      if (state.category !== 'all' && r.category !== state.category) return false;
      if (state.license !== 'all' && r.license !== state.license) return false;
      if (state.bookmarksOnly && !bookmarks.has(r.id)) return false;
      if (q) {
        const hay = [r.name, r.summary, ...r.tags].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function isFiltered() {
    return state.category !== 'all' || state.license !== 'all' || state.query.trim() !== '' || state.bookmarksOnly;
  }

  function render() {
    const list = filteredResources();
    const frag = document.createDocumentFragment();
    list.forEach((r) => frag.appendChild(createCard(r)));
    els.grid.replaceChildren(frag);

    if (list.length === 0) {
      if (state.bookmarksOnly && bookmarks.size === 0) {
        els.emptyTitle.textContent = '아직 북마크한 리소스가 없어요.';
        els.emptyDesc.textContent = '카드 오른쪽 위의 북마크 아이콘을 누르면 여기에 모여요.';
      } else {
        els.emptyTitle.textContent = '조건에 맞는 리소스가 없어요.';
        els.emptyDesc.textContent = '검색어를 지우거나 다른 필터를 골라 보세요.';
      }
      els.empty.hidden = false;
      els.grid.hidden = true;
    } else {
      els.empty.hidden = true;
      els.grid.hidden = false;
    }

    if (!resources.length) {
      els.resultSummary.textContent = '리소스가 아직 없어요.';
    } else if (!isFiltered()) {
      els.resultSummary.textContent = `전체 ${resources.length}개 리소스`;
    } else {
      els.resultSummary.textContent = `조건에 맞는 리소스 ${list.length}개 · 전체 ${resources.length}개`;
    }

    els.bookmarkCount.textContent = String(bookmarks.size);
    syncPills();
  }

  /* ---------- events ---------- */

  function setQuery(value) {
    state.query = value;
    const has = value.length > 0;
    els.searchBox.classList.toggle('has-value', has);
    els.searchClear.hidden = !has;
  }

  els.categoryPills.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    render();
  });

  els.licensePills.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-license]');
    if (!btn) return;
    state.license = btn.dataset.license;
    render();
  });

  els.grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.bookmark-btn');
    if (!btn) return;
    const id = btn.dataset.bookmark;
    if (bookmarks.has(id)) bookmarks.delete(id);
    else bookmarks.add(id);
    saveBookmarks();
    const r = resources.find((x) => x.id === id);
    if (r) {
      btn.setAttribute('aria-pressed', String(bookmarks.has(id)));
      btn.setAttribute('aria-label', bookmarkLabel(r));
      btn.title = bookmarkLabel(r);
    }
    if (state.bookmarksOnly) {
      render();
    } else {
      els.bookmarkCount.textContent = String(bookmarks.size);
    }
  });

  els.bookmarkToggle.addEventListener('click', () => {
    state.bookmarksOnly = !state.bookmarksOnly;
    saveBookmarksOnly();
    render();
  });

  els.search.addEventListener('input', () => {
    setQuery(els.search.value);
    render();
  });

  els.search.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && els.search.value) {
      e.preventDefault();
      els.search.value = '';
      setQuery('');
      render();
    }
  });

  els.searchClear.addEventListener('click', () => {
    els.search.value = '';
    setQuery('');
    render();
    els.search.focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (typing) return;
    e.preventDefault();
    els.search.focus();
    els.search.select();
  });

  els.resetFilters.addEventListener('click', () => {
    state.category = 'all';
    state.license = 'all';
    state.bookmarksOnly = false;
    els.search.value = '';
    setQuery('');
    saveBookmarksOnly();
    render();
  });

  /* ---------- boot ---------- */

  function renderMeta() {
    const cats = new Set(resources.map((r) => r.category));
    els.heroStats.textContent = `${resources.length}개 리소스 · ${cats.size}개 카테고리 · 라이선스 직접 확인`;
    if (meta) {
      els.footerMeta.textContent = `마지막 업데이트: ${meta.updated_at} · ${resources.length}개 리소스`;
      if (els.footerNote && meta.update_note) els.footerNote.textContent = meta.update_note;
      if (meta.update_note) els.footerMeta.title = meta.update_note;
    } else {
      els.footerMeta.textContent = `마지막 업데이트: — · ${resources.length}개 리소스`;
    }
  }

  function init() {
    state.bookmarksOnly = loadBookmarksOnly();
    buildPillGroup(els.categoryPills, CATEGORIES, 'category', (id) => { state.category = id; render(); });
    buildPillGroup(els.licensePills, LICENSES, 'license', (id) => { state.license = id; render(); });
    syncPills();

    fetch(DATA_URL, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((data) => {
        const raw = Array.isArray(data) ? data : (data && Array.isArray(data.resources) ? data.resources : []);
        meta = data && data.meta ? data.meta : null;
        resources = raw
          .map(normalized)
          .filter((r) => r.id && r.name && r.url && CATEGORY_LABEL[r.category] && LICENSE_LABEL[r.license]);
        // drop bookmark ids that no longer exist
        const valid = new Set(resources.map((r) => r.id));
        let changed = false;
        [...bookmarks].forEach((id) => { if (!valid.has(id)) { bookmarks.delete(id); changed = true; } });
        if (changed) saveBookmarks();
        renderMeta();
        render();
      })
      .catch(() => {
        resources = [];
        els.heroStats.textContent = '리소스를 불러오지 못했어요.';
        els.resultSummary.textContent = '리소스 목록을 불러오지 못했어요. 잠시 후 새로고침해 주세요.';
        els.grid.replaceChildren();
        els.grid.hidden = true;
        els.empty.hidden = true;
      });
  }

  init();
})();
