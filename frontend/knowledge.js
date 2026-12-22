import './style.css';

const DEFAULT_API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const API = localStorage.getItem('qa_rag_api') || DEFAULT_API;
const PAGE_SIZE = 10;

const LOGO_SVG = `
<svg class="brand-mark" width="26" height="26" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="48" height="48" rx="12" fill="currentColor"/>
  <circle cx="24" cy="24" r="10.5" stroke="var(--surface)" stroke-width="3"/>
  <circle cx="24" cy="24" r="3.6" fill="var(--surface)"/>
</svg>`;

const TRASH_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
const SUN_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>`;
const MOON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>`;
const SEARCH_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4.1-4.1"/></svg>`;

const kbState = {
  all: [],
  filtered: [],
  page: 1,
  theme: document.documentElement.getAttribute('data-theme') || 'light',
};

document.querySelector('#kb-app').innerHTML = `
<header class="topnav">
  <div class="topnav-inner">
    <a href="/" class="brand">
      ${LOGO_SVG}
      <span>RecallAI</span>
    </a>
    <nav class="nav-links" aria-label="Primary">
      <a href="/" class="nav-link">Chat</a>
      <a href="/knowledge.html" class="nav-link active">Knowledge Base</a>
    </nav>
    <div class="nav-right">
      <div id="health" class="status-pill offline">
        <span class="status-dot"></span>
        <span>Offline</span>
      </div>
      <button id="themeToggle" class="icon-btn" title="Switch appearance" aria-label="Switch appearance">
        ${kbState.theme === 'dark' ? SUN_SVG : MOON_SVG}
      </button>
    </div>
  </div>
</header>

<main class="shell">
  <section class="kb-page-header">
    <div>
      <h1 class="kb-page-title">Knowledge Base</h1>
      <p class="kb-page-sub">Manage indexed documents and remove chunks from ChromaDB.</p>
    </div>
    <div id="kbSummary" class="kb-summary"></div>
  </section>

  <div class="kb-toolbar">
    <div class="kb-search-wrap">
      <span class="kb-search-icon">${SEARCH_SVG}</span>
      <input id="kbSearch" class="kb-search" type="text" placeholder="Search documents"/>
    </div>
    <select id="kbTypeFilter" class="kb-filter-select">
      <option value="">All types</option>
    </select>
    <button id="kbRefreshBtn" class="btn-ghost" type="button">Refresh</button>
  </div>

  <div class="kb-table-wrap">
    <table class="kb-table">
      <thead>
        <tr>
          <th class="col-num">#</th>
          <th class="col-title sortable" data-col="title">Title <span class="sort-icon">↕</span></th>
          <th class="col-source">Source</th>
          <th class="col-type sortable" data-col="file_type">Type <span class="sort-icon">↕</span></th>
          <th class="col-date sortable" data-col="ingested_at">Ingested <span class="sort-icon">↕</span></th>
          <th class="col-chunks sortable" data-col="chunk_count">Chunks <span class="sort-icon">↕</span></th>
          <th class="col-action"></th>
        </tr>
      </thead>
      <tbody id="kbTbody"></tbody>
    </table>
    <div id="kbEmpty" class="kb-empty hidden">No documents found.</div>
    <div id="kbLoading" class="kb-loading">Loading…</div>
  </div>

  <div class="kb-pagination" id="kbPagination"></div>

  <footer>RecallAI · ChromaDB Vector Store</footer>
</main>

<div id="kbConfirm" class="kbc-overlay hidden">
  <div class="kbc-box">
    <div class="kbc-title" id="kbConfirmTitle"></div>
    <div class="kbc-msg" id="kbConfirmMsg"></div>
    <div class="kbc-actions">
      <button id="kbConfirmCancel" class="kbc-btn-cancel" type="button">Cancel</button>
      <button id="kbConfirmOk" class="kbc-btn-ok" type="button">Delete</button>
    </div>
  </div>
</div>

<div id="kbToast" class="kb-toast hidden"></div>`;

document.querySelector('#themeToggle').onclick = () => {
  kbState.theme = kbState.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', kbState.theme);
  localStorage.setItem('recallai_theme', kbState.theme);
  document.querySelector('#themeToggle').innerHTML = kbState.theme === 'dark' ? SUN_SVG : MOON_SVG;
};

async function api(path, options = {}) {
  const r = await fetch(`${API}${path}`, options);
  const data = await r.json();
  if (!r.ok) throw new Error(data.detail || 'Request failed');
  return data;
}
function esc(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

let sortCol = 'ingested_at', sortDir = -1;

function applyFilterAndSort() {
  const q = document.querySelector('#kbSearch').value.trim().toLowerCase();
  const type = document.querySelector('#kbTypeFilter').value;
  kbState.filtered = kbState.all.filter(d => {
    const matchQ = !q || d.title.toLowerCase().includes(q) || d.source.toLowerCase().includes(q) || d.file_type.toLowerCase().includes(q);
    const matchType = !type || d.file_type === type;
    return matchQ && matchType;
  });
  kbState.filtered.sort((a, b) => {
    const av = a[sortCol] ?? '', bv = b[sortCol] ?? '';
    return av < bv ? -sortDir : av > bv ? sortDir : 0;
  });
  kbState.page = 1;
  render();
}

function render() {
  const tbody = document.querySelector('#kbTbody');
  const empty = document.querySelector('#kbEmpty');
  document.querySelector('#kbLoading').classList.add('hidden');

  if (!kbState.filtered.length) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    document.querySelector('#kbPagination').innerHTML = '';
    updateSummary(0);
    return;
  }
  empty.classList.add('hidden');

  const total = kbState.filtered.length;
  const totalPages = Math.ceil(total / PAGE_SIZE);
  kbState.page = Math.min(kbState.page, totalPages);
  const start = (kbState.page - 1) * PAGE_SIZE;
  const page = kbState.filtered.slice(start, start + PAGE_SIZE);

  tbody.innerHTML = page.map((d, i) => `
    <tr id="row-${esc(d.doc_id)}">
      <td class="col-num td-muted">${start + i + 1}</td>
      <td class="col-title"><span class="td-title">${esc(d.title)}</span></td>
      <td class="col-source"><span class="td-source" title="${esc(d.source)}">${esc(d.source)}</span></td>
      <td class="col-type"><span class="type-badge">${esc(d.file_type)}</span></td>
      <td class="col-date td-date">${esc((d.ingested_at || '').replace('T', ' ').replace('Z', ''))}</td>
      <td class="col-chunks"><span class="chunk-badge">${d.chunk_count}</span></td>
      <td class="col-action">
        <button class="btn-delete" type="button" title="Delete"
          data-docid="${esc(d.doc_id)}"
          data-source="${esc(d.source)}"
          data-chunks="${d.chunk_count}">
          ${TRASH_SVG}
        </button>
      </td>
    </tr>`).join('');

  renderPagination(totalPages);
  updateSummary(total);
}

function renderPagination(totalPages) {
  const pg = document.querySelector('#kbPagination');
  if (totalPages <= 1) { pg.innerHTML = ''; return; }
  const cur = kbState.page;
  let html = `<button class="pg-btn" type="button" data-p="${cur - 1}" ${cur === 1 ? 'disabled' : ''}>Prev</button>`;
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - cur) <= 1) {
      html += `<button class="pg-btn ${p === cur ? 'pg-active' : ''}" type="button" data-p="${p}">${p}</button>`;
    } else if (Math.abs(p - cur) === 2) {
      html += `<span class="pg-ellipsis">…</span>`;
    }
  }
  html += `<button class="pg-btn" type="button" data-p="${cur + 1}" ${cur === totalPages ? 'disabled' : ''}>Next</button>`;
  html += `<span class="pg-info">${(cur - 1) * PAGE_SIZE + 1}–${Math.min(cur * PAGE_SIZE, kbState.filtered.length)} of ${kbState.filtered.length}</span>`;
  pg.innerHTML = html;
}

function updateSummary(filtered) {
  const total = kbState.all.length;
  const totalChunks = kbState.all.reduce((s, d) => s + d.chunk_count, 0);
  document.querySelector('#kbSummary').innerHTML =
    `<span class="kb-stat">${total} document${total !== 1 ? 's' : ''}</span>` +
    `<span class="kb-stat">${totalChunks} chunks</span>` +
    (filtered !== total ? `<span class="kb-stat kb-stat-filter">${filtered} shown</span>` : '');
}

function populateTypeFilter() {
  const types = [...new Set(kbState.all.map(d => d.file_type).filter(Boolean))].sort();
  const sel = document.querySelector('#kbTypeFilter');
  const cur = sel.value;
  sel.innerHTML = '<option value="">All types</option>' +
    types.map(t => `<option value="${esc(t)}" ${t === cur ? 'selected' : ''}>${esc(t.toUpperCase())}</option>`).join('');
}

async function loadDocs() {
  document.querySelector('#kbLoading').classList.remove('hidden');
  document.querySelector('#kbEmpty').classList.add('hidden');
  document.querySelector('#kbTbody').innerHTML = '';
  document.querySelector('#kbPagination').innerHTML = '';
  const pill = document.querySelector('#health');
  try {
    const [docs, health] = await Promise.all([api('/documents'), api('/health')]);
    kbState.all = docs;
    populateTypeFilter();
    applyFilterAndSort();
    pill.className = 'status-pill';
    pill.innerHTML = `<span class="status-dot"></span><span>${health.documents} chunks</span>`;
  } catch (e) {
    document.querySelector('#kbLoading').classList.add('hidden');
    document.querySelector('#kbEmpty').textContent = e.message;
    document.querySelector('#kbEmpty').classList.remove('hidden');
    pill.className = 'status-pill offline';
    pill.innerHTML = `<span class="status-dot"></span><span>Offline</span>`;
  }
}

document.querySelectorAll('.sortable').forEach(th => {
  th.style.cursor = 'pointer';
  th.onclick = () => {
    const col = th.dataset.col;
    if (sortCol === col) sortDir *= -1; else { sortCol = col; sortDir = 1; }
    document.querySelectorAll('.sort-icon').forEach(ic => ic.textContent = '↕');
    th.querySelector('.sort-icon').textContent = sortDir === 1 ? '↑' : '↓';
    applyFilterAndSort();
  };
});

document.querySelector('#kbSearch').addEventListener('input', applyFilterAndSort);
document.querySelector('#kbTypeFilter').addEventListener('change', applyFilterAndSort);
document.querySelector('#kbRefreshBtn').onclick = loadDocs;

document.querySelector('#kbPagination').addEventListener('click', e => {
  const btn = e.target.closest('.pg-btn');
  if (!btn || btn.disabled) return;
  kbState.page = parseInt(btn.dataset.p, 10);
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

function showConfirm({ title, message, onConfirm }) {
  document.querySelector('#kbConfirmTitle').textContent = title;
  document.querySelector('#kbConfirmMsg').textContent = message;
  const dialog = document.querySelector('#kbConfirm');
  dialog.classList.remove('hidden');
  const confirmBtn = document.querySelector('#kbConfirmOk');
  const cancelBtn = document.querySelector('#kbConfirmCancel');
  function cleanup() {
    dialog.classList.add('hidden');
    confirmBtn.replaceWith(confirmBtn.cloneNode(true));
    cancelBtn.replaceWith(cancelBtn.cloneNode(true));
  }
  document.querySelector('#kbConfirmOk').onclick = () => { cleanup(); onConfirm(); };
  document.querySelector('#kbConfirmCancel').onclick = () => cleanup();
}

function showToast(message, type = 'success') {
  const t = document.querySelector('#kbToast');
  t.textContent = message;
  t.className = `kb-toast${type === 'error' ? ' kb-toast-error' : ''}`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 3000);
}

document.querySelector('#kbTbody').addEventListener('click', async e => {
  const btn = e.target.closest('.btn-delete');
  if (!btn) return;
  const { docid, source, chunks } = btn.dataset;
  showConfirm({
    title: 'Delete document?',
    message: `All ${chunks} chunk(s) from "${source}" will be permanently removed.`,
    onConfirm: async () => {
      btn.disabled = true;
      try {
        await api(`/documents/${encodeURIComponent(docid)}`, { method: 'DELETE' });
        kbState.all = kbState.all.filter(d => d.doc_id !== docid);
        populateTypeFilter();
        applyFilterAndSort();
        showToast(`Deleted "${source}"`);
      } catch (err) {
        btn.disabled = false;
        showToast(err.message, 'error');
      }
    },
  });
});

loadDocs();
