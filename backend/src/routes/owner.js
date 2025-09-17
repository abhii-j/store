const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/dashboard', verifyToken, requireRole('owner'), async (req, res) => {
  const ownerId = req.user.id;
  const [stores] = await pool.query('SELECT id, name FROM stores WHERE owner_id=?', [ownerId]);

  const storeIds = stores.map(s => s.id);
  if (!storeIds.length) return res.json({ stores: [], ratings: [], averages: {} });

  const placeholders = storeIds.map(() => '?').join(',');
  const [ratings] = await pool.query(
    `SELECT r.store_id, r.rating, u.name AS user_name
     FROM ratings r JOIN users u ON r.user_id=u.id
     WHERE r.store_id IN (${placeholders})`, storeIds
  );

  const [avgs] = await pool.query(
    `SELECT store_id, ROUND(AVG(rating),2) AS avgRating FROM ratings WHERE store_id IN (${placeholders}) GROUP BY store_id`,
    storeIds
  );
  const avgMap = {}; avgs.forEach(a => { avgMap[a.store_id] = a.avgRating; });

  res.json({ stores, ratings, averages: avgMap });
});

module.exports = router;
