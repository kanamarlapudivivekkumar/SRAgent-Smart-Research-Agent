<p align="center">
  <img src="static/banner.png" alt="SRAgent Banner" width="100%" />
</p>

<h1 align="center">SRAgent — Smart Research Agent</h1>

<p align="center">
  <b>AI-powered research assistant that searches, synthesizes, and generates structured reports — all from a single question.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/React_19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TailwindCSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
</p>

---

## ✨ What is SRAgent?

SRAgent is a **full-stack AI research assistant** that combines conversational chat with deep research capabilities. Ask a question, and SRAgent will:

1. **Plan** — Break your question into research topics  
2. **Search** — Crawl the web for relevant sources  
3. **Extract** — Pull key information from articles  
4. **Analyze** — Synthesize findings using LLM reasoning  
5. **Report** — Generate a structured research report with citations  

It also features a fast **streaming chat mode** (like ChatGPT/Perplexity) for quick Q&A, with real-time token-by-token responses.

---

## 🖥️ Features

| Feature | Description |
|---|---|
| 💬 **Chat Mode** | Real-time streaming chat with multi-model support |
| 🔬 **Deep Research** | Automated research pipeline with web search, extraction & synthesis |
| 📊 **Structured Reports** | Generated reports with abstracts, key findings, methodology & references |
| 🔄 **Multi-Provider LLM** | Supports OpenAI and Groq (Llama, Qwen, Kimi, Mixtral, and more) |
| 🔀 **Auto-Fallback** | Graceful degradation when providers are unavailable |
| 📱 **Modern UI** | Perplexity-inspired dark theme with glassmorphism, animations & responsive layout |
| 🗂️ **Session Management** | Persistent chat sessions with sidebar navigation |
| ⌨️ **Keyboard Shortcuts** | Power-user shortcuts for navigation and actions |
| 🎨 **Theme Toggle** | Dark/Light mode support |

---

## 🛠️ Tech Stack

### Backend
- **Framework:** [FastAPI](https://fastapi.tiangolo.com/) (Python 3.11+)
- **Database:** MySQL via SQLAlchemy ORM
- **LLM Providers:** OpenAI API, Groq API (via OpenAI-compatible client)
- **Web Scraping:** `requests` + `BeautifulSoup4`
- **Streaming:** Server-Sent Events (SSE)

### Frontend
- **Framework:** [Next.js 16](https://nextjs.org/) with Turbopack
- **UI:** React 19, TailwindCSS 3, Radix UI primitives
- **Animations:** Framer Motion (`motion`)
- **State:** Zustand
- **Markdown:** `react-markdown`
- **Icons:** Lucide React

---

## 📁 Project Structure

```
SRAgent/
├── app/                          # Python backend
│   ├── main.py                   # FastAPI entry point
│   ├── config.py                 # Environment config loader
│   ├── orchestrator.py           # Research pipeline orchestrator
│   ├── agents/                   # AI agent modules
│   │   ├── planner.py            # Research plan generator
│   │   ├── web_researcher.py     # Web search & extraction
│   │   ├── analyzer.py           # Note analysis & synthesis
│   │   ├── writer.py             # Report generation
│   │   └── chat_agent.py         # Conversational chat agent
│   ├── api/v1/                   # REST API endpoints
│   │   ├── chat.py               # Chat sessions, messages & streaming
│   │   ├── research.py           # Research job management
│   │   ├── providers.py          # LLM provider listing
│   │   └── health.py             # Health check
│   ├── db/                       # Database layer
│   │   ├── database.py           # SQLAlchemy engine & session
│   │   └── models.py             # ORM models (ChatSession, ChatMessage, ResearchJob)
│   └── services/                 # Business logic
│       ├── llm_service.py        # Multi-provider LLM client management
│       ├── search_services.py    # Web search integration
│       ├── extraction_services.py# Article text extraction
│       └── fallback_service.py   # Offline fallback logic
├── frontend/                     # Next.js frontend
│   ├── app/                      # App router pages
│   │   ├── layout.tsx            # Root layout with fonts & globals
│   │   └── (product)/            # Authenticated product routes
│   │       ├── layout.tsx        # Sidebar + TopBar shell
│   │       ├── page.tsx          # Search-first home page
│   │       ├── chat/[sessionId]/ # Chat session page
│   │       ├── research/         # Research dashboard
│   │       └── settings/         # Settings page
│   ├── components/
│   │   ├── chat/                 # AnswerBlock, Composer, MessageList, SourceCards
│   │   ├── layout/               # Sidebar, TopBar
│   │   ├── research/             # ResearchForm, ReportView
│   │   └── ui/                   # Dropdown, Dialog, Toast, Tooltip, etc.
│   ├── hooks/                    # Custom React hooks
│   │   └── use-chat-stream.ts    # SSE streaming hook
│   └── lib/                      # Utilities
│       ├── api.ts                # API client functions
│       ├── stream.ts             # SSE parser
│       ├── store.ts              # Zustand global store
│       ├── types.ts              # TypeScript interfaces
│       └── utils.ts              # cn() helper
├── .env                          # Environment variables
├── requirements.txt              # Python dependencies
└── static/                       # Static assets
```

---

## 🚀 Getting Started

### Prerequisites

- **Python** 3.11+
- **Node.js** 18+
- **MySQL** 8.0+ (running locally)
- API key from **[Groq](https://console.groq.com/)** (free) and/or **[OpenAI](https://platform.openai.com/)**

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/SRAgent.git
cd SRAgent
```

### 2. Set Up Environment Variables

Create a `.env` file in the project root:

```env
# LLM Provider Keys
OPENAI_API_KEY=sk-your-openai-key-here
GROQ_API_KEY=gsk_your-groq-key-here

# Default Provider (groq is free!)
DEFAULT_LLM_PROVIDER=groq

# Model Configuration
OPENAI_MODEL=gpt-4o-mini
OPENAI_MODELS=gpt-4o-mini,gpt-4.1-mini,gpt-4o
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_MODELS=llama-3.3-70b-versatile,llama-3.1-8b-instant,meta-llama/llama-4-maverick-17b-128e-instruct,meta-llama/llama-4-scout-17b-16e-instruct,moonshotai/kimi-k2-instruct,qwen/qwen3-32b,allam-2-7b,openai/gpt-oss-120b,openai/gpt-oss-20b,mixtral-8x7b-32768

# Database
DATABASE_URL=mysql+pymysql://root:root@localhost:3306/sragent
```

### 3. Set Up the Backend

```bash
# Create and activate a virtual environment
python -m venv .venv
# Windows
.\.venv\Scripts\Activate
# macOS/Linux
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 4. Set Up the Database

```sql
-- In MySQL, create the database
CREATE DATABASE sragent;
```

The tables are auto-created on first startup via SQLAlchemy.

### 5. Set Up the Frontend

```bash
cd frontend
npm install
```

### 6. Run the Application

Open **two terminals**:

**Terminal 1 — Backend:**
```bash
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

Open **http://localhost:3000** in your browser 🎉

---

## 🔌 API Endpoints

### Chat

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/chat/sessions` | Create a new chat session |
| `GET` | `/api/v1/chat/sessions` | List all sessions |
| `GET` | `/api/v1/chat/sessions/:id` | Get session details |
| `PATCH` | `/api/v1/chat/sessions/:id` | Update session title/mode |
| `DELETE` | `/api/v1/chat/sessions/:id` | Delete a session |
| `GET` | `/api/v1/chat/sessions/:id/messages` | Get messages in a session |
| `POST` | `/api/v1/chat/sessions/:id/messages` | Send a message (non-streaming) |
| `POST` | `/api/v1/chat/sessions/:id/stream` | Send a message (SSE streaming) |

### Research

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/research/jobs` | Start a new research job |
| `GET` | `/api/v1/research/jobs` | List all research jobs |
| `GET` | `/api/v1/research/jobs/:id/result` | Get research results |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/providers` | List available LLM providers & models |
| `GET` | `/api/v1/health` | Health check |

---

## 🤖 Supported Models

### Groq (Free Tier)

| Model | Type |
|-------|------|
| `llama-3.3-70b-versatile` | Meta Llama 3.3 70B |
| `llama-3.1-8b-instant` | Meta Llama 3.1 8B (fast) |
| `meta-llama/llama-4-maverick-17b-128e-instruct` | Llama 4 Maverick |
| `meta-llama/llama-4-scout-17b-16e-instruct` | Llama 4 Scout |
| `moonshotai/kimi-k2-instruct` | Kimi K2 |
| `qwen/qwen3-32b` | Qwen3 32B |
| `allam-2-7b` | Allam 2 7B |
| `openai/gpt-oss-120b` | GPT-OSS 120B |
| `openai/gpt-oss-20b` | GPT-OSS 20B |
| `mixtral-8x7b-32768` | Mixtral 8x7B |

### OpenAI (Paid)

| Model | Type |
|-------|------|
| `gpt-4o-mini` | GPT-4o Mini |
| `gpt-4.1-mini` | GPT-4.1 Mini |
| `gpt-4o` | GPT-4o |

---

## 🏗️ Architecture

```mermaid
graph TD
    A[Next.js Frontend<br/>React 19 + TailwindCSS] -->|REST + SSE| B[FastAPI Backend]
    B --> C[LLM Service<br/>OpenAI / Groq]
    B --> D[MySQL Database<br/>Sessions, Messages, Jobs]
    B --> E[Research Pipeline]
    E --> F[Planner Agent]
    E --> G[Web Researcher]
    E --> H[Analyzer Agent]
    E --> I[Writer Agent]
    G -->|Search + Scrape| J[Public Web]
    
    style A fill:#0070f3,stroke:#0070f3,color:#fff
    style B fill:#009688,stroke:#009688,color:#fff
    style C fill:#10a37f,stroke:#10a37f,color:#fff
    style D fill:#4479A1,stroke:#4479A1,color:#fff
    style E fill:#7c3aed,stroke:#7c3aed,color:#fff
```

---

## ⚙️ Configuration

All configuration is managed through the `.env` file:

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | OpenAI API key | — |
| `GROQ_API_KEY` | Groq API key | — |
| `DEFAULT_LLM_PROVIDER` | `openai` or `groq` | `groq` |
| `OPENAI_MODEL` | Default OpenAI model | `gpt-4o-mini` |
| `GROQ_MODEL` | Default Groq model | `llama-3.3-70b-versatile` |
| `OPENAI_MODELS` | Comma-separated OpenAI models | `gpt-4o-mini,gpt-4.1-mini,gpt-4o` |
| `GROQ_MODELS` | Comma-separated Groq models | see `.env` |
| `DATABASE_URL` | MySQL connection string | `mysql+pymysql://root:root@localhost:3306/sragent` |

---

## 🧩 Key Design Decisions

- **SSE Streaming** — Real-time token delivery using Server-Sent Events, avoiding WebSocket complexity
- **Multi-Provider Fallback** — Graceful degradation chain: primary LLM → alternate provider → local fallback
- **Agent-based Research** — Modular pipeline (Plan → Search → Extract → Analyze → Write) for maintainability
- **Zustand State** — Lightweight client state without Redux boilerplate
- **Radix UI Primitives** — Accessible, unstyled components as the base layer for custom UI

---

## 📄 License

This project is for educational and personal use. Feel free to fork and modify.

---

<p align="center">
  Built with ❤️ using FastAPI, Next.js, and AI
</p>
