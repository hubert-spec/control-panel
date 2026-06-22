from __future__ import annotations

import logging
import sys

from rich.console import Console
from rich.logging import RichHandler


_console = Console(stderr=True)


def setup_logger(level: str = "INFO") -> logging.Logger:
    """Configure and return the application logger with Rich formatting."""
    logger = logging.getLogger("controlpanel")
    logger.setLevel(getattr(logging, level.upper(), logging.INFO))

    # Remove existing handlers to avoid duplicates on re-init
    logger.handlers.clear()

    handler = RichHandler(
        console=_console,
        show_time=True,
        show_path=False,
        markup=True,
        rich_tracebacks=True,
        tracebacks_show_locals=False,
    )
    handler.setLevel(getattr(logging, level.upper(), logging.INFO))

    fmt = logging.Formatter("%(message)s", datefmt="[%X]")
    handler.setFormatter(fmt)

    logger.addHandler(handler)
    return logger


# Singleton logger -- callers do `from app.utils.logger import log`
log: logging.Logger = setup_logger("INFO")
