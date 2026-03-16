# FinBrief AI – Financial News Summarizer

A premium financial intelligence platform with extractive NLP summarization, designed with an editorial architectural aesthetic inspired by Delve Architects.

---

## Quick Start

### Prerequisites
- Python 3.9+
- Node.js 18+
- npm or yarn

---

## Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/docs

---

## Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: http://localhost:3000

---

## Project Structure

```
finbrief-ai/
├── backend/
│   ├── main.py              # FastAPI app, NLP pipeline, all routes
│   └── requirements.txt
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js           # Full React SPA (all pages)
│   │   └── index.js
│   └── package.json
├── database/                # SQLite DB (auto-created)
├── uploads/                 # Uploaded files (auto-created)
└── README.md
```

---

## Features

### NLP Pipeline
1. **Ingest** – Paste text, upload .txt file, or enter URL
2. **Preprocess** – Sentence segmentation, tokenization, financial stopword removal
3. **Score** – TF-based sentence scoring with financial keyword boosting
4. **Rank** – Sentences ranked by semantic importance
5. **Extract** – Top-N sentences selected as summary

### Pages
- **Landing** – Delve-inspired interactive grid panels with hover reveals
- **Analyse** – Submit articles via paste, file upload, or URL
- **Results** – Summary, sentence rankings, keywords, sentiment
- **Market Briefing** – Aggregated multi-article daily briefing
- **Analytics** – Keyword frequency charts, sentiment distribution
- **Archive** – History of all analysed articles

### API Endpoints
- `POST /summarize` – Summarize article text
- `POST /upload_article` – Upload .txt file
- `GET /summary/{id}` – Retrieve a summary
- `GET /history` – List all articles
- `GET /analytics` – Platform-wide analytics
- `GET /market_briefing` – Aggregated market briefing
- `DELETE /article/{id}` – Delete an article

---

## Design System

Inspired by Delve Architects (delvearchitects.com):
- **Color**: Off-white/cream background (#f5f2ed), charcoal text (#1a1a18), gold accent (#b8955a)
- **Typography**: Cormorant Garamond (display) + DM Sans (body)
- **Layout**: Full-viewport grid panels, asymmetric editorial layouts
- **Motion**: Hover reveals, smooth transitions, CSS animations
- **Tone**: Minimal, architectural, editorial

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, vanilla CSS |
| Backend | Python FastAPI |
| NLP | Custom TF-based extractive summarization |
| Database | SQLite |
| Fonts | Google Fonts (Cormorant Garamond, DM Sans) |

---

## Running Both Together

Open two terminal windows:

**Terminal 1 (Backend):**
```bash
cd finbrief-ai/backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Terminal 2 (Frontend):**
```bash
cd finbrief-ai/frontend
npm install
npm start
```

Then open http://localhost:3000

---

## Sample Article

The app includes a built-in sample article about Federal Reserve policy — click "Load sample article" on the Analyse page to test immediately without finding news content.
