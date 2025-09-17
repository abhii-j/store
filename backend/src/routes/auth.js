const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const uuid = require('../helpers/uuid'); // import the function directly
require('dotenv').config();

// Password: 8-16 chars, at least 1 uppercase, 1 special char
const passwordRegex = /^(?=.{8,16}$)(?=.*[A-Z])(?=.*[\W_]).*$/;

router.post('/signup', [
  body('name').isLength({ min: 2, max: 60 }),
  body('email').isEmail(),
  body('password').matches(passwordRegex),
  body('address').isLength({ max: 400 }).optional()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() });

  const { name, email, password, address } = req.body;

  try {
    const [exists] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
    if (exists.length) return res.status(409).json({ message: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const id = await uuid();                                             // ✅ generate UUID correctly

    await pool.query(
      'INSERT INTO users (id, name, email, password, address, role) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, email, hashed, address || null, 'user']
    );

    const token = jwt.sign({ id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id, name, email, role: 'user' } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
