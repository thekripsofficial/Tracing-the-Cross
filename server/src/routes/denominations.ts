import { Router, Request, Response } from 'express';
import pool from '../db/client';

const router = Router();

/**
 * GET /api/denominations
 * Returns all denominations with their tradition family joined in.
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(`
      SELECT
        d.id,
        d.slug,
        d.name,
        d.founded,
        d.founders,
        d.membership,
        d.overview,
        d.schism_from,
        d.schism_year,
        d.schism_reason,
        d.notable_schisms,
        d.core_tenets,
        d.communion_term,
        d.communion_access,
        d.baptism_view,
        d.polity,
        d.worship_style,
        d.updated_at,
        tf.name  AS tradition_family,
        tf.color AS tradition_color
      FROM denominations d
      LEFT JOIN tradition_families tf ON tf.id = d.tradition_family_id
      WHERE d.slug IS NOT NULL
      ORDER BY tf.name, d.name
    `);
    return res.json(result.rows);
  } catch (err: any) {
    console.error('[GET /api/denominations]', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/denominations/:slug
 * Returns a single denomination by slug, with tradition family and related churches.
 */
router.get('/:slug', async (req: Request, res: Response) => {
  const { slug } = req.params;
  try {
    const denomResult = await pool.query(`
      SELECT
        d.*,
        tf.name  AS tradition_family,
        tf.color AS tradition_color
      FROM denominations d
      LEFT JOIN tradition_families tf ON tf.id = d.tradition_family_id
      WHERE d.slug = $1
    `, [slug]);

    if (denomResult.rows.length === 0) {
      return res.status(404).json({ error: 'Denomination not found' });
    }

    const denom = denomResult.rows[0];

    // Fetch churches that match this denomination via church_profiles
    const churchResult = await pool.query(`
      SELECT c.id, c.name, cp.denomination, c.address, c.latitude, c.longitude
      FROM churches c
      JOIN church_profiles cp ON cp.church_id = c.id
      WHERE LOWER(cp.denomination) ILIKE $1
         OR LOWER(cp.denomination) ILIKE $2
      ORDER BY c.name
      LIMIT 50
    `, [`%${denom.name.toLowerCase()}%`, `%${String(slug).replace(/-/g, ' ')}%`]);

    return res.json({
      ...denom,
      churches: churchResult.rows,
    });
  } catch (err: any) {
    console.error('[GET /api/denominations/:slug]', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/denominations/tradition-families
 * Returns all tradition family groupings.
 */
router.get('/tradition-families', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM tradition_families ORDER BY name'
    );
    return res.json(result.rows);
  } catch (err: any) {
    console.error('[GET /api/denominations/tradition-families]', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
