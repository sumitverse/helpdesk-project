HelpDesk Mini - Starter (backend + frontend)

Backend:
  - Folder: helpdesk-backend
  - Run:
    cd helpdesk-backend
    npm install
    copy .env.example to .env and edit MONGO_URI & JWT_SECRET
    npm run dev

Frontend:
  - Folder: helpdesk-frontend
  - Run:
    cd helpdesk-frontend
    npm install
    npm start

Notes:
  - Backend exposes API on http://localhost:5000/api
  - Frontend expects REACT_APP_API_BASE to point to backend API (set in helpdesk-frontend/.env)
