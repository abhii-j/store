const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken } = require('../middleware/auth');
// const { uuid } = require('../helpers');

const uuid = require('../helpers/uuid');
console.log(uuid);

// List stores with avg rating
router.get('/', async (req, res) => {
  const [stores] = await pool.query(`
    SELECT s.id, s.name, s.email, s.address,
      IFNULL(ROUND((SELECT AVG(r.rating) FROM ratings r WHERE r.store_id=s.id),2),0) AS avgRating
    FROM stores s
  `);
  res.json({ stores });
});

// Submit/Update rating
router.post('/:id/rate', verifyToken, async (req, res) => {
  const storeId = req.params.id;
  const userId = req.user.id;
  const rating = parseInt(req.body.rating, 10);
  if (!rating || rating < 1 || rating > 5) return res.status(422).json({ message: 'Rating must be 1–5' });

  const [exists] = await pool.query('SELECT id FROM ratings WHERE user_id=? AND store_id=?', [userId, storeId]);
  if (exists.length) {
    await pool.query('UPDATE ratings SET rating=? WHERE user_id=? AND store_id=?', [rating, userId, storeId]);
  } else {
    await pool.query('INSERT INTO ratings (id,user_id,store_id,rating) VALUES (?,?,?,?)', [uuid(), userId, storeId, rating]);
  }

  const [[avg]] = await pool.query('SELECT ROUND(AVG(rating),2) AS avgRating FROM ratings WHERE store_id=?', [storeId]);
  res.json({ message: exists.length ? 'Rating updated' : 'Rating created', avgRating: avg.avgRating });
});

module.exports = router;
