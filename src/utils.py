"""
Utility functions for movie title normalization, ID bridging, and metadata lookups.
"""

import re
import difflib
from typing import Dict, List, Tuple, Optional, Any
import numpy as np
import pandas as pd


def extract_year(title: Optional[str]) -> Optional[int]:
    """
    Extract a trailing 4-digit release year from a movie title string.
    Example: 'Toy Story (1995)' -> 1995
    """
    if pd.isna(title) or not title:
        return None
    match = re.search(r"\((\d{4})\)\s*$", str(title))
    return int(match.group(1)) if match else None


def normalize_title(title: Optional[str]) -> str:
    """
    Normalize a movie title so MovieLens and TMDB titles match canonically.
    
    Steps:
    1. Lowercase and strip whitespace.
    2. Remove trailing year tags, e.g. '(1995)'.
    3. Move trailing articles (', the', ', a', ', an') to the front.
    4. Strip punctuation and special characters.
    5. Collapse whitespace.
    """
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


def build_id_bridge(
    collaborative_model: Dict[str, Any],
    content_model: Dict[str, Any]
) -> Tuple[Dict[int, int], Dict[int, int], List[int]]:
    """
    Build bidirectional mapping between MovieLens MovieIDs and TMDB content indices.
    
    Returns:
    - movieid_to_contentidx: dict[MovieID, content_index]
    - contentidx_to_movieid: dict[content_index, MovieID]
    - unmatched_ids: list of MovieIDs that could not be matched
    """
    movie_id_to_title = collaborative_model["movie_id_to_title"]
    pair_lookup = content_model["movie_mapping"]      # (norm_title, year) -> idx
    title_lookup = content_model["title_mapping"]     # norm_title -> idx
    all_content_titles = list(title_lookup.keys())

    movieid_to_contentidx: Dict[int, int] = {}
    unmatched_ids: List[int] = []

    for movie_id, raw_title in movie_id_to_title.items():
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

    contentidx_to_movieid: Dict[int, int] = {}
    for movie_id, content_idx in movieid_to_contentidx.items():
        contentidx_to_movieid.setdefault(content_idx, movie_id)

    return movieid_to_contentidx, contentidx_to_movieid, unmatched_ids


def resolve_movie_id(
    title: str,
    title_to_movie_id: Dict[str, int],
    movie_id_to_title: Dict[int, str],
    content_title_mapping: Dict[str, int],
    contentidx_to_movieid: Dict[int, int]
) -> Optional[int]:
    """
    Resolve a free-text movie title to a MovieLens MovieID.
    """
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


def get_movie_metadata_dict(
    movie_id: int,
    movie_id_to_title: Dict[int, str],
    movieid_to_contentidx: Dict[int, int],
    content_movie_metadata: pd.DataFrame,
    movies_clean: Optional[pd.DataFrame] = None
) -> Dict[str, Any]:
    """
    Assemble metadata dictionary (movie_id, title, genre, rating) for a MovieID.
    """
    title = movie_id_to_title.get(movie_id, f"Unknown Movie ({movie_id})")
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
