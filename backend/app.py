"""
FastAPI + NLTK + scikit-learn Reference Backend
Movie Review Sentiment Analysis System Using Natural Language Processing Techniques

This optional Python backend implements the full NLP preprocessing pipeline,
TF-IDF feature extraction, Multinomial Naive Bayes / Logistic Regression
classification, and SQLite persistence for local or server deployments.
"""

from __future__ import annotations

import os
import re
import sqlite3
from datetime import datetime, timezone
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

# Optional NLTK import with graceful fallback if corpora are not yet downloaded
try:
    import nltk
    from nltk.corpus import stopwords
    from nltk.stem import WordNetLemmatizer

    STOP_WORDS = set(stopwords.words("english")) - {
        "not", "no", "never", "neither", "nor", "but", "however", "very", "too"
    }
    LEMMATIZER = WordNetLemmatizer()
except Exception:
    STOP_WORDS = {
        "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
        "in", "on", "at", "to", "for", "of", "with", "this", "that", "it",
    }
    LEMMATIZER = None


DB_PATH = os.environ.get("SENTIMENT_DB_PATH", "sentiment_history.db")

app = FastAPI(
    title="Movie Review Sentiment Analysis API",
    version="1.0.0",
    description="NLP preprocessing and Naive Bayes sentiment classifier for movie reviews.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def init_db() -> None:
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS review_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                movie_title TEXT,
                review_text TEXT NOT NULL,
                sentiment TEXT NOT NULL,
                confidence REAL NOT NULL,
                positive_score REAL NOT NULL,
                negative_score REAL NOT NULL,
                neutral_score REAL NOT NULL,
                analyzed_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def preprocess_text(raw_text: str) -> dict:
    """Apply lowercasing, punctuation removal, tokenization, stop-word removal, and normalization."""
    cleaned = raw_text.lower()
    cleaned = re.sub(r"[^a-z0-9\s]", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()

    tokens = cleaned.split()
    removed_stop_words = [t for t in tokens if t in STOP_WORDS]
    filtered_tokens = [t for t in tokens if t not in STOP_WORDS]

    if LEMMATIZER is not None:
        normalized_tokens = [LEMMATIZER.lemmatize(t) for t in filtered_tokens]
    else:
        normalized_tokens = filtered_tokens

    return {
        "cleaned_text": cleaned,
        "tokens": tokens,
        "removed_stop_words": removed_stop_words,
        "normalized_tokens": normalized_tokens,
        "processed_string": " ".join(normalized_tokens),
    }


# Seed training corpus spanning Positive, Negative, and Neutral movie reviews
TRAINING_DATA: list[tuple[str, Literal["Positive", "Negative", "Neutral"]]] = [
    ("The movie was absolutely fantastic. The acting and story were amazing!", "Positive"),
    ("A breathtaking masterpiece with unforgettable performances and brilliant direction.", "Positive"),
    ("Loved every minute, hilarious script and wonderful cinematography.", "Positive"),
    ("Not bad at all, I genuinely enjoyed the emotional depth and pacing.", "Positive"),
    ("Superb acting, gripping plot, and a deeply satisfying finale.", "Positive"),
    ("Highly recommended must watch cinema with extraordinary visuals.", "Positive"),
    ("This movie was boring and disappointing. I wasted my time.", "Negative"),
    ("Terrible script, wooden acting, and an utter disaster of an ending.", "Negative"),
    ("Horrible pacing, full of plot holes, completely unwatchable trash.", "Negative"),
    ("I hated this film. Awful dialogue and a pointless storyline.", "Negative"),
    ("Dull, repetitive, and painful to sit through. Total waste of money.", "Negative"),
    ("Not good at all. Poorly written characters and cringe moments.", "Negative"),
    ("The movie was okay. Some scenes were good, but the story was average.", "Neutral"),
    ("A decent watch, neither great nor terrible, fairly standard pacing.", "Neutral"),
    ("Mixed feelings overall. Visuals were fine though the plot was predictable.", "Neutral"),
    ("Passable weekend entertainment with ordinary direction and moderate acting.", "Neutral"),
    ("Nothing special, an average film that was watchable but forgettable.", "Neutral"),
    ("Some moments worked alright while other parts felt somewhat lukewarm.", "Neutral"),
]


def build_classifier() -> Pipeline:
    texts = [preprocess_text(text)["processed_string"] for text, _ in TRAINING_DATA]
    labels = [label for _, label in TRAINING_DATA]
    pipeline = Pipeline(
        [
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2))),
            ("nb", MultinomialNB(alpha=0.5)),
        ]
    )
    pipeline.fit(texts, labels)
    return pipeline


MODEL = build_classifier()
init_db()


class AnalyzeRequest(BaseModel):
    review_text: str = Field(..., min_length=2, description="Movie review text to classify")
    movie_title: str | None = None


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/analyze")
def analyze_review(payload: AnalyzeRequest):
    text = payload.review_text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Review text cannot be empty.")

    prep = preprocess_text(text)
    probs = MODEL.predict_proba([prep["processed_string"]])[0]
    classes = list(MODEL.classes_)
    score_map = {cls: round(float(prob) * 100, 1) for cls, prob in zip(classes, probs)}

    predicted = max(score_map, key=score_map.get)  # type: ignore[arg-type]
    confidence = score_map[predicted]
    analyzed_at = datetime.now(timezone.utc).isoformat()

    with sqlite3.connect(DB_PATH) as conn:
        cursor = conn.execute(
            """
            INSERT INTO review_history
            (movie_title, review_text, sentiment, confidence, positive_score, negative_score, neutral_score, analyzed_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.movie_title,
                text,
                predicted,
                confidence,
                score_map.get("Positive", 0.0),
                score_map.get("Negative", 0.0),
                score_map.get("Neutral", 0.0),
                analyzed_at,
            ),
        )
        conn.commit()
        record_id = cursor.lastrowid

    return {
        "id": record_id,
        "sentiment": predicted,
        "confidence": confidence,
        "scores": {
            "positive": score_map.get("Positive", 0.0),
            "negative": score_map.get("Negative", 0.0),
            "neutral": score_map.get("Neutral", 0.0),
        },
        "pipeline": prep,
        "analyzed_at": analyzed_at,
    }


@app.get("/api/history")
def get_history():
    with sqlite3.connect(DB_PATH) as conn:
        conn.row_factory = sqlite3.Row
        rows = conn.execute(
            "SELECT * FROM review_history ORDER BY id DESC"
        ).fetchall()
    return [dict(row) for row in rows]
