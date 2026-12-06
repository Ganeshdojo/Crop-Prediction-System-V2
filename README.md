# Crop Prediction System

A full-stack machine learning application for crop prediction, soil & climate analysis, and custom model training using a Django REST backend and a React + TypeScript frontend.

## 🚀 Features

- **Crop Recommendation**: Predicts the most suitable crop and top alternatives from 7 soil & environmental parameters (`N`, `P`, `K`, `pH`, `temperature`, `rainfall`, `humidity`).
- **Sample Presets & Live Weather**: One-click climate/soil presets (`High Rainfall & Humid`, `Cool Highland`, `Semi-Arid`, `Tropical`, `Warm Coastal`) and browser geolocation integration via OpenWeatherMap.
- **Interactive Results & HTML Report**: Displays match analysis, optimal growing conditions, cultivation timeline, live 4-day weather forecast, and a downloadable, print-ready HTML report.
- **Custom Model Training**: Upload CSV datasets with paginated/searchable preview and train **Random Forest** or **XGBoost** models (with SMOTE class balancing) directly from the UI.
- **Active Model Tracking**: Displays the currently active ML algorithm and supported crop count on the Prediction page (`/api/models/active/`).
- **Clerk Authentication**: Sign up, login, and email verification powered by Clerk.
- **Responsive Light/Dark UI**: Built with Tailwind CSS and Framer Motion.

## 🛠️ Tech Stack

### Backend
- **Python 3.11**
- **Django 5.0** & **Django REST Framework 3.14**
- **scikit-learn 1.3.0**, **XGBoost 2.0.0**, **imbalanced-learn 0.12.2**
- **pandas & numpy** — Data preprocessing
- **SQLite** (default) + optional **MongoDB** (`mongoengine`, with automatic local JSON index fallback if MongoDB is not running)

### Frontend
- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS v4** & **Framer Motion**
- **Chart.js** & **Recharts** — Visualizations
- **Clerk (`@clerk/clerk-react`)** — Authentication
- **Axios** & **React Router v7**

## 📋 Prerequisites

- **Python 3.11** (required for pre-pinned ML wheels in `requirements.txt`)
- **Node.js 18+**
- **pnpm** (recommended) or npm

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd django_backend

# Create virtual environment with Python 3.11
python -m venv backend-env

# Activate virtual environment
# On Windows (PowerShell):
.\backend-env\Scripts\Activate.ps1
# On Windows (CMD):
backend-env\Scripts\activate.bat
# On macOS/Linux:
source backend-env/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Start the server
python manage.py runserver
```

*(On Windows PowerShell, you can also run the server directly without activating: `.\backend-env\Scripts\python.exe manage.py runserver`.)*

The backend API will be available at `http://localhost:8000`.

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

The frontend will be available at `http://localhost:5173`.

## 🔧 Environment Variables

Create `.env` files in both `django_backend/` and `frontend/`:

**Backend (`django_backend/.env`)**
```env
DEBUG=True
SECRET_KEY=your-secret-key
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOW_ALL_ORIGINS=True
# Optional: MONGODB_URI=mongodb://localhost:27017/agropredicta
```

**Frontend (`frontend/.env`)**
```env
VITE_API_URL=http://localhost:8000/api
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
```

## 📁 Project Structure

```text
Crop-Prediction-System/
├── demo_datasets/              # Ready-to-upload showcase CSV datasets
├── datasets/                   # Additional sample datasets
├── django_backend/             # Django REST + ML backend
│   ├── core/                   # API views, models, serializers, URLs
│   ├── ml/                     # CropModel, training & prediction pipelines
│   ├── data/                   # Crop metadata JSON & sample datasets
│   └── manage.py
├── frontend/                   # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── components/         # Layout, UI, and feature modules
│   │   ├── contexts/           # Clerk AuthContext
│   │   ├── hooks/              # Custom hooks (usePrediction, useTraining, useAuth)
│   │   ├── pages/              # Route pages
│   │   └── services/           # Axios API client
│   └── package.json
└── README.md
```

## 📊 Demo Datasets (`demo_datasets/`)

- `crop_recommendation_22_crops.csv` — Standard 2,200-row dataset across 22 crops
- `crop_recommendation_expanded_27_crops.csv` — 2,700 rows across 27 crops (adds `wheat`, `potato`, `tomato`, `onion`, `groundnut`)
- `crop_recommendation_small_demo.csv` — 440 rows across 22 crops for fast live demos
- `crop_recommendation_vegetables_spices_10_crops.csv` — 1,000 rows across 10 vegetables & spices
- `crop_recommendation_millets_cereals_10_crops.csv` — 1,000 rows across 10 cereals, millets & oilseeds

## 🔌 API Endpoints

- `POST /api/predictions/` — Generate crop recommendation & analysis
- `POST /api/datasets/upload/` — Upload a CSV dataset for training
- `POST /api/models/train/` — Train a Random Forest or XGBoost model
- `GET /api/models/active/` — Get the active model's algorithm and crop count

## 🧪 Testing & Verification

```bash
# Backend checks & model test
cd django_backend
python manage.py check
python test_model.py

# Frontend production build
cd frontend
pnpm build
```

## 📄 License

This project is licensed under the MIT License.
