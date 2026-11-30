import app from './src/app/app.js';
import { connectDB, disconnectDB } from './src/dbconnection/dbconnect.js';
import { env } from './src/config/env.js';

try {
  await connectDB();
  const server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`Expense API running on port ${env.port}`);
  });
  const shutdown = () => {
    const timeout = setTimeout(() => process.exit(1), 10000).unref();
    server.close(async () => {
      await disconnectDB();
      clearTimeout(timeout);
      process.exit(0);
    });
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);
} catch (error) {
  console.error('Server startup failed:', error.message);
  process.exit(1);
}
