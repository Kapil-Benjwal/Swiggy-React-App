import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { config } from './shared/config.js';
import { sequelize, Models } from './shared/db.js';
import { errorHandler } from './shared/middleware/errorHandler.js';
import authRouter from './routes/auth.js';
import machinesRouter from './routes/machines.js';
import cleaningLogsRouter from './routes/cleaningLogs.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/auth', authRouter);
app.use('/machines', machinesRouter);
app.use('/cleaning-logs', cleaningLogsRouter);

app.use(errorHandler);

async function start() {
  try {
    await sequelize.authenticate();
    // Ensure models are in sync only in development without destructive changes
    if (process.env.NODE_ENV === 'development' && process.env.DB_SYNC === 'true') {
      await sequelize.sync({ alter: true });
    }
    const port = Number(config.port);
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`API listening on http://localhost:${port}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Initialize associations by importing Models
void Models;

start();

