const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Create a new item (requires authentication and image upload)
router.post('/',
  auth,
  upload.array('images', 5),
  itemController.createItem
);

// Get all items (with optional filters)
router.get('/', itemController.getItems);

// Get single item
router.get('/:id', itemController.getItem);

// Update item status (requires authentication)
router.put('/:id/status',
  auth,
  itemController.updateItemStatus
);

// Delete item (requires authentication)
router.delete('/:id',
  auth,
  itemController.deleteItem
);

// Search items by location
router.get('/search/location', itemController.searchByLocation);

module.exports = router; 