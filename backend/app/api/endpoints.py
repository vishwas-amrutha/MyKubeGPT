from fastapi import APIRouter, HTTPException
from groq import RateLimitError, APIStatusError, APIConnectionError
from app.models.chat import ChatRequest, ChatResponse
from app.services.groq import GroqService

health_router = APIRouter()
chat_router = APIRouter()

# Instantiate Groq service (singleton)
groq_service = GroqService()

@health_router.get("/health", tags=["Health"])
async def health_check() -> dict:
    """
    Kubernetes readiness/liveness probe health check endpoint.
    Verifies that the server is operational and status is healthy.
    """
    return {
        "status": "healthy",
        "groq_configured": bool(groq_service.api_key and not groq_service.api_key.startswith("gsk_your_groq"))
    }

@chat_router.post("/chat", response_model=ChatResponse, tags=["Chat"])
async def chat(request: ChatRequest) -> ChatResponse:
    """
    API endpoint to interact with Groq. Accepts a chat prompt, runs
    generative inference, and returns the generated text.
    """
    try:
        response_text = await groq_service.generate_response(request.prompt)
        return ChatResponse(response=response_text)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except RateLimitError as re:
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. You have sent too many requests to Groq in a short period. Please wait a minute and try again."
        )
    except APIStatusError as ae:
        # Specialize authentication error cases
        status = ae.status_code
        msg = ae.message
        if status == 401:
            msg = "API key is invalid or unauthorized. Please verify your GROQ_API_KEY in your .env configuration."
        raise HTTPException(
            status_code=status,
            detail=msg
        )
    except APIConnectionError as ce:
        raise HTTPException(
            status_code=503,
            detail="Could not reach Groq servers. Please check your internet connection and try again."
        )
    except Exception as e:
        # Avoid exposing detailed API/SDK internals to the client in production
        raise HTTPException(
            status_code=500,
            detail="Failed to generate response. Please check your backend logs or Groq API key configuration."
        )
