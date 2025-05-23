# Notes App

A lightweight, full-stack Notes-taking application built with FastAPI (backend) and vanilla HTML/CSS/JavaScript (frontend). Users can register, log in (JWT authentication), and create/read/update/delete their personal notes. All UI components and logic are hand-crafted—no external UI libraries.

---

## Table of Contents

1. [Folder Structure](#folder-structure)
2. [Technology Stack](#technology-stack)
3. [Prerequisites](#prerequisites)
4. [Environment Variables](#environment-variables)
5. [Backend Setup & Run](#backend-setup--run)
6. [Frontend Setup & Run](#frontend-setup--run)
7. [API Endpoints](#api-endpoints)
8. [Design Decisions & Trade-Offs](#design-decisions--trade-offs)
9. [External Snippets & Attributions](#external-snippets--attributions)
10. [Security Considerations](#security-considerations)
11. [Future Improvements](#future-improvements)

---

## Folder Structure

notes-app/
│
├── frontend/
│ ├── app.js
│ ├── index.html
│ ├── register.html
│ ├── notes-app.html
│ └── style.css
│
├── app/
│ ├── auth.py
│ ├── database.py
│ ├── main.py
│ ├── models.py
│ ├── routes.py
│ └── schemas.py
│
├── venv/ # Python virtual environment
├── .env # Environment variables (not tracked)
└── README.md


- **frontend/**: All static files (HTML, CSS, JS) for the client-side.
- **app/**: FastAPI application code (models, routes, authentication, database).
- **venv/**: Virtual environment for Python dependencies.
- **.env**: Environment variables for secret keys, database credentials, etc.

---

## Technology Stack

### Backend
- **FastAPI** (Python 3.10+)
- **SQLAlchemy** ORM (with MySQL via PyMySQL)
- **python-jose** for JWT operations
- **bcrypt** for password hashing
- **python-dotenv** for loading `.env` variables
- **Uvicorn** as ASGI server

### Frontend
- Plain HTML, CSS, and JavaScript (ES6+)
- No external UI frameworks (Bootstrap, Tailwind, etc.)

### Database
- **MySQL** 8.x (or compatible)  
  (Configured via environment variables in `.env`)

---

## Prerequisites

1. **Python 3.10+** installed and on your `PATH`.
2. **MySQL 8.x** (or at least 5.7+) installed and running locally.
3. (Optional) **Node.js** and **npm** if you want to serve the frontend via a simple local server (e.g., `http-server`).

---

## Environment Variables

Create a `.env` file in the project root (`notes-app/.env`) with the following keys:

# JWT Configuration
JWT_SECRET=my_secret_key
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=60

# MySQL Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=notesdb
DB_USER=root
DB_PASSWORD=

# Install Dependencies
pip install fastapi uvicorn sqlalchemy pymysql python-jose bcrypt python-dotenv

# run using cmd
uvicorn app.main:app --reload
