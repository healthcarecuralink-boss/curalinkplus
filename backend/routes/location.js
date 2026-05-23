const express = require('express');

module.exports = (pool) => {
  const router = express.Router();

  // Nurse updates their location via token (no login needed)
  router.post('/update/:token', async (req, res) => {
    const { lat, lng } = req.body;
    if (!lat || !lng) return res.status(400).json({ error: 'lat/lng required' });
    try {
      const result = await pool.query(
        `UPDATE nurses SET current_lat=$1, current_lng=$2, last_location_update=NOW()
         WHERE location_token=$3 RETURNING id, name, status`,
        [lat, lng, req.params.token]
      );
      if (!result.rows[0]) return res.status(404).json({ error: 'Invalid token' });
      res.json({ success: true, nurse: result.rows[0] });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get nurse info by token (for the nurse's share page)
  router.get('/nurse/:token', async (req, res) => {
    try {
      const result = await pool.query(
        'SELECT id, name, status, agency_id FROM nurses WHERE location_token=$1',
        [req.params.token]
      );
      if (!result.rows[0]) return res.status(404).json({ error: 'Invalid link' });
      const agency = await pool.query('SELECT name FROM agencies WHERE id=$1', [result.rows[0].agency_id]);
      res.json({ nurse: result.rows[0], agency: agency.rows[0] });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
