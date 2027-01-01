"""Download the u2net background removal model for the worker process."""

import hashlib
import os
from pathlib import Path

import httpx

URL = "https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net.onnx"
MD5 = "60024c5c889badc19c04ad937298a77b"


def md5_file(path: Path) -> str:
    digest = hashlib.md5()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> None:
    model_dir = Path(os.environ.get("U2NET_HOME", "~/.u2net")).expanduser()
    model_path = model_dir / "u2net.onnx"
    if model_path.exists() and md5_file(model_path) == MD5:
        print(f"u2net model already present at {model_path}")
        return
    model_dir.mkdir(parents=True, exist_ok=True)
    part_path = model_path.with_suffix(".onnx.part")
    print(f"Downloading u2net model to {model_path}")
    with httpx.stream("GET", URL, follow_redirects=True, timeout=120) as response:
        response.raise_for_status()
        with part_path.open("wb") as f:
            for chunk in response.iter_bytes(1024 * 1024):
                f.write(chunk)
    digest = md5_file(part_path)
    if digest != MD5:
        part_path.unlink(missing_ok=True)
        raise SystemExit(f"Bad u2net checksum: {digest}")
    part_path.replace(model_path)
    print("u2net model ready")


if __name__ == "__main__":
    main()
