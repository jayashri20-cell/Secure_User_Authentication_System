# Secure User Authentication System

A beginner-friendly full-stack authentication project using React, Node.js, Express and MongoDB.

## Features
- User registration and login
- Password hashing with bcrypt
- JWT authentication in an HttpOnly cookie
- Protected user dashboard
- Forgot-password OTP by email (requires SMTP settings)
- Password reset using OTP
- Input validation, Helmet, rate limiting and CORS
- Logout

## Requirements
- Node.js 18+
- MongoDB Atlas account or local MongoDB
- VS Code
- (Optional) SMTP email account for OTP delivery

## 1. Backend setup
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and update `MONGO_URI` and `JWT_SECRET`.
To enable OTP email, add SMTP settings too.

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

## 2. Frontend setup
Open another terminal in `frontend`:

```bash
npm install
npm run dev
```

Open the URL shown by Vite (normally `http://localhost:5173`).

## 3. Test the app
1. Register a new account.
2. Log in using that account.
3. Open the dashboard.
4. Try logout.
5. For password reset, configure SMTP first, request an OTP, then enter the OTP and new password.

## Important security notes
- Never commit `.env` to Git.
- Use a long, random `JWT_SECRET`.
- Configure HTTPS in production.
- Configure a real email provider before testing OTP.
- This is an educational starter project, not a production security audit.
- The first registered user is not automatically an admin. Role assignment should be performed securely by an administrator on the server/database.

## Folder structure
```text
secure-user-authentication-system/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/auth.js
│   │   ├── models/User.js
│   │   ├── routes/authRoutes.js
│   │   ├── controllers/authController.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/ProtectedRoute.jsx
    │   ├── pages/
    │   ├── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── style.css
    ├── index.html
    └── package.json
```
