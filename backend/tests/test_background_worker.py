import io
import os
import subprocess
from pathlib import Path

import pytest
from PIL import Image

from app.services import image_service

MODEL_PATH = Path(os.environ.get("U2NET_HOME", "~/.u2net")).expanduser() / "u2net.onnx"


def make_test_jpeg() -> bytes:
    image = Image.new("RGB", (200, 240), (255, 255, 255))
    for x in range(70, 130):
        for y in range(80, 200):
            image.putpixel((x, y), (190, 90, 40))
    buf = io.BytesIO()
    image.save(buf, format="JPEG", quality=85)
    return buf.getvalue()


def test_background_worker_returns_cutout_png():
    if not MODEL_PATH.exists():
        pytest.skip(f"u2net model not found at {MODEL_PATH}")
    result = image_service._remove_background(make_test_jpeg())
    cutout = Image.open(io.BytesIO(result))
    assert cutout.format == "PNG"
    assert cutout.mode == "RGBA"
    assert cutout.size == (200, 240)
    assert cutout.getchannel("A").getextrema()[1] > 0


def test_background_worker_fails_fast_with_missing_model(tmp_path):
    old_home = os.environ.get("U2NET_HOME")
    os.environ["U2NET_HOME"] = str(tmp_path)
    try:
        with pytest.raises(RuntimeError, match=r"Background removal failed \(exit code 1\)\."):
            image_service._remove_background(b"not-an-image")
    finally:
        if old_home is None:
            os.environ.pop("U2NET_HOME", None)
        else:
            os.environ["U2NET_HOME"] = old_home


def test_remove_background_reports_worker_crash(monkeypatch):
    def fake_run(*args, **kwargs):
        return subprocess.CompletedProcess(args[0], 1, b"")

    monkeypatch.setattr(image_service.subprocess, "run", fake_run)
    with pytest.raises(RuntimeError, match=r"Background removal failed \(exit code 1\)\."):
        image_service._remove_background(b"image")


def test_remove_background_times_out_on_hung_worker(monkeypatch):
    seen = {}

    def fake_run(*args, **kwargs):
        seen["timeout"] = kwargs.get("timeout")
        raise subprocess.TimeoutExpired(args[0], kwargs.get("timeout", 0))

    monkeypatch.setattr(image_service.subprocess, "run", fake_run)
    with pytest.raises(RuntimeError, match=r"Background removal timed out\."):
        image_service._remove_background(b"image")
    assert seen["timeout"] == 60
