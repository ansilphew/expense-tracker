# expense-tracker

Luma expense tracker: React Native (Expo) mobile application and Node.js/Express/MongoDB backend.

## Run

Install dependencies with `npm ci` in each of `backend/` and `mobile/`.
Copy each folder's `.env.example` to `.env` and configure MongoDB and the mobile API URL.

- Backend: `cd backend` then `npm run dev`.
- Mobile: `cd mobile` then `npm start`.
- Backend tests: `cd backend` then `npm test`.

Start Expo inside `mobile/`. On a physical phone, the API URL must use your computer's LAN IP instead of localhost.

Includes account-scoped expenses, income, monthly bills, EMI schedules, reports, cached data, and native local reminders. Native notification delivery requires device verification. Records created before accounts were introduced remain unassigned.

## Deploy the backend

The repository includes both apps. For a Render web service, use branch `main`, root directory `backend`, build command `npm ci`, and start command `npm start`. Configure `MONGODB_URI` and the allowed web origins in `CORS_ORIGIN` on the service. The mobile `EXPO_PUBLIC_API_URL` must end in `/api`.

Deploy the latest `main` after backend changes (enable automatic deploys or manually deploy the latest commit). `/api/health` should return 200. An unauthenticated request to `/api/auth/profile` should return 401; a 404 means the deployed server does not include the new profile routes. History and Calendar also require the new `/api/finance/transactions` route.

Local `.env` files and credentials are excluded from Git. Set deployment environment variables on the hosting service.
