import jwt from 'jsonwebtoken';

const ACCESS_SECRET = process.env.ACCESS_SECRET || 'dev-access-secret';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'dev-refresh-secret';

export function signAccess<T extends object>(payload: T) {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '15m' });
}
export function signRefresh<T extends object>(payload: T) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
}
export function verifyAccess<T = any>(token: string): T {
  return jwt.verify(token, ACCESS_SECRET) as T;
}
export function verifyRefresh<T = any>(token: string): T {
  return jwt.verify(token, REFRESH_SECRET) as T;
}
