# TestSprite End-to-End Testing Setup

## Overview

TestSprite is an AI-powered autonomous testing agent that generates and runs end-to-end tests
for both the Next.js frontend and the FastAPI backend without writing any test code manually.

It works via an MCP (Model Context Protocol) server that integrates directly with your IDE.

## Prerequisites

- **Node.js >= 22** (required by TestSprite MCP server)
- A **TestSprite account** and API key

## Step 1: Get a TestSprite API Key

1. Sign up at [testsprite.com](https://www.testsprite.com/auth/cognito/sign-up)
2. Go to **Settings → API Keys** in the TestSprite dashboard
3. Create a new API key and copy it

## Step 2: Configure MCP in VS Code

Add TestSprite MCP server to your VS Code settings.

Create or update `.vscode/mcp.json` in this project:

```json
{
  "servers": {
    "testsprite": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/mcp-testsprite"],
      "env": {
        "TESTSPRITE_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

> Replace `your-api-key-here` with your actual TestSprite API key.

## Step 3: Running Tests

Once the MCP server is configured, use your AI assistant (GitHub Copilot, Cursor, etc.) to run tests:

### Test the FastAPI Backend

```
Help me test the FastAPI backend of this project with TestSprite.
The backend runs on http://127.0.0.1:8000 with these endpoints:

API v1:
- GET  /api/v1/health
- GET  /api/v1/providers
- POST /api/v1/chat/sessions
- GET  /api/v1/chat/sessions
- GET  /api/v1/chat/sessions/{id}
- PATCH /api/v1/chat/sessions/{id}
- DELETE /api/v1/chat/sessions/{id}
- GET  /api/v1/chat/sessions/{id}/messages
- POST /api/v1/chat/sessions/{id}/messages
- POST /api/v1/chat/sessions/{id}/stream
- POST /api/v1/research/jobs
- GET  /api/v1/research/jobs
- GET  /api/v1/research/jobs/{id}
- GET  /api/v1/research/jobs/{id}/result

Legacy:
- GET  /health
- GET  /providers
- POST /chat
- POST /research
- DELETE /chat/{session_id}
```

### Test the Next.js Frontend

```
Help me test the Next.js frontend of this project with TestSprite.
The frontend runs on http://localhost:3000 with these pages:

- /chat          - Chat home (new conversation)
- /chat/[id]     - Chat conversation with streaming
- /research      - Research home with form
- /research/[id] - Research result with polling
- /settings      - Settings page

Key features to test:
- Creating a new chat session
- Sending messages and receiving streamed responses
- Switching providers and models
- Creating research jobs
- Viewing research results
- Theme toggle (dark/light)
- Sidebar navigation and session management
```

### Full End-to-End Test

```
Help me run a full end-to-end test of this project with TestSprite.
Backend: http://127.0.0.1:8000
Frontend: http://localhost:3000

Test the complete flow:
1. Health check and provider discovery
2. Create a chat session via API
3. Send a message and verify response
4. Stream a message and verify SSE events
5. Create a research job and poll for completion
6. Frontend: navigate sidebar, create chat, send message
7. Frontend: submit research form and view results
8. Frontend: toggle theme, change provider/model
9. Frontend: delete a chat session
```

## Step 4: Running Apps for Testing

Start both services before running TestSprite:

### Backend (Terminal 1)

```powershell
cd C:\Users\rajee\Downloads\SRAgent\SRAgent
& .\.venv_local\Scripts\Activate.ps1
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Frontend (Terminal 2)

```powershell
cd C:\Users\rajee\Downloads\SRAgent\SRAgent\frontend
npm run dev
```

## What TestSprite Does Automatically

1. **Analyzes** your codebase structure (Next.js + FastAPI)
2. **Generates** test cases for all endpoints and UI flows
3. **Runs** tests against your running app
4. **Reports** results with screenshots and logs
5. **Diagnoses** failures and can suggest fixes

## Alternative: Manual TestSprite API

If you prefer using TestSprite directly without MCP:

```bash
npx @anthropic-ai/mcp-testsprite test \
  --api-key YOUR_KEY \
  --backend-url http://127.0.0.1:8000 \
  --frontend-url http://localhost:3000
```

## Notes

- TestSprite requires your app to be **running** during testing
- Backend tests cover API contracts, error handling, and data flow
- Frontend tests cover user interactions, navigation, and visual rendering
- Tests are generated fresh each run based on current code
- No test files are committed to the repository
