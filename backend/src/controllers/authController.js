const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config/env');
const db = require('../services/dataAccess');

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, mobile, password, address } = req.body;
    const existing = await db.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.createUser({
      name,
      email,
      mobile,
      passwordHash,
      role: 'customer',
      address: address || { line1: '', city: '', state: '', pinCode: '' },
    });

    const token = signToken(user);
    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const userRecord = await db.findUserByEmail(email, { includePassword: true });
    if (!userRecord) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const matches = await bcrypt.compare(password, userRecord.passwordHash);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const { passwordHash, ...safeUser } = userRecord;
    const token = signToken(safeUser);

    res.json({
      message: 'Login successful.',
      token,
      user: safeUser,
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = {};
    if (req.body.name) allowed.name = String(req.body.name).trim();
    if (req.body.mobile) allowed.mobile = String(req.body.mobile).trim();
    if (req.body.address && typeof req.body.address === 'object') {
      allowed.address = {
        line1: String(req.body.address.line1 || '').trim(),
        city: String(req.body.address.city || '').trim(),
        state: String(req.body.address.state || '').trim(),
        pinCode: String(req.body.address.pinCode || '').trim(),
      };
    }

    const updated = await db.updateUser(req.user._id, allowed);
    res.json({ message: 'Profile updated successfully.', user: updated });
  } catch (err) {
    next(err);
  }
};
