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

// lock/unlock/keepalive for concurrency control
router.post('/:id/lock', controller.lockMessage);
router.post('/:id/unlock', controller.unlockMessage);
router.post('/:id/keepalive', controller.keepaliveLock);

module.exports = router;
