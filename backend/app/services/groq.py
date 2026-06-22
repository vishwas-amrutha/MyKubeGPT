import logging
from groq import AsyncGroq
from app.core.config import settings

logger = logging.getLogger(__name__)

class GroqService:
    """
    Service layer interacting with the Groq API.
    Handles client configuration, model selection, and prompt response generation.
    """
    def __init__(self) -> None:
        self.api_key = settings.GROQ_API_KEY
        self.model_name = settings.GROQ_MODEL
        
        # Initialize if api key exists and is not a placeholder
        if self.api_key and not self.api_key.startswith("gsk_your_groq_api_key"):
            self.client = AsyncGroq(api_key=self.api_key)
            logger.info("Groq API configured successfully with model: %s", self.model_name)
        else:
            self.client = None
            logger.warning(
                "GROQ_API_KEY environment variable is not set or is a placeholder. "
                "Inference requests will fail until configured."
            )

    async def generate_response(self, prompt: str) -> str:
        """
        Sends a prompt to the Groq API and returns the text response.
        Uses AsyncGroq client to execute requests asynchronously.
        """
        if not self.api_key or not self.client:
            raise ValueError("GROQ_API_KEY is not configured in backend settings.")

        try:
            logger.info("Sending chat completion request to Groq model: %s", self.model_name)
            completion = await self.client.chat.completions.create(
                model=self.model_name,
                messages=[
                    {"role": "user", "content": prompt}
                ]
            )
            
            response_text = completion.choices[0].message.content
            if not response_text:
                logger.error("Groq API returned an empty response.")
                raise ValueError("Received empty response from Groq API.")
                
            return response_text
            
        except Exception as e:
            logger.error("Failed to generate response from Groq API: %s", str(e), exc_info=True)
            raise e
