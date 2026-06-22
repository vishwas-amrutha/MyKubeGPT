import time
import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import setup_logging
from app.api.endpoints import health_router, chat_router

# Initialize structured logging based on the environment (development vs production)
setup_logging(settings.ENVIRONMENT)
logger = logging.getLogger("app.main")

app = FastAPI(
    title="MyKubeGPT AI Inference Platform API",
    description="Stateless and production-ready FastAPI backend integrating Google Gemini API.",
    version="1.0.0",
    docs_url="/docs" if settings.ENVIRONMENT == "development" else None,
    redoc_url="/redoc" if settings.ENVIRONMENT == "development" else None,
)

# CORS configuration to allow cross-origin requests from React frontend
allowed_origins = settings.get_allowed_origins()
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def log_request_performance(request: Request, call_next):
    """
    Middleware to intercept all HTTP requests, compute response processing time,
    and output structured logs for observability.
    """
    start_time = time.perf_counter()
    method = request.method
    path = request.url.path
    client_host = request.client.host if request.client else "unknown"
    
    # Log incoming request event
    logger.info(
        "Request received: %s %s", method, path,
        extra={
            "http_method": method,
            "http_path": path,
            "client_ip": client_host
        }
    )
    
    try:
        response = await call_next(request)
        duration_ms = (time.perf_counter() - start_time) * 1000
        
        # Log successful execution metrics
        logger.info(
            "Request completed: %s %s with status %d (%.2fms)", 
            method, path, response.status_code, duration_ms,
            extra={
                "http_method": method,
                "http_path": path,
                "status_code": response.status_code,
                "duration_ms": round(duration_ms, 2)
            }
        )
        
        # Inject custom execution duration header
        response.headers["X-Response-Time-Ms"] = f"{duration_ms:.2f}"
        return response
        
    except Exception as exc:
        duration_ms = (time.perf_counter() - start_time) * 1000
        logger.error(
            "Request failed: %s %s (%.2fms)", method, path, duration_ms,
            exc_info=True,
            extra={
                "http_method": method,
                "http_path": path,
                "duration_ms": round(duration_ms, 2)
            }
        )
        raise exc

# Include health routes at root (so K8s probes hit /health directly)
app.include_router(health_router)

# Include API routes (prefix with /api)
app.include_router(chat_router, prefix="/api")

if __name__ == "__main__":
    import uvicorn
    # Start the server locally
    logger.info("Starting FastAPI application on port %d...", settings.PORT)
    uvicorn.run(
        "app.main:app", 
        host="0.0.0.0", 
        port=settings.PORT, 
        reload=(settings.ENVIRONMENT == "development")
    )
