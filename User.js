const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-zA-Z0-9_]+$/, // nur Buchstaben, Zahlen, Unterstrich
    },
    passwordHash: {
      type: String,
      required: true,
    },
    // Beispiel-Spielstand, passend zum Bike-Obby-Spiel
    coins: { type: Number, default: 0 },
    checkpoint: { type: Number, default: 0 },
    upgrades: {
      speed: { type: Number, default: 0 },
      accel: { type: Number, default: 0 },
      jump: { type: Number, default: 0 },
    },
    skin: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
