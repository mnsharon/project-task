import { Router, type Request, type Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { signAccess, signRefresh, verifyRefresh } from '../utils/jwt';

const prisma = new PrismaClient();
const router = Router();

router.post('/register', async (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'Email in use' });

  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, passwordHash: hash } });

  const accessToken = signAccess({ userId: user.id, email: user.email });
  const refreshToken = signRefresh({ userId: user.id, email: user.email });
  return res.status(201).json({ accessToken, refreshToken, user: { id: user.id, email: user.email } });
});

router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const accessToken = signAccess({ userId: user.id, email: user.email });
  const refreshToken = signRefresh({ userId: user.id, email: user.email });
  return res.json({ accessToken, refreshToken, user: { id: user.id, email: user.email } });
});

router.post('/refresh', async (req: Request, res: Response) => {
  const token = req.body?.refreshToken;
  if (!token) return res.status(400).json({ error: 'Missing refreshToken' });
  try {
    const payload = verifyRefresh<{ userId: string; email: string }>(token);
    const accessToken = signAccess({ userId: payload.userId, email: payload.email });
    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: 'Invalid refreshToken' });
  }
});

export default router;
