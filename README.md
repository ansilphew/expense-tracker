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
