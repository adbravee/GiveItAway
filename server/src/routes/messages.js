const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const auth = require('../middleware/auth');

// Send a new message (requires authentication)
router.post('/',
  auth,
  messageController.sendMessage
);

// Get conversation with a user (requires authentication)
router.get('/conversation/:userId',
  auth,
  messageController.getConversation
);

// Mark message as read (requires authentication)
router.put('/:messageId/read',
  auth,
  messageController.markAsRead
);

// Get unread message count (requires authentication)
router.get('/unread/count',
  auth,
  messageController.getUnreadCount
);

// Add route for fetching conversation threads
router.get('/threads',
  auth,
  messageController.getConversationsList
);

// Delete conversation (requires authentication)
router.delete('/conversation/:userId',
  auth,
  messageController.deleteConversation
);

module.exports = router; 