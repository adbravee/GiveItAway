const Message = require('../models/Message');
const User = require('../models/User');
const crypto = require('crypto');

// Send a new message
exports.sendMessage = async (req, res) => {
  try {
    const { recipientId, content, itemId } = req.body;
    const senderId = req.user._id;

    // Validate required fields
    if (!recipientId || !content) {
      return res.status(400).json({ message: 'Recipient ID and content are required' });
    }

    // Create message
    const message = new Message({
      sender: senderId,
      recipient: recipientId,
      item: itemId,
      content: content,
      conversationId: Message.createConversationId(senderId, recipientId)
    });

    await message.save();

    // Populate sender and recipient details for the socket event
    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'username')
      .populate('recipient', 'username')
      .populate('item', 'title images');

    // Emit socket event for real-time updates
    req.app.get('io').to(message.conversationId).emit('new_message', populatedMessage);

    res.status(201).json(populatedMessage);
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ message: 'Failed to send message' });
  }
};

// Get conversation messages
exports.getConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const conversationId = Message.createConversationId(req.user._id, userId);

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .populate('sender', 'username')
      .populate('recipient', 'username')
      .populate('item', 'title images');

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark message as read
exports.markAsRead = async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    if (message.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    message.read = true;
    message.readAt = new Date();
    await message.save();

    res.json(message);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get unread message count
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      recipient: req.user._id,
      read: false
    });

    res.json({ unreadCount: count });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add a new controller to list conversation threads
exports.getConversationsList = async (req, res) => {
  try {
    const userId = req.user._id;
    const convIds = await Message.distinct('conversationId', {
      $or: [{ sender: userId }, { recipient: userId }],
    });

    const conversations = await Promise.all(
      convIds.map(async (convId) => {
        const lastMessages = await Message.find({ conversationId: convId })
          .sort({ createdAt: -1 })
          .limit(1)
          .populate('sender', 'username profilePicture')
          .populate('recipient', 'username profilePicture');
        if (!lastMessages.length) return null;
        const msg = lastMessages[0];
        const otherUserId =
          msg.sender._id.toString() === userId.toString()
            ? msg.recipient._id
            : msg.sender._id;
        const otherUser = await User.findById(otherUserId).select('username profilePicture');
        const unreadCount = await Message.countDocuments({
          conversationId: convId,
          recipient: userId,
          read: false,
        });
        return { user: otherUser, lastMessage: msg, unreadCount };
      })
    );

    res.json(conversations.filter(Boolean));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete conversation
exports.deleteConversation = async (req, res) => {
  try {
    const { userId } = req.params;
    const conversationId = Message.createConversationId(req.user._id, userId);

    await Message.deleteMany({ conversationId });

    res.json({ message: 'Conversation deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 