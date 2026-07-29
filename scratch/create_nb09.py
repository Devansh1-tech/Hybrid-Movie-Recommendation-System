import json
from pathlib import Path

notebook_path = Path(r"D:\Coding\Hybrid Movie Recommendation\notebooks\09_Model_Evaluation.ipynb")

cells = []

def add_md(text):
    cells.append({
        'cell_type': 'markdown',
        'metadata': {},
        'source': text.splitlines(keepends=True)
    })

def add_code(text):
    cells.append({
        'cell_type': 'code',
        'execution_count': None,
        'metadata': {},
        'outputs': [],
        'source': text.splitlines(keepends=True)
    })

# Title & intro
add_md('''# 09 · Model Evaluation

This notebook evaluates the production **Hybrid Movie Recommendation System** across multiple metrics:
1. Precision@10
2. Recall@10
3. F1 Score@10
4. Catalog Coverage@10
5. Novelty@10
6. Intra-List Diversity@10
7. Average Recommendation Latency (ms)

It loads the pre-trained models from `saved_models/` without retraining and exports evaluation results to `saved_models/hybrid_metrics.csv` and `saved_models/evaluation_report.json`.''')

# 1. Imports
add_md('## 1 · Imports\n\nLoad essential libraries for data manipulation, numerical calculations, visualization, timing, and model deserialization.')
add_code('''import warnings
warnings.filterwarnings("ignore")

import os
import re
import time
import json
import pickle
import difflib
from pathlib import Path

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

pd.set_option("display.max_colwidth", 80)
pd.set_option("display.width", 120)
print("Libraries imported successfully.")''')

# 2. Project configuration
add_md('## 2 · Project Configuration\n\nDefine project paths, hybrid scoring weights, evaluation parameters, and random seeds.')
add_code('''# Project directory configuration
PROJECT_ROOT = Path(r"D:\\Coding\\Hybrid Movie Recommendation")
SAVED_MODELS_PATH = PROJECT_ROOT / "saved_models"
PROCESSED_PATH = PROJECT_ROOT / "data" / "processed"

COLLAB_MODEL_PATH = SAVED_MODELS_PATH / "collaborative_model.pkl"
CONTENT_MODEL_PATH = SAVED_MODELS_PATH / "content_model.pkl"

# Model hyperparameters
COLLAB_WEIGHT = 0.70
CONTENT_WEIGHT = 0.30
TOP_N_DEFAULT = 10

COLLAB_CANDIDATE_POOL = 50
CONTENT_PER_SEED = 15
MAX_SEED_MOVIES = 5

# Evaluation settings
EVAL_SAMPLE_SIZE = 50
RATING_THRESHOLD = 4.0
RANDOM_SEED = 42

print(f"PROJECT_ROOT      : {PROJECT_ROOT}")
print(f"Collaborative Wt  : {COLLAB_WEIGHT:.0%}")
print(f"Content Wt        : {CONTENT_WEIGHT:.0%}")
print(f"Eval Sample Size  : {EVAL_SAMPLE_SIZE} users")''')

# 3. Load models
add_md('## 3 · Load Pre-Trained Models\n\nLoad pre-trained collaborative filtering (SVD) and content-based filtering (TF-IDF + Cosine Similarity) models without retraining.')
add_code('''with open(COLLAB_MODEL_PATH, "rb") as f:
    collaborative_model = pickle.load(f)

with open(CONTENT_MODEL_PATH, "rb") as f:
    content_model = pickle.load(f)

# Unpack collaborative model artifacts
svd_model = collaborative_model["svd_model"]
predicted_df = collaborative_model["predicted_df"]
movie_features = collaborative_model["movie_features"]
user_features = collaborative_model["user_features"]
user_mean = collaborative_model["user_mean"]
movie_id_to_title = collaborative_model["movie_id_to_title"]
title_to_movie_id = collaborative_model["title_to_movie_id"]

# Unpack content model artifacts
content_tfidf_matrix = content_model["tfidf_matrix"]
content_cosine_sim = content_model["cosine_similarity"]
content_movie_mapping = content_model["movie_mapping"]
content_title_mapping = content_model["title_mapping"]
content_index_to_movie = content_model["index_to_movie"]
content_movie_metadata = content_model["movie_metadata"]

print("=" * 60)
print("MODELS LOADED SUCCESSFULLY")
print("=" * 60)
print(f"Predicted ratings matrix shape : {predicted_df.shape} (Users x Movies)")
print(f"Content TF-IDF matrix shape    : {content_tfidf_matrix.shape}")
print(f"Content Cosine Sim shape       : {content_cosine_sim.shape}")''')

# 4. Load processed datasets
add_md('## 4 · Load Processed Datasets\n\nLoad cleaned MovieLens ratings and movie metadata tables for ground-truth comparison.')
add_code('''ratings_clean_path = PROCESSED_PATH / "ratings_clean.csv"
movies_clean_path = PROCESSED_PATH / "movies_clean.csv"

ratings_clean = pd.read_csv(ratings_clean_path) if ratings_clean_path.exists() else None
movies_clean = pd.read_csv(movies_clean_path) if movies_clean_path.exists() else None

print(f"ratings_clean shape : {ratings_clean.shape if ratings_clean is not None else 'Not Found'}")
print(f"movies_clean shape  : {movies_clean.shape if movies_clean is not None else 'Not Found'}")''')

# 5. Utility functions
add_md('## 5 · Utility Functions\n\nDefine string normalization, release year extraction, ID bridging between MovieLens and TMDB catalogs, and metadata resolution.')
add_code('''def extract_year(title):
    """Extract trailing 4-digit release year from movie title."""
    if pd.isna(title):
        return None
    match = re.search(r"\\((\\d{4})\\)\\s*$", str(title))
    return int(match.group(1)) if match else None

def normalize_title(title):
    """Normalize title for cross-dataset matching."""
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

def build_id_bridge(collaborative_model, content_model):
    """Construct bidirectional bridge between MovieLens MovieID and TMDB index."""
    local_movie_id_to_title = collaborative_model["movie_id_to_title"]
    pair_lookup = content_model["movie_mapping"]
    title_lookup = content_model["title_mapping"]
    all_content_titles = list(title_lookup.keys())

    movieid_to_contentidx = {}
    unmatched_ids = []

    for movie_id, raw_title in local_movie_id_to_title.items():
        year = extract_year(raw_title)
        norm = normalize_title(raw_title)
        content_idx = None

        if year is not None and (norm, year) in pair_lookup:
            content_idx = pair_lookup[(norm, year)]
        elif norm in title_lookup:
            content_idx = title_lookup[norm]
        else:
            close = difflib.get_close_matches(norm, all_content_titles, n=1, cutoff=0.88)
            if close:
                content_idx = title_lookup[close[0]]

        if content_idx is not None:
            movieid_to_contentidx[movie_id] = content_idx
        else:
            unmatched_ids.append(movie_id)

    contentidx_to_movieid = {}
    for movie_id, content_idx in movieid_to_contentidx.items():
        contentidx_to_movieid.setdefault(content_idx, movie_id)

    return movieid_to_contentidx, contentidx_to_movieid, unmatched_ids

movieid_to_contentidx, contentidx_to_movieid, unmatched_ids = build_id_bridge(
    collaborative_model, content_model
)

def get_movie_id(title):
    """Resolve title string to MovieLens MovieID."""
    if title in title_to_movie_id:
        return title_to_movie_id[title]
    norm = normalize_title(title)
    for movie_id, raw_title in movie_id_to_title.items():
        if normalize_title(raw_title) == norm:
            return movie_id
    if norm in content_title_mapping:
        content_idx = content_title_mapping[norm]
        if content_idx in contentidx_to_movieid:
            return contentidx_to_movieid[content_idx]
    return None

def get_movie_title(movie_id):
    """Resolve MovieLens MovieID to canonical title string."""
    return movie_id_to_title.get(movie_id, f"Unknown Movie ({movie_id})")

def get_movie_metadata(movie_id):
    """Extract metadata dictionary for movie_id."""
    title = get_movie_title(movie_id)
    genre = "Unknown"
    rating = np.nan

    if movies_clean is not None and "Genres" in movies_clean.columns:
        row = movies_clean.loc[movies_clean["MovieID"] == movie_id]
        if not row.empty:
            genre = str(row.iloc[0]["Genres"])

    content_idx = movieid_to_contentidx.get(movie_id)
    if content_idx is not None and content_idx in content_movie_metadata.index:
        meta_row = content_movie_metadata.loc[content_idx]
        if genre == "Unknown" and "genres_clean" in meta_row.index:
            candidate = meta_row["genres_clean"]
            if pd.notna(candidate):
                genre = str(candidate)
        if "vote_average" in meta_row.index and pd.notna(meta_row["vote_average"]):
            rating = float(meta_row["vote_average"])

    return {"movie_id": movie_id, "title": title, "genre": genre, "rating": rating}

print(f"ID Bridge built: {len(movieid_to_contentidx)} / {len(movie_id_to_title)} movies matched.")''')

# 6. Recommendation functions
add_md('## 6 · Recommendation Functions\n\nReuse Notebook 08 hybrid recommendation engine pipelines for existing and cold-start new users.')
add_code('''def get_content_recommendations(seed, top_n=20):
    """Get content-similar movies for a seed movie."""
    movie_id = get_movie_id(seed) if isinstance(seed, str) else seed
    if movie_id is None or movie_id not in movieid_to_contentidx:
        return pd.DataFrame(columns=["movie_id", "title", "content_score"])

    content_idx = movieid_to_contentidx[movie_id]
    similarity_row = content_cosine_sim[content_idx]
    ranked_indices = np.argsort(similarity_row)[::-1]
    ranked_indices = [i for i in ranked_indices if i != content_idx][:top_n]

    rows = []
    for idx in ranked_indices:
        target_movie_id = contentidx_to_movieid.get(idx)
        if target_movie_id is None:
            continue
        rows.append({
            "movie_id": target_movie_id,
            "title": get_movie_title(target_movie_id),
            "content_score": float(similarity_row[idx]),
        })
    return pd.DataFrame(rows)

def get_collaborative_recommendations(user_id, top_n=20, exclude_seen=True):
    """Get SVD collaborative recommendations for an existing user."""
    if user_id not in predicted_df.index:
        return pd.DataFrame(columns=["movie_id", "title", "collaborative_score"])

    user_predictions = predicted_df.loc[user_id]
    if exclude_seen and ratings_clean is not None:
        seen_movie_ids = set(ratings_clean.loc[ratings_clean["UserID"] == user_id, "MovieID"])
        user_predictions = user_predictions.drop(labels=seen_movie_ids, errors="ignore")

    top = user_predictions.sort_values(ascending=False).head(top_n)
    rows = [
        {
            "movie_id": int(movie_id),
            "title": get_movie_title(movie_id),
            "collaborative_score": float(score),
        }
        for movie_id, score in top.items()
    ]
    return pd.DataFrame(rows)

def build_candidate_pool(user_id=None, favorite_movies=None,
                          collab_top_n=COLLAB_CANDIDATE_POOL,
                          content_per_seed=CONTENT_PER_SEED,
                          max_seed_movies=MAX_SEED_MOVIES):
    """Assemble candidate pool of MovieIDs."""
    collab_scores = {}
    content_scores = {}
    seed_movie_ids = []

    if user_id is not None:
        collab_df = get_collaborative_recommendations(user_id, top_n=collab_top_n, exclude_seen=True)
        for _, row in collab_df.iterrows():
            collab_scores[int(row["movie_id"])] = float(row["collaborative_score"])

    if favorite_movies is not None:
        for fav in favorite_movies:
            mid = get_movie_id(fav) if isinstance(fav, str) else fav
            if mid is not None:
                seed_movie_ids.append(mid)
    elif user_id is not None and ratings_clean is not None:
        user_ratings = ratings_clean.loc[ratings_clean["UserID"] == user_id]
        if not user_ratings.empty:
            top_rated = user_ratings.sort_values("Rating", ascending=False).head(max_seed_movies)["MovieID"].tolist()
            seed_movie_ids.extend(top_rated)

    for seed in seed_movie_ids:
        similar_df = get_content_recommendations(seed, top_n=content_per_seed)
        for _, row in similar_df.iterrows():
            mid = int(row["movie_id"])
            content_scores[mid] = max(content_scores.get(mid, 0.0), float(row["content_score"]))

    candidate_ids = (set(collab_scores) | set(content_scores)) - set(seed_movie_ids)
    if not candidate_ids:
        return pd.DataFrame(columns=["collaborative_score", "content_score"])

    pool = pd.DataFrame({"movie_id": list(candidate_ids)})
    pool["collaborative_score"] = pool["movie_id"].map(collab_scores)
    pool["content_score"] = pool["movie_id"].map(content_scores)
    return pool.set_index("movie_id")

def hybrid_score(candidate_pool, collab_weight=COLLAB_WEIGHT, content_weight=CONTENT_WEIGHT):
    """Blend normalized collaborative score and content score."""
    df = candidate_pool.copy()
    if df.empty:
        return df

    collab = df["collaborative_score"]
    if collab.notna().sum() > 0:
        c_min, c_max = collab.min(), collab.max()
        if c_max > c_min:
            df["collaborative_score_norm"] = (collab - c_min) / (c_max - c_min)
        else:
            df["collaborative_score_norm"] = collab.notna().astype(float)
    else:
        df["collaborative_score_norm"] = 0.0

    df["collaborative_score_norm"] = df["collaborative_score_norm"].fillna(0.0)
    df["content_score"] = df["content_score"].fillna(0.0)
    df["hybrid_score"] = collab_weight * df["collaborative_score_norm"] + content_weight * df["content_score"]
    return df.sort_values("hybrid_score", ascending=False)

def build_explanation(row):
    """Generate human-readable explanation."""
    has_collab = pd.notna(row.get("collaborative_score"))
    has_content = row.get("content_score", 0.0) > 0
    if has_collab and has_content:
        return "Predicted highly by similar users and thematically close to movies you liked."
    if has_collab:
        return "Predicted highly by users with taste similar to yours."
    if has_content:
        return "Shares genre, cast or storyline elements with movies you liked."
    return "Included as a general candidate."

def recommend_for_existing_user(user_id, top_n=TOP_N_DEFAULT, collab_weight=COLLAB_WEIGHT, content_weight=CONTENT_WEIGHT):
    """Full hybrid recommendation pipeline for existing users."""
    pool = build_candidate_pool(user_id=user_id)
    if pool.empty:
        return pd.DataFrame(columns=["Movie", "Genre", "Rating", "Collaborative_Score", "Content_Score", "Hybrid_Score", "Explanation"])

    scored = hybrid_score(pool, collab_weight, content_weight).head(top_n)
    results = []
    for movie_id, row in scored.iterrows():
        meta = get_movie_metadata(movie_id)
        results.append({
            "Movie": meta["title"],
            "Genre": meta["genre"],
            "Rating": meta["rating"],
            "Collaborative_Score": row["collaborative_score"],
            "Content_Score": round(float(row["content_score"]), 4),
            "Hybrid_Score": round(float(row["hybrid_score"]), 4),
            "Explanation": build_explanation(row),
        })
    return pd.DataFrame(results)

def recommend_for_new_user(favorite_movies, top_n=TOP_N_DEFAULT):
    """Cold-start content-similarity recommendation pipeline."""
    pool = build_candidate_pool(user_id=None, favorite_movies=favorite_movies)
    if pool.empty:
        return pd.DataFrame(columns=["Movie", "Genre", "Rating", "Collaborative_Score", "Content_Score", "Hybrid_Score", "Explanation"])

    scored = pool.copy()
    scored["content_score"] = scored["content_score"].fillna(0.0)
    scored["hybrid_score"] = scored["content_score"]
    scored = scored.sort_values("hybrid_score", ascending=False).head(top_n)

    results = []
    for movie_id, row in scored.iterrows():
        meta = get_movie_metadata(movie_id)
        results.append({
            "Movie": meta["title"],
            "Genre": meta["genre"],
            "Rating": meta["rating"],
            "Collaborative_Score": np.nan,
            "Content_Score": round(float(row["content_score"]), 4),
            "Hybrid_Score": round(float(row["hybrid_score"]), 4),
            "Explanation": "Recommended based on similarity to your favorite movies.",
        })
    return pd.DataFrame(results)

def recommend_movies(user_id=None, favorite_movies=None, top_n=TOP_N_DEFAULT, collab_weight=COLLAB_WEIGHT, content_weight=CONTENT_WEIGHT):
    """Unified interface for recommendations."""
    if user_id is not None:
        return recommend_for_existing_user(user_id, top_n=top_n, collab_weight=collab_weight, content_weight=content_weight)
    if favorite_movies is not None:
        return recommend_for_new_user(favorite_movies, top_n=top_n)
    raise ValueError("Provide either user_id or favorite_movies.")''')

# 7. Functional testing
add_md('## 7 · Functional Testing\n\nVerify that the hybrid recommendation engine produces structured non-empty results for both existing and cold-start new users.')
add_code('''test_existing_df = recommend_movies(user_id=25, top_n=5)
test_new_df = recommend_movies(favorite_movies=["Avatar", "Titanic", "The Matrix"], top_n=5)

print("Existing User Recommendation Output:")
display(test_existing_df)

print("\\nNew User Recommendation Output:")
display(test_new_df)''')

# 8. Precision@10
add_md('## 8 · Precision@10 Metric\n\nCalculate Precision@10: the fraction of top-10 recommendations that the user actually rated highly (Rating >= 4.0).')
add_code('''def get_relevant_movies(user_id, rating_threshold=RATING_THRESHOLD):
    """Get set of MovieIDs rated >= threshold by user."""
    if ratings_clean is None:
        return set()
    user_ratings = ratings_clean.loc[ratings_clean["UserID"] == user_id]
    return set(user_ratings.loc[user_ratings["Rating"] >= rating_threshold, "MovieID"])

def calculate_precision_at_k(user_id, k=10, rating_threshold=RATING_THRESHOLD):
    """Compute Precision@K for a single user."""
    recs = recommend_for_existing_user(user_id, top_n=k)
    if recs.empty:
        return 0.0
    rec_ids = {get_movie_id(title) for title in recs["Movie"]} - {None}
    rel_ids = get_relevant_movies(user_id, rating_threshold)
    if not rec_ids:
        return 0.0
    return len(rec_ids & rel_ids) / len(rec_ids)

sample_prec = calculate_precision_at_k(25, k=10)
print(f"Sample Precision@10 for User 25: {sample_prec:.4f}")''')

# 9. Recall@10
add_md('## 9 · Recall@10 Metric\n\nCalculate Recall@10: the fraction of a user\'s total relevant movies (Rating >= 4.0) captured in top-10 recommendations.')
add_code('''def calculate_recall_at_k(user_id, k=10, rating_threshold=RATING_THRESHOLD):
    """Compute Recall@K for a single user."""
    recs = recommend_for_existing_user(user_id, top_n=k)
    if recs.empty:
        return 0.0
    rec_ids = {get_movie_id(title) for title in recs["Movie"]} - {None}
    rel_ids = get_relevant_movies(user_id, rating_threshold)
    if not rel_ids:
        return 0.0
    return len(rec_ids & rel_ids) / len(rel_ids)

sample_rec = calculate_recall_at_k(25, k=10)
print(f"Sample Recall@10 for User 25: {sample_rec:.4f}")''')

# 10. F1 Score
add_md('## 10 · F1 Score\n\nCompute the F1 Score (harmonic mean of Precision@10 and Recall@10).')
add_code('''def calculate_f1_score(precision, recall):
    """Compute F1 score from precision and recall."""
    if precision + recall == 0.0:
        return 0.0
    return 2.0 * (precision * recall) / (precision + recall)

sample_f1 = calculate_f1_score(sample_prec, sample_rec)
print(f"Sample F1 Score@10 for User 25: {sample_f1:.4f}")''')

# 11. Coverage
add_md('## 11 · Catalog Coverage\n\nCalculate Catalog Coverage@10: the percentage of total catalog movies recommended across all evaluated users.')
add_code('''def calculate_coverage(users, k=10):
    """Compute Catalog Coverage@K across a group of users."""
    recommended_all = set()
    for u in users:
        recs = recommend_for_existing_user(u, top_n=k)
        if not recs.empty and "Movie" in recs.columns:
            for t in recs["Movie"]:
                mid = get_movie_id(t)
                if mid is not None:
                    recommended_all.add(mid)
    total_catalog = len(movie_id_to_title)
    return len(recommended_all) / total_catalog if total_catalog > 0 else 0.0''')

# 12. Novelty
add_md('## 12 · Novelty Metric\n\nCalculate Novelty@10: average self-information -log2(p(i)) of recommended movies to evaluate non-obviousness.')
add_code('''def calculate_novelty(users, k=10):
    """Compute Novelty@K across users."""
    if ratings_clean is None or ratings_clean.empty:
        return 0.0
    popularity = ratings_clean["MovieID"].value_counts()
    total_ratings = len(ratings_clean)
    scores = []
    for u in users:
        recs = recommend_for_existing_user(u, top_n=k)
        if not recs.empty and "Movie" in recs.columns:
            for t in recs["Movie"]:
                mid = get_movie_id(t)
                count = popularity.get(mid, 1)
                p = count / total_ratings
                scores.append(-np.log2(p))
    return float(np.mean(scores)) if scores else 0.0''')

# 13. Diversity
add_md('## 13 · Intra-List Diversity\n\nCalculate Diversity@10: average intra-list cosine distance (1 - similarity) among TF-IDF feature vectors of recommended movies.')
add_code('''def calculate_diversity(users, k=10):
    """Compute Intra-List Diversity (ILD) at K across users."""
    diversity_scores = []
    for u in users:
        recs = recommend_for_existing_user(u, top_n=k)
        if recs.empty or "Movie" not in recs.columns:
            continue
        c_indices = []
        for t in recs["Movie"]:
            mid = get_movie_id(t)
            if mid is not None and mid in movieid_to_contentidx:
                c_indices.append(movieid_to_contentidx[mid])

        if len(c_indices) < 2:
            continue

        distances = []
        for i in range(len(c_indices)):
            for j in range(i + 1, len(c_indices)):
                idx1, idx2 = c_indices[i], c_indices[j]
                sim = content_cosine_sim[idx1, idx2]
                distances.append(1.0 - float(sim))

        if distances:
            diversity_scores.append(float(np.mean(distances)))

    return float(np.mean(diversity_scores)) if diversity_scores else 0.0''')

# 14. Average recommendation latency
add_md('## 14 · Average Recommendation Latency\n\nBenchmark system latency: average time taken (in milliseconds) to generate top-10 hybrid recommendations.')
add_code('''def calculate_average_latency(users, num_trials=30):
    """Measure average recommendation latency in milliseconds."""
    sample_u = users[:num_trials]
    latencies = []
    for u in sample_u:
        t0 = time.perf_counter()
        _ = recommend_for_existing_user(u, top_n=10)
        t1 = time.perf_counter()
        latencies.append((t1 - t0) * 1000.0)
    return float(np.mean(latencies))''')

# 15. Evaluation on random users
add_md('## 15 · Evaluation on Random Users\n\nEvaluate all metrics across a random sample of users from the dataset.')
add_code('''np.random.seed(RANDOM_SEED)
available_users = list(predicted_df.index)
sample_size = min(EVAL_SAMPLE_SIZE, len(available_users))
eval_users = list(np.random.choice(available_users, size=sample_size, replace=False))

print(f"Running evaluation benchmark on {sample_size} random users...")

precisions = []
recalls = []

for u in eval_users:
    p = calculate_precision_at_k(u, k=10)
    r = calculate_recall_at_k(u, k=10)
    precisions.append(p)
    recalls.append(r)

mean_precision = float(np.mean(precisions))
mean_recall = float(np.mean(recalls))
mean_f1 = calculate_f1_score(mean_precision, mean_recall)

coverage_val = calculate_coverage(eval_users, k=10)
novelty_val = calculate_novelty(eval_users, k=10)
diversity_val = calculate_diversity(eval_users, k=10)
latency_ms_val = calculate_average_latency(eval_users, num_trials=min(30, sample_size))

print("=" * 60)
print("EVALUATION COMPLETED SUCCESSFULLY")
print("=" * 60)
print(f"Mean Precision@10 : {mean_precision:.4f}")
print(f"Mean Recall@10    : {mean_recall:.4f}")
print(f"F1 Score@10       : {mean_f1:.4f}")
print(f"Catalog Coverage  : {coverage_val:.4%}")
print(f"Novelty           : {novelty_val:.4f}")
print(f"Intra-List Div    : {diversity_val:.4f}")
print(f"Avg Latency       : {latency_ms_val:.2f} ms")''')

# 16. Evaluation summary table
add_md('## 16 · Evaluation Summary Table\n\nConstruct structured DataFrame summarizing system performance.')
add_code('''summary_data = [
    {"Metric": "Precision@10", "Value": round(mean_precision, 4), "Description": "Fraction of top-10 recommendations user rated >= 4.0"},
    {"Metric": "Recall@10", "Value": round(mean_recall, 4), "Description": "Fraction of user\'s total rated movies (>=4.0) in top-10"},
    {"Metric": "F1 Score@10", "Value": round(mean_f1, 4), "Description": "Harmonic mean of Precision@10 and Recall@10"},
    {"Metric": "Catalog Coverage@10", "Value": round(coverage_val, 4), "Description": "Proportion of catalog recommended across sample users"},
    {"Metric": "Novelty@10", "Value": round(novelty_val, 4), "Description": "Average self-information -log2(p) of recommendations"},
    {"Metric": "Diversity@10", "Value": round(diversity_val, 4), "Description": "Intra-list cosine distance among recommended items"},
    {"Metric": "Avg Latency (ms)", "Value": round(latency_ms_val, 2), "Description": "Average generation latency in milliseconds"}
]

evaluation_summary_df = pd.DataFrame(summary_data)
display(evaluation_summary_df)''')

# 17. Bar chart of all metrics (matplotlib only)
add_md('## 17 · Bar Chart of All Metrics\n\nVisualize system metrics using Matplotlib (no seaborn used).')
add_code('''fig, axes = plt.subplots(1, 2, figsize=(14, 5))

# Subplot 1: Quality & Diversity metrics (Scale 0-1)
metrics_01 = ["Precision@10", "Recall@10", "F1 Score@10", "Coverage@10", "Diversity@10"]
values_01 = [mean_precision, mean_recall, mean_f1, coverage_val, diversity_val]
colors_01 = ["#2b5c8f", "#3690c0", "#67a9cf", "#02818a", "#016450"]

bars1 = axes[0].bar(metrics_01, values_01, color=colors_01, width=0.55, edgecolor="black", linewidth=0.8)
axes[0].set_ylim(0, max(values_01) * 1.25 if max(values_01) > 0 else 1.0)
axes[0].set_ylabel("Score (0 to 1)", fontsize=11, fontweight="bold")
axes[0].set_title("Recommendation Accuracy & Diversity Metrics", fontsize=12, fontweight="bold")
axes[0].grid(axis="y", linestyle="--", alpha=0.5)
axes[0].tick_params(axis="x", rotation=15)

for bar in bars1:
    yval = bar.get_height()
    axes[0].text(bar.get_x() + bar.get_width()/2.0, yval + 0.01, f"{yval:.4f}", ha="center", va="bottom", fontsize=9, fontweight="bold")

# Subplot 2: Novelty and Latency
metrics_scale = ["Novelty@10", "Avg Latency (ms)"]
values_scale = [novelty_val, latency_ms_val]
colors_scale = ["#8856a7", "#d95f02"]

bars2 = axes[1].bar(metrics_scale, values_scale, color=colors_scale, width=0.4, edgecolor="black", linewidth=0.8)
axes[1].set_ylim(0, max(values_scale) * 1.25 if max(values_scale) > 0 else 10.0)
axes[1].set_ylabel("Value / Time (ms)", fontsize=11, fontweight="bold")
axes[1].set_title("Novelty & Processing Latency Metrics", fontsize=12, fontweight="bold")
axes[1].grid(axis="y", linestyle="--", alpha=0.5)

for bar in bars2:
    yval = bar.get_height()
    axes[1].text(bar.get_x() + bar.get_width()/2.0, yval + (max(values_scale)*0.02), f"{yval:.2f}", ha="center", va="bottom", fontsize=9, fontweight="bold")

plt.tight_layout()
plt.show()''')

# 18. Export
add_md('## 18 · Export Evaluation Results\n\nSave metric tables to `saved_models/hybrid_metrics.csv` and `saved_models/evaluation_report.json`.')
add_code('''csv_path = SAVED_MODELS_PATH / "hybrid_metrics.csv"
json_path = SAVED_MODELS_PATH / "evaluation_report.json"

evaluation_summary_df.to_csv(csv_path, index=False)

report_dict = {
    "precision_at_10": round(mean_precision, 4),
    "recall_at_10": round(mean_recall, 4),
    "f1_score_at_10": round(mean_f1, 4),
    "catalog_coverage_at_10": round(coverage_val, 4),
    "novelty_at_10": round(novelty_val, 4),
    "diversity_at_10": round(diversity_val, 4),
    "average_latency_ms": round(latency_ms_val, 2),
    "sample_user_count": sample_size,
    "collaborative_weight": COLLAB_WEIGHT,
    "content_weight": CONTENT_WEIGHT,
    "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
}

with open(json_path, "w") as f:
    json.dump(report_dict, f, indent=4)

print("=" * 60)
print("EVALUATION ARTIFACTS EXPORTED")
print("=" * 60)
print(f"CSV saved  : {csv_path}")
print(f"JSON saved : {json_path}")''')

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

with open(notebook_path, 'w', encoding='utf-8') as f:
    json.dump(nb_content, f, indent=1)

print('Notebook 09 generated successfully!')
