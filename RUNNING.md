# Running The App

## Requirements

- Windows PowerShell
- Python 3.10+
- Internet access for web research and hosted LLM providers

## Recommended Python Environment

Use `.venv_local` for this project.

The bundled `venv` in this workspace is not reliable because it points to a missing Python installation from another machine.

## 1. Create The Environment

```powershell
Set-Location 'C:\Users\rajee\Downloads\SRAgent\SRAgent'
py -3.10 -m venv .venv_local
```

If `py -3.10` is not available, use your Python executable directly:

```powershell
Set-Location 'C:\Users\rajee\Downloads\SRAgent\SRAgent'
python -m venv .venv_local
```

## 2. Activate The Environment

```powershell
Set-Location 'C:\Users\rajee\Downloads\SRAgent\SRAgent'
& '.\.venv_local\Scripts\Activate.ps1'
```

## 3. Install Dependencies

```powershell
Set-Location 'C:\Users\rajee\Downloads\SRAgent\SRAgent'
& '.\.venv_local\Scripts\python.exe' -m pip install --upgrade pip
& '.\.venv_local\Scripts\python.exe' -m pip install -r requirements.txt
```

## 4. Configure Environment Variables

Edit `.env` in the project root.

Minimum configuration for OpenAI:

```env
OPENAI_API_KEY=your_openai_key_here
OPENAI_MODEL=gpt-4o-mini
DEFAULT_LLM_PROVIDER=openai
```

Optional Groq configuration:

```env
GROQ_API_KEY=your_groq_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

Optional model lists:

```env
OPENAI_MODELS=gpt-4o-mini,gpt-4.1-mini,gpt-4o
GROQ_MODELS=llama-3.3-70b-versatile,llama-3.1-8b-instant,mixtral-8x7b-32768
```

Database Configuration (required):

```env
# MySQL connection string — the app will not start without this
DATABASE_URL=mysql+pymysql://username:password@localhost:3306/sragent
```

Create the database in MySQL before starting:

```sql
CREATE DATABASE sragent CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 5. Start The Application

```powershell
Set-Location 'C:\Users\rajee\Downloads\SRAgent\SRAgent'
& '.\.venv_local\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

## 6. Open The App

Open the browser at:

```text
http://127.0.0.1:8000/
```

## Available Endpoints

- `GET /` : Browser UI
- `GET /health` : App health and provider status
- `GET /providers` : Available LLM providers and models
- `POST /research` : Generate structured research report
- `POST /chat` : Chat with the assistant
- `DELETE /chat/{session_id}` : Clear a chat session

## Example API Requests

### Health

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/health'
```

### Chat

```powershell
$body = @{
    session_id = 'demo-session'
    message = 'Help me compare Groq and OpenAI for a production chatbot.'
    provider = 'openai'
    model = 'gpt-4o-mini'
} | ConvertTo-Json

Invoke-RestMethod \
    -Uri 'http://127.0.0.1:8000/chat' \
    -Method Post \
    -ContentType 'application/json' \
    -Body $body
```

### Research

```powershell
$body = @{
    question = 'Compare Groq and OpenAI for latency and operational trade-offs in production apps.'
    provider = 'openai'
    model = 'gpt-4o-mini'
    max_sources = 5
} | ConvertTo-Json

Invoke-RestMethod \
    -Uri 'http://127.0.0.1:8000/research' \
    -Method Post \
    -ContentType 'application/json' \
    -Body $body
```

## Provider Behavior

- If OpenAI is configured, the app can use OpenAI models directly.
- If Groq is configured, the app can use Groq through its OpenAI-compatible API.
- If a requested provider is unavailable, the app falls back to an available provider.
- If the provider call still fails, the app falls back to local deterministic behavior so the UI remains usable.

## Troubleshooting

### App starts but LLM output falls back

Possible causes:

- API key missing
- API quota exhausted
- Requested provider not configured
- Requested model not valid for the selected provider

Check:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/health'
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/providers'
```

### `ModuleNotFoundError`

Install dependencies again:

```powershell
& '.\.venv_local\Scripts\python.exe' -m pip install -r requirements.txt
```

### PowerShell blocks activation

Use the Python executable directly instead of activating the environment:

```powershell
& '.\.venv_local\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Port 8000 already in use

Run on a different port:

```powershell
& '.\.venv_local\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8010
```

Then open:

```text
http://127.0.0.1:8010/
```