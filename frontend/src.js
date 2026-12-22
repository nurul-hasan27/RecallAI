import './style.css';

const DEFAULT_API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const API = localStorage.getItem('qa_rag_api') || DEFAULT_API;

const LOGO_SVG = `
<svg class="brand-logo" width="42" height="42" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="recallGrad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop stop-color="#10B981"/>
      <stop offset="1" stop-color="#06B6D4"/>
    </linearGradient>
  </defs>
  <rect width="48" height="48" rx="14" fill="#0F172A"/>
  <rect x="1" y="1" width="46" height="46" rx="13" stroke="url(#recallGrad)" stroke-width="2" stroke-opacity="0.65"/>
  <path d="M16 17.5C16 15.0147 18.0147 13 20.5 13H27.5C29.9853 13 32 15.0147 32 17.5C32 19.9853 29.9853 22 27.5 22H16V17.5Z" stroke="url(#recallGrad)" stroke-width="3" stroke-linejoin="round"/>
  <path d="M16 22V35" stroke="#10B981" stroke-width="3" stroke-linecap="round"/>
  <path d="M23.5 22L31.5 34" stroke="url(#recallGrad)" stroke-width="3" stroke-linecap="round"/>
  <circle cx="34" cy="15" r="3" fill="#06B6D4"/>
</svg>`;

const ICONS = {
  sun: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>`,
  moon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  docs: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>`,
  thumb: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>`,
  cpu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3m6-3v3M9 20v3m6-3v3M20 9h3m-3 6h3M1 9h3m-3 6h3"/></svg>`,
  db: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>`,
  send: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`,
  plus: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
  history: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>`,
  upload: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  refresh: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`,
  copy: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  spark: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>`,
};

const STARTER_PROMPTS = [
  { tag: 'Release Risk', text: 'What are the open release blockers and required gate criteria?' },
  { tag: 'Test Design', text: 'Generate regression test scenarios for the checkout coupon and payment flow.' },
  { tag: 'Defect Triage', text: 'Summarize defect DEF-1550, its root cause, and the regression test.' },
  { tag: 'Checklist', text: 'What test data and environment flags are required for staging verification?' },
];

const state = {
  steps: [],
  queryResult: null,
  stepStatus: {},
  stepDetail: {},
  pipelineOpen: false,
  historyOpen: false,
  sessionId: null,
  turns: [],
  theme: document.documentElement.getAttribute('data-theme') || 'dark',
};

const app = document.querySelector('#app');

app.innerHTML = `
<main class="shell">

  <!-- Top Navigation -->
  <header class="topbar">
    <a href="/" class="topbar-left">
      ${LOGO_SVG}
      <div>
        <div class="brand-title-row">
          <h1>RecallAI</h1>
          <span class="brand-tag">RAG Studio</span>
        </div>
        <p>Grounded retrieval intelligence with live 20-step pipeline tracing</p>
      </div>
    </a>
    <div class="topbar-right">
      <div id="health" class="status-pill offline">
        <span class="status-dot"></span>
        <span>Connecting…</span>
      </div>
      <a href="/knowledge.html" class="btn-ghost btn-sm">${ICONS.docs}<span>Knowledge Base</span></a>
      <button id="themeToggle" class="icon-btn" title="Toggle dark / light theme" aria-label="Toggle theme">
        ${state.theme === 'dark' ? ICONS.sun : ICONS.moon}
      </button>
    </div>
  </header>

  <!-- Metrics Strip -->
  <section class="metrics-strip">
    <a href="/knowledge.html" class="metric-item metric-item-clickable" id="docsMetricBtn" title="Manage indexed documents">
      <div class="metric-icon-box">${ICONS.docs}</div>
      <div>
        <div class="metric-label">Indexed Files</div>
        <div class="metric-value" id="metricDocs">—</div>
      </div>
    </a>
    <div class="metric-item">
      <div class="metric-icon-box amber">${ICONS.thumb}</div>
      <div>
        <div class="metric-label">Helpful Rate</div>
        <div class="metric-value" id="metricHelpful">—</div>
      </div>
    </div>
    <div class="metric-item">
      <div class="metric-icon-box violet">${ICONS.cpu}</div>
      <div>
        <div class="metric-label">Embeddings</div>
        <div class="metric-value metric-value-sm" id="metricProvider">MiniLM-L6-v2</div>
      </div>
    </div>
    <div class="metric-item">
      <div class="metric-icon-box cyan">${ICONS.db}</div>
      <div>
        <div class="metric-label">Vector Store</div>
        <div class="metric-value metric-value-sm">ChromaDB · HNSW</div>
      </div>
    </div>
  </section>

  <!-- 20-Step Pipeline Accordion -->
  <section class="pipeline-bar">
    <div class="pipeline-header" id="pipelineToggle">
      <div class="pipeline-title">
        <h2>20-Step RAG Pipeline</h2>
        <div class="pipeline-badges">
          <span class="badge offline">01–10 Offline Indexing</span>
          <span class="badge online">11–20 Online Query</span>
        </div>
      </div>
      <button class="pipeline-toggle" id="pipelineToggleBtn" type="button">▾ Show steps</button>
    </div>
    <div id="pipelineBody" class="pipeline-body hidden">
      <div id="steps" class="steps"></div>
    </div>
  </section>

  <!-- Main Workspace -->
  <div class="app-layout">

    <!-- Chat Workspace -->
    <section class="chat-container">
      <div class="chat-header">
        <div class="chat-header-left">
          <span class="chat-title">Grounded Chat</span>
          <span class="chat-live-pill">Multi-turn</span>
        </div>
        <div class="chat-header-right">
          <button id="newChatBtn" class="btn-ghost btn-sm" type="button">${ICONS.plus}<span>New Chat</span></button>
          <button id="historyBtn" class="btn-ghost btn-sm" type="button">${ICONS.history}<span>History</span></button>
          <button id="refreshBtn" class="btn-ghost btn-sm" type="button">${ICONS.refresh}<span>Sync</span></button>
          <button id="ingestToggleBtn" class="btn-ghost btn-sm" type="button">${ICONS.upload}<span>Add Knowledge</span></button>
        </div>
      </div>

      <div id="chatThread" class="chat-thread"></div>

      <div class="chat-input-area">
        <div id="scopeWrap" class="scope-bar">
          <span class="scope-bar-label">Scope</span>
          <div id="scopeList" class="scope-list"></div>
          <span id="scopeCount" class="scope-bar-count">all files</span>
        </div>
        <div class="chat-input-box">
          <textarea id="question" class="chat-input" rows="2" placeholder="Ask RecallAI anything grounded in your documents…"></textarea>
          <div class="chat-input-controls">
            <div class="input-controls-left">
              <label class="rerank-label">
                <input id="rerank" type="checkbox" checked/>
                <span>Cross-Encoder Re-rank</span>
              </label>
              <span class="input-hint">Enter to send · Shift+Enter newline</span>
            </div>
            <button id="queryBtn" class="btn-send" type="button">${ICONS.send}<span>Send</span></button>
          </div>
        </div>
      </div>
    </section>

    <!-- Slide-in Ingest Drawer -->
    <aside class="ingest-drawer hidden" id="ingestDrawer">
      <div class="ingest-drawer-header">
        <span class="ingest-drawer-title">${ICONS.upload}<span>Add Knowledge</span></span>
        <button id="ingestCloseBtn" class="hist-close" type="button" aria-label="Close drawer">✕</button>
      </div>
      <div class="ingest-drawer-body">
        <p class="ingest-sub">Drop or upload a document to chunk, embed, and index it into ChromaDB in real time.</p>
        <label class="drop" id="dropLabel">
          <input id="fileInput" type="file" accept=".txt,.md,.pdf,.docx,.html,.htm"/>
          <span id="dropText">Drop file here or click to browse</span>
          <span class="drop-hint">PDF · DOCX · HTML · TXT · MD</span>
        </label>
        <div class="or">or paste text</div>
        <div class="ingest-fields">
          <input id="title" placeholder="Document title (e.g. Sprint 14 Release Notes)" value=""/>
          <textarea id="text" rows="5" placeholder="Paste release notes, specs, QA checklists, or docs…"></textarea>
        </div>
        <button id="ingestBtn" class="btn-primary" style="width:100%" type="button">${ICONS.upload}<span>Upload & Index</span></button>
        <div id="ingestResult" class="ingest-result"></div>
      </div>
    </aside>

  </div>

  <!-- Capabilities Strip -->
  <section class="use-cases-strip">
    <div class="use-case-card"><b>Semantic Retrieval</b><p>Dense vector similarity search across all uploaded documents with natural language queries.</p></div>
    <div class="use-case-card"><b>Verifiable Citations</b><p>Every generated claim maps directly to numbered source chunks for instant inspection.</p></div>
    <div class="use-case-card"><b>Cross-Encoder Rerank</b><p>Optional two-stage scoring boosts precision on ambiguous or technical questions.</p></div>
    <div class="use-case-card"><b>Persistent Memory</b><p>SQLite query history and multi-turn session context keep follow-ups razor sharp.</p></div>
  </section>

  <footer><strong>RecallAI</strong> · FastAPI · Sentence Transformers · ChromaDB · LangChain · OpenAI</footer>
</main>

<!-- History Sidebar -->
<aside id="historySidebar" class="hist-sidebar hidden">
  <div class="hist-header">
    <span class="hist-title">${ICONS.history}<span>Query History</span></span>
    <button id="historyClose" class="hist-close" type="button" aria-label="Close history">✕</button>
  </div>
  <div class="hist-search-wrap">
    <input id="histSearch" class="hist-search" type="text" placeholder="Search past questions…"/>
  </div>
  <div id="histList" class="hist-list"><div class="hist-empty">Loading…</div></div>
</aside>
<div id="histOverlay" class="hist-overlay hidden"></div>
<div id="toast" class="kb-toast hidden"></div>`;

/* ── Theme Toggle ── */
function setTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('recallai_theme', theme);
  document.querySelector('#themeToggle').innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
}
document.querySelector('#themeToggle').onclick = () => {
  setTheme(state.theme === 'dark' ? 'light' : 'dark');
};

/* ── Utilities ── */
async function api(path, options = {}) {
  const r = await fetch(`${API}${path}`, options);
  const data = await r.json();
  if (!r.ok) {
    const detail = data.detail;
    const msg = Array.isArray(detail)
      ? detail.map(d => d.msg || JSON.stringify(d)).join(', ')
      : (typeof detail === 'string' ? detail : JSON.stringify(detail));
    throw new Error(msg || 'Request failed');
  }
  return data;
}

function esc(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function showToast(message, type = 'success') {
  const t = document.querySelector('#toast');
  t.textContent = message;
  t.className = `kb-toast kb-toast-${type}`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 3200);
}

function renderMarkdown(text = '') {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^(#{1,3}) (.+)$/gm, (_, h, t) => `<strong class="md-h${h.length}">${t}</strong>`)
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(?:<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
    .replace(/\[(\d+)\]/g, '<span class="cite-badge">[$1]</span>')
    .replace(/\n/g, '<br>');
}

/* ── Pipeline Toggle & Steps ── */
document.querySelector('#pipelineToggle').onclick = () => {
  state.pipelineOpen = !state.pipelineOpen;
  document.querySelector('#pipelineBody').classList.toggle('hidden', !state.pipelineOpen);
  document.querySelector('#pipelineToggleBtn').textContent = state.pipelineOpen ? '▴ Hide steps' : '▾ Show steps';
};

function renderSteps() {
  document.querySelector('#steps').innerHTML = state.steps.map(s => {
    const status = state.stepStatus[s.step] || 'idle';
    const detail = state.stepDetail[s.step] || '';
    const icon = { idle: '', active: '⟳', done: '✓', error: '✗' }[status] || '';
    return `<div class="step ${s.phase} step-${status}" id="step-${s.step}" title="${esc(s.description || '')}">
      <span class="step-num">${String(s.step).padStart(2, '0')}</span>
      <b>${esc(s.name)}</b>
      ${detail ? `<div class="step-detail">${esc(detail)}</div>` : ''}
      <span class="step-icon">${icon}</span>
    </div>`;
  }).join('');
}

function setStep(step, status, detail = '') {
  state.stepStatus[step] = status;
  state.stepDetail[step] = detail;
  const el = document.querySelector(`#step-${step}`);
  if (!el) return;
  const phase = state.steps.find(s => s.step === step)?.phase || '';
  el.className = `step ${phase} step-${status}`;
  el.querySelector('.step-icon').textContent = { idle: '', active: '⟳', done: '✓', error: '✗' }[status] || '';
  const existing = el.querySelector('.step-detail');
  if (detail) {
    if (existing) existing.textContent = detail;
    else el.insertAdjacentHTML('beforeend', `<div class="step-detail">${esc(detail)}</div>`);
  } else if (existing) existing.remove();
}

function resetSteps(range) {
  range.forEach(n => { state.stepStatus[n] = 'idle'; state.stepDetail[n] = ''; });
  renderSteps();
}

/* ── Refresh Backend State ── */
async function refresh() {
  const pill = document.querySelector('#health');
  try {
    const [steps, health, metrics] = await Promise.all([api('/steps'), api('/health'), api('/metrics')]);
    state.steps = steps;
    renderSteps();
    const files = health.files ?? 0;
    pill.className = 'status-pill';
    pill.innerHTML = `<span class="status-dot"></span><span>Online · ${files} file${files !== 1 ? 's' : ''}</span>`;
    document.querySelector('#metricDocs').textContent = files;
    document.querySelector('#metricHelpful').textContent =
      metrics.helpful_rate == null ? '—' : `${Math.round(metrics.helpful_rate * 100)}%`;
    renderScopeList();
  } catch (e) {
    pill.className = 'status-pill offline';
    pill.innerHTML = `<span class="status-dot"></span><span>Backend offline</span>`;
    showToast('Could not reach backend API at ' + API, 'error');
  }
}

async function renderScopeList() {
  try {
    const docs = await api('/documents');
    const list = document.querySelector('#scopeList');
    if (!docs.length) {
      list.innerHTML = '<span class="scope-empty">No files indexed yet — click Add Knowledge</span>';
      document.querySelector('#scopeCount').textContent = '0 files';
      return;
    }
    const prev = new Set(selectedDocIds());
    list.innerHTML = docs.map(d => `
      <label class="scope-chip">
        <input type="checkbox" class="scope-cb" value="${esc(d.doc_id)}" ${prev.has(d.doc_id) ? 'checked' : ''}/>
        <span>${esc(d.title || d.source)}</span>
        <span class="scope-chunks">${d.chunk_count}</span>
      </label>`).join('');
    list.querySelectorAll('.scope-cb').forEach(cb => cb.addEventListener('change', updateScopeCount));
    updateScopeCount();
  } catch (_) {}
}

function updateScopeCount() {
  const checked = document.querySelectorAll('.scope-cb:checked');
  document.querySelector('#scopeCount').textContent =
    checked.length === 0 ? 'all files' : `${checked.length} selected`;
}

function selectedDocIds() {
  return [...document.querySelectorAll('.scope-cb:checked')].map(cb => cb.value);
}

document.querySelector('#refreshBtn').onclick = () => refresh();

/* ── Ingest Drawer ── */
function toggleIngest(forceOpen) {
  const drawer = document.querySelector('#ingestDrawer');
  const btn = document.querySelector('#ingestToggleBtn');
  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : drawer.classList.contains('hidden');
  drawer.classList.toggle('hidden', !shouldOpen);
  btn.classList.toggle('active', shouldOpen);
  btn.innerHTML = shouldOpen ? `<span>Close Drawer</span>` : `${ICONS.upload}<span>Add Knowledge</span>`;
}
document.querySelector('#ingestToggleBtn').onclick = () => toggleIngest();
document.querySelector('#ingestCloseBtn').onclick = () => toggleIngest(false);

const dropLabel = document.querySelector('#dropLabel');
const fileInput = document.querySelector('#fileInput');

function showSelectedFile(file) {
  const dropText = document.querySelector('#dropText');
  if (file) {
    const kb = (file.size / 1024).toFixed(1);
    dropText.innerHTML = `Selected: <strong>${esc(file.name)}</strong> (${kb} KB)`;
    dropLabel.classList.add('has-file');
  } else {
    dropText.textContent = 'Drop file here or click to browse';
    dropLabel.classList.remove('has-file');
  }
}

fileInput.onchange = e => showSelectedFile(e.target.files[0]);

['dragenter', 'dragover'].forEach(ev => dropLabel.addEventListener(ev, e => {
  e.preventDefault();
  dropLabel.classList.add('dragover');
}));
['dragleave', 'drop'].forEach(ev => dropLabel.addEventListener(ev, e => {
  e.preventDefault();
  dropLabel.classList.remove('dragover');
}));
dropLabel.addEventListener('drop', e => {
  const file = e.dataTransfer?.files?.[0];
  if (!file) return;
  const dt = new DataTransfer();
  dt.items.add(file);
  fileInput.files = dt.files;
  showSelectedFile(file);
});

document.querySelector('#ingestBtn').onclick = async () => {
  const file = fileInput.files[0];
  const text = document.querySelector('#text').value.trim();
  const title = document.querySelector('#title').value.trim();
  const resultEl = document.querySelector('#ingestResult');
  const btn = document.querySelector('#ingestBtn');

  if (!file && !text) {
    resultEl.innerHTML = '<span class="error">Choose a file or paste text before indexing.</span>';
    return;
  }
  if (!file && text.length < 10) {
    resultEl.innerHTML = '<span class="error">Text must be at least 10 characters.</span>';
    return;
  }
  resultEl.innerHTML = '';
  resetSteps([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  if (!state.pipelineOpen) document.querySelector('#pipelineToggle').click();

  btn.disabled = true;
  btn.textContent = 'Indexing…';

  try {
    if (file) {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API}/ingest/file/stream`, { method: 'POST', body: fd });
      if (!res.ok) {
        const e = await res.json();
        throw new Error(e.detail || 'Ingest failed');
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const ev = JSON.parse(line.slice(5).trim());
          if (ev.step === 0 && ev.status === 'complete') {
            resultEl.innerHTML = `Indexed <strong>${esc(file.name)}</strong> · ${ev.chunks_created} chunks (${ev.total} total).`;
            showToast(`Indexed ${file.name} (${ev.chunks_created} chunks)`, 'success');
            fileInput.value = '';
            showSelectedFile(null);
            await refresh();
          } else {
            setStep(ev.step, ev.status, ev.detail);
          }
        }
      }
    } else {
      [1, 2, 3, 4, 5].forEach(n => setStep(n, 'active'));
      const data = await api('/ingest/text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title || 'Untitled note', source: 'ui-manual-note.txt', text }),
      });
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(n => setStep(n, 'done'));
      resultEl.innerHTML = `Indexed <strong>${esc(data.title)}</strong> · ${data.chunks_created} chunks created.`;
      showToast(`Note indexed (${data.chunks_created} chunks)`, 'success');
      document.querySelector('#text').value = '';
      document.querySelector('#title').value = '';
      await refresh();
    }
  } catch (e) {
    resultEl.innerHTML = `<span class="error">Error: ${esc(e.message)}</span>`;
    showToast(e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `${ICONS.upload}<span>Upload & Index</span>`;
  }
};

/* ── Chat Thread Rendering ── */
function renderEmptyState() {
  return `
    <div class="chat-empty">
      <div class="empty-emblem">${ICONS.spark}</div>
      <h3>Ask anything about your knowledge base</h3>
      <p>RecallAI retrieves the most relevant semantic chunks, optionally re-ranks them with a cross-encoder, and cites every source behind each answer.</p>
      <div class="starter-grid">
        ${STARTER_PROMPTS.map(p => `
          <button type="button" class="starter-chip" data-prompt="${esc(p.text)}">
            <strong>${esc(p.tag)}</strong>
            ${esc(p.text)}
          </button>`).join('')}
      </div>
    </div>`;
}

function renderThread() {
  const thread = document.querySelector('#chatThread');
  if (!state.turns.length) {
    thread.innerHTML = renderEmptyState();
    return;
  }
  thread.innerHTML = state.turns.map((turn, i) => {
    const d = turn.data;
    const sourcesHtml = (d.sources || []).length ? `
      <details class="chat-sources">
        <summary>${d.sources.length} cited source${d.sources.length > 1 ? 's' : ''}</summary>
        ${d.sources.map(s => {
          const sim = s.distance != null ? `${Math.round((1 - s.distance) * 100)}% sim` : '';
          const rerank = s.rerank_score != null ? ` · rerank ${s.rerank_score.toFixed(2)}` : '';
          return `
          <div class="source">
            <span class="source-rank">[${s.rank}]</span>
            <div class="source-body">
              <b>${esc(s.metadata?.title || s.metadata?.source || 'Source')}</b>
              <p>${esc(s.text)}</p>
              <small>chunk #${s.metadata?.chunk_index ?? 0}${sim ? ' · ' + sim : ''}${rerank}</small>
            </div>
          </div>`;
        }).join('')}
      </details>` : '';
    const fbHtml = turn.feedback
      ? `<div class="inline-feedback"><span>Feedback recorded — thank you.</span></div>`
      : `<div class="inline-feedback" data-turn="${i}">
          <span>Was this helpful?</span>
          <button class="fb-btn" data-turn="${i}" data-rating="helpful" type="button">Helpful</button>
          <button class="fb-btn" data-turn="${i}" data-rating="not_helpful" type="button">Needs work</button>
        </div>`;
    return `
      <div class="chat-turn" data-turn="${i}">
        <div class="chat-bubble chat-bubble-user">${esc(turn.question)}</div>
        <div class="chat-bubble chat-bubble-ai">
          <div class="answer-meta">
            <span class="meta-pill">${esc(d.provider || 'retrieval')}</span>
            <span class="meta-pill accent">Confidence ${d.confidence != null ? Math.round(d.confidence * 100) : '—'}%</span>
            <span class="meta-pill">${d.timing_ms?.total ?? '—'} ms</span>
            <button class="copy-btn" data-copy="${i}" type="button">${ICONS.copy}<span>Copy</span></button>
          </div>
          <div class="chat-answer-body">${renderMarkdown(d.answer || '')}</div>
          ${sourcesHtml}
          ${fbHtml}
        </div>
      </div>`;
  }).join('');
  thread.scrollTop = thread.scrollHeight;
}

function addThinkingBubble(question) {
  const thread = document.querySelector('#chatThread');
  thread.querySelector('.chat-empty')?.remove();
  const el = document.createElement('div');
  el.className = 'chat-turn chat-turn-pending';
  el.innerHTML = `
    <div class="chat-bubble chat-bubble-user">${esc(question)}</div>
    <div class="chat-bubble chat-bubble-ai chat-thinking">
      <div class="typing-dots"><span></span><span></span><span></span></div>
      <span>Retrieving evidence & synthesizing answer…</span>
    </div>`;
  thread.appendChild(el);
  thread.scrollTop = thread.scrollHeight;
}

/* ── New Chat ── */
async function startNewChat() {
  if (state.sessionId) {
    try { await api(`/sessions/${state.sessionId}`, { method: 'DELETE' }); } catch (_) {}
  }
  state.sessionId = null;
  state.turns = [];
  state.queryResult = null;
  renderThread();
  document.querySelector('#question').focus();
}
document.querySelector('#newChatBtn').onclick = startNewChat;

/* ── Query Execution ── */
async function sendQuestion() {
  const input = document.querySelector('#question');
  const q = input.value.trim();
  if (!q) return;
  resetSteps([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  if (!state.pipelineOpen) document.querySelector('#pipelineToggle').click();
  const btn = document.querySelector('#queryBtn');
  btn.disabled = true;
  input.value = '';
  addThinkingBubble(q);

  try {
    const docIds = selectedDocIds();
    setStep(11, 'done', q.slice(0, 48));
    setStep(12, 'active', 'Embedding…');
    const data = await api('/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: q,
        rerank: document.querySelector('#rerank').checked,
        doc_ids: docIds.length ? docIds : null,
        session_id: state.sessionId,
      }),
    });
    state.sessionId = data.session_id;
    state.queryResult = data;
    state.turns.push({ question: q, data });

    setStep(12, 'done', 'Vector ready');
    setStep(13, 'done', `${data.sources.length} chunks · ${data.timing_ms.retrieval}ms`);
    setStep(14, data.sources[0]?.rerank_score != null ? 'done' : 'idle',
      data.sources[0]?.rerank_score != null ? 'Cross-encoder ranked' : 'Skipped');
    setStep(15, 'done', 'Context assembled');
    setStep(16, 'done', 'Grounded prompt');
    setStep(17, 'done', data.provider);
    setStep(18, 'done', `${Math.round(data.confidence * 100)}% · ${data.timing_ms.total}ms`);
    setStep(19, 'done', `${data.sources.length} citations`);
    setStep(20, 'idle', 'Awaiting feedback');
    renderThread();
  } catch (e) {
    document.querySelector('.chat-turn-pending')?.remove();
    const thread = document.querySelector('#chatThread');
    const err = document.createElement('div');
    err.className = 'chat-error';
    err.textContent = e.message;
    thread.appendChild(err);
    thread.scrollTop = thread.scrollHeight;
  } finally {
    btn.disabled = false;
    input.focus();
  }
}

document.querySelector('#queryBtn').onclick = sendQuestion;
document.querySelector('#question').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendQuestion();
  }
});

/* ── Thread Click Delegation (Starters, Copy, Feedback) ── */
document.querySelector('#chatThread').addEventListener('click', async e => {
  const starter = e.target.closest('.starter-chip');
  if (starter) {
    document.querySelector('#question').value = starter.dataset.prompt || '';
    document.querySelector('#question').focus();
    return;
  }

  const copyBtn = e.target.closest('.copy-btn');
  if (copyBtn) {
    const turn = state.turns[parseInt(copyBtn.dataset.copy, 10)];
    if (!turn) return;
    try {
      await navigator.clipboard.writeText(turn.data.answer || '');
      showToast('Answer copied to clipboard', 'success');
    } catch (_) {
      showToast('Clipboard unavailable', 'error');
    }
    return;
  }

  const fbBtn = e.target.closest('.fb-btn');
  if (fbBtn) {
    const turnIdx = parseInt(fbBtn.dataset.turn, 10);
    const turn = state.turns[turnIdx];
    if (!turn) return;
    try {
      await api('/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: turn.question, answer: turn.data.answer, rating: fbBtn.dataset.rating }),
      });
      turn.feedback = fbBtn.dataset.rating;
      setStep(20, 'done', fbBtn.dataset.rating);
      const fbDiv = document.querySelector(`.inline-feedback[data-turn="${turnIdx}"]`);
      if (fbDiv) fbDiv.outerHTML = `<div class="inline-feedback"><span>Feedback recorded — thank you.</span></div>`;
      refresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
});

/* ── History Sidebar ── */
let _allHistory = [];

async function loadHistory() {
  try {
    _allHistory = await api('/history?limit=100');
    renderHistory(_allHistory);
  } catch (err) {
    document.querySelector('#histList').innerHTML = `<div class="hist-empty">${esc(err.message)}</div>`;
  }
}

function renderHistory(items) {
  const list = document.querySelector('#histList');
  if (!items.length) {
    list.innerHTML = '<div class="hist-empty">No history yet. Ask a question to get started.</div>';
    return;
  }
  list.innerHTML = items.map(h => `
    <div class="hist-item" data-id="${esc(h.id)}">
      <div class="hist-item-q">${esc(h.question)}</div>
      <div class="hist-item-meta">
        <span class="hist-conf">${h.confidence != null ? Math.round(h.confidence * 100) + '%' : '—'}</span>
        ${h.feedback ? `<span class="hist-fb">${h.feedback === 'helpful' ? '▲ Helpful' : '▼ Needs work'}</span>` : ''}
        <span class="hist-date">${esc((h.created_at || '').replace('T', ' ').replace('Z', ''))}</span>
        <button class="hist-del" data-id="${esc(h.id)}" title="Delete" type="button">✕</button>
      </div>
    </div>`).join('');
}

function openHistory() {
  state.historyOpen = true;
  document.querySelector('#historySidebar').classList.remove('hidden');
  document.querySelector('#histOverlay').classList.remove('hidden');
  loadHistory();
}
function closeHistory() {
  state.historyOpen = false;
  document.querySelector('#historySidebar').classList.add('hidden');
  document.querySelector('#histOverlay').classList.add('hidden');
}

document.querySelector('#historyBtn').onclick = () => state.historyOpen ? closeHistory() : openHistory();
document.querySelector('#historyClose').onclick = closeHistory;
document.querySelector('#histOverlay').onclick = closeHistory;

document.querySelector('#histSearch').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  renderHistory(q ? _allHistory.filter(h => h.question.toLowerCase().includes(q)) : _allHistory);
});

document.querySelector('#histList').addEventListener('click', async e => {
  const delBtn = e.target.closest('.hist-del');
  if (delBtn) {
    const id = delBtn.dataset.id;
    try {
      await api(`/history/${id}`, { method: 'DELETE' });
      _allHistory = _allHistory.filter(h => h.id !== id);
      renderHistory(_allHistory);
      showToast('History entry deleted', 'success');
    } catch (err) {
      showToast('Delete failed: ' + err.message, 'error');
    }
    return;
  }
  const item = e.target.closest('.hist-item');
  if (!item) return;
  const h = _allHistory.find(x => x.id === item.dataset.id);
  if (!h) return;
  state.sessionId = h.session_id || null;
  state.turns = [{ question: h.question, data: h, feedback: h.feedback }];
  state.queryResult = h;
  renderThread();
  closeHistory();
});

renderThread();
refresh();
