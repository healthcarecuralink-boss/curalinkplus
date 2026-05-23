const express = require('express');
const auth = require('../middleware/auth');
const crypto = require('crypto');

module.exports = (pool) => {
  const router = express.Router();

  // GET all nurses for agency
  router.get('/', auth, async (req, res) => {
    try {
      const result = await pool.query(
        'SELECT * FROM nurses WHERE agency_id = $1 ORDER BY name',
        [req.agency.id]
      );
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST add nurse
  router.post('/', auth, async (req, res) => {
    const { name, phone, pincode, area, services, equipment } = req.body;
    if (!name || !phone) return res.status(400).json({ error: 'Name and phone required' });
    try {
      const token = crypto.randomBytes(16).toString('hex');
      const result = await pool.query(
        `INSERT INTO nurses (agency_id, name, phone, pincode, area, services, equipment, location_token)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [req.agency.id, name, phone, pincode || '500034', area || 'Hyderabad',
         services || ['nurse'], equipment || [], token]
      );
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PATCH update nurse status
  router.patch('/:id/status', auth, async (req, res) => {
    const { status } = req.body;
    try {
      const result = await pool.query(
        'UPDATE nurses SET status=$1 WHERE id=$2 AND agency_id=$3 RETURNING *',
        [status, req.params.id, req.agency.id]
      );
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PATCH update nurse equipment
  router.patch('/:id/equipment', auth, async (req, res) => {
    const { equipment } = req.body;
    try {
      const result = await pool.query(
        'UPDATE nurses SET equipment=$1 WHERE id=$2 AND agency_id=$3 RETURNING *',
        [equipment, req.params.id, req.agency.id]
      );
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // DELETE nurse
  router.delete('/:id', auth, async (req, res) => {
    try {
      await pool.query('DELETE FROM nurses WHERE id=$1 AND agency_id=$2', [req.params.id, req.agency.id]);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
