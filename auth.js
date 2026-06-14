const express = require('express');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validateRegister, validateLogin, handleValidationErrors } = require('../middleware/validators');
const authenticateToken = require('../middleware/authenticateToken');

const router = express.Router();

// REGISTER
router.post('/register', validateRegister, handleValidationErrors, async (req, res) => {
  const { email, username, password } = req.body;

  try {
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(409).json({ message: 'Email or username already exists' });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    const user = await User.create({ email, username, password: hashedPassword });

    const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_me';
    if (!process.env.JWT_SECRET) {
      console.warn('Warning: using default JWT secret. Set JWT_SECRET in .env for production.');
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: user._id, email: user.email, username: user.username }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed: ' + error.message });
  }
});

// LOGIN
router.post('/login', validateLogin, handleValidationErrors, async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_change_me';
    if (!process.env.JWT_SECRET) {
      console.warn('Warning: using default JWT secret. Set JWT_SECRET in .env for production.');
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, email: user.email, username: user.username }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// GET PROFILE (Protected Route)
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('id email username created_at');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Profile fetch failed', error: error.message });
  }
});

// LOGOUT (Client-side token removal is handled on frontend)
router.post('/logout', authenticateToken, (req, res) => {
  res.json({ message: 'Logout successful' });
});

module.exports = router;
