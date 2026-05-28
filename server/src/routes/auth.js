const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Register new user
router.post('/register', authController.register);

// Login user
router.post('/login', authController.login);

// Get current user profile (requires authentication)
router.get('/profile',
  auth,
  authController.getProfile
);

// Update user profile (requires authentication)
router.put('/profile',
  auth,
  upload.single('profilePicture'),
  authController.updateProfile
);

// Get user's public key for encryption
router.get('/public-key/:userId', authController.getPublicKey);

module.exports = router; 