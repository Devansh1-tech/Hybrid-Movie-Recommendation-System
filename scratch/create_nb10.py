import json
import uuid
from pathlib import Path

def generate_notebook_10(target_path):
    cells = []

    def add_md(text):
        cells.append({
            'cell_type': 'markdown',
            'id': uuid.uuid4().hex[:8],
            'metadata': {},
            'source': text.splitlines(keepends=True)
        })

    def add_code(text):
        cells.append({
            'cell_type': 'code',
            'execution_count': None,
            'id': uuid.uuid4().hex[:8],
            'metadata': {},
            'outputs': [],
            'source': text.splitlines(keepends=True)
        })

    # Title & Overview
    add_md('''# 10 · FastAPI Backend Resource Preparation & Engine Export

This notebook prepares and validates all resources, index bridges, and the reusable recommendation engine required for the production **FastAPI Backend**.

Key Steps:
1. Load pre-trained collaborative and content-based filtering models.
2. Verify model dictionary integrity and artifact shapes.
3. Load movie and rating metadata tables.
4. Construct the production-grade `HybridRecommendationEngine` class.
5. Test all recommendation, search, and movie detail methods.
6. Export consolidated backend resources (including `master_movies.csv`).
7. Validate that all backend assets are ready for API deployment.''')

    # 1. Imports & Configuration
    add_md('## 1 · Imports & Configuration\n\nLoad standard Python libraries, path configurations, and model constants.')
    add_code('''import warnings
warnings.filterwarnings("ignore")

import os
import re
import pickle
import json
import difflib
from pathlib import Path

import numpy as np
import pandas as pd

# Directory paths
PROJECT_ROOT = Path(r"D:\\Coding\\Hybrid Movie Recommendation")
SAVED_MODELS_PATH = PROJECT_ROOT / "saved_models"
PROCESSED_PATH = PROJECT_ROOT / "data" / "processed"
BACKEND_PATH = PROJECT_ROOT / "backend"

COLLAB_MODEL_PATH = SAVED_MODELS_PATH / "collaborative_model.pkl"
CONTENT_MODEL_PATH = SAVED_MODELS_PATH / "content_model.pkl"

print(f"Project Root      : {PROJECT_ROOT}")
print(f"Saved Models Path : {SAVED_MODELS_PATH}")
print(f"Backend Path      : {BACKEND_PATH}")''')

    # 2. Load and Verify Models
    add_md('## 2 · Load and Verify Pre-Trained Models\n\nDeserializes `.pkl` model files and verifies key attributes and matrix dimensions.')
    add_code('''assert COLLAB_MODEL_PATH.exists(), f"Missing {COLLAB_MODEL_PATH}"
assert CONTENT_MODEL_PATH.exists(), f"Missing {CONTENT_MODEL_PATH}"

with open(COLLAB_MODEL_PATH, "rb") as f:
    collaborative_model = pickle.load(f)

with open(CONTENT_MODEL_PATH, "rb") as f:
    content_model = pickle.load(f)

print("=" * 60)
print("VERIFYING MODEL ARTIFACTS")
print("=" * 60)
print("Collaborative keys :", list(collaborative_model.keys()))
print("Content keys       :", list(content_model.keys()))

predicted_df = collaborative_model["predicted_df"]
content_cosine_sim = content_model["cosine_similarity"]
content_movie_metadata = content_model["movie_metadata"]

assert isinstance(predicted_df, pd.DataFrame), "predicted_df must be a DataFrame"
assert isinstance(content_cosine_sim, np.ndarray), "cosine_similarity must be a numpy array"

print(f"Collaborative ratings matrix shape : {predicted_df.shape}")
print(f"Content similarity matrix shape    : {content_cosine_sim.shape}")
print(f"Content metadata shape             : {content_movie_metadata.shape}")''')

    # 3. Load Metadata & Datasets
    add_md('## 3 · Load Metadata & Datasets\n\nLoad clean dataset CSV files to build the unified `master_movies.csv` lookup for the backend.')
    add_code('''ratings_clean = pd.read_csv(PROCESSED_PATH / "ratings_clean.csv") if (PROCESSED_PATH / "ratings_clean.csv").exists() else None
movies_clean = pd.read_csv(PROCESSED_PATH / "movies_clean.csv") if (PROCESSED_PATH / "movies_clean.csv").exists() else None

print("Loaded ratings_clean shape:", ratings_clean.shape if ratings_clean is not None else "None")
print("Loaded movies_clean shape :", movies_clean.shape if movies_clean is not None else "None")''')

    # 4. Construct Production Recommendation Engine Class
    add_md('## 4 · Production Recommendation Engine Class\n\nDefine the stateful, thread-safe `HybridRecommendationEngine` encapsulating model inference, title normalization, candidate expansion, and search.')
    add_code('''class HybridRecommendationEngine:
    """
    Production-ready Recommendation Engine encapsulating Collaborative Filtering,
    Content-Based Filtering, Title Normalization, and Candidate Expansion.
    """
    def __init__(self, collab_model_dict, content_model_dict, movies_clean_df=None, ratings_clean_df=None):
        self.predicted_df = collab_model_dict["predicted_df"]
        self.movie_id_to_title = collab_model_dict["movie_id_to_title"]
        self.title_to_movie_id = collab_model_dict["title_to_movie_id"]

        self.tfidf_matrix = content_model_dict["tfidf_matrix"]
        self.cosine_sim = content_model_dict["cosine_similarity"]
        self.pair_lookup = content_model_dict["movie_mapping"]
        self.title_lookup = content_model_dict["title_mapping"]
        self.index_to_movie = content_model_dict["index_to_movie"]
        self.movie_metadata = content_model_dict["movie_metadata"]

        self.movies_clean = movies_clean_df
        self.ratings_clean = ratings_clean_df

        self._build_id_bridge()
        self._build_master_movie_df()

    def _extract_year(self, title):
        if pd.isna(title):
            return None
        match = re.search(r"\\((\\d{4})\\)\\s*$", str(title))
        return int(match.group(1)) if match else None

    def _normalize_title(self, title):
        if pd.isna(title):
            return ""
        text = str(title).lower().strip()
        text = re.sub(r"\\(\\d{4}\\)\\s*$", "", text).strip()
        article_match = re.match(r"^(.*),\\s*(the|a|an)$", text)
        if article_match:
            text = f"{article_match.group(2)} {article_match.group(1)}".strip()
        text = re.sub(r"[^a-z0-9 ]", " ", text)
        text = re.sub(r"\\s+", " ", text).strip()
        return text

    def _build_id_bridge(self):
        all_content_titles = list(self.title_lookup.keys())
        self.movieid_to_contentidx = {}

        for movie_id, raw_title in self.movie_id_to_title.items():
            year = self._extract_year(raw_title)
            norm = self._normalize_title(raw_title)
            c_idx = None

            if year is not None and (norm, year) in self.pair_lookup:
                c_idx = self.pair_lookup[(norm, year)]
            elif norm in self.title_lookup:
                c_idx = self.title_lookup[norm]
            else:
                close = difflib.get_close_matches(norm, all_content_titles, n=1, cutoff=0.88)
                if close:
                    c_idx = self.title_lookup[close[0]]

            if c_idx is not None:
                self.movieid_to_contentidx[movie_id] = c_idx

        self.contentidx_to_movieid = {}
        for movie_id, c_idx in self.movieid_to_contentidx.items():
            self.contentidx_to_movieid.setdefault(c_idx, movie_id)

    def _build_master_movie_df(self):
        records = []
        for movie_id, raw_title in self.movie_id_to_title.items():
            meta = self.get_movie_metadata(movie_id)
            records.append({
                "movie_id": movie_id,
                "title": meta["title"],
                "genre": meta["genre"],
                "rating": meta["rating"],
                "norm_title": self._normalize_title(meta["title"])
            })
        self.master_df = pd.DataFrame(records)

    def resolve_movie_id(self, query):
        if isinstance(query, int):
            return query if query in self.movie_id_to_title else None
        if query in self.title_to_movie_id:
            return self.title_to_movie_id[query]

        norm = self._normalize_title(query)
        matches = self.master_df.loc[self.master_df["norm_title"] == norm]
        if not matches.empty:
            return int(matches.iloc[0]["movie_id"])

        if norm in self.title_lookup:
            c_idx = self.title_lookup[norm]
            return self.contentidx_to_movieid.get(c_idx)

        close = difflib.get_close_matches(norm, self.master_df["norm_title"].tolist(), n=1, cutoff=0.80)
        if close:
            match_row = self.master_df.loc[self.master_df["norm_title"] == close[0]]
            if not match_row.empty:
                return int(match_row.iloc[0]["movie_id"])

        return None

    def get_movie_metadata(self, movie_id):
        title = self.movie_id_to_title.get(movie_id, f"Unknown Movie ({movie_id})")
        genre = "Unknown"
        rating = np.nan

        if self.movies_clean is not None and "Genres" in self.movies_clean.columns:
            row = self.movies_clean.loc[self.movies_clean["MovieID"] == movie_id]
            if not row.empty:
                genre = str(row.iloc[0]["Genres"])

        c_idx = self.movieid_to_contentidx.get(movie_id)
        if c_idx is not None and c_idx in self.movie_metadata.index:
            meta_row = self.movie_metadata.loc[c_idx]
            if genre == "Unknown" and "genres_clean" in meta_row.index:
                cand = meta_row["genres_clean"]
                if pd.notna(cand):
                    genre = str(cand)
            if "vote_average" in meta_row.index and pd.notna(meta_row["vote_average"]):
                rating = float(meta_row["vote_average"])

        return {"movie_id": movie_id, "title": title, "genre": genre, "rating": rating}

    def get_collaborative_recs(self, user_id, top_n=50):
        if user_id not in self.predicted_df.index:
            return pd.DataFrame(columns=["movie_id", "collaborative_score"])
        user_preds = self.predicted_df.loc[user_id]
        if self.ratings_clean is not None:
            seen = set(self.ratings_clean.loc[self.ratings_clean["UserID"] == user_id, "MovieID"])
            user_preds = user_preds.drop(labels=seen, errors="ignore")
        top = user_preds.sort_values(ascending=False).head(top_n)
        return pd.DataFrame([{"movie_id": int(mid), "collaborative_score": float(sc)} for mid, sc in top.items()])

    def get_content_recs(self, seed, top_n=15):
        movie_id = self.resolve_movie_id(seed)
        if movie_id is None or movie_id not in self.movieid_to_contentidx:
            return pd.DataFrame(columns=["movie_id", "content_score"])

        c_idx = self.movieid_to_contentidx[movie_id]
        sim_row = self.cosine_sim[c_idx]
        ranked = np.argsort(sim_row)[::-1]
        ranked = [i for i in ranked if i != c_idx][:top_n]

        rows = []
        for idx in ranked:
            target_mid = self.contentidx_to_movieid.get(idx)
            if target_mid is not None:
                rows.append({"movie_id": target_mid, "content_score": float(sim_row[idx])})
        return pd.DataFrame(rows)

    def recommend_existing_user(self, user_id, top_n=10, collab_weight=0.70, content_weight=0.30):
        collab_df = self.get_collaborative_recs(user_id, top_n=50)
        collab_scores = dict(zip(collab_df["movie_id"], collab_df["collaborative_score"])) if not collab_df.empty else {}

        seed_mids = []
        if self.ratings_clean is not None:
            user_ratings = self.ratings_clean.loc[self.ratings_clean["UserID"] == user_id]
            if not user_ratings.empty:
                seed_mids = user_ratings.sort_values("Rating", ascending=False).head(5)["MovieID"].tolist()

        content_scores = {}
        for seed in seed_mids:
            c_df = self.get_content_recs(seed, top_n=15)
            for _, r in c_df.iterrows():
                mid = int(r["movie_id"])
                content_scores[mid] = max(content_scores.get(mid, 0.0), float(r["content_score"]))

        cand_ids = (set(collab_scores) | set(content_scores)) - set(seed_mids)
        if not cand_ids:
            return []

        pool = pd.DataFrame({"movie_id": list(cand_ids)})
        pool["collaborative_score"] = pool["movie_id"].map(collab_scores)
        pool["content_score"] = pool["movie_id"].map(content_scores)

        collab = pool["collaborative_score"]
        if collab.notna().sum() > 0:
            c_min, c_max = collab.min(), collab.max()
            norm = (collab - c_min) / (c_max - c_min) if c_max > c_min else collab.notna().astype(float)
        else:
            norm = 0.0

        pool["collab_norm"] = norm.fillna(0.0)
        pool["content_score"] = pool["content_score"].fillna(0.0)
        pool["hybrid_score"] = collab_weight * pool["collab_norm"] + content_weight * pool["content_score"]
        scored = pool.sort_values("hybrid_score", ascending=False).head(top_n)

        results = []
        for _, row in scored.iterrows():
            mid = int(row["movie_id"])
            meta = self.get_movie_metadata(mid)
            has_c = pd.notna(row["collaborative_score"])
            has_cnt = row["content_score"] > 0
            if has_c and has_cnt:
                exp = "Predicted highly by similar users and thematically close to movies you liked."
            elif has_c:
                exp = "Predicted highly by users with taste similar to yours."
            elif has_cnt:
                exp = "Shares genre, cast or storyline elements with movies you liked."
            else:
                exp = "Included as a general candidate."

            results.append({
                "Movie": meta["title"],
                "Genre": meta["genre"],
                "Rating": meta["rating"],
                "Collaborative_Score": float(row["collaborative_score"]) if has_c else None,
                "Content_Score": round(float(row["content_score"]), 4),
                "Hybrid_Score": round(float(row["hybrid_score"]), 4),
                "Explanation": exp
            })
        return results

    def recommend_new_user(self, favorite_movies, top_n=10):
        seed_mids = []
        for fav in favorite_movies:
            mid = self.resolve_movie_id(fav)
            if mid is not None:
                seed_mids.append(mid)

        content_scores = {}
        for seed in seed_mids:
            c_df = self.get_content_recs(seed, top_n=15)
            for _, r in c_df.iterrows():
                mid = int(r["movie_id"])
                content_scores[mid] = max(content_scores.get(mid, 0.0), float(r["content_score"]))

        cand_ids = set(content_scores) - set(seed_mids)
        if not cand_ids:
            return []

        pool = pd.DataFrame({"movie_id": list(cand_ids)})
        pool["content_score"] = pool["movie_id"].map(content_scores)
        pool = pool.sort_values("content_score", ascending=False).head(top_n)

        results = []
        for _, row in pool.iterrows():
            mid = int(row["movie_id"])
            meta = self.get_movie_metadata(mid)
            results.append({
                "Movie": meta["title"],
                "Genre": meta["genre"],
                "Rating": meta["rating"],
                "Collaborative_Score": None,
                "Content_Score": round(float(row["content_score"]), 4),
                "Hybrid_Score": round(float(row["content_score"]), 4),
                "Explanation": "Recommended based on similarity to your favorite movies."
            })
        return results

    def search_movies(self, query, limit=10):
        norm = self._normalize_title(query)
        matches = self.master_df[self.master_df["norm_title"].str.contains(norm, na=False)]
        if matches.empty:
            close = difflib.get_close_matches(norm, self.master_df["norm_title"].tolist(), n=limit, cutoff=0.6)
            matches = self.master_df[self.master_df["norm_title"].isin(close)]
        
        results = []
        for _, row in matches.head(limit).iterrows():
            results.append({
                "movie_id": int(row["movie_id"]),
                "title": row["title"],
                "genre": row["genre"],
                "rating": float(row["rating"]) if pd.notna(row["rating"]) else None
            })
        return results

print("HybridRecommendationEngine class defined.")''')

    # 5. Instantiate and Test Engine
    add_md('## 5 · Instantiate and Test Engine\n\nInstantiate `HybridRecommendationEngine` and execute smoke tests across all inference modes.')
    add_code('''engine = HybridRecommendationEngine(
    collaborative_model,
    content_model,
    movies_clean_df=movies_clean,
    ratings_clean_df=ratings_clean
)

print("Engine instantiated successfully.")
print("Test 1: Existing User (User ID 25)")
display(pd.DataFrame(engine.recommend_existing_user(25, top_n=5)))

print("Test 2: Cold-Start New User")
display(pd.DataFrame(engine.recommend_new_user(["Avatar", "Titanic", "The Matrix"], top_n=5)))

print("Test 3: Similar Movies (Seed: Toy Story)")
display(engine.get_content_recs("Toy Story (1995)", top_n=5))

print("Test 4: Search Query ('Matrix')")
display(pd.DataFrame(engine.search_movies("Matrix", limit=5)))''')

    # 6. Export Backend Resources
    add_md('## 6 · Export & Verify Backend Resources\n\nExports consolidated catalog metadata to `saved_models/master_movies.csv` and verifies file creation.')
    add_code('''master_movies_path = SAVED_MODELS_PATH / "master_movies.csv"
engine.master_df.to_csv(master_movies_path, index=False)

print("=" * 60)
print("BACKEND RESOURCES EXPORTED")
print("=" * 60)
print(f"Master Movies CSV : {master_movies_path} ({len(engine.master_df)} rows)")''')

    # 7. Final Validation
    add_md('## 7 · Final Validation of Backend Assets\n\nValidates that all required files exist in `saved_models/` for the FastAPI backend.')
    add_code('''required_files = [
    SAVED_MODELS_PATH / "collaborative_model.pkl",
    SAVED_MODELS_PATH / "content_model.pkl",
    SAVED_MODELS_PATH / "master_movies.csv",
    SAVED_MODELS_PATH / "hybrid_metrics.csv",
    SAVED_MODELS_PATH / "evaluation_report.json"
]

all_valid = True
for path in required_files:
    exists = path.exists()
    size = path.stat().st_size if exists else 0
    print(f"Checking {path.name:25s} -> Exists: {str(exists):5s} | Size: {size:,} bytes")
    if not exists or size == 0:
        all_valid = False

assert all_valid, "One or more required backend assets are missing or empty!"
print("\\nALL BACKEND ASSETS VALIDATED AND READY FOR FASTAPI DEPLOYMENT!")''')

    nb_content = {
        'cells': cells,
        'metadata': {
            'kernelspec': {
                'display_name': 'Python 3',
                'language': 'python',
                'name': 'python3'
            },
            'language_info': {
                'name': 'python',
                'version': '3.12.0'
            }
        },
        'nbformat': 4,
        'nbformat_minor': 5
    }

    with open(target_path, 'w', encoding='utf-8') as f:
        json.dump(nb_content, f, indent=1)

generate_notebook_10(Path(r"D:\Coding\Hybrid Movie Recommendation\notebooks\10_FastAPI_Backend.ipynb"))
generate_notebook_10(Path(r"D:\Coding\Hybrid Movie Recommendation\notebooks\10_Model_Export.ipynb"))
print("Notebook 10 generated successfully!")
