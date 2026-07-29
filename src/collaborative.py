"""
Collaborative Filtering recommender functions.
"""

from typing import Optional
import pandas as pd


def get_collaborative_recommendations(
    user_id: int,
    predicted_df: pd.DataFrame,
    movie_id_to_title: dict,
    ratings_clean: Optional[pd.DataFrame] = None,
    top_n: int = 20,
    exclude_seen: bool = True
) -> pd.DataFrame:
    """
    Return top-N collaborative filtering recommendations for an existing user.
    """
    if user_id not in predicted_df.index:
        return pd.DataFrame(columns=["movie_id", "title", "collaborative_score"])

    user_predictions = predicted_df.loc[user_id]

    if exclude_seen and ratings_clean is not None:
        seen_movie_ids = set(
            ratings_clean.loc[ratings_clean["UserID"] == user_id, "MovieID"]
        )
        user_predictions = user_predictions.drop(labels=seen_movie_ids, errors="ignore")

    top = user_predictions.sort_values(ascending=False).head(top_n)

    rows = [
        {
            "movie_id": int(movie_id),
            "title": movie_id_to_title.get(movie_id, f"Unknown Movie ({movie_id})"),
            "collaborative_score": float(score),
        }
        for movie_id, score in top.items()
    ]

    return pd.DataFrame(rows)
