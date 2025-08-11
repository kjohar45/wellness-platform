# 🌿 Arvyax Wellness Session Platform

A secure, feature-rich, full-stack wellness session platform where users can register, log in, explore public wellness sessions, and create or manage their own sessions with real-time auto-save.  
Built with **Node.js, Express, MongoDB, React, and Tailwind CSS**, this project demonstrates clean architecture, security best practices, and an intuitive user experience.

---

## 📖 About the Project

The Arvyax Wellness Session Platform is designed to bring together people interested in yoga, meditation, and other wellness practices.  
Users can not only browse curated sessions but also draft and publish their own, all while benefiting from **secure authentication** and **auto-save** features.  

This project was built as part of the **Arvyax Full Stack Internship Assignment**, with a focus on:
- **Security** – Implementing JWT-based authentication with hashed passwords.
- **Scalability** – Structuring backend and frontend for easy extension.
- **User Experience** – Smooth form handling, responsive UI, and real-time feedback.

---

## ✨ Features

### 🔐 Authentication
- Secure **user registration** and **login** with hashed passwords (bcrypt).
- JWT-based authentication for protected routes.
- Token stored securely in frontend (`localStorage`).
- Logout functionality.

### 📘 Session Management
- **Public Sessions** – View published wellness sessions (e.g., yoga, meditation).
- **My Sessions** – View, edit, and manage your own draft and published sessions.
- **Session Editor** – Create/edit sessions with:
  - Title
  - Tags (comma-separated)
  - JSON file URL
  - **Auto-save** after 5 seconds of inactivity (debounced).
- Publish or save as draft.

### 💻 Tech Stack
**Frontend:** React, Tailwind CSS, Vite, Axios, React Router  
**Backend:** Node.js, Express, MongoDB (Mongoose)  
**Auth:** JWT, bcrypt  
**Other:** dotenv, CORS, debounce logic for auto-save

---

## 📂 Project Structure
/backend # Node.js + Express + MongoDB API
/frontend # React + Tailwind frontend

yaml
Copy
Edit

---

## 🖼 Screenshots

> *(Replace the placeholders with actual screenshots or GIFs)*

![Login Page](./screenshots/login.png)  
![Dashboard](./screenshots/dashboard.png)  
![Session Editor](./screenshots/session-editor.png)

---

## 🛠 Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/your-username/arvyax-wellness-platform.git
cd arvyax-wellness-platform
2️⃣ Backend Setup
bash
Copy
Edit
cd backend
npm install
cp .env.example .env   # Update with your MongoDB URI & JWT secret
npm start
Backend runs on http://localhost:5000.

3️⃣ Frontend Setup
bash
Copy
Edit
cd ../frontend
npm install
cp .env.example .env   # Update API URL if needed
npm run dev
Frontend runs on http://localhost:3000.

🔗 API Endpoints
Authentication
POST /register – Register a new user.

POST /login – Authenticate and receive JWT.

Sessions
GET /sessions – Public sessions.

GET /my-sessions – Authenticated user's sessions.

GET /my-sessions/:id – Single session details.

POST /my-sessions/save-draft – Save or update draft.

POST /my-sessions/publish – Publish a session.

🌟 Bonus Features Implemented
Debounced auto-save with visual feedback.

Responsive UI with Tailwind CSS.

Modular, well-structured code for maintainability.

Protected routes in frontend.

Toast feedback for save actions.

📜 License
This project is built for the Arvyax Full Stack Internship Assignment.
All rights reserved © 2025.