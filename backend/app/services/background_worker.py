"""One-shot background removal worker.

Runs in a separate process so its model memory is freed after each photo.
"""

import os
import sys
import time
from pathlib import Path


def _log(message: str) -> None:
    print(f"[bg-worker] {message}", file=sys.stderr, flush=True)


_log("module import start")
import onnxruntime as ort  # noqa: E402

_log("onnxruntime imported")
from rembg import remove  # noqa: E402
from rembg.sessions.u2net import U2netSession  # noqa: E402

_log("rembg imported")


def main() -> None:
    start = time.time()
    model_dir = Path(os.environ.get("U2NET_HOME", "~/.u2net")).expanduser()
    model_file = model_dir / "u2net.onnx"
    _log(f"start; model={model_file} exists={model_file.exists()}")
    image_bytes = sys.stdin.buffer.read()
    _log(f"read {len(image_bytes)} bytes at {time.time() - start:.1f}s")

    opts = ort.SessionOptions()
    # Keep the ONNX Runtime memory pool off and limit threads so the worker
    # stays fast and small under the server's 1 GB / 2 CPU limit.
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    opts.intra_op_num_threads = 2
    opts.inter_op_num_threads = 1
    opts.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL
    session = U2netSession("u2net", opts)
    _log(f"session ready at {time.time() - start:.1f}s")

    result = remove(image_bytes, session=session)
    _log(f"removed at {time.time() - start:.1f}s; output {len(result)} bytes")
    sys.stdout.buffer.write(result)
    sys.stdout.buffer.flush()


if __name__ == "__main__":
    main()
