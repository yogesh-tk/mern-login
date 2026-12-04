# MERN Login & Registration App

A beginner-friendly MERN authentication project:
- React + Vite frontend
- Node.js + Express backend
- MongoDB with Mongoose
- bcrypt password hashing
- JWT authentication
- Register, Login, Current User, Dashboard, Logout

## Requirements
- Node.js LTS installed
- A MongoDB Atlas account (or a MongoDB connection string)

## 1. Configure MongoDB
1. Create a MongoDB Atlas cluster and database user.
2. Configure Network Access to allow your current IP.
3. Copy the Node.js connection string from Atlas.
4. Open `server/.env` and replace the example values:
   - `MONGO_URI`
   - `JWT_SECRET` (use a long random secret; 32+ characters)

Do not commit `.env` files or share your secrets.

## 2. Install dependencies
Open a terminal in this folder.

### Backend
```bash
cd server
npm install
```

### Frontend
Open a second terminal in the project root:
```bash
cd client
npm install
```

## 3. Run the app
### Terminal 1 — backend
```bash
cd server
npm run dev
```
Expected:
- `MongoDB connected successfully.`
- `Server running at http://localhost:5000`

### Terminal 2 — frontend
```bash
cd client
npm run dev
```
Open the local URL Vite prints, usually http://localhost:5173.

## 4. Test
1. Click Register and create an account.
2. Check MongoDB Atlas → Database → Browse Collections → `mern_login` → `users`.
3. Log out and log in with the same credentials.

## Common fixes
- MongoDB connection error: verify URI, database user password, Atlas IP allowlist, and internet.
- `EADDRINUSE`: port 5000 or 5173 is already in use; stop the other process or change the port consistently.
- Network error: ensure backend is running and `client/.env` points to the backend.
- Missing modules: run `npm install` in both `server` and `client`.

## Security note
This is a learning starter project. It stores the JWT in `sessionStorage` for simplicity. For production, use HTTPS, rate limiting, stronger validation, and consider secure HttpOnly cookies with appropriate CSRF protection.
