"""
Production-grade Recommendation Engine module for the FastAPI backend.
"""

import pickle
import json
import re
import difflib
from typing import List, Dict, Any, Optional, Union
import numpy as np
import pandas as pd

from backend.model_downloader import ensure_models_exist
from .config import settings
from .utils import logger


class HybridRecommendationEngine:
    """
    Stateful Recommendation Engine powering the FastAPI endpoints.
    Encapsulates SVD Collaborative Filtering, TF-IDF Content Similarity,
    and hybrid scoring logic.
    """
    def __init__(self):
        self.models_loaded = False
        self.movies_loaded_count = 0
        self.collaborative_model: Dict[str, Any] = {}
        self.content_model: Dict[str, Any] = {}
        self.master_df: pd.DataFrame = pd.DataFrame()
        self.movieid_to_contentidx: Dict[int, int] = {}
        self.contentidx_to_movieid: Dict[int, int] = {}
        self.load_models()

    def load_models(self) -> None:

        ensure_models_exist()
        
        try:
            logger.info(f"Loading collaborative model from {settings.COLLAB_MODEL_PATH}")
            with open(settings.COLLAB_MODEL_PATH, "rb") as f:
                self.collaborative_model = pickle.load(f)

            logger.info(f"Loading content model from {settings.CONTENT_MODEL_PATH}")
            with open(settings.CONTENT_MODEL_PATH, "rb") as f:
                self.content_model = pickle.load(f)

            self.predicted_df = self.collaborative_model["predicted_df"]
            self.movie_id_to_title = self.collaborative_model["movie_id_to_title"]
            self.title_to_movie_id = self.collaborative_model["title_to_movie_id"]

            self.tfidf_matrix = self.content_model["tfidf_matrix"]
            self.cosine_sim = self.content_model["cosine_similarity"]
            self.pair_lookup = self.content_model["movie_mapping"]
            self.title_lookup = self.content_model["title_mapping"]
            self.index_to_movie = self.content_model["index_to_movie"]
            self.movie_metadata = self.content_model["movie_metadata"]

            self._build_id_bridge()
            self._load_or_build_master_df()

            self.models_loaded = True
            self.movies_loaded_count = len(self.master_df)
            logger.info("All recommendation engine models successfully loaded into memory.")

        except Exception as e:
            logger.error(f"Failed to load recommendation models: {str(e)}", exc_info=True)
            self.models_loaded = False

    def _extract_year(self, title: Optional[str]) -> Optional[int]:
        if pd.isna(title) or not title:
            return None
        match = re.search(r"\((\d{4})\)\s*$", str(title))
        return int(match.group(1)) if match else None

    def normalize_title(self, title: Optional[str]) -> str:
        if pd.isna(title) or not title:
            return ""
        text = str(title).lower().strip()
        text = re.sub(r"\(\d{4}\)\s*$", "", text).strip()
        article_match = re.match(r"^(.*),\s*(the|a|an)$", text)
        if article_match:
            text = f"{article_match.group(2)} {article_match.group(1)}".strip()
        text = re.sub(r"[^a-z0-9 ]", " ", text)
        text = re.sub(r"\s+", " ", text).strip()
        return text

    def _build_id_bridge(self) -> None:
        all_content_titles = list(self.title_lookup.keys())
        self.movieid_to_contentidx = {}

        for movie_id, raw_title in self.movie_id_to_title.items():
            year = self._extract_year(raw_title)
            norm = self.normalize_title(raw_title)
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

    def _load_or_build_master_df(self) -> None:
        if settings.MASTER_MOVIES_PATH.exists():
            self.master_df = pd.read_csv(settings.MASTER_MOVIES_PATH)
        else:
            records = []
            for movie_id, raw_title in self.movie_id_to_title.items():
                meta = self.get_movie_metadata(movie_id)
                records.append({
                    "movie_id": movie_id,
                    "title": meta["title"],
                    "genre": meta["genre"],
                    "rating": meta["rating"],
                    "norm_title": self.normalize_title(meta["title"])
                })
            self.master_df = pd.DataFrame(records)

    def resolve_movie_id(self, query: Union[str, int]) -> Optional[int]:
        if isinstance(query, int):
            return query if query in self.movie_id_to_title else None

        if query in self.title_to_movie_id:
            return self.title_to_movie_id[query]

        norm = self.normalize_title(query)
        if "norm_title" in self.master_df.columns:
            matches = self.master_df.loc[self.master_df["norm_title"] == norm]
            if not matches.empty:
                return int(matches.iloc[0]["movie_id"])

        if norm in self.title_lookup:
            c_idx = self.title_lookup[norm]
            return self.contentidx_to_movieid.get(c_idx)

        all_titles = self.master_df["norm_title"].tolist() if "norm_title" in self.master_df.columns else []
        close = difflib.get_close_matches(norm, all_titles, n=1, cutoff=0.80)
        if close:
            match_row = self.master_df.loc[self.master_df["norm_title"] == close[0]]
            if not match_row.empty:
                return int(match_row.iloc[0]["movie_id"])

        return None

    def get_movie_metadata(self, movie_id: int) -> Dict[str, Any]:
        title = self.movie_id_to_title.get(movie_id, f"Unknown Movie ({movie_id})")
        genre = "Unknown"
        rating = None

        if not self.master_df.empty and "movie_id" in self.master_df.columns:
            row = self.master_df.loc[self.master_df["movie_id"] == movie_id]
            if not row.empty:
                genre = str(row.iloc[0]["genre"])
                r_val = row.iloc[0]["rating"]
                if pd.notna(r_val):
                    rating = float(r_val)

        c_idx = self.movieid_to_contentidx.get(movie_id)
        if c_idx is not None and c_idx in self.movie_metadata.index:
            meta_row = self.movie_metadata.loc[c_idx]
            if genre == "Unknown" and "genres_clean" in meta_row.index:
                cand = meta_row["genres_clean"]
                if pd.notna(cand):
                    genre = str(cand)
            if rating is None and "vote_average" in meta_row.index and pd.notna(meta_row["vote_average"]):
                rating = float(meta_row["vote_average"])

        return {"movie_id": movie_id, "title": title, "genre": genre, "rating": rating}

    def get_collaborative_recs(self, user_id: int, top_n: int = 50) -> pd.DataFrame:
        if user_id not in self.predicted_df.index:
            return pd.DataFrame(columns=["movie_id", "collaborative_score"])
        user_preds = self.predicted_df.loc[user_id]
        top = user_preds.sort_values(ascending=False).head(top_n)
        return pd.DataFrame([{"movie_id": int(mid), "collaborative_score": float(sc)} for mid, sc in top.items()])

    def get_content_recs(self, seed: Union[str, int], top_n: int = 15) -> pd.DataFrame:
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

    def recommend_existing_user(
        self,
        user_id: int,
        top_n: int = settings.DEFAULT_TOP_N,
        collab_weight: float = settings.DEFAULT_COLLAB_WEIGHT,
        content_weight: float = settings.DEFAULT_CONTENT_WEIGHT
    ) -> List[Dict[str, Any]]:
        collab_df = self.get_collaborative_recs(user_id, top_n=settings.COLLAB_CANDIDATE_POOL)
        collab_scores = dict(zip(collab_df["movie_id"], collab_df["collaborative_score"])) if not collab_df.empty else {}

        # Content seed expansion using top predicted movies for user
        seed_mids = list(collab_scores.keys())[:settings.MAX_SEED_MOVIES]

        content_scores: Dict[int, float] = {}
        for seed in seed_mids:
            c_df = self.get_content_recs(seed, top_n=settings.CONTENT_PER_SEED)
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

    def recommend_new_user(
        self,
        favorite_movies: List[Union[str, int]],
        top_n: int = settings.DEFAULT_TOP_N
    ) -> List[Dict[str, Any]]:
        seed_mids = []
        for fav in favorite_movies:
            mid = self.resolve_movie_id(fav)
            if mid is not None:
                seed_mids.append(mid)

        content_scores: Dict[int, float] = {}
        for seed in seed_mids:
            c_df = self.get_content_recs(seed, top_n=settings.CONTENT_PER_SEED)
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

    def search_movies(self, query: str, limit: int = 10) -> List[Dict[str, Any]]:
        norm = self.normalize_title(query)
        if "norm_title" not in self.master_df.columns:
            self.master_df["norm_title"] = self.master_df["title"].apply(self.normalize_title)

        matches = self.master_df[self.master_df["norm_title"].str.contains(norm, na=False)]
        if matches.empty:
            close = difflib.get_close_matches(norm, self.master_df["norm_title"].tolist(), n=limit, cutoff=0.6)
            matches = self.master_df[self.master_df["norm_title"].isin(close)]

        results = []
        for _, row in matches.head(limit).iterrows():
            results.append({
                "movie_id": int(row["movie_id"]),
                "title": str(row["title"]),
                "genre": str(row["genre"]),
                "rating": float(row["rating"]) if pd.notna(row["rating"]) else None
            })
        return results

    def list_movies(self, page: int = 1, limit: int = 20) -> Dict[str, Any]:
        total = len(self.master_df)
        start = (page - 1) * limit
        end = start + limit
        sub = self.master_df.iloc[start:end]

        movies = []
        for _, row in sub.iterrows():
            movies.append({
                "movie_id": int(row["movie_id"]),
                "title": str(row["title"]),
                "genre": str(row["genre"]),
                "rating": float(row["rating"]) if pd.notna(row["rating"]) else None
            })

        return {
            "total_movies": total,
            "page": page,
            "limit": limit,
            "movies": movies
        }


# Singleton engine instance for the application
engine = HybridRecommendationEngine()
