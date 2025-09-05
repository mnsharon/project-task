import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { requireAuth, AuthedRequest } from '../middleware/auth';
import { SubmitResponseSchema } from '../types/zodSchemas';

const prisma = new PrismaClient();
const router = Router();

router.post('/', requireAuth, async (req: AuthedRequest, res: Response) => {
  const parsed = SubmitResponseSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const { surveyId, answers } = parsed.data;

  const survey = await prisma.survey.findUnique({ where: { id: surveyId }, select: { id: true } });
  if (!survey) return res.status(404).json({ error: 'Survey not found' });

  const qIds = answers.map(a => a.questionId);
  const validQs = await prisma.question.findMany({ where: { surveyId, id: { in: qIds } }, select: { id: true } });
  const validSet = new Set(validQs.map(q => q.id));
  const invalid = qIds.filter(id => !validSet.has(id));
  if (invalid.length) return res.status(400).json({ error: 'Invalid question(s)', invalid });

  const answersCreate = answers.map(a => ({
    questionId: a.questionId,
    value: Array.isArray(a.value) ? JSON.stringify(a.value) : String(a.value ?? '')
  }));

  const created = await prisma.response.create({
    data: {
      userId: req.user!.userId,
      surveyId,
      answers: { create: answersCreate }
    },
    include: { survey: true, answers: true }
  });

  return res.status(201).json(created);
});

router.get('/mine', requireAuth, async (req: AuthedRequest, res: Response) => {
  const responses = await prisma.response.findMany({
    where: { userId: req.user!.userId },
    include: { survey: true, answers: true },
    orderBy: { createdAt: 'desc' }
  });
  return res.json(responses);
});

export default router;
