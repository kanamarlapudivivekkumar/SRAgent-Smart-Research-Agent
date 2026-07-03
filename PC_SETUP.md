# Run SRAgent On Another Windows PC

This guide is for running the project on a friend's Windows machine from scratch.

## What needs to be installed first

- Python 3.10 or 3.11
- MySQL Server 8.x
- Node.js 20+
- Git (optional, only if cloning instead of copying the folder)

## 1. Copy the project

Move the full project folder to the other PC.

Example location:

```text
C:\Projects\SRAgent
```

Open PowerShell in that folder.

## 2. Create the Python virtual environment

Do not use any bundled `venv` copied from another machine. Create a fresh one on the friend's PC.

```powershell
Set-Location 'C:\Projects\SRAgent'
py -3.10 -m venv .venv_local
```

If `py -3.10` is not available:

```powershell
Set-Location 'C:\Projects\SRAgent'
python -m venv .venv_local
```

## 3. Install backend dependencies

```powershell
Set-Location 'C:\Projects\SRAgent'
& '.\.venv_local\Scripts\python.exe' -m pip install --upgrade pip
& '.\.venv_local\Scripts\python.exe' -m pip install -r requirements.txt
```

## 4. Create the MySQL database

This app requires MySQL. It will not start without `DATABASE_URL`.

Create a database named `sragent`:

```sql
CREATE DATABASE sragent CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 5. Create the `.env` file

Create a file named `.env` in the project root.

Minimum example:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
DEFAULT_LLM_PROVIDER=openai

DATABASE_URL=mysql+pymysql://root:your_mysql_password@localhost:3306/sragent
```

Optional Groq setup:

```env
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
```

Optional model lists:

```env
OPENAI_MODELS=gpt-4o-mini,gpt-4.1-mini,gpt-4o
GROQ_MODELS=llama-3.3-70b-versatile,llama-3.1-8b-instant,mixtral-8x7b-32768
```

## 6. Start the backend

```powershell
Set-Location 'C:\Projects\SRAgent'
& '.\.venv_local\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Backend URLs:

- App health: `http://127.0.0.1:8000/health`
- Provider info: `http://127.0.0.1:8000/providers`
- Legacy built-in UI: `http://127.0.0.1:8000/`

## 7. Start the modern frontend

If you want the newer Next.js UI in the `frontend` folder, open a second PowerShell window.

Install frontend dependencies:

```powershell
Set-Location 'C:\Projects\SRAgent\frontend'
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Run the frontend:

```powershell
Set-Location 'C:\Projects\SRAgent\frontend'
npm run dev
```

Open:

```text
http://127.0.0.1:3000
```

## Daily startup commands

Backend:

```powershell
Set-Location 'C:\Projects\SRAgent'
& '.\.venv_local\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Frontend:

```powershell
Set-Location 'C:\Projects\SRAgent\frontend'
npm run dev
```

## Quick checks

Check backend health:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/health'
```

Check provider catalog:

```powershell
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/providers'
```

## Common problems

### `DATABASE_URL environment variable is not set`

The root `.env` file is missing or does not contain `DATABASE_URL`.

### MySQL connection error

Check these:

- MySQL service is running
- Database `sragent` exists
- Username and password in `DATABASE_URL` are correct
- Port `3306` is correct

### `ModuleNotFoundError`

Reinstall backend dependencies:

```powershell
Set-Location 'C:\Projects\SRAgent'
& '.\.venv_local\Scripts\python.exe' -m pip install -r requirements.txt
```

### PowerShell blocks activation

That is fine. This project can be run without activating the environment.

Use:

```powershell
& '.\.venv_local\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Frontend cannot reach backend

Check that:

- backend is running on port `8000`
- `frontend/.env.local` contains `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`
- frontend was restarted after changing `.env.local`

### Port already in use

Run backend on another port:

```powershell
& '.\.venv_local\Scripts\python.exe' -m uvicorn app.main:app --host 127.0.0.1 --port 8010
```

If you do that, also update:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8010
```

## Recommended way to share this with your friend

Give them:

- the full project folder
- this file
- the exact `.env` values they should use
- the MySQL username and password format they should enter
- the API provider key they should configure
