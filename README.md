# MyKubeGPT - AI Inference Platform

MyKubeGPT is a production-ready, ChatGPT-style AI Inference Platform. It features a modern, responsive React (Vite) frontend and a stateless FastAPI backend that communicates with Groq's Cloud API. 

This platform is designed to be lightweight, responsive, and completely ready for custom deployment configurations.

---

## Architecture

```
[ Frontend: React + Vite ] (Port 5173)
           ↓
[ Backend: FastAPI ] (Port 8000)
           ↓
[ Groq Cloud API ] (llama-3.1-8b-instant)
```

---

## Key Features

- **ChatGPT-Style UX**: Sleek glassmorphism design system built with custom CSS, dark mode, code block highlighting, markdown tables, lists, and auto-growing inputs.
- **Session-Only Chat History**: Session storage-backed sidebar that retains chat histories within active browser tabs.
- **Stateless Backend**: Prepared for custom multi-node scaling environments.
- **Structured Observability**: Built-in request-response performance timings and structured JSON logging.
- **Kubernetes Readiness**: Dedicated `/health` checks for liveness/readiness probes.

---

## Directory Structure

```
project-root/
├── frontend/
│   ├── src/
│   │   ├── components/      # UI Blocks (Sidebar, ChatArea, MessageItem, MessageInput)
│   │   ├── services/        # Fetch API Services
│   │   ├── App.jsx          # Application State Orchestrator
│   │   ├── main.jsx         # React mounting entry point
│   │   └── index.css        # Core custom HSL dark design system
│   ├── index.html           # Document Template with Google Fonts (Inter)
│   ├── package.json         # React NPM dependencies (lucide-react, react-markdown)
│   └── vite.config.js       # Vite server configuration
│
├── backend/
│   ├── app/
│   │   ├── api/             # API Endpoints (/health, /api/chat)
│   │   ├── core/            # Config parsing & structured logging definitions
│   │   ├── models/          # Pydantic schemas (ChatRequest, ChatResponse)
│   │   ├── services/        # Groq client wrapper
│   │   └── main.py          # FastAPI startup and timing middlewares
│   ├── requirements.txt     # Python dependencies
│   └── .env.example         # Template settings configuration
│
└── README.md                # Setup and documentation instructions
```

---

## Setup & Running Locally

### Pre-requisites
- **Python**: version 3.10 or higher
- **NodeJS**: version 20 or higher
- **Groq API Key**: Obtain a key from the [Groq Console](https://console.groq.com/)

---

### Step 1: Run the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create your `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
3. Open the `.env` file and insert your API key:
   ```env
   GROQ_API_KEY=gsk_...your_groq_api_key...
   ```
4. Create a python virtual environment and activate it:
   ```bash
   python -m venv venv
   # On Windows (PowerShell):
   .\venv\Scripts\Activate.ps1
   # On macOS/Linux:
   source venv/bin/activate
   ```
5. Install python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
6. Start the development server:
   ```bash
   python app/main.py
   ```
   *The backend will now be listening on [http://localhost:8000](http://localhost:8000)*.

---

### Step 2: Run the Frontend

1. Open a new terminal tab and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Create your `.env` file from the template:
   ```bash
   cp .env.example .env
   ```
3. Install frontend package dependencies:
   ```bash
   npm install
   ```
4. Launch the local Vite development server:
   ```bash
   npm run dev
   ```
   *The React app will launch on [http://localhost:5173](http://localhost:5173)*.

---

## API Testing

### 1. Health Probe
```bash
curl http://localhost:8000/health
```
**Response:**
```json
{
  "status": "healthy",
  "groq_configured": true
}
```

### 2. Prompt Inference
```bash
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Explain Kubernetes pods like I am 5."}'
```
**Response:**
```json
{
  "response": "Think of a Kubernetes pod like a bubble enclosing containers..."
}
```
