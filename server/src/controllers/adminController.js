const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Item = require('../models/Item');
const Message = require('../models/Message');

const adminController = {
  login: async (req, res) => {
    try {
      const { password } = req.body;
      if (password === process.env.ADMIN_PASSWORD) {
        const token = jwt.sign({ role: 'admin' }, process.env.ADMIN_PASSWORD, { expiresIn: '1h' });
        return res.json({ token });
      }
      res.status(401).json({ message: 'Invalid admin password' });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  },

  getUsers: async (req, res) => {
    try {
      const users = await User.find().select('-password -publicKey');
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  },

  getItems: async (req, res) => {
    try {
      const items = await Item.find().populate('postedBy', 'username email');
      res.json(items);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  },

  getMessages: async (req, res) => {
    try {
      const messages = await Message.find().populate('sender recipient', 'username');
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  },

  createItem: async (req, res) => {
    try {
      const item = new Item({
        ...req.body,
        postedBy: req.body.postedBy || req.user.id
      });
      await item.save();
      res.status(201).json(item);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  },

  updateItemStatus: async (req, res) => {
    try {
      const item = await Item.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true }
      );
      if (!item) {
        return res.status(404).json({ message: 'Item not found' });
      }
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  },

  deleteItem: async (req, res) => {
    try {
      const item = await Item.findByIdAndDelete(req.params.id);
      if (!item) {
        return res.status(404).json({ message: 'Item not found' });
      }
      res.json({ message: 'Item deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  }
};

module.exports = adminController; 