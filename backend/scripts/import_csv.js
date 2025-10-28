// usage: node import_csv.js path/to/file.csv
const fs = require('fs');
const parse = require('csv-parse');
const path = require('path');
require('dotenv').config();
const { sequelize, Message } = require('../models');

function computeUrgency(body) {
  const LOWER = body.toLowerCase();
  const keywords = {
    refund: 5,
    charge: 4,
    urgent: 6,
    immediate: 5,
    failed: 4,
    'not working': 5,
    down: 4,
    'cannot login': 5,
    'cannot log in': 5,
    'password': 2,
    'cancel': 4,
    'error': 3,
    '!': 1
  };
  let score = 0;
  for (const k in keywords) {
    if (LOWER.includes(k)) score += keywords[k];
  }
  return Math.min(10, score);
}

async function run() {
  const file = process.argv[2] || path.join(__dirname, 'sample_messages.csv');
  if (!fs.existsSync(file)) {
    console.error('CSV file not found:', file);
    process.exit(1);
  }
  await sequelize.sync();
  const content = fs.readFileSync(file);
  parse(content, { columns: true, trim: true }, async (err, records) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }
    for (const r of records) {
      const score = computeUrgency(r.body || '');
      await Message.create({
        customerName: r.customerName || null,
        customerEmail: r.customerEmail || null,
        body: r.body || '',
        receivedAt: r.receivedAt ? new Date(r.receivedAt) : new Date(),
        urgentScore: score,
        urgentFlag: score >= 5
      });
    }
    console.log(`Imported ${records.length} messages`);
    process.exit(0);
  });
}

run();
