# Production Hybrid Movie Recommendation System — FastAPI Backend

A production-ready FastAPI backend for serving movie recommendations using a hybrid engine that combines SVD Collaborative Filtering (70%) and TF-IDF Content-Based Filtering (30%).

---

## Features

- **Hybrid Recommendations for Existing Users**: Blends SVD predicted ratings with TF-IDF content similarity to surface personalized picks.
- **Cold-Start Recommendations for New Users**: Uses seed favorite movie titles to expand content-similar candidates when no user history exists.
- **Similar Movie Search**: Recommends movies content-similar to a given seed title or ID.
- **Movie Catalog Search & Pagination**: Full-text and fuzzy title search over the catalog.
- **Metrics Endpoint**: Serves offline evaluation metrics (Precision@10, Recall@10, F1, Coverage, Novelty, Diversity, Latency).
- **Health Checks & Monitoring**: Exposes runtime model loading state and catalog count.

---

## Directory Structure

```
backend/
├── app.py              # Main FastAPI application & middleware
├── config.py           # Application settings & environment variables
├── engine.py           # Hybrid Recommendation Engine core logic
├── schemas.py          # Pydantic request & response data models
├── utils.py            # Logger and utility functions
├── routers/
│   ├── __init__.py
│   ├── health.py       # GET / & GET /health routes
│   └── recommend.py    # Recommendation, movie, search & metrics routes
├── requirements.txt    # Backend dependencies
└── README.md           # API documentation
```

---

## How to Run

### 1. Install Dependencies
```bash
pip install -r backend/requirements.txt
```

### 2. Launch FastAPI Server
From the project root:
```bash
uvicorn backend.app:app --reload --host 0.0.0.0 --port 8000
```
Or run the root `app.py`:
```bash
python app.py
```

Swagger API Documentation is available at:
`http://localhost:8000/docs`

---

## API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API Root Welcome |
| `GET` | `/health` | Health Check & Model Load Status |
| `POST` | `/recommend/existing` | Top-N Hybrid recommendations for existing users |
| `POST` | `/recommend/new` | Top-N Cold-start recommendations for new users |
| `POST` | `/recommend/similar` | Content-similar movies for a seed title or ID |
| `POST` | `/recommend/search` | Search movie catalog by title query |
| `GET` | `/movies` | Paginated movie catalog listing |
| `GET` | `/movie/{movie_id}` | Detailed metadata for a specific movie |
| `GET` | `/metrics` | Offline evaluation metrics report |

---

## Example cURL Requests

### 1. Existing User Recommendations
```bash
curl -X POST "http://localhost:8000/recommend/existing" \
     -H "Content-Type: application/json" \
     -d '{"user_id": 25, "top_n": 10}'
```

### 2. New User Recommendations (Cold-Start)
```bash
curl -X POST "http://localhost:8000/recommend/new" \
     -H "Content-Type: application/json" \
     -d '{"favorite_movies": ["Avatar", "Titanic", "The Matrix"], "top_n": 10}'
```

### 3. Health Check
```bash
curl -X GET "http://localhost:8000/health"
```
