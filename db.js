const mongoose = require('mongoose');

async function verbindeMitDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI fehlt in der .env Datei');
  }

  mongoose.connection.on('connected', () => {
    console.log('✅ Mit MongoDB verbunden:', mongoose.connection.name);
  });
  mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB Verbindungsfehler:', err.message);
  });

  await mongoose.connect(uri);
}

module.exports = verbindeMitDB;
