const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

module.exports = (pool) => {
  const router = express.Router();
  const SECRET = process.env.JWT_SECRET || 'curalinkplus_secret';

  router.post('/register', async (req, res) => {
    const { name, phone, email, password, pincode, area } = req.body;
    if (!name || !phone || !password) return res.status(400).json({ error: 'Missing fields' });
    try {
      const hash = await bcrypt.hash(password, 10);
      const result = await pool.query(
        'INSERT INTO agencies (name, phone, email, password_hash, pincode, area) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id, name, phone, area, pincode',
        [name, phone, email || null, hash, pincode || '500034', area || 'Hyderabad']
      );
      const agency = result.rows[0];
      const token = jwt.sign({ id: agency.id }, SECRET, { expiresIn: '30d' });
      res.json({ token, agency });
    } catch (err) {
      if (err.code === '23505') return res.status(400).json({ error: 'Phone already registered' });
      res.status(500).json({ error: err.message });
    }
  });

  router.post('/login', async (req, res) => {
    const { phone, password } = req.body;
    try {
      const result = await pool.query('SELECT * FROM agencies WHERE phone = $1', [phone]);
      const agency = result.rows[0];
      if (!agency) return res.status(400).json({ error: 'Agency not found' });
      const valid = await bcrypt.compare(password, agency.password_hash);
      if (!valid) return res.status(400).json({ error: 'Wrong password' });
      const token = jwt.sign({ id: agency.id }, SECRET, { expiresIn: '30d' });
      res.json({ token, agency: { id: agency.id, name: agency.name, phone: agency.phone, area: agency.area, pincode: agency.pincode } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/pincodes', async (req, res) => {
    try {
      const result = await pool.query('SELECT * FROM hyd_areas ORDER BY area_name');
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
