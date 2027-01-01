"""One-shot background removal worker.

Runs in a separate process so its model memory is freed after each photo.
"""

import sys

import onnxruntime as ort
from rembg import remove
from rembg.sessions.u2net import U2netSession


def main() -> None:
    image_bytes = sys.stdin.buffer.read()
    opts = ort.SessionOptions()
    # Keep the ONNX Runtime memory pool off so the worker stays under the
    # server's 1 GB limit while it loads and runs the model.
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    session = U2netSession("u2net", opts)
    result = remove(image_bytes, session=session)
    sys.stdout.buffer.write(result)
    sys.stdout.buffer.flush()


if __name__ == "__main__":
    main()
