const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Clothes', 'Furniture', 'Electronics', 'Books', 'Other']
  },
  images: [{
    type: String,
    required: true
  }],
  isFree: {
    type: Boolean,
    required: true
  },
  price: {
    type: Number,
    required: function() {
      return !this.isFree;
    },
    min: 0
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'pending', 'claimed'],
    default: 'available'
  },
  confirmed: {
    type: Boolean,
    default: false
  },
  pickupLocation: {
    address: String,
    coordinates: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        required: true
      }
    }
  },
  contactPreference: {
    type: String,
    enum: ['email', 'phone', 'inApp'],
    default: 'inApp'
  }
}, {
  timestamps: true
});

// Index for geospatial queries
itemSchema.index({ "pickupLocation.coordinates": "2dsphere" });

module.exports = mongoose.model('Item', itemSchema); 