"""
Hybrid Movie Recommendation Engine logic.
"""

from typing import List, Optional, Union, Dict, Any
import numpy as np
import pandas as pd

from .utils import (
    normalize_title,
    get_movie_metadata_dict,
    resolve_movie_id
)
from .collaborative import get_collaborative_recommendations
from .content import get_content_recommendations


COLLAB_WEIGHT_DEFAULT = 0.70
CONTENT_WEIGHT_DEFAULT = 0.30
TOP_N_DEFAULT = 10
COLLAB_CANDIDATE_POOL_DEFAULT = 50
CONTENT_PER_SEED_DEFAULT = 15
MAX_SEED_MOVIES_DEFAULT = 5


def build_candidate_pool(
    user_id: Optional[int] = None,
    favorite_movies: Optional[List[Union[str, int]]] = None,
    predicted_df: Optional[pd.DataFrame] = None,
    content_cosine_sim: Optional[np.ndarray] = None,
    movieid_to_contentidx: Optional[Dict[int, int]] = None,
    contentidx_to_movieid: Optional[Dict[int, int]] = None,
    movie_id_to_title: Optional[Dict[int, str]] = None,
    title_to_movie_id: Optional[Dict[str, int]] = None,
    content_title_mapping: Optional[Dict[str, int]] = None,
    ratings_clean: Optional[pd.DataFrame] = None,
    collab_top_n: int = COLLAB_CANDIDATE_POOL_DEFAULT,
    content_per_seed: int = CONTENT_PER_SEED_DEFAULT,
    max_seed_movies: int = MAX_SEED_MOVIES_DEFAULT
) -> pd.DataFrame:
    """
    Assemble candidate pool of MovieIDs with collaborative and content scores.
    """
    collab_scores: Dict[int, float] = {}
    content_scores: Dict[int, float] = {}
    seed_movie_ids: List[int] = []

    # Collaborative side
    if user_id is not None and predicted_df is not None and movie_id_to_title is not None:
        collab_df = get_collaborative_recommendations(
            user_id=user_id,
            predicted_df=predicted_df,
            movie_id_to_title=movie_id_to_title,
            ratings_clean=ratings_clean,
            top_n=collab_top_n,
            exclude_seen=True
        )
        for _, row in collab_df.iterrows():
            collab_scores[int(row["movie_id"])] = float(row["collaborative_score"])

    # Seed movies for content expansion
    if favorite_movies is not None:
        for fav in favorite_movies:
            mid = fav if isinstance(fav, int) else resolve_movie_id(
                fav, title_to_movie_id or {}, movie_id_to_title or {},
                content_title_mapping or {}, contentidx_to_movieid or {}
            )
            if mid is not None:
                seed_movie_ids.append(mid)

    elif user_id is not None and ratings_clean is not None:
        user_ratings = ratings_clean.loc[ratings_clean["UserID"] == user_id]
        if not user_ratings.empty:
            top_rated = user_ratings.sort_values("Rating", ascending=False).head(max_seed_movies)["MovieID"].tolist()
            seed_movie_ids.extend(top_rated)

    # Content expansion
    if content_cosine_sim is not None and movieid_to_contentidx is not None and contentidx_to_movieid is not None:
        for seed in seed_movie_ids:
            sim_df = get_content_recommendations(
                seed=seed,
                content_cosine_sim=content_cosine_sim,
                movieid_to_contentidx=movieid_to_contentidx,
                contentidx_to_movieid=contentidx_to_movieid,
                movie_id_to_title=movie_id_to_title or {},
                title_to_movie_id=title_to_movie_id or {},
                content_title_mapping=content_title_mapping or {},
                top_n=content_per_seed
            )
            for _, row in sim_df.iterrows():
                mid = int(row["movie_id"])
                content_scores[mid] = max(content_scores.get(mid, 0.0), float(row["content_score"]))

    candidate_ids = (set(collab_scores) | set(content_scores)) - set(seed_movie_ids)
    if not candidate_ids:
        return pd.DataFrame(columns=["collaborative_score", "content_score"])

    pool = pd.DataFrame({"movie_id": list(candidate_ids)})
    pool["collaborative_score"] = pool["movie_id"].map(collab_scores)
    pool["content_score"] = pool["movie_id"].map(content_scores)
    return pool.set_index("movie_id")


def compute_hybrid_score(
    candidate_pool: pd.DataFrame,
    collab_weight: float = COLLAB_WEIGHT_DEFAULT,
    content_weight: float = CONTENT_WEIGHT_DEFAULT
) -> pd.DataFrame:
    """
    Compute blended hybrid score for rows in candidate pool.
    """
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

    df["hybrid_score"] = (
        collab_weight * df["collaborative_score_norm"]
        + content_weight * df["content_score"]
    )
    return df.sort_values("hybrid_score", ascending=False)


def build_explanation(row: pd.Series) -> str:
    """
    Generate natural language explanation for why a movie was recommended.
    """
    has_collab = pd.notna(row.get("collaborative_score"))
    has_content = row.get("content_score", 0.0) > 0

    if has_collab and has_content:
        return "Predicted highly by similar users and thematically close to movies you liked."
    if has_collab:
        return "Predicted highly by users with taste similar to yours."
    if has_content:
        return "Shares genre, cast or storyline elements with movies you liked."
    return "Included as a general candidate."
