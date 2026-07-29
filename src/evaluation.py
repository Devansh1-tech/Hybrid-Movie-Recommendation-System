"""
Evaluation metrics calculation module for recommender systems.
Includes Precision@K, Recall@K, F1-Score, Coverage, Novelty, Diversity, and Latency benchmarking.
"""

import time
from typing import List, Dict, Tuple, Optional, Any, Callable
import numpy as np
import pandas as pd


def get_relevant_movies(
    user_id: int,
    ratings_clean: Optional[pd.DataFrame],
    rating_threshold: float = 4.0
) -> set:
    """
    Get set of MovieIDs rated >= threshold by user.
    """
    if ratings_clean is None or ratings_clean.empty:
        return set()
    user_ratings = ratings_clean.loc[ratings_clean["UserID"] == user_id]
    return set(user_ratings.loc[user_ratings["Rating"] >= rating_threshold, "MovieID"])


def precision_recall_at_k(
    recommend_func: Callable[[int, int], pd.DataFrame],
    get_movie_id_func: Callable[[str], Optional[int]],
    user_id: int,
    ratings_clean: Optional[pd.DataFrame],
    k: int = 10,
    rating_threshold: float = 4.0
) -> Optional[Tuple[float, float]]:
    """
    Compute Precision@K and Recall@K for a single user.
    """
    recs = recommend_func(user_id, k)
    if recs.empty or "Movie" not in recs.columns:
        return None

    recommended_ids = {get_movie_id_func(title) for title in recs["Movie"]}
    recommended_ids.discard(None)

    relevant_ids = get_relevant_movies(user_id, ratings_clean, rating_threshold)
    if not relevant_ids:
        return None

    hits = recommended_ids & relevant_ids
    precision = len(hits) / len(recommended_ids) if recommended_ids else 0.0
    recall = len(hits) / len(relevant_ids) if relevant_ids else 0.0

    return precision, recall


def compute_f1_score(precision: float, recall: float) -> float:
    """
    Compute harmonic mean (F1 Score) of Precision and Recall.
    """
    if precision + recall == 0.0:
        return 0.0
    return 2.0 * (precision * recall) / (precision + recall)


def compute_coverage(
    recommend_func: Callable[[int, int], pd.DataFrame],
    get_movie_id_func: Callable[[str], Optional[int]],
    users: List[int],
    total_catalog_size: int,
    k: int = 10
) -> float:
    """
    Catalog Coverage@K: Proportion of total catalog items recommended across users.
    """
    recommended_all = set()
    for user_id in users:
        recs = recommend_func(user_id, k)
        if not recs.empty and "Movie" in recs.columns:
            for title in recs["Movie"]:
                mid = get_movie_id_func(title)
                if mid is not None:
                    recommended_all.add(mid)

    if total_catalog_size <= 0:
        return 0.0
    return len(recommended_all) / total_catalog_size


def compute_novelty(
    recommend_func: Callable[[int, int], pd.DataFrame],
    get_movie_id_func: Callable[[str], Optional[int]],
    users: List[int],
    ratings_clean: Optional[pd.DataFrame],
    k: int = 10
) -> float:
    """
    Novelty@K: Average self-information -log2(p(i)) of recommended items.
    """
    if ratings_clean is None or ratings_clean.empty:
        return 0.0

    popularity = ratings_clean["MovieID"].value_counts()
    total_ratings = len(ratings_clean)

    novelty_scores = []
    for user_id in users:
        recs = recommend_func(user_id, k)
        if not recs.empty and "Movie" in recs.columns:
            for title in recs["Movie"]:
                mid = get_movie_id_func(title)
                count = popularity.get(mid, 1)
                p = count / total_ratings
                novelty_scores.append(-np.log2(p))

    return float(np.mean(novelty_scores)) if novelty_scores else 0.0


def compute_diversity(
    recommend_func: Callable[[int, int], pd.DataFrame],
    get_movie_id_func: Callable[[str], Optional[int]],
    movieid_to_contentidx: Dict[int, int],
    content_cosine_sim: np.ndarray,
    users: List[int],
    k: int = 10
) -> float:
    """
    Intra-List Diversity (ILD) at K: Average pairwise cosine distance (1 - similarity)
    between items in each recommendation list.
    """
    diversity_scores = []
    for user_id in users:
        recs = recommend_func(user_id, k)
        if recs.empty or "Movie" not in recs.columns:
            continue

        c_indices = []
        for title in recs["Movie"]:
            mid = get_movie_id_func(title)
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

    return float(np.mean(diversity_scores)) if diversity_scores else 0.0


def compute_average_latency(
    recommend_func: Callable[[int, int], pd.DataFrame],
    users: List[int],
    k: int = 10,
    num_trials: int = 30
) -> float:
    """
    Measure average recommendation latency in milliseconds.
    """
    sample_users = users[:num_trials]
    if not sample_users:
        return 0.0

    latencies = []
    for user_id in sample_users:
        t0 = time.perf_counter()
        _ = recommend_func(user_id, k)
        t1 = time.perf_counter()
        latencies.append((t1 - t0) * 1000.0)

    return float(np.mean(latencies))
