# Phase 1: Docker setup (`blood-donor-finder`)

## Images built
- Frontend: `blood-donor-finder-frontend:local` (`frontend/Dockerfile`, Nginx on port 80)
- Backend: `blood-donor-finder-backend:local` (`backend/Dockerfile`, Node `server.js` on port 5000)

## Local verification
- Frontend verified on `http://localhost:8081` (port 8080 kept for Jenkins)
- Backend tested with `docker run -p 5000:5000`
- Runtime/env notes: <add DB URI name, port, or log notes here>