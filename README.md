<div align="center">

<img src="https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white"/>
<img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white"/>
<img src="https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
<img src="https://img.shields.io/badge/ChromaDB-Vector_DB-FF6B35?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Google_Gemini-3.5_Flash--Lite-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white"/>
<img src="https://img.shields.io/badge/HuggingFace-Transformers-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black"/>

# RecallAI — RAG Knowledge Studio

**Grounded Retrieval-Augmented Generation with Live 20-Step Pipeline Tracing**

A fully working, end-to-end RAG system featuring a clean, minimal **Apple-inspired** light/dark interface that lets you upload any document, ask natural language questions, and receive grounded answers powered by the **Google Gemini API** (`gemini-3.5-flash-lite`) with cited source evidence — all visualized across a live 20-step pipeline.

</div>

---

## Screenshots & Demo

### Live Grounded Chat (Gemini + Inline Citations)

![RecallAI Grounded Chat](doc/recallai_chat.png)

### Home Screen (Light Mode)

![RecallAI Home Light](doc/recallai_home.png)

### 20-Step Live Pipeline

![RecallAI 20-Step Pipeline](doc/recallai_pipeline.png)

### Dark Mode

![RecallAI Dark Mode](doc/recallai_dark.png)

### Knowledge Base Manager (`/knowledge.html`)

![RecallAI Knowledge Base](doc/recallai_knowledge.png)

### End-to-End Walkthrough Video

[Watch the live RecallAI end-to-end demo video (`doc/recallai_demo.webm`)](doc/recallai_demo.webm)

---

## What It Does

Most AI chat tools hallucinate because they rely purely on model memory. **RecallAI** implements **Retrieval-Augmented Generation (RAG)** — where every answer is grounded in documents you provide, with citations pointing back to the exact source chunk.

- **Python / FastAPI backend** orchestrating document ingestion, chunking, embedding, vector search, cross-encoder reranking, and **Google Gemini** generation
- **Vite / Vanilla JavaScript frontend** with a clean Apple-inspired light/dark UI and live 20-step pipeline visualization
- **Persistent vector database (ChromaDB)** storing documents as normalized semantic vectors
- **Dual embedding support** — use **Gemini Embeddings (`gemini-embedding-001`)** via `EMBEDDING_PROVIDER=gemini` or run locally with **Sentence Transformers (`all-MiniLM-L6-v2`)** with zero API cost
- **Multi-turn conversation memory** backed by SQLite so follow-up questions stay in context
- **Verifiable source citations** on every answer

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                      OFFLINE PIPELINE (Steps 1–10)                  │
│                                                                     │
│  Upload (PDF/DOCX/HTML/TXT/MD) → Extract → Chunk (700/120) → Clean  │
│        → Metadata → Embed (Gemini or MiniLM-L6-v2) → ChromaDB       │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      ONLINE PIPELINE (Steps 11–20)                  │
│                                                                     │
│  Question → Embed → ChromaDB Top-K → CrossEncoder Re-rank           │
│     → Context Assembly → Grounded Prompt → Google Gemini            │
│     → Answer + Confidence + Latency + Citations → SQLite Feedback   │
└─────────────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend | Vite + Vanilla JavaScript | Apple-inspired UI, real-time pipeline visualization, chat, ingestion |
| API | FastAPI + Python 3.11+ | Orchestrates all 20 pipeline steps, REST & SSE endpoints |
| Text Extraction | pypdf · python-docx · BeautifulSoup | Parse PDF, DOCX, HTML, TXT, Markdown |
| Chunking | LangChain `RecursiveCharacterTextSplitter` | Overlapping context-preserving chunks |
| Embeddings | Google `gemini-embedding-001` or `all-MiniLM-L6-v2` | Dense semantic vectors |
| Vector Store | ChromaDB (persistent) | Cosine similarity search with HNSW index |
| Reranking | HuggingFace `cross-encoder/ms-marco-MiniLM-L-6-v2` | Precision scoring of question/chunk pairs |
| LLM | Google Gemini API (`gemini-3.5-flash-lite` via `google-genai`) | Grounded answer generation strictly from evidence |
| History | SQLite | Persistent query history and multi-turn sessions |

---

## How RAG Works — The 20 Steps

### Offline Phase — Building the Knowledge Base

| Step | Name | What Happens |
|---|---|---|
| 1 | Data Sources | Upload PDF, DOCX, HTML, TXT, or Markdown files |
| 2 | Data Ingestion | File bytes are read and source identity is preserved |
| 3 | Text Extraction | Format-specific parsers extract clean readable text |
| 4 | Text Splitting | LangChain splits text into overlapping chunks (700 chars, 120 overlap) |
| 5 | Cleaning | Whitespace and punctuation are normalized |
| 6 | Metadata Enrichment | Each chunk gets source, title, type, index, and timestamp |
| 7 | Embedding Generation | Each chunk is converted to a dense semantic vector |
| 8 | Vector Store Ingestion | Vectors + text + metadata are upserted into ChromaDB |
| 9 | Indexing | ChromaDB builds a cosine similarity HNSW index |
| 10 | Knowledge Base Ready | The system is ready to answer questions |

### Online Phase — Answering Questions

| Step | Name | What Happens |
|---|---|---|
| 11 | User Question | Accept a natural language question |
| 12 | Query Embedding | Embed the question using the same model as the documents |
| 13 | Retrieval | ChromaDB returns the top-K most semantically similar chunks |
| 14 | Re-ranking | CrossEncoder scores each chunk against the question for precision |
| 15 | Context Assembly | Top chunks are labeled `[1]`, `[2]`… and assembled as evidence |
| 16 | Prompt Creation | Grounded system instructions enforce evidence-only citations |
| 17 | LLM Generation | Google Gemini generates an answer strictly from provided evidence |
| 18 | Response | Answer, confidence score, provider, and latency are returned |
| 19 | Sources & Citations | Exact source chunks used are exposed as numbered evidence |
| 20 | Feedback | Helpful / not helpful ratings are stored for improvement |

---

## Project Structure

```
RecallAI/
├── backend/
│   ├── app/
│   │   └── main.py              # All 20 pipeline steps, FastAPI endpoints
│   ├── .env.example             # Environment variable template (Gemini)
│   ├── requirements.txt         # Python dependencies (google-genai)
│   └── start.sh
├── frontend/
│   ├── src.js                   # Main app — chat, ingest drawer, pipeline, history
│   ├── knowledge.js             # Knowledge base manager page
│   ├── index.html               # Main page entry point
│   ├── knowledge.html           # Knowledge base page entry point
│   ├── style.css                # Apple-inspired light/dark theme
│   ├── vite.config.js           # Multi-page Vite build config
│   ├── .env.example             # Frontend API URL template
│   └── package.json
├── doc/
│   ├── recallai_chat.png        # Live Gemini chat screenshot with citations
│   ├── recallai_home.png        # Light mode home screenshot
│   ├── recallai_pipeline.png    # 20-step pipeline expanded screenshot
│   ├── recallai_dark.png        # Dark mode screenshot
│   ├── recallai_knowledge.png   # Knowledge base manager screenshot
│   └── recallai_demo.webm       # End-to-end live demo recording
├── sample_data/
│   └── checkout_qa_notes.md     # Sample document to test with
├── Dockerfile
├── render.yaml
├── vercel.json
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- A **Google Gemini API key** (free at [aistudio.google.com/apikey](https://aistudio.google.com/apikey))

### Step 1 — Start the Backend

```bash
cd backend

# Create and activate a virtual environment
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure your Gemini API key
cp .env.example .env
# Edit backend/.env and set:
#   GEMINI_API_KEY=your_gemini_api_key_here
#   GEMINI_MODEL=gemini-3.5-flash-lite
#   EMBEDDING_PROVIDER=gemini   (or keep "huggingface" for local embeddings)

# Start the API server
uvicorn app.main:app --reload --port 8000
```

API: `http://localhost:8000` · Swagger docs: `http://localhost:8000/docs`

### Step 2 — Start the Frontend

```bash
cd frontend
npm install
npm run start
```

Open `http://localhost:5173` in your browser.

### Step 3 — Try It

1. Click **Add Document** in the chat header
2. Upload `sample_data/checkout_qa_notes.md`
3. Expand **RAG Pipeline → Show steps** to watch steps 01–10 run live
4. Ask: *"What are the open release blockers and required gate criteria?"*
5. Inspect Gemini's cited response, confidence score, latency, and expandable sources

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `GEMINI_API_KEY` | *(required for generation)* | Your Google Gemini API key from [AI Studio](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model used for answer generation |
| `EMBEDDING_PROVIDER` | `huggingface` | Set to `gemini` to use Gemini embeddings, or `huggingface` for local embeddings |
| `GEMINI_EMBEDDING_MODEL` | `gemini-embedding-001` | Gemini embedding model (used when `EMBEDDING_PROVIDER=gemini`) |
| `HUGGINGFACE_EMBEDDING_MODEL` | `sentence-transformers/all-MiniLM-L6-v2` | Local sentence transformer model |
| `HF_TOKEN` | empty | Optional HuggingFace token for gated models |
| `CHROMA_PERSIST_DIRECTORY` | `./data/chroma` | Persistent ChromaDB directory |
| `CHROMA_COLLECTION` | `qa_knowledge_base` | Base ChromaDB collection name (`_gemini` suffix added when using Gemini embeddings) |
| `CHUNK_SIZE` | `700` | Target characters per chunk |
| `CHUNK_OVERLAP` | `120` | Overlap between consecutive chunks |
| `TOP_K` | `5` | Number of chunks retrieved per query |
| `RERANK_ENABLED` | `true` | Enable CrossEncoder reranking |
| `SESSION_TURNS` | `6` | Prior conversation turns injected into multi-turn context |
| `MIN_CONFIDENCE` | `0.0` | Minimum confidence threshold |
| `FRONTEND_ORIGIN` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed CORS origins |

---

## API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/` | GET | API info |
| `/api/health` | GET | Backend status, indexed chunk and file counts |
| `/api/steps` | GET | Definitions of all 20 pipeline steps |
| `/api/ingest/text` | POST | Ingest pasted text into the knowledge base |
| `/api/ingest/file` | POST | Ingest an uploaded file (PDF, DOCX, HTML, TXT, MD) |
| `/api/ingest/file/stream` | POST | Ingest with real-time SSE step progress events |
| `/api/query` | POST | Ask a question — retrieves evidence and generates a Gemini answer |
| `/api/feedback` | POST | Submit helpful / not-helpful rating |
| `/api/documents` | GET | List all ingested documents with chunk counts |
| `/api/documents/{doc_id}` | DELETE | Remove a document and all its chunks |
| `/api/history` | GET | Query history (newest first) |
| `/api/history/{id}` | GET | Single history entry |
| `/api/history/{id}` | DELETE | Delete a history entry |
| `/api/sessions/{id}` | DELETE | Clear multi-turn session memory |
| `/api/metrics` | GET | Aggregate stats — chunks and feedback rate |

---

## Deployment

### Backend (Render / Docker)
1. Deploy this repo on [Render](https://dashboard.render.com) as a **Web Service** using the included `Dockerfile` (or Blueprint via `render.yaml`).
2. Set environment variables:
   - `GEMINI_API_KEY` = your Gemini API key
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `EMBEDDING_PROVIDER` = `gemini` *(recommended on low-RAM hosts to avoid loading local PyTorch models)*
   - `FRONTEND_ORIGIN` = your deployed Vercel URL
3. Copy the backend URL (e.g. `https://recallai-rag-api.onrender.com`).

### Frontend (Vercel)
1. Import this repo on [Vercel](https://vercel.com/new) (`vercel.json` is pre-configured).
2. Add environment variable: `VITE_API_URL` = `https://<your-backend-url>/api`.
3. Deploy and paste your Vercel URL back into Render's `FRONTEND_ORIGIN`.

---

## Troubleshooting

**`GEMINI_API_KEY` not configured**
- Open `backend/.env` and set `GEMINI_API_KEY=...`
- Retrieval still runs without a key — only Gemini generation is skipped

**Switching embedding providers**
- RecallAI automatically uses a separate ChromaDB collection (`<collection>_gemini`) when `EMBEDDING_PROVIDER=gemini` so vector dimensions never conflict with local embeddings.

**Reset the vector store**
- Stop the backend, delete `backend/data/chroma/`, and restart.

**CORS error in browser**
- Confirm your frontend URL is included in `FRONTEND_ORIGIN` inside `backend/.env` (comma-separated).

<div align="center">

Built with FastAPI · ChromaDB · Google Gemini API · LangChain · HuggingFace · Vite

</div>
