const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function init(){
  await pool.query(`
    CREATE TABLE IF NOT EXISTS persons (
      id SERIAL PRIMARY KEY,
      pib TEXT NOT NULL,
      account TEXT NOT NULL,
      created TIMESTAMP WITH TIME ZONE DEFAULT now()
    )
  `);
}

app.post('/api/save', async (req, res) => {
  const { pib, account } = req.body || {};
  if(!pib || !account) return res.status(400).json({ error: 'Missing pib or account' });
  try{
    const result = await pool.query('INSERT INTO persons(pib, account) VALUES($1,$2) RETURNING id', [pib, account]);
    res.json({ id: result.rows[0].id });
  }catch(err){
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
init().then(()=>{
  app.listen(PORT, ()=> console.log('Server listening on', PORT));
}).catch(err=>{
  console.error('Failed to initialize DB', err);
  process.exit(1);
});
