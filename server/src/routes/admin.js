const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const upload = require('../middleware/upload');
const adminController = require('../controllers/adminController');

// Admin login route (public)
router.post('/login', adminController.login);

// Protected admin routes
router.use(adminAuth);

// User management
router.get('/users', adminController.getUsers);

// Item management
router.get('/items', adminController.getItems);
router.post('/items', upload.array('images', 5), adminController.createItem);
router.put('/items/:id/status', adminController.updateItemStatus);
router.delete('/items/:id', adminController.deleteItem);

// Message management
router.get('/messages', adminController.getMessages);

module.exports = router; 