# FINWISE AI — Web + Android Mobile Application

## Product overview
FinWise AI provides a responsive web application and a native Android/iOS client using the same authenticated backend. Users can:
- Record income and expenses, view cash flow, and review category totals.
- Create monthly category budgets.
- Maintain a manual trading journal.
- Ask the AI assistant questions about their saved financial records.
- View reports and manage their account.

The mobile client is built with Expo / React Native. It uses Supabase Auth and stores its session with Expo SecureStore. The web client remains the existing React/Vite application. The mobile app is an additional client; it does not replace or rewrite the web UI.

This is a tracking and analysis application. It does not place stock-market orders, promise returns, or provide regulated investment advice.

## Roles and admin access
The backend determines the role from the authenticated user's email and the server-only `ADMIN_EMAILS` allowlist. The mobile client requests `/api/profile` after sign-in and displays the Admin section only when the backend reports `role: "admin"`. The `/api/admin/users` endpoint additionally requires a server-side Supabase service-role key. Never put that key in web or mobile environment variables.

To enable the administrator account:
1. Add the exact administrator email to `ADMIN_EMAILS` in the backend hosting environment.
2. Configure `SUPABASE_SERVICE_ROLE_KEY` only in the backend hosting environment if the admin user-list screen is required.
3. Restart/redeploy the backend, then sign out and sign in again on mobile/web.

Do not hardcode an admin role in the app or trust a role stored only in local device state.

## Environment configuration
Copy each `.env.example` to `.env` in its respective folder and fill in the correct values locally:
- `backend/.env`: MongoDB URI, Supabase URL/anon key, admin email allowlist, and server-only Gemini/Firebase/Supabase service secrets.
- `web/.env`: Vite API URL and public Supabase/Firebase web configuration only.
- `mobile/.env`: deployed API URL ending in `/api`, Supabase project URL and public anon/publishable key only.

Never commit or share `.env` files. Never place Gemini keys, Firebase service-account JSON, MongoDB credentials, Supabase service-role/secret keys, or Expo access tokens in web/mobile builds. The delivered source archive intentionally omits local `.env` files and Git history; use the `.env.example` templates.

## Run locally
Open the project root in VS Code and use separate terminals:

### Backend
```bash
cd backend
npm ci
npm run dev
```
The backend requires a reachable MongoDB database and the matching Supabase project configuration.

### Existing Web application
```bash
cd web
npm ci
npm run dev
```
Open the Vite URL shown in the terminal. The existing web UI source is preserved in `web/`.

### Android / iOS mobile app
```bash
cd mobile
npm ci
npx expo start
```
Use Expo Go for development preview where supported. For a distributable Android APK, configure an Expo EAS account/project and run:
```bash
npx eas-cli login
npx eas-cli build:configure
npx eas-cli build --platform android --profile preview
```
The EAS build requires your own Expo account and valid build configuration. A successful local ZIP does not itself mean an APK has already been built.

## Main API routes
All account-specific endpoints require a Supabase access token in `Authorization: Bearer <token>`:
- `GET /api/health`
- `GET /api/profile`
- `GET /api/admin/users` (administrator only; requires server-side Supabase service role key)
- `GET|POST /api/transactions`, `DELETE /api/transactions/:id`
- `GET|POST /api/trades`
- `GET|POST /api/budgets`
- `GET /api/summary`
- `POST /api/ai/chat`

The backend scopes financial records to the authenticated Supabase user ID. Test with separate user accounts before production deployment.

## Important verification checklist
- Confirm Supabase email/password sign-in and sign-out on web and mobile.
- Confirm normal users cannot open `/api/admin/users` (expect HTTP 403).
- Confirm the allowlisted admin can access the admin screen after re-login.
- Confirm each user can only read their own transactions, trades, and budgets.
- Confirm the Gemini API key and other provider secrets exist only on the backend.
- Test Android builds against a deployed HTTPS backend; `localhost` on a phone points to the phone, not your development laptop.
