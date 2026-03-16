from fastapi import FastAPI, HTTPException, UploadFile, File  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from pydantic import BaseModel  # type: ignore
from typing import Optional, List
import sqlite3
import json
import re
import math
import os
import uuid
from datetime import datetime
from collections import Counter

app = FastAPI(title="FinBrief AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
os.makedirs("database", exist_ok=True)

# ─── Database ───────────────────────────────────────────────────────────────


def get_db():
    conn = sqlite3.connect("database/finbrief.db")
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS articles (
            id TEXT PRIMARY KEY,
            title TEXT,
            content TEXT,
            summary TEXT,
            sentences_json TEXT,
            keywords_json TEXT,
            sentiment REAL,
            compression_ratio REAL,
            created_at TEXT
        )
    """)
    conn.commit()
    conn.close()

init_db()


FINANCIAL_STOPWORDS = {
    'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to',
    'for', 'of', 'with', 'by', 'from', 'up', 'about', 'into', 'then',
    'than', 'so', 'if', 'as', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'shall', 'can', 'this', 'that',
    'these', 'those', 'it', 'its', 'they', 'them', 'their', 'we', 'our',
    'you', 'your', 'i', 'my', 'he', 'she', 'his', 'her', 'said', 'says',
    'also', 'however', 'although'
}

FINANCIAL_KEYWORDS = [
    'revenue', 'profit', 'loss', 'earnings', 'growth', 'market', 'stock',
    'share', 'investment', 'capital', 'debt', 'equity', 'dividend',
    'inflation', 'gdp', 'interest', 'rate', 'bond', 'fund', 'asset',
    'liability', 'cash', 'flow', 'acquisition', 'merger', 'ipo',
    'valuation', 'billion', 'million', 'percent', 'quarter', 'annual',
    'fiscal', 'forecast', 'guidance', 'outlook', 'analyst', 'federal',
    'reserve', 'bank', 'central', 'monetary', 'policy', 'trade', 'export',
    'import', 'tariff', 'regulation', 'compliance', 'risk', 'volatility',
    'index', 'nasdaq', 's&p', 'dow', 'portfolio', 'hedge', 'derivative',
    'commodity', 'oil', 'gold', 'currency', 'forex', 'crypto', 'blockchain',
    'fintech', 'startup'
]


def tokenize(text: str) -> List[str]:
    text = text.lower()
    text = re.sub(r'[^\w\s]', ' ', text)
    tokens = text.split()
    return [t for t in tokens if t not in FINANCIAL_STOPWORDS and len(t) > 2]


def sentence_split(text: str) -> List[str]:
    sentences = re.split(r'(?<=[.!?])\s+', text.strip())
    return [s.strip() for s in sentences if len(s.strip()) > 20]


def term_frequency(tokens: List[str]) -> dict:
    if not tokens:
        return {}
    count = Counter(tokens)
    max_count = max(count.values())
    return {word: cnt / max_count for word, cnt in count.items()}


def cosine_similarity(vec1: dict, vec2: dict) -> float:
    all_keys = set(vec1.keys()) | set(vec2.keys())
    if not all_keys:
        return 0.0
    dot = sum(vec1.get(k, 0) * vec2.get(k, 0) for k in all_keys)
    mag1 = math.sqrt(sum(v**2 for v in vec1.values()))
    mag2 = math.sqrt(sum(v**2 for v in vec2.values()))
    if mag1 == 0 or mag2 == 0:
        return 0.0
    return dot / (mag1 * mag2)


def score_sentences(sentences: List[str], tf_scores: dict) -> List[float]:
    scores = []
    for sent in sentences:
        tokens = tokenize(sent)
        score = sum(tf_scores.get(t, 0) for t in tokens)
        # Boost sentences with financial keywords
        fin_boost = sum(1.5 for t in tokens if t in FINANCIAL_KEYWORDS)
        score += fin_boost
        # Penalize very short sentences
        if len(tokens) < 5:
            score *= 0.5
        scores.append(score)
    return scores


def extract_keywords(text: str, top_n: int = 15) -> List[dict]:
    tokens = tokenize(text)
    # Boost financial keywords
    counter = Counter(tokens)
    results = []
    for word, count in counter.most_common(50):
        weight = count * (2.0 if word in FINANCIAL_KEYWORDS else 1.0)
        results.append({"word": word, "count": count, "weight": weight})
    results.sort(key=lambda x: x["weight"], reverse=True)
    return results[:top_n]


def simple_sentiment(text: str) -> float:
    positive = [
        'growth', 'profit', 'revenue', 'gain', 'rise', 'surge', 'beat',
        'strong', 'positive', 'increase', 'up', 'record', 'exceed',
        'outperform', 'bull'
    ]
    negative = [
        'loss', 'decline', 'fall', 'drop', 'miss', 'weak', 'negative',
        'decrease', 'down', 'risk', 'concern', 'lower', 'cut', 'recession',
        'bear', 'crisis'
    ]
    tokens = tokenize(text.lower())
    pos = sum(1 for t in tokens if t in positive)
    neg = sum(1 for t in tokens if t in negative)
    total = pos + neg
    if total == 0:
        return 0.0
    return round((pos - neg) / total, 3)


def summarize_text(text: str, num_sentences: Optional[int] = 5) -> dict:
    num_sentences = num_sentences or 5
    sentences = sentence_split(text)
    if len(sentences) == 0:
        return {"summary": text, "scored_sentences": [], "keywords": []}
    
    tokens = tokenize(text)
    tf = term_frequency(tokens)
    scores = score_sentences(sentences, tf)
    
    # Normalize scores
    max_score = max(scores) if scores else 1
    norm_scores = [s / max_score if max_score > 0 else 0 for s in scores]
    
    # Pick top sentences (maintain original order)
    num_to_pick = min(num_sentences, len(sentences))
    indexed = sorted(enumerate(norm_scores), key=lambda x: x[1], reverse=True)
    top_indices = sorted([i for i, _ in indexed[:num_to_pick]])
    
    summary_sentences = [sentences[i] for i in top_indices]
    summary = " ".join(summary_sentences)
    
    scored = [
        {
            "sentence": s,
            "score": round(norm_scores[i], 3),
            "is_summary": i in top_indices,
            "index": i
        }
        for i, s in enumerate(sentences)
    ]
    
    keywords = extract_keywords(text)
    sentiment = simple_sentiment(text)
    compression = round(len(summary) / len(text), 3) if len(text) > 0 else 1.0
    
    return {
        "summary": summary,
        "scored_sentences": scored,
        "keywords": keywords,
        "sentiment": sentiment,
        "compression_ratio": compression,
        "total_sentences": len(sentences),
        "summary_sentences": num_to_pick
    }

# ─── Schemas ─────────────────────────────────────────────────────────────────


class ArticleInput(BaseModel):
    title: Optional[str] = "Untitled Article"
    content: str
    num_sentences: Optional[int] = 5


class URLInput(BaseModel):
    url: str
    title: Optional[str] = None

# ─── Routes ──────────────────────────────────────────────────────────────────


@app.get("/")
def root():
    return {"status": "FinBrief AI is running", "version": "1.0.0"}


@app.post("/summarize")
def summarize(article: ArticleInput):
    if len(article.content.strip()) < 50:
        raise HTTPException(
            status_code=400,
            detail="Article too short (min 50 chars)"
        )
    
    result = summarize_text(article.content, article.num_sentences)
    article_id = str(uuid.uuid4())
    
    conn = get_db()
    conn.execute("""
        INSERT INTO articles VALUES (?,?,?,?,?,?,?,?,?)
    """, (
        article_id,
        article.title,
        article.content,
        result["summary"],
        json.dumps(result["scored_sentences"]),
        json.dumps(result["keywords"]),
        result["sentiment"],
        result["compression_ratio"],
        datetime.utcnow().isoformat()
    ))
    conn.commit()
    conn.close()
    
    return {"id": article_id, **result}


@app.post("/upload_article")
async def upload_article(file: UploadFile = File(...)):
    content = await file.read()
    # Save file to uploads directory
    file_path = f"uploads/{file.filename}"
    with open(file_path, "wb") as f:
        f.write(content)
    
    try:
        text = content.decode("utf-8")
        result = summarize_text(text)
    except UnicodeDecodeError:
        # For non-text files, save but don't summarize
        text = f"Non-text file: {file.filename}"
        result = {
            "summary": (
                f"File '{file.filename}' uploaded successfully. "
                "Not a text file, so no summary available."
            ),
            "scored_sentences": [],
            "keywords": [],
            "sentiment": 0.0,
            "compression_ratio": 1.0,
            "total_sentences": 0,
            "summary_sentences": 0
        }
    
    article_id = str(uuid.uuid4())
    
    conn = get_db()
    conn.execute("INSERT INTO articles VALUES (?,?,?,?,?,?,?,?,?)", (
        article_id, file.filename, text, result["summary"],
        json.dumps(result["scored_sentences"]), json.dumps(result["keywords"]),
        result["sentiment"], result["compression_ratio"],
        datetime.utcnow().isoformat()
    ))
    conn.commit()
    conn.close()
    
    return {"id": article_id, "filename": file.filename, **result}


@app.get("/summary/{article_id}")
def get_summary(article_id: str):
    conn = get_db()
    row = conn.execute(
        "SELECT * FROM articles WHERE id=?",
        (article_id,)
    ).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Article not found")
    return {
        "id": row["id"],
        "title": row["title"],
        "content": row["content"],
        "summary": row["summary"],
        "scored_sentences": json.loads(row["sentences_json"]),
        "keywords": json.loads(row["keywords_json"]),
        "sentiment": row["sentiment"],
        "compression_ratio": row["compression_ratio"],
        "created_at": row["created_at"]
    }


@app.get("/history")
def get_history():
    conn = get_db()
    rows = conn.execute(
        "SELECT id, title, summary, sentiment, compression_ratio, "
        "created_at FROM articles ORDER BY created_at DESC LIMIT 20"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.get("/analytics")
def get_analytics():
    conn = get_db()
    rows = conn.execute("SELECT * FROM articles").fetchall()
    conn.close()
    
    if not rows:
        return {
            "total_articles": 0,
            "avg_sentiment": 0,
            "avg_compression": 0,
            "top_keywords": [],
            "sentiment_distribution": {}
        }
    
    all_keywords = []
    sentiments = []
    compressions = []
    
    for row in rows:
        kw = json.loads(row["keywords_json"])
        all_keywords.extend([k["word"] for k in kw[:5]])
        sentiments.append(row["sentiment"])
        compressions.append(row["compression_ratio"])
    
    kw_count = Counter(all_keywords)
    top_kw = [{"word": w, "count": c} for w, c in kw_count.most_common(20)]
    
    positive = sum(1 for s in sentiments if s > 0.1)
    negative = sum(1 for s in sentiments if s < -0.1)
    neutral = len(sentiments) - positive - negative
    
    return {
        "total_articles": len(rows),
        "avg_sentiment": round(sum(sentiments) / len(sentiments), 3),
        "avg_compression": round(sum(compressions) / len(compressions), 3),
        "top_keywords": top_kw,
        "sentiment_distribution": {
            "positive": positive,
            "negative": negative,
            "neutral": neutral
        }
    }


@app.delete("/article/{article_id}")
def delete_article(article_id: str):
    conn = get_db()
    conn.execute("DELETE FROM articles WHERE id=?", (article_id,))
    conn.commit()
    conn.close()
    return {"deleted": article_id}


@app.get("/market_briefing")
def market_briefing():
    conn = get_db()
    rows = conn.execute(
        "SELECT title, summary, sentiment, keywords_json, "
        "created_at FROM articles ORDER BY created_at DESC LIMIT 10"
    ).fetchall()
    conn.close()
    
    items = []
    for row in rows:
        kws = json.loads(row["keywords_json"])[:3]
        items.append({
            "title": row["title"],
            "summary": (
                row["summary"][:200] + "..."
                if len(row["summary"]) > 200
                else row["summary"]
            ),
            "sentiment": row["sentiment"],
            "top_keywords": [k["word"] for k in kws],
            "created_at": row["created_at"]
        })
    
    avg_sentiment = (
        sum(r["sentiment"] for r in items) / len(items)
        if items else 0
    )
    market_mood = (
        "Bullish" if avg_sentiment > 0.1
        else ("Bearish" if avg_sentiment < -0.1 else "Neutral")
    )
    
    return {
        "date": datetime.utcnow().strftime("%B %d, %Y"),
        "market_mood": market_mood,
        "avg_sentiment": round(avg_sentiment, 3),
        "articles": items
    }
