const { Message } = require('../models');
const { broadcastNewMessage, broadcastUpdate } = require('../socket');

/**
 * A simple keyword based urgency estimator
 * gives points for presence of keywords like "refund", "cancel", "not working", "urgent"
 */
function computeUrgency(body) {
  const LOWER = body.toLowerCase();
  const keywords = {
    refund: 5,
    charge: 4,
    refund: 5,
    urgent: 6,
    immediate: 5,
    failed: 4,
    'not working': 5,
    down: 4,
    'cannot login': 5,
    'cannot log in': 5,
    'password': 2,
    'cancel': 4,
    'wrong': 2,
    'error': 3,
    'lost': 3,
    'stuck': 3,
    '!': 1
  };
  let score = 0;
  for (const k in keywords) {
    if (LOWER.includes(k)) score += keywords[k];
  }
  return Math.min(10, score); // cap 0-10
}

exports.createMessage = async (req, res) => {
  try {
    const { customerName, customerEmail, body } = req.body;
    if (!body) return res.status(400).json({ error: 'body required' });

    const score = computeUrgency(body);
    const urgentFlag = score >= 5;

    const message = await Message.create({
      customerName,
      customerEmail,
      body,
      urgentScore: score,
      urgentFlag
    });

    // broadcast
    broadcastNewMessage(message);
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    // support query params like ?unresponded=true&urgent=true&email=customer@email.com
    const where = {};
    if (req.query.unresponded === 'true') where.responded = false;
    if (req.query.urgent === 'true') where.urgentFlag = true;
    
    // Filter by email if provided (case-insensitive)
    if (req.query.email) {
      const { Op } = require('sequelize');
      where.customerEmail = { [Op.like]: req.query.email };
      console.log(`🔍 Filtering messages by email: ${req.query.email}`);
    }

    const messages = await Message.findAll({
      where,
      order: [['receivedAt', 'DESC']]
    });
    
    console.log(`📊 Found ${messages.length} message(s) for query:`, req.query);
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

exports.getMessageById = async (req, res) => {
  try {
    const message = await Message.findByPk(req.params.id);
    if (!message) return res.status(404).json({ error: 'not found' });
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

exports.respondToMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { responseBody, agentName } = req.body;
    const message = await Message.findByPk(id);
    if (!message) return res.status(404).json({ error: 'not found' });

    message.responseBody = responseBody;
    message.responded = true;
    message.respondedAt = new Date();
    message.assignedAgent = agentName || null;

    await message.save();

    broadcastUpdate(message);
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};
