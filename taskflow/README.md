# TaskFlow — Full Stack Task Manager

A complete full stack web application: user authentication + task CRUD.

## Tech stack (maps to 4 core subjects)
1. **Frontend** — HTML5, CSS3, vanilla JavaScript (`frontend/`)
2. **Backend / Server** — Node.js + Express REST API (`backend/server.js`)
3. **Database** — JSON file-based data store (`backend/data/db.json`), read/written through `backend/db.js`
4. **Authentication & Security** — JWT tokens + bcrypt password hashing (`backend/server.js`)

## How to run

### 1. Backend
```
cd backend
npm install
npm start
```
Runs on `http://localhost:5000`

### 2. Frontend
Just open `frontend/index.html` in your browser
(or serve it with any static server, e.g. `npx serve frontend`)

### 3. Login
Use the pre-filled demo account (already seeded in `db.json`):
- Email: `demo@taskflow.com`
- Password: `demo1234`

Or register a new account from the Register tab.

## Features
- User registration & login (JWT-based auth)
- Passwords hashed with bcrypt
- Create, read, update (cycle status), delete tasks
- Each user only sees their own tasks
- Clean, dark-themed responsive UI

## Project structure
```
taskflow/
├── backend/
│   ├── server.js       # Express app, routes, auth middleware
│   ├── db.js            # simple JSON-file DB helper
│   ├── package.json
│   └── data/db.json      # "database" — users + tasks
└── frontend/
    ├── index.html
    ├── style.css
    └── app.js            # calls the API with fetch()
```

## Notes for submission
- Push this whole folder to a GitHub repo and submit that repo link.
- If your portal wants a live demo link instead of a repo, you can deploy the backend for free on Render/Railway and the frontend on Vercel/Netlify (update `API_URL` in `app.js` to the deployed backend URL).
- This app already demonstrates: frontend (HTML/CSS/JS), backend (REST API), database (persistent JSON storage), and authentication (JWT + bcrypt) — the four typical pillars of a full stack curriculum.
