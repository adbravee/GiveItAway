const Item = require('../models/Item');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');

// Create a new item
exports.createItem = async (req, res) => {
  try {
    // Extract and normalize fields
    const { title, description, category, isFree: isFreeRaw, price: priceRaw, address } = req.body;
    const isFreeBool = isFreeRaw === 'true' || isFreeRaw === true;
    // Parse price to number, defaulting to 0 if free or invalid
    const parsedPrice = isFreeBool ? 0 : parseFloat(priceRaw) || 0;
    // Parse coordinates if provided (lat in coordinates[0], lng in coordinates[1])
    const lat = parseFloat(req.body['coordinates[0]']);
    const lng = parseFloat(req.body['coordinates[1]']);
    const coords = !isNaN(lat) && !isNaN(lng) ? [lng, lat] : undefined;
    const pickupLocation = {
      address: address || '',
      coordinates: {
        type: 'Point',
        coordinates: coords || [0, 0]
      }
    };

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'At least one image is required' });
    }

    // Upload images to Cloudinary
    let uploadedImages = [];
    try {
      uploadedImages = await Promise.all(
        req.files.map(file => cloudinary.uploader.upload(file.path))
      );
    } catch (uploadError) {
      console.error('Cloudinary upload error:', uploadError);
      return res.status(500).json({ message: 'Failed to upload images to Cloudinary' });
    }

    // Clean up temporary files
    req.files.forEach(file => {
      try {
        fs.unlinkSync(file.path);
      } catch (unlinkError) {
        console.error('Failed to delete temporary file:', unlinkError);
      }
    });

    const item = new Item({
      title,
      description,
      category,
      images: uploadedImages.map(img => img.secure_url),
      isFree: isFreeBool,
      price: parsedPrice,
      postedBy: req.user._id,
      pickupLocation
    });

    await item.save();
    res.status(201).json(item);
  } catch (error) {
    console.error('Item creation error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to create item' });
  }
};

// Get all items with filters
exports.getItems = async (req, res) => {
  try {
    const { category, status, isFree, maxPrice, minPrice, sort } = req.query;
    const query = {};

    if (category) query.category = category;
    if (status) query.status = status;
    if (isFree !== undefined) query.isFree = isFree;
    if (maxPrice || minPrice) {
      query.price = {};
      if (maxPrice) query.price.$lte = maxPrice;
      if (minPrice) query.price.$gte = minPrice;
    }

    const sortOptions = {};
    if (sort === 'price') sortOptions.price = 1;
    if (sort === '-price') sortOptions.price = -1;
    if (sort === 'date') sortOptions.createdAt = 1;
    if (sort === '-date') sortOptions.createdAt = -1;

    const items = await Item.find(query)
      .sort(sortOptions)
      .populate('postedBy', 'username email rating')
      .exec();

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single item
exports.getItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('postedBy', 'username email rating')
      .exec();
    
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update item status
exports.updateItemStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Only allow the owner or admin to update status
    if (req.user.role !== 'admin' && item.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    item.status = status;
    if (status === 'claimed') {
      item.confirmed = true;
    }

    await item.save();
    res.json(item);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete item
exports.deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Only allow the owner or admin to delete
    if (req.user.role !== 'admin' && item.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete images from cloudinary
    for (const imageUrl of item.images) {
      try {
        const publicId = imageUrl.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(publicId);
      } catch (err) {
        console.error('Failed to delete image from Cloudinary:', err);
      }
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Search items by location
exports.searchByLocation = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 10000 } = req.query; // maxDistance in meters

    const items = await Item.find({
      'pickupLocation.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    }).populate('postedBy', 'username email rating');

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 