import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

const startServer = async () => {
  const port = Number(process.env.PORT) || 5000;

  try {
    await connectDB();
  } catch (error) {
    console.error('Unable to connect to MongoDB; the API server was not started.', error);
    process.exit(1);
  }

  const server = app.listen(port, () => {
    console.log(`OutreachHub API listening at http://localhost:${port}`);
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use.`);
    } else {
      console.error(error);
    }
  });
};

startServer();
