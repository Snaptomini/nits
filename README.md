# Shubh Decor (MERN Stack)

Decoration portfolio website built with **MongoDB**, **Express**, **React (Vite)**, and **Node.js**.

## Structure
- `server/` — Express + Mongoose + Multer API (uploads & MongoDB models)
- `client/` — React + React Router + Vite frontend
- `.env.example` — Environment variables template

## Setup
1. Dependencies install karo:
   ```bash
   npm run install:all
   ```
2. `.env` file banao:
   ```bash
   cp .env.example .env
   ```
   Aur `.env` me apna `MONGODB_URI` (local MongoDB ya MongoDB Atlas) aur `ADMIN_PASSWORD` set karo.
3. Development mode me chalao (API + React dono ek saath):
   ```bash
   npm run dev
   ```
   - Website: http://localhost:5173
   - Admin panel: http://localhost:5173/admin
   - API: http://localhost:5000/api/health

## Production build & start
```bash
npm run build
npm start
```
Production me Express server `client/dist` aur `/uploads` dono serve karega `http://localhost:5000` par.

## Customize
- Business naam "Shubh Decor" aur WhatsApp number `client/src/pages/Home.jsx` me change karo.
- Uploads `server/storage/uploads/` me save hote hain (ya `DATA_DIR` set karke custom path do).
# nits
