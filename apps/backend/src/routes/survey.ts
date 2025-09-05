import { Router, type Request, type Response } from 'express';
import { PrismaClient } from '@prisma/client';
// If your folder is "middlewares", use the next line:
import { requireAuth } from '../middleware/auth';
// If your folder is "middleware", use this instead:
// import { requireAuth } from '../middleware/auth';

const prisma = new PrismaClient();
const router = Router();

/**
 * Create a survey with questions
 * Body:
 * {
 *   "title": "Waterlily Intake",
 *   "description": "Quick intake survey (optional)",
 *   "questions": [
 *     { "title":"Full name","type":"TEXT","required":true,"order":1 },
 *     { "title":"Age","type":"NUMBER","required":true,"order":2 },
 *     { "title":"Birthdate","type":"DATE","required":false,"order":3 },
 *     { "title":"Gender","type":"SELECT","required":false,"order":4,"options":["Male","Female","Non-binary","Prefer not to say"] },
 *     { "title":"Conditions","type":"MULTISELECT","required":false,"order":5,"options":["Diabetes","Hypertension","None"] }
 *   ]
 * }
 */
router.post('/', requireAuth, async (req: Request, res: Response) => {
  const { title, description, questions } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title required' });

  const created = await prisma.survey.create({
    data: {
      title,
      description: description || null,
      questions: {
        create: (Array.isArray(questions) ? questions : []).map((q: any, i: number) => ({
          title: q.title,
          type: q.type, // "TEXT" | "NUMBER" | "DATE" | "SELECT" | "MULTISELECT"
          required: !!q.required,
          order: q.order ?? i + 1,
          description: q.description ?? null,
          // schema has options: String? → store array as JSON string
          options: Array.isArray(q.options)
            ? JSON.stringify(q.options)
            : (typeof q.options === 'string' ? q.options : null)
        }))
      }
    },
    include: { questions: { orderBy: { order: 'asc' } } }
  });

  return res.status(201).json(created);
});

router.get('/', requireAuth, async (_req: Request, res: Response) => {
  const surveys = await prisma.survey.findMany({
    include: { questions: { orderBy: { order: 'asc' } } },
    orderBy: { createdAt: 'desc' }
  });
  return res.json(surveys);
});

router.get('/:id', requireAuth, async (req: Request, res: Response) => {
  const survey = await prisma.survey.findUnique({
    where: { id: req.params.id },
    include: { questions: { orderBy: { order: 'asc' } } }
  });
  if (!survey) return res.status(404).json({ error: 'Not found' });
  return res.json(survey);
});

export default router;
