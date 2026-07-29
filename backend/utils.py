"""
Logging configuration and helper utilities for the backend.
"""

import logging
import sys
from datetime import datetime


def setup_logger(name: str = "recommendation_backend") -> logging.Logger:
    """
    Configure and return a standard stream logger.
    """
    logger = logging.getLogger(name)
    if not logger.handlers:
        logger.setLevel(logging.INFO)
        handler = logging.StreamHandler(sys.stdout)
        formatter = logging.Formatter(
            "[%(asctime)s] %(levelname)s in %(module)s: %(message)s"
        )
        handler.setFormatter(formatter)
        logger.addHandler(handler)
    return logger


logger = setup_logger()


def get_current_timestamp() -> str:
    """
    Return current ISO 8601 formatted timestamp string.
    """
    return datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
