# How to Run AgroSeason (Step-by-Step Guide)

This guide explains how to set up and run the **AgroSeason** Crop Recommendation System from scratch on your computer.

---

## 1. Required Software

Install the following tools before starting:

1. **Python (3.11 recommended)** — [python.org/downloads](https://www.python.org/downloads/)
   - *Windows tip:* During installation, check **"Add Python to PATH"**.
2. **Node.js (v18 LTS or newer)** — [nodejs.org](https://nodejs.org/)
3. **pnpm (Package Manager)** — Install once after Node.js:
   ```bash
   npm install -g pnpm
   ```
4. **Git** *(optional, if cloning the repository)* — [git-scm.com](https://git-scm.com/)

### Verify Installations
Open a terminal (Command Prompt, PowerShell, or macOS/Linux Terminal) and run:

```bash
python --version
node -v
pnpm -v
```

---

## 2. Environment Files (If Setting Up Fresh)

If `.env` files are not already present in your folders, create them as shown below:

### Backend (`django_backend/.env`)
```env
DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOW_ALL_ORIGINS=True
```



### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:8000/api
VITE_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
```

---

## 3. Run the Backend (Terminal 1)

Open your first terminal inside the `Crop-Prediction-System` folder and run:

```bash
cd django_backend
```

### Create & Activate Virtual Environment

- **Windows (Command Prompt):**
  ```cmd
  python -m venv backend-env
  backend-env\Scripts\activate
  ```
- **Windows (PowerShell):**
  ```powershell
  python -m venv backend-env
  .\backend-env\Scripts\Activate.ps1
  ```
- **macOS / Linux:**
  ```bash
  python3 -m venv backend-env
  source backend-env/bin/activate or source backend-env/Scripts/activate
  
  ```

### Install Packages, Migrate & Start Server
```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

- The backend API will start at **`http://localhost:8000`**.
- Keep this terminal open while using the app.

---

## 4. Run the Frontend (Terminal 2)

Open a **second** terminal inside the `Crop-Prediction-System` folder and run:

```bash
cd frontend
pnpm install
pnpm dev
```

- The frontend will start at **`http://localhost:5173`** (or the next free port shown in your terminal).
- Keep this terminal open as well.

---

## 5. Useful Extra Commands

- **Build frontend for production (checks TypeScript & Vite):**
  ```bash
  cd frontend
  pnpm build
  ```
- **Check Django project health:**
  ```bash
  cd django_backend
  python manage.py check
  ```

---

## 6. Common Troubleshooting

- **`pnpm` is not recognized**: Run `npm install -g pnpm`, then close and reopen your terminal.
- **PowerShell script execution error on `Activate.ps1`**: Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once in PowerShell, or use Command Prompt (`cmd`) instead.
- **Predictions fail in browser**: Make sure **Terminal 1** (`python manage.py runserver`) is running on port `8000` and `VITE_API_URL` in `frontend/.env` points to `http://localhost:8000/api`.
- **Port already in use**: Close any old terminal running `runserver` or `vite`, or specify another port (e.g., `python manage.py runserver 8001`).

