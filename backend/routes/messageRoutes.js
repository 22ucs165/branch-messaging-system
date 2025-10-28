const express = require('express');
const router = express.Router();
const controller = require('../controllers/messageController');

// list messages (must be before /:id to avoid conflicts)
router.get('/', controller.getMessages);

// create message (endpoint also used by static form)
router.post('/', controller.createMessage);

// get message by id
router.get('/:id', controller.getMessageById);

// respond to message
router.post('/:id/respond', controller.respondToMessage);

module.exports = router;
