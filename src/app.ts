import express from 'express';
import healthRouter from './routes/health.js';
import uploadRouter from './routes/upload.js';
import backupsRouter from './routes/backups.js';

const app = express();

app.use(healthRouter);
app.use(uploadRouter);
app.use(backupsRouter);

export default app;
