import logging
import sys
import json
from typing import Any, Dict

class StructuredFormatter(logging.Formatter):
    """
    Custom logging formatter that outputs logs as structured JSON strings,
    making it ideal for Kubernetes aggregation tools (Fluentd, Elasticsearch, etc.).
    """
    def format(self, record: logging.LogRecord) -> str:
        log_data: Dict[str, Any] = {
            "timestamp": self.formatTime(record, "%Y-%m-%dT%H:%M:%SZ"),
            "level": record.levelname,
            "message": record.getMessage(),
            "logger": record.name,
            "filename": record.filename,
            "lineno": record.lineno,
        }
        
        # Format exception information if available
        if record.exc_info:
            log_data["exception"] = self.formatException(record.exc_info)
            
        # Extract custom fields passed via the 'extra' keyword argument
        standard_attrs = {
            'args', 'asctime', 'created', 'exc_info', 'exc_text', 'filename',
            'funcName', 'levelname', 'levelno', 'lineno', 'module',
            'msecs', 'message', 'msg', 'name', 'pathname', 'process',
            'processName', 'relativeCreated', 'stack_info', 'thread', 'threadName'
        }
        for key, value in record.__dict__.items():
            if key not in standard_attrs:
                log_data[key] = value

        return json.dumps(log_data)

def setup_logging(environment: str = "development") -> None:
    """
    Sets up the logging configuration. Production environments will use
    Structured JSON formatting, while other environments use human-readable console output.
    """
    root_logger = logging.getLogger()
    if root_logger.handlers:
        # Logger is already configured
        return

    handler = logging.StreamHandler(sys.stdout)
    
    if environment.lower() == "production":
        handler.setFormatter(StructuredFormatter())
    else:
        # Clean, color-friendly format for local terminal development
        formatter = logging.Formatter(
            fmt="%(asctime)s | %(levelname)-7s | %(name)s:%(lineno)d | %(message)s",
            datefmt="%H:%M:%S"
        )
        handler.setFormatter(formatter)
        
    root_logger.addHandler(handler)
    root_logger.setLevel(logging.INFO)

    # Mute third party warnings and chatty loggers
    logging.getLogger("uvicorn.access").setLevel(logging.WARNING)
    logging.getLogger("google").setLevel(logging.WARNING)
    logging.getLogger("urllib3").setLevel(logging.WARNING)
