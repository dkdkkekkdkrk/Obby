require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const verbindeMitDB = require('./db');
const authRoutes = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/auth', authRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3000;

verbindeMitDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚲 Server läuft auf http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Konnte nicht starten, DB-Verbindung fehlgeschlagen:', err.message);
    process.exit(1);
  });
