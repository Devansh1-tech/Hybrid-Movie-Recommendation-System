"""
Content-Based Filtering recommender functions.
"""

from typing import Union, Dict, Any, Optional
import numpy as np
import pandas as pd
from .utils import normalize_title, extract_year


def get_content_recommendations(
    seed: Union[str, int],
    content_cosine_sim: np.ndarray,
    movieid_to_contentidx: Dict[int, int],
    contentidx_to_movieid: Dict[int, int],
    movie_id_to_title: Dict[int, str],
    title_to_movie_id: Dict[str, int],
    content_title_mapping: Dict[str, int],
    top_n: int = 20
) -> pd.DataFrame:
    """
    Return content-based similar movies for a single seed movie.
    """
    movie_id: Optional[int] = None
    if isinstance(seed, int):
        movie_id = seed
    else:
        if seed in title_to_movie_id:
            movie_id = title_to_movie_id[seed]
        else:
            norm = normalize_title(seed)
            if norm in content_title_mapping:
                c_idx = content_title_mapping[norm]
                movie_id = contentidx_to_movieid.get(c_idx)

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
            "title": movie_id_to_title.get(target_movie_id, f"Unknown Movie ({target_movie_id})"),
            "content_score": float(similarity_row[idx]),
        })

    return pd.DataFrame(rows)
