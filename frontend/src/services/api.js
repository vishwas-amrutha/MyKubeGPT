// Base URL for API configured dynamically via environment variables in Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Pings the backend health endpoint.
 * Useful for validating service connectivity and ready state.
 */
export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    if (!res.ok) {
      throw new Error(`Health endpoint returned status ${res.status}`);
    }
    return await res.json();
  } catch (error) {
    console.error('Backend is unreachable:', error);
    throw error;
  }
}

/**
 * Sends a user prompt to the backend chat API.
 * @param {string} prompt - The prompt to submit for inference.
 * @returns {Promise<{response: string}>} The API output payload containing the response string.
 */
export async function sendChatMessage(prompt) {
  try {
    const res = await fetch(`${API_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!res.ok) {
      let errorMsg = `Server error (Status: ${res.status})`;
      try {
        const errDetail = await res.json();
        if (errDetail && errDetail.detail) {
          errorMsg = errDetail.detail;
        }
      } catch (e) {
        // Fallback to generic status error if parsing fails
      }
      throw new Error(errorMsg);
    }

    return await res.json();
  } catch (error) {
    console.error('Chat API request failure:', error);
    // Standardize error message for clean presentation to the user
    if (error.message && error.message.includes('Failed to fetch')) {
      throw new Error('Could not connect to the backend server. Make sure it is running.');
    }
    throw error;
  }
}
