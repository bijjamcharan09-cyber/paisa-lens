# PaisaLens Deployment Guide

## Architecture Overview

PaisaLens is a **privacy-first Progressive Web App** consisting of two independent services:

- **Frontend (React 18, TypeScript, Vite)**: Completely local-first PWA with IndexedDB storage. No backend API required for core functionality.
- **Backend (Flask)**: Minimal API service providing health check and metadata endpoints only.

**Important**: The frontend operates fully offline without any backend dependency. All transaction data is stored locally in IndexedDB.

## Local Development

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` by default.

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m pytest tests/ -v  # Run tests
python main.py  # Start server
```

The backend runs at `http://localhost:5000` by default.

## Environment Variables

### Frontend (.env.example provided)

```env
# Frontend is completely local-first. No environment variables required for core functionality.
# Optional development settings:
# VITE_PORT=5173
# VITE_HOST=localhost
```

### Backend (.env.example provided)

```env
FLASK_ENV=production
FLASK_DEBUG=False
HOST=0.0.0.0
PORT=${PORT:-5000}
CORS_ORIGINS=https://your-domain.up.railway.app
```

## Railway Deployment

### Frontend Service Configuration

**Directory**: `/frontend`
**Build Command**: `npm install && npm run build`
**Start Command**: `npx serve -s dist -l $PORT`

Or use a custom production server:

```bash
# Install serve
npm install -g serve

# Or use vite preview (development only)
npm run preview
```

**Public Path Configuration**: The app is a PWA that serves from root `/`. No SPA fallbacks needed in Railway.

### Backend Service Configuration

**Directory**: `/backend`
**Build Command**: `pip install -r requirements.txt`
**Start Command**: `gunicorn -c gunicorn.conf.py "backend.app:application"`

The backend binds to `0.0.0.0:$PORT` automatically via `gunicorn.conf.py`.

### Required Railway Environment Variables

For **Backend**:
```
FLASK_ENV=production
CORS_ORIGINS=https://your-frontend-app-name.up.railway.app
```

For **Frontend**: No special variables needed (local-first app).

## Production Build Verification

### Frontend Check

```bash
cd frontend
npm install
npm run build
# Check dist/ directory created
ls -la dist/
```

### Backend Check

```bash
cd backend
pip install -r requirements.txt
python -c "from backend.app import app; print('OK')"
# Test endpoints
python -c "
import requests
r = requests.get('http://localhost:5000/api/health')
print(r.json())
"
```

## PWA Features Verification

1. **Installability**: Access `/app.yaml` or check manifest at `/pwa-manifest.json`
2. **Offline Support**: Service worker registered via `vite-plugin-pwa`
3. **IndexedDB**: All transactions stored locally with Dexie.js
4. **No External APIs**: All SMS parsing happens in-browser

## Security Notes

- **No data transmitted to backend**: All processing is local-first
- **CORS**: Restricted to specific domains in production
- **No secrets in frontend**: All sensitive operations client-side
- **HTTPS**: Railway provides automatic SSL termination

## Known Limitations

1. Backend is lightweight (health/metadata only)
2. Frontend completely independent of backend
3. SMS import requires user to manually paste or upload files (browser security restrictions)
4. PWA cannot access Android SMS inbox directly

## Troubleshooting

### Frontend not loading on Railway
- Check that `npx serve -s dist -l $PORT` is used
- Verify the build succeeded locally first

### Backend CORS errors
- Update `CORS_ORIGINS` environment variable to match frontend URL
- Ensure HTTPS is used in production

### IndexedDB not working offline
- Clear browser cache
- Verify service worker is active (check DevTools Application tab)