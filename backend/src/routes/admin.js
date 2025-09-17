const express = require('express');
const router = express.Router();
const pool = require('../db');
const { verifyToken, requireRole } = require('../middleware/auth');
// const { uuid } = require('../helpers');
const uuid = require('../helpers/uuid');                            // or import what you actually need
const bcrypt = require('bcryptjs');

router.use(verifyToken, requireRole('admin'));

// Dashboard counts
router.get('/dashboard', async (req, res) => {
  const [[u]] = await pool.query('SELECT COUNT(*) AS totalUsers FROM users');
  const [[s]] = await pool.query('SELECT COUNT(*) AS totalStores FROM stores');
  const [[r]] = await pool.query('SELECT COUNT(*) AS totalRatings FROM ratings');
  res.json({ totalUsers: u.totalUsers, totalStores: s.totalStores, totalRatings: r.totalRatings });
});

// Create user
router.post('/users', async (req, res) => {
  const { name, email, password, role } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  await pool.query('INSERT INTO users (id,name,email,password,role) VALUES (?,?,?,?,?)', [uuid(), name, email, hashed, role]);
  res.json({ message: 'User created' });
});

// Create store
router.post('/stores', async (req, res) => {
  const { name, email, address, ownerId } = req.body;
  await pool.query('INSERT INTO stores (id,name,email,address,owner_id) VALUES (?,?,?,?,?)', [uuid(), name, email, address, ownerId]);
  res.json({ message: 'Store created' });
});

module.exports = router;
