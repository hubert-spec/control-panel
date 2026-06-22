from __future__ import annotations

import importlib
import importlib.util
import os
from pathlib import Path
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from fastapi import FastAPI

from app.utils.logger import log


def load_extensions(app: "FastAPI", extensions_dir: str) -> None:
    """Auto-discover and load Python extension files from *extensions_dir*.

    Each extension module must expose a ``register(app)`` function.
    Files whose names start with ``_`` are skipped.
    """
    ext_path = Path(extensions_dir).resolve()
    if not ext_path.is_dir():
        log.warning("Extensions directory does not exist: %s", ext_path)
        return

    for file in sorted(ext_path.glob("*.py")):
        if file.name.startswith("_"):
            continue

        module_name = f"ext_{file.stem}"
        try:
            spec = importlib.util.spec_from_file_location(module_name, file)
            if spec is None or spec.loader is None:
                log.warning("Could not load spec for extension: %s", file)
                continue

            module = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(module)  # type: ignore[union-attr]

            register_fn = getattr(module, "register", None)
            if register_fn is None:
                log.warning("Extension %s has no register(app) function, skipping.", file.name)
                continue

            register_fn(app)
            log.info("Loaded extension: %s", file.name)
        except Exception:
            log.exception("Failed to load extension: %s", file.name)
