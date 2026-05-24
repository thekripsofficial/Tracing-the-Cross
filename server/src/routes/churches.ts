import { Router, Request, Response } from 'express';
import { getProfileByWebsite } from '../services/churchProfileService';
import { getAllChurchesFromDb, getChurchFromDbById, getNearbyChurches } from '../services/churchListService';

const router = Router();

/**
 * GET /api/churches
 * Returns all churches from the database joined with their AI-scraped profiles.
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const churches = await getAllChurchesFromDb();
    return res.json(churches);
  } catch (err: any) {
    console.error('[GET /api/churches]', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/churches/nearby?minLat=&maxLat=&minLng=&maxLng=&limit=
 * Returns churches within the bounding box, capped at limit.
 */
router.get('/nearby', async (req: Request, res: Response) => {
  const { minLat, maxLat, minLng, maxLng, limit } = req.query;
  const nums = [minLat, maxLat, minLng, maxLng].map(Number);
  if (nums.some(isNaN)) {
    return res.status(400).json({ error: 'minLat, maxLat, minLng, maxLng are required numbers' });
  }
  const cap = Math.min(Math.max(Number(limit) || 100, 1), 500);
  try {
    const churches = await getNearbyChurches(nums[0], nums[1], nums[2], nums[3], cap);
    return res.json(churches);
  } catch (err: any) {
    console.error('[GET /api/churches/nearby]', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/churches/:id
 * Returns a single church by numeric DB id.
 */
router.get('/:id(\\d+)', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  try {
    const church = await getChurchFromDbById(id);
    if (!church) return res.status(404).json({ error: 'Church not found' });
    return res.json(church);
  } catch (err: any) {
    console.error('[GET /api/churches/:id]', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/churches/profile?website=https://saddleback.com
 *
 * Returns AI-scraped denomination, service times, and leadership for a church
 * matched by its website URL.
 */
router.get('/profile', async (req: Request, res: Response) => {
  const { website } = req.query;

  if (!website || typeof website !== 'string') {
    return res.status(400).json({ error: 'Missing required query param: website' });
  }

  try {
    const profile = await getProfileByWebsite(website);

    if (!profile) {
      return res.status(404).json({ error: 'No profile found for this website.' });
    }

    return res.json(profile);
  } catch (err: any) {
    console.error('[/api/churches/profile]', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
