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
    const { customerName, customerEmail, body, branch } = req.body;
    if (!body) return res.status(400).json({ error: 'body required' });

    const score = computeUrgency(body);
    const urgentFlag = score >= 5;

    const message = await Message.create({
      customerName,
      customerEmail,
      body,
      urgentScore: score,
      urgentFlag,
      branch: branch || 'general',
      status: 'PENDING'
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
    if (req.query.branch) where.branch = req.query.branch;
    if (req.query.status) where.status = req.query.status;
    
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
    const { responseBody, agentName, agentId } = req.body;
    const message = await Message.findByPk(id);
    if (!message) return res.status(404).json({ error: 'not found' });

    // If locked by another agent and not expired, block
    const now = new Date();
    if (message.lockOwnerId && message.lockOwnerId !== agentId) {
      if (!message.lockExpiresAt || new Date(message.lockExpiresAt) > now) {
        return res.status(409).json({ 
          error: 'locked', 
          message: `Locked by ${message.lockOwnerName}`,
          lockOwnerName: message.lockOwnerName
        });
      }
    }

    message.responseBody = responseBody;
    message.responded = true;
    message.respondedAt = new Date();
  message.assignedAgent = agentName || null;
  message.status = 'ANSWERED';
  message.lockOwnerId = null;
  message.lockOwnerName = null;
  message.lockExpiresAt = null;

    await message.save();

    broadcastUpdate(message);
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// Acquire a lock on a message for an agent
exports.lockMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId, agentName, ttlMs = 5 * 60 * 1000 } = req.body; // default 5 min
    if (!agentId || !agentName) return res.status(400).json({ error: 'agentId and agentName required' });

    const message = await Message.findByPk(id);
    if (!message) return res.status(404).json({ error: 'not found' });

    const now = new Date();
    const expired = !message.lockExpiresAt || new Date(message.lockExpiresAt) <= now;

    if (message.lockOwnerId && message.lockOwnerId !== agentId && !expired) {
      return res.status(409).json({ error: 'locked', lockOwnerName: message.lockOwnerName });
    }

    message.lockOwnerId = agentId;
    message.lockOwnerName = agentName;
    message.lockExpiresAt = new Date(now.getTime() + Number(ttlMs));
    message.status = 'IN_PROGRESS';
    await message.save();

    broadcastUpdate(message);
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// Release a lock (if held by the agent)
exports.unlockMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId } = req.body;
    if (!agentId) return res.status(400).json({ error: 'agentId required' });

    const message = await Message.findByPk(id);
    if (!message) return res.status(404).json({ error: 'not found' });

    if (message.lockOwnerId && message.lockOwnerId !== agentId) {
      return res.status(409).json({ error: 'locked', lockOwnerName: message.lockOwnerName });
    }

    message.lockOwnerId = null;
    message.lockOwnerName = null;
    message.lockExpiresAt = null;
    if (!message.responded) message.status = 'PENDING';
    await message.save();

    broadcastUpdate(message);
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};

// Keep the lock alive (extend)
exports.keepaliveLock = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId, ttlMs = 5 * 60 * 1000 } = req.body;
    const message = await Message.findByPk(id);
    if (!message) return res.status(404).json({ error: 'not found' });
    if (message.lockOwnerId !== agentId) return res.status(409).json({ error: 'not-lock-owner' });
    message.lockExpiresAt = new Date(Date.now() + Number(ttlMs));
    await message.save();
    res.json(message);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server error' });
  }
};
