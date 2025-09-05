import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { PORT, CORS_ORIGIN } from './env';
import authRoutes from './routes/auth';
import surveyRoutes from './routes/survey';
import responseRoutes from './routes/response';

const app = express();
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get('/', (_req, res) => res.json({ ok: true, service: 'survey-api' }));

app.use('/auth', authRoutes);
app.use('/surveys', surveyRoutes);
app.use('/responses', responseRoutes);

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err?.status || 500;
  res.status(status).json({ error: err?.message || 'Internal Server Error' });
});

app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
