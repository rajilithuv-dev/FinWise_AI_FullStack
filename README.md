# FinWise AI — Web + Mobile

A multi-client personal finance tracker with a React/Vite web app, Express/MongoDB API, and Expo React Native mobile app.

## Project folders
- `web/` — existing responsive React web UI
- `mobile/` — Android/iOS Expo application
- `backend/` — authenticated Express API and MongoDB models
- `docs/PROJECT_GUIDE.md` — setup, role configuration, and verification checklist

## First-time setup
1. Copy `backend/.env.example` to `backend/.env` and configure MongoDB and Supabase values. Add your admin email to `ADMIN_EMAILS`. Keep all server secrets in this file only.
2. Copy `web/.env.example` to `web/.env` and configure the public client values.
3. Copy `mobile/.env.example` to `mobile/.env`. Set `EXPO_PUBLIC_API_URL` to your deployed backend URL ending in `/api`, plus the public Supabase URL and anon/publishable key.
4. Install and run each project using the instructions in `docs/PROJECT_GUIDE.md`.

Never share or commit `.env` files. The source ZIP omits local secrets and Git history. Admin user listing additionally requires `SUPABASE_SERVICE_ROLE_KEY` on the backend only.
