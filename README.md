# Movie Review Sentiment Analysis System Using Natural Language Processing Techniques

An interactive, full-featured web application that uses Natural Language Processing (NLP) and probabilistic classification to analyze movie reviews into **Positive**, **Negative**, or **Neutral** sentiment with calibrated confidence scores, feature-level explanations, dynamic **Chart.js** visualizations, and persistent review history.

---

## Features

- **Home Dashboard**: Project overview, live sentiment metrics, interactive 7-stage NLP pipeline explorer, and quick-launch sample reviews.
- **Movie Review Analyzer**: Large input workspace with optional movie title, empty/invalid input validation, loading indicators, Clear button, and 6 curated sample reviews.
- **Real NLP Pipeline**:
  1. **Text Cleaning**: Lowercasing, HTML/URL stripping, contraction expansion (`wasn't` → `was not`), and punctuation removal.
  2. **Tokenization**: Sentence-boundary-aware word tokenization.
  3. **Stop Word Removal**: NLTK-aligned stop-word filtering while preserving negation, intensifier, and contrastive discourse cues.
  4. **Normalization**: Dictionary lemmatization and morphological suffix normalization.
  5. **Feature Extraction**: Cinema-domain unigrams, bigrams (`waste time`, `not bad`, `nothing special`), negation window inversion, degree modifiers (`absolutely`, `somewhat`), and contrastive weighting (`but`, `however`).
  6. **Sentiment Classification**: Multinomial Naive Bayes log-likelihood scoring + Softmax probability calibration across Positive, Negative, and Neutral classes.
- **Data Visualization (Chart.js)**: Dynamic Pie Chart and Bar Chart showing sentiment distribution and review counts, updating immediately after every analysis.
- **Persistent Review History**: Stored automatically in browser `localStorage` with filtering, live search, CSV export, single-item deletion, and clear-all confirmation.
- **Dark & Light Themes**: Complete dual-theme support with accessible contrast.

---

## Project Folder Structure

```text
.
├── backend/
│   ├── app.py                  # Optional Python FastAPI + NLTK + scikit-learn + SQLite API
│   └── requirements.txt        # Python backend dependencies
├── src/
│   ├── components/
│   │   ├── AboutView.tsx       # Academic & ML methodology documentation
│   │   ├── AnalyzerView.tsx    # Input workspace, Results Dashboard, & NLP Pipeline Inspector
│   │   ├── HistoryView.tsx     # Persistent history, search, filters, & CSV export
│   │   ├── HomeView.tsx        # Hero, KPI overview, interactive NLP workflow, & samples
│   │   ├── Navbar.tsx          # Responsive navigation bar & theme toggle
│   │   └── SentimentCharts.tsx # Chart.js Pie & Bar visualizations
│   ├── data/
│   │   └── sampleReviews.ts    # Curated Positive, Negative, Neutral, and edge-case samples
│   ├── nlp/
│   │   └── sentimentEngine.ts  # Full 7-stage TypeScript NLP & Naive Bayes hybrid classifier
│   ├── types/
│   │   └── sentiment.ts        # Shared TypeScript interfaces
│   ├── utils/
│   │   └── storage.ts          # Local Storage persistence helpers
│   ├── App.tsx                 # Root application state & routing
│   ├── index.css               # Tailwind CSS v4 theme & typography config
│   └── main.tsx                # React entry point
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Installation & Execution Instructions

### 1. Run the Frontend Web Application (Self-Contained)

The React + TypeScript application runs completely out of the box without requiring any external backend service:

```bash
# Install Node.js dependencies
npm install

# Start the development server on port 3000
npm run dev
```

Open `http://localhost:3000` in your browser.

To create a production build:

```bash
npm run build
npm run preview
```

### 2. Optional: Run the Python FastAPI + NLTK + scikit-learn Backend

If you want to run the Python NLP backend locally with SQLite persistence:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Download NLTK corpora (optional, falls back gracefully if omitted)
python -c "import nltk; nltk.download('stopwords'); nltk.download('wordnet')"

# Start FastAPI server
uvicorn app:app --reload --port 8000
```

### 3. Dataset & Model Integration Instructions

To train `backend/app.py` on a full external dataset (such as the **IMDb 50K Movie Reviews Dataset** or **Rotten Tomatoes** corpus):

1. Download the CSV dataset (`review`, `sentiment` columns) and place it inside `backend/data/imdb_reviews.csv`.
2. Replace `TRAINING_DATA` in `backend/app.py` with a `pandas.read_csv()` loader, mapping labels into `"Positive"`, `"Negative"`, and `"Neutral"` (or deriving `"Neutral"` when rating scores fall in the mid-range, e.g., 5–6/10).
3. Persist the fitted `Pipeline` (`TfidfVectorizer` + `MultinomialNB` or `LogisticRegression`) with `joblib.dump(model, "sentiment_model.joblib")` for instant startup.
