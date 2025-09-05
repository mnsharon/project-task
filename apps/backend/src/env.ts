import 'dotenv/config';
export const PORT = Number(process.env.PORT) || 4000;
export const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
export const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
