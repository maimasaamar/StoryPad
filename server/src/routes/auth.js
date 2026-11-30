import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { SECRET_KEY } from '../middleware/auth.js';

const router = express.Router();

// Signup endpoint
router.post('/signup', async (req, res) => {
  const { firstName, lastName, username, email, password } = req.body;

  try {
    const normalizedEmail = email?.trim();
    const normalizedUsername = username?.trim();

    if (!firstName?.trim() || !lastName?.trim() || !normalizedUsername || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'All signup fields are required'
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }]
    }).collation({ locale: 'en', strength: 2 });

    if (existingUser) {
      const emailExists = existingUser.email.toLowerCase() === normalizedEmail.toLowerCase();
      return res.status(400).json({
        success: false,
        message: emailExists ? 'Email already exists' : 'Username already exists'
      });
    }

    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create a new user
    const newUser = new User({
      firstName,
      lastName,
      username,
      email,
      password: hashedPassword, // Save hashed password
    });

    await newUser.save();
    res.status(201).json({ 
      success: true, 
      message: 'User created successfully' 
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  const identifier = (req.body.identifier || req.body.email || req.body.username || '').trim();
  const { password } = req.body;

  try {
    console.log('🔍 Login attempt for:', identifier);

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email/username and password are required'
      });
    }

    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }]
    }).collation({ locale: 'en', strength: 2 });

    if (!user) {
      console.log('❌ User not found:', identifier);
      return res.status(400).json({
        success: false,
        message: 'Invalid email/username or password',
      });
    }

    console.log('✅ User found:', user.username);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('❌ Password mismatch for:', identifier);
      return res.status(400).json({
        success: false,
        message: 'Invalid email/username or password',
      });
    }

    console.log('✅ Password matches for:', user.username);

    // Generate token
    const token = jwt.sign(
      { id: user._id },
      SECRET_KEY,
      { expiresIn: '3d' }
    ); 

    console.log('✅ Token generated for:', user.username);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      username: user.username,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role || 'user' 
      }
    });

    console.log('✅ Login response sent for:', user.username);

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

export default router;