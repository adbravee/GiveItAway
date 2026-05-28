const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item'
  },
  content: {
    type: String,
    required: true,
    encrypted: true // This will be encrypted before saving
  },
  encryptionMetadata: {
    algorithm: String,
    iv: String // Initialization vector for encryption
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: Date,
  conversationId: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

// Create compound index for efficient conversation retrieval
messageSchema.index({ conversationId: 1, createdAt: -1 });

// Method to create a unique conversation ID between two users
messageSchema.statics.createConversationId = function(userId1, userId2) {
  return [userId1, userId2].sort().join('_');
};

module.exports = mongoose.model('Message', messageSchema); 