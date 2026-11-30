import 'dotenv/config';
export const env = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/expense_tracker',
  corsOrigin: (process.env.CORS_ORIGIN || 'http://localhost:8081').split(','),
  production: process.env.NODE_ENV === 'production',
};
