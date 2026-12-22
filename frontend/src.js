import './style.css';

const DEFAULT_API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const API = localStorage.getItem('qa_rag_api') || DEFAULT_API;

const LOGO_SVG = `
<svg class="brand-mark" width="26" height="26" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="48" height="48" rx="12" fill="currentColor"/>
  <circle cx="24" cy="24" r="10.5" stroke="var(--surface)" stroke-width="3"/>
  <circle cx="24" cy="24" r="3.6" fill="var(--surface)"/>
</svg>`;

const ICONS = {
  sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>`,
  moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>`,
  arrowUp: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`,
};

const STARTER_PROMPTS = [
  'What are the open release blockers and required gate criteria?',
  'Generate regression test scenarios for the checkout flow.',
  'Summarize defect DEF-1550 and its root cause.',
  'Which environment flags are needed for staging verification?',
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
  theme: document.documentElement.getAttribute('data-theme') || 'light',
};

const app = document.querySelector('#app');

app.innerHTML = `
<header class="topnav">
  <div class="topnav-inner">
    <a href="/" class="brand">
      ${LOGO_SVG}
      <span>RecallAI</span>
    </a>
    <nav class="nav-links" aria-label="Primary">
      <a href="/" class="nav-link active">Chat</a>
      <a href="/knowledge.html" class="nav-link">Knowledge Base</a>
    </nav>
    <div class="nav-right">
      <div id="health" class="status-pill offline">
        <span class="status-dot"></span>
        <span>Offline</span>
      </div>
      <button id="themeToggle" class="icon-btn" title="Switch appearance" aria-label="Switch appearance">
        ${state.theme === 'dark' ? ICONS.sun : ICONS.moon}
      </button>
    </div>
  </div>
</header>

<main class="shell">

  <!-- Summary Stats -->
  <section class="metrics-strip">
    <a href="/knowledge.html" class="metric-item" id="docsMetricBtn" title="Manage documents">
      <div class="metric-label">Indexed Files</div>
      <div class="metric-value" id="metricDocs">—</div>
    </a>
    <div class="metric-item">
      <div class="metric-label">Helpful Rate</div>
      <div class="metric-value" id="metricHelpful">—</div>
    </div>
    <div class="metric-item">
      <div class="metric-label">Embeddings</div>
      <div class="metric-value metric-value-sm" id="metricProvider">MiniLM-L6-v2</div>
    </div>
    <div class="metric-item">
      <div class="metric-label">Vector Store</div>
      <div class="metric-value metric-value-sm">ChromaDB</div>
    </div>
  </section>

  <!-- 20-Step Pipeline Disclosure -->
  <section class="pipeline-bar">
    <div class="pipeline-header" id="pipelineToggle">
      <div class="pipeline-title">
        <h2>RAG Pipeline</h2>
        <span class="pipeline-meta">20 steps · 01–10 Indexing · 11–20 Query</span>
      </div>
      <button class="pipeline-toggle" id="pipelineToggleBtn" type="button">Show steps</button>
    </div>
    <div id="pipelineBody" class="pipeline-body hidden">
      <div id="steps" class="steps"></div>
    </div>
  </section>

  <!-- Workspace -->
  <div class="app-layout">

    <!-- Chat Sheet -->
    <section class="chat-container">
      <div class="chat-header">
        <span class="chat-title">Ask RecallAI</span>
        <div class="chat-header-right">
          <button id="newChatBtn" class="btn-ghost" type="button">New Chat</button>
          <button id="historyBtn" class="btn-ghost" type="button">History</button>
          <button id="refreshBtn" class="btn-ghost" type="button">Sync</button>
          <button id="ingestToggleBtn" class="btn-ghost" type="button">Add Document</button>
        </div>
      </div>

      <div id="chatThread" class="chat-thread"></div>

      <div class="chat-input-area">
        <div id="scopeWrap" class="scope-bar">
          <span class="scope-bar-label">Scope</span>
          <div id="scopeList" class="scope-list"></div>
          <span id="scopeCount" class="scope-bar-count">all files</span>
        </div>
        <div class="composer">
          <textarea id="question" class="chat-input" rows="1" placeholder="Ask a question about your documents…"></textarea>
          <button id="queryBtn" class="btn-send" type="button" aria-label="Send message">${ICONS.arrowUp}</button>
        </div>
        <div class="composer-meta">
          <label class="rerank-label">
            <input id="rerank" type="checkbox" checked/>
            <span>Re-rank results</span>
          </label>
          <span class="input-hint">Return to send · Shift+Return for new line</span>
        </div>
      </div>
    </section>

    <!-- Add Document Drawer -->
    <aside class="ingest-drawer hidden" id="ingestDrawer">
      <div class="ingest-drawer-header">
        <span class="ingest-drawer-title">Add Document</span>
        <button id="ingestCloseBtn" class="hist-close" type="button" aria-label="Close">✕</button>
      </div>
      <div class="ingest-drawer-body">
        <p class="ingest-sub">Upload a file or paste text to index it into your local vector store.</p>
        <label class="drop" id="dropLabel">
          <input id="fileInput" type="file" accept=".txt,.md,.pdf,.docx,.html,.htm"/>
          <span id="dropText">Choose file or drag here</span>
          <span class="drop-hint">PDF, DOCX, HTML, TXT, Markdown</span>
        </label>
        <div class="or">or</div>
        <div class="ingest-fields">
          <input id="title" placeholder="Title" value=""/>
          <textarea id="text" rows="5" placeholder="Paste notes, specs, or documentation…"></textarea>
        </div>
        <button id="ingestBtn" class="btn-primary" style="width:100%" type="button">Add to Knowledge Base</button>
        <div id="ingestResult" class="ingest-result"></div>
      </div>
    </aside>

  </div>

  <footer>RecallAI · FastAPI · ChromaDB · Google Gemini API</footer>
</main>

<!-- History Sheet -->
<aside id="historySidebar" class="hist-sidebar hidden">
  <div class="hist-header">
    <span class="hist-title">History</span>
    <button id="historyClose" class="hist-close" type="button" aria-label="Close">✕</button>
  </div>
  <div class="hist-search-wrap">
    <input id="histSearch" class="hist-search" type="text" placeholder="Search"/>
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
  t.className = `kb-toast${type === 'error' ? ' kb-toast-error' : ''}`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.add('hidden'), 3000);
}

function renderMarkdown(text = '') {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^(#{1,4}) (.+)$/gm, (_, h, t) => `<strong class="md-h${Math.min(h.length, 3)}">${t}</strong>`)
    .replace(/^[ \t]*[*-] (.+)$/gm, '<li>$1</li>')
    .replace(/(?:<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
    .replace(/\[(\d+(?:\s*,\s*\d+)*)\]/g, '<span class="cite-badge">$1</span>')
    .replace(/\n/g, '<br>')
    .replace(/<br>(?=<ul>|<\/ul>|<li>|<strong class="md-h)/g, '')
    .replace(/(<\/ul>|<\/strong>)<br>/g, '$1');
}

/* Auto-resize composer textarea */
const questionInput = document.querySelector('#question');
questionInput.addEventListener('input', () => {
  questionInput.style.height = 'auto';
  questionInput.style.height = Math.min(questionInput.scrollHeight, 140) + 'px';
});

/* ── Pipeline Toggle & Steps ── */
document.querySelector('#pipelineToggle').onclick = () => {
  state.pipelineOpen = !state.pipelineOpen;
  document.querySelector('#pipelineBody').classList.toggle('hidden', !state.pipelineOpen);
  document.querySelector('#pipelineToggleBtn').textContent = state.pipelineOpen ? 'Hide steps' : 'Show steps';
};

function renderSteps() {
  document.querySelector('#steps').innerHTML = state.steps.map(s => {
    const status = state.stepStatus[s.step] || 'idle';
    const detail = state.stepDetail[s.step] || '';
    const icon = { idle: '', active: '⟳', done: '✓', error: '✕' }[status] || '';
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
  el.querySelector('.step-icon').textContent = { idle: '', active: '⟳', done: '✓', error: '✕' }[status] || '';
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
    pill.innerHTML = `<span class="status-dot"></span><span>${files} file${files !== 1 ? 's' : ''}</span>`;
    document.querySelector('#metricDocs').textContent = files;
    const provEl = document.querySelector('#metricProvider');
    if (provEl && health.embedding_provider) {
      provEl.textContent = health.embedding_provider === 'gemini' ? 'Gemini Embeddings' : 'all-MiniLM-L6-v2';
    }
    document.querySelector('#metricHelpful').textContent =
      metrics.helpful_rate == null ? '—' : `${Math.round(metrics.helpful_rate * 100)}%`;
    renderScopeList();
  } catch (_) {
    pill.className = 'status-pill offline';
    pill.innerHTML = `<span class="status-dot"></span><span>Offline</span>`;
  }
}

async function renderScopeList() {
  try {
    const docs = await api('/documents');
    const list = document.querySelector('#scopeList');
    if (!docs.length) {
      list.innerHTML = '<span class="scope-empty">No documents indexed yet</span>';
      document.querySelector('#scopeCount').textContent = '';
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

/* ── Add Document Drawer ── */
function toggleIngest(forceOpen) {
  const drawer = document.querySelector('#ingestDrawer');
  const btn = document.querySelector('#ingestToggleBtn');
  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : drawer.classList.contains('hidden');
  drawer.classList.toggle('hidden', !shouldOpen);
  btn.classList.toggle('active', shouldOpen);
  btn.textContent = shouldOpen ? 'Close' : 'Add Document';
}
document.querySelector('#ingestToggleBtn').onclick = () => toggleIngest();
document.querySelector('#ingestCloseBtn').onclick = () => toggleIngest(false);

const dropLabel = document.querySelector('#dropLabel');
const fileInput = document.querySelector('#fileInput');

function showSelectedFile(file) {
  const dropText = document.querySelector('#dropText');
  if (file) {
    const kb = (file.size / 1024).toFixed(1);
    dropText.textContent = `${file.name} (${kb} KB)`;
    dropLabel.classList.add('has-file');
  } else {
    dropText.textContent = 'Choose file or drag here';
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
    resultEl.innerHTML = '<span class="error">Choose a file or paste some text.</span>';
    return;
  }
  if (!file && text.length < 10) {
    resultEl.innerHTML = '<span class="error">Please enter at least 10 characters.</span>';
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
        throw new Error(e.detail || 'Upload failed');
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
            resultEl.textContent = `Indexed ${file.name} (${ev.chunks_created} chunks).`;
            showToast(`Added ${file.name}`);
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
        body: JSON.stringify({ title: title || 'Untitled', source: 'ui-manual-note.txt', text }),
      });
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].forEach(n => setStep(n, 'done'));
      resultEl.textContent = `Indexed ${data.title} (${data.chunks_created} chunks).`;
      showToast('Added to knowledge base');
      document.querySelector('#text').value = '';
      document.querySelector('#title').value = '';
      await refresh();
    }
  } catch (e) {
    resultEl.innerHTML = `<span class="error">${esc(e.message)}</span>`;
    showToast(e.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Add to Knowledge Base';
  }
};

/* ── Chat Thread Rendering ── */
function renderEmptyState() {
  return `
    <div class="chat-empty">
      <h3>What would you like to know?</h3>
      <p>Ask questions grounded in your uploaded documents, with direct source citations.</p>
      <div class="starter-grid">
        ${STARTER_PROMPTS.map(p => `
          <button type="button" class="starter-chip" data-prompt="${esc(p)}">${esc(p)}</button>`).join('')}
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
        <summary>View ${d.sources.length} source${d.sources.length > 1 ? 's' : ''}</summary>
        ${d.sources.map(s => {
          const sim = s.distance != null ? `${Math.round((1 - s.distance) * 100)}% match` : '';
          return `
          <div class="source">
            <span class="source-rank">[${s.rank}]</span>
            <div class="source-body">
              <b>${esc(s.metadata?.title || s.metadata?.source || 'Source')}</b>
              <p>${esc(s.text)}</p>
              <small>Chunk ${s.metadata?.chunk_index ?? 0}${sim ? ' · ' + sim : ''}</small>
            </div>
          </div>`;
        }).join('')}
      </details>` : '';
    const fbHtml = turn.feedback
      ? `<div class="inline-feedback"><span>Thanks for your feedback.</span></div>`
      : `<div class="inline-feedback" data-turn="${i}">
          <span>Helpful?</span>
          <button class="fb-btn" data-turn="${i}" data-rating="helpful" type="button">Yes</button>
          <button class="fb-btn" data-turn="${i}" data-rating="not_helpful" type="button">No</button>
        </div>`;
    const confText = d.confidence != null ? `${Math.round(d.confidence * 100)}% confidence` : '';
    const latencyText = d.timing_ms?.total != null ? `${d.timing_ms.total} ms` : '';
    return `
      <div class="chat-turn" data-turn="${i}">
        <div class="chat-bubble-user">${esc(turn.question)}</div>
        <div class="chat-bubble-ai">
          <div class="answer-meta">
            <span>${esc(d.provider || 'retrieval')}</span>
            ${confText ? `<span class="meta-sep">·</span><span>${confText}</span>` : ''}
            ${latencyText ? `<span class="meta-sep">·</span><span>${latencyText}</span>` : ''}
            <button class="copy-btn" data-copy="${i}" type="button">Copy</button>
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
    <div class="chat-bubble-user">${esc(question)}</div>
    <div class="chat-bubble-ai chat-thinking">
      <div class="typing-dots"><span></span><span></span><span></span></div>
      <span>Thinking…</span>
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
  questionInput.focus();
}
document.querySelector('#newChatBtn').onclick = startNewChat;

/* ── Query Execution ── */
async function sendQuestion() {
  const q = questionInput.value.trim();
  if (!q) return;
  resetSteps([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  if (!state.pipelineOpen) document.querySelector('#pipelineToggle').click();
  const btn = document.querySelector('#queryBtn');
  btn.disabled = true;
  questionInput.value = '';
  questionInput.style.height = 'auto';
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
      data.sources[0]?.rerank_score != null ? 'Re-ranked' : 'Skipped');
    setStep(15, 'done', 'Context assembled');
    setStep(16, 'done', 'Prompt created');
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
    questionInput.focus();
  }
}

document.querySelector('#queryBtn').onclick = sendQuestion;
questionInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendQuestion();
  }
});

/* ── Thread Click Delegation ── */
document.querySelector('#chatThread').addEventListener('click', async e => {
  const starter = e.target.closest('.starter-chip');
  if (starter) {
    questionInput.value = starter.dataset.prompt || '';
    questionInput.focus();
    return;
  }

  const copyBtn = e.target.closest('.copy-btn');
  if (copyBtn) {
    const turn = state.turns[parseInt(copyBtn.dataset.copy, 10)];
    if (!turn) return;
    try {
      await navigator.clipboard.writeText(turn.data.answer || '');
      showToast('Copied');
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
      if (fbDiv) fbDiv.outerHTML = `<div class="inline-feedback"><span>Thanks for your feedback.</span></div>`;
      refresh();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }
});

/* ── History Sheet ── */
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
    list.innerHTML = '<div class="hist-empty">No conversations yet.</div>';
    return;
  }
  list.innerHTML = items.map(h => `
    <div class="hist-item" data-id="${esc(h.id)}">
      <div class="hist-item-q">${esc(h.question)}</div>
      <div class="hist-item-meta">
        <span class="hist-conf">${h.confidence != null ? Math.round(h.confidence * 100) + '%' : '—'}</span>
        ${h.feedback ? `<span>${h.feedback === 'helpful' ? 'Helpful' : 'Needs work'}</span>` : ''}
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
      showToast('Deleted');
    } catch (err) {
      showToast(err.message, 'error');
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
