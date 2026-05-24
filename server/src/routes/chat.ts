import { Router, Request, Response } from 'express';
import { chat } from '../services/chatService';

const router = Router();

/**
 * POST /api/chat
 * Body: { question: string, perspectiveSlug: string, sessionId?: string, contextChurchName?: string }
 * Returns: { answer, perspectiveLabel, citations, sessionId }
 */
router.post('/', async (req: Request, res: Response) => {
  const { question, perspectiveSlug, sessionId, contextChurchName } = req.body;

  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    return res.status(400).json({ error: 'question is required' });
  }
  if (!perspectiveSlug || typeof perspectiveSlug !== 'string') {
    return res.status(400).json({ error: 'perspectiveSlug is required' });
  }

  try {
    const result = await chat({
      question: question.trim(),
      perspectiveSlug,
      sessionId: sessionId ?? undefined,
      contextChurchName: contextChurchName ?? undefined,
    });
    return res.json(result);
  } catch (err: any) {
    console.error('[POST /api/chat]', err.message);
    return res.status(500).json({ error: 'Failed to generate response' });
  }
});

export default router;
