from pathlib import Path
import gdown

from backend.download_config import MODEL_FILES


def ensure_models_exist():
    """
    Download missing model files from Google Drive.
    """

    print("=" * 60)
    print("Checking required model files...")
    print("=" * 60)

    for filepath, info in MODEL_FILES.items():

        path = Path(filepath)

        if path.exists():
            print(f"[OK] {path.name} already exists")
            continue

        print(f"\nDownloading {path.name}...")

        path.parent.mkdir(parents=True, exist_ok=True)

        gdown.download(
            id=info["id"],
            output=str(path),
            quiet=False
        )

        if not path.exists():
            raise RuntimeError(f"Failed to download {path.name}")

        print(f"[OK] Downloaded {path.name}")

    print("\nAll model files are ready.")