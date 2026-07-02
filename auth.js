const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const pruefeLogin = require('../middleware/auth');

const router = express.Router();

function erstelleToken(user) {
  return jwt.sign(
    { userId: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// ---------- REGISTRIEREN ----------
router.post('/register', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ fehler: 'Username und Passwort werden benötigt.' });
    }
    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ fehler: 'Username muss 3-20 Zeichen lang sein.' });
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res.status(400).json({ fehler: 'Username darf nur Buchstaben, Zahlen und _ enthalten.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ fehler: 'Passwort muss mindestens 6 Zeichen lang sein.' });
    }

    const existiertBereits = await User.findOne({ username: username.toLowerCase() });
    if (existiertBereits) {
      return res.status(409).json({ fehler: 'Dieser Username ist bereits vergeben.' });
    }

    const runden = parseInt(process.env.BCRYPT_ROUNDS, 10) || 12;
    const passwordHash = await bcrypt.hash(password, runden);

    const user = await User.create({
      username: username.toLowerCase(),
      passwordHash,
    });

    const token = erstelleToken(user);
    res.status(201).json({
      nachricht: 'Registrierung erfolgreich!',
      token,
      user: { id: user._id, username: user.username, coins: user.coins },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ fehler: 'Serverfehler bei der Registrierung.' });
  }
});

// ---------- LOGIN ----------
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ fehler: 'Username und Passwort werden benötigt.' });
    }

    const user = await User.findOne({ username: username.toLowerCase() });
    if (!user) {
      return res.status(401).json({ fehler: 'Username oder Passwort falsch.' });
    }

    const stimmtUeberein = await bcrypt.compare(password, user.passwordHash);
    if (!stimmtUeberein) {
      return res.status(401).json({ fehler: 'Username oder Passwort falsch.' });
    }

    const token = erstelleToken(user);
    res.json({
      nachricht: 'Login erfolgreich!',
      token,
      user: {
        id: user._id,
        username: user.username,
        coins: user.coins,
        checkpoint: user.checkpoint,
        upgrades: user.upgrades,
        skin: user.skin,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ fehler: 'Serverfehler beim Login.' });
  }
});

// ---------- EIGENES PROFIL (geschützt) ----------
router.get('/me', pruefeLogin, async (req, res) => {
  const user = await User.findById(req.userId).select('-passwordHash');
  if (!user) return res.status(404).json({ fehler: 'Benutzer nicht gefunden.' });
  res.json({ user });
});

// ---------- SPIELSTAND SPEICHERN (geschützt) ----------
router.put('/spielstand', pruefeLogin, async (req, res) => {
  const { coins, checkpoint, upgrades, skin } = req.body;
  const update = {};
  if (coins !== undefined) update.coins = coins;
  if (checkpoint !== undefined) update.checkpoint = checkpoint;
  if (upgrades !== undefined) update.upgrades = upgrades;
  if (skin !== undefined) update.skin = skin;

  const user = await User.findByIdAndUpdate(req.userId, update, { new: true }).select('-passwordHash');
  res.json({ nachricht: 'Spielstand gespeichert.', user });
});

module.exports = router;
