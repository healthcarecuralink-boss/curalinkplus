require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

app.use('/api/auth', require('./routes/auth')(pool));
app.use('/api/nurses', require('./routes/nurses')(pool));
app.use('/api/agency', require('./routes/agency')(pool));
app.use('/api/location', require('./routes/location')(pool));

app.get('/health', (req, res) => res.json({ status: 'ok', app: 'CuralinkPlus' }));

const PORT = process.env.PORT || 4001;
app.listen(PORT, () => console.log(`CuralinkPlus API on port ${PORT}`));
