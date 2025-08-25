import express from 'express';
import authRoutes from './routes/auth.js';
import machineRoutes from './routes/machines.js';
import cleaningRoutes from './routes/cleanings.js';

const app = express();
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/machines', machineRoutes);
app.use('/cleanings', cleaningRoutes);

export default app;

