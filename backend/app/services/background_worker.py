"""One-shot background removal worker.

Runs in a separate process so its model memory is freed after each photo.
Uses the u2net ONNX model directly with only ONNX Runtime, NumPy and Pillow.
"""

import io
import os
import sys
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps

MEAN = (0.485, 0.456, 0.406)
STD = (0.229, 0.224, 0.225)


def main() -> None:
    model_dir = Path(os.environ.get("U2NET_HOME", "~/.u2net")).expanduser()
    model_path = model_dir / "u2net.onnx"
    if not model_path.exists():
        raise RuntimeError(f"Background model not found at {model_path}")

    opts = ort.SessionOptions()
    # Keep the ONNX Runtime memory pool off and limit threads so the worker
    # stays fast and small under the server's 1 GB / 2 CPU limit.
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    opts.intra_op_num_threads = 2
    opts.inter_op_num_threads = 1
    opts.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
    session = ort.InferenceSession(
        str(model_path), sess_options=opts, providers=["CPUExecutionProvider"]
    )

    image_bytes = sys.stdin.buffer.read()
    img = ImageOps.exif_transpose(Image.open(io.BytesIO(image_bytes))).convert("RGB")

    # Same u2net input preparation as rembg.
    small = img.resize((320, 320), Image.Resampling.LANCZOS)
    pixels = np.array(small)
    ary = pixels / max(float(pixels.max()), 1e-6)
    tmp = np.zeros((320, 320, 3))
    for channel in range(3):
        tmp[:, :, channel] = (ary[:, :, channel] - MEAN[channel]) / STD[channel]
    tensor = np.expand_dims(tmp.transpose((2, 0, 1)), 0).astype(np.float32)

    pred = session.run(None, {session.get_inputs()[0].name: tensor})[0][:, 0, :, :]
    low, high = np.min(pred), np.max(pred)
    pred = (pred - low) / max(float(high - low), 1e-6)
    pred = np.squeeze(pred)
    mask = Image.fromarray((np.clip(pred, 0, 1) * 255).astype("uint8"), mode="L")
    mask = mask.resize(img.size, Image.Resampling.LANCZOS)

    empty = Image.new("RGBA", img.size, 0)
    cutout = Image.composite(img, empty, mask)
    out = io.BytesIO()
    cutout.save(out, "PNG")
    sys.stdout.buffer.write(out.getvalue())
    sys.stdout.buffer.flush()


if __name__ == "__main__":
    main()
