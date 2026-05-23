const express = require('express');
const auth = require('../middleware/auth');

module.exports = (pool) => {
  const router = express.Router();

  // GET agency stats
  router.get('/stats', auth, async (req, res) => {
    try {
      const [nurses, available, on_job, jobs] = await Promise.all([
        pool.query('SELECT COUNT(*) FROM nurses WHERE agency_id=$1', [req.agency.id]),
        pool.query("SELECT COUNT(*) FROM nurses WHERE agency_id=$1 AND status='available'", [req.agency.id]),
        pool.query("SELECT COUNT(*) FROM nurses WHERE agency_id=$1 AND status='on_job'", [req.agency.id]),
        pool.query("SELECT COUNT(*) FROM nurse_jobs WHERE agency_id=$1 AND status='completed'", [req.agency.id]),
      ]);
      res.json({
        total_nurses: parseInt(nurses.rows[0].count),
        available: parseInt(available.rows[0].count),
        on_job: parseInt(on_job.rows[0].count),
        completed_jobs: parseInt(jobs.rows[0].count),
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST assign job to nurse
  router.post('/assign', auth, async (req, res) => {
    const { nurse_id, patient_name, patient_address, patient_pincode, service_type, estimated_minutes } = req.body;
    try {
      await pool.query("UPDATE nurses SET status='on_job' WHERE id=$1 AND agency_id=$2", [nurse_id, req.agency.id]);
      const result = await pool.query(
        `INSERT INTO nurse_jobs (nurse_id, agency_id, patient_name, patient_address, patient_pincode, service_type, estimated_minutes)
         VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
        [nurse_id, req.agency.id, patient_name, patient_address, patient_pincode, service_type, estimated_minutes || 30]
      );
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET active jobs
  router.get('/jobs', auth, async (req, res) => {
    try {
      const result = await pool.query(
        `SELECT j.*, n.name as nurse_name, n.phone as nurse_phone
         FROM nurse_jobs j JOIN nurses n ON j.nurse_id = n.id
         WHERE j.agency_id=$1 AND j.status != 'completed'
         ORDER BY j.assigned_at DESC`,
        [req.agency.id]
      );
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // PATCH complete job
  router.patch('/jobs/:id/complete', auth, async (req, res) => {
    try {
      const job = await pool.query(
        "UPDATE nurse_jobs SET status='completed', completed_at=NOW() WHERE id=$1 AND agency_id=$2 RETURNING *",
        [req.params.id, req.agency.id]
      );
      if (job.rows[0]) {
        await pool.query("UPDATE nurses SET status='available' WHERE id=$1", [job.rows[0].nurse_id]);
      }
      res.json(job.rows[0]);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
