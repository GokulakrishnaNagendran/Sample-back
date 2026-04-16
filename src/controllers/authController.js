const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Customer = require('../models/Customer');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// ── POST /api/auth/register ───────────────────────────────────
const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { name, email, password, phone } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ success: false, message: 'Email already registered.' });

    // Create user
    const user = await User.create({ name, email, password, phone });

    // Also create a customer record with lowercase email
    const nameParts = name.trim().split(/\s+/);
    const firstName = nameParts[0] || name;
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'User';
    const phoneNumber = phone || 'Not Provided';

    const customer = await Customer.create({
      firstName,
      lastName,
      email: email.toLowerCase(),
      phone: phoneNumber,
      status: 'active',
      accountType: 'regular',
      source: 'website',
    });

    console.log('✓ New customer created:', customer.email);
    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/auth/login ──────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: 'Email and password required.' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account deactivated.' });

    const token = signToken(user._id);
    user.password = undefined;
    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/auth/me ──────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── PUT /api/auth/me ──────────────────────────────────────────
const updateMe = async (req, res) => {
  try {
    const { name, phone, accountType, addresses } = req.body;
    const updateData = { name, phone };
    if (accountType) updateData.accountType = accountType;
    if (addresses) updateData.addresses = addresses;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    );

    // Sync changes to Customer model
    if (user && user.email) {
      const customerUpdateData = {};
      if (name) {
        const nameParts = name.trim().split(/\s+/);
        customerUpdateData.firstName = nameParts[0] || name;
        customerUpdateData.lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'User';
      }
      if (phone) customerUpdateData.phone = phone;
      if (accountType) customerUpdateData.accountType = accountType;

      if (Object.keys(customerUpdateData).length > 0) {
        // Use findOneAndUpdate to ensure we get the result
        const result = await Customer.findOneAndUpdate(
          { email: user.email.toLowerCase() },
          { $set: customerUpdateData },
          { new: true }
        );
        console.log('✓ Customer sync result:', result ? 'SUCCESS' : 'Customer not found');
      }
    }

    res.json({ success: true, user });
  } catch (err) {
    console.error('Update error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/auth/me/addresses ───────────────────────────────
const addAddress = async (req, res) => {
  try {
    const { label, full_name, fullName, phone, line1, line2, city, state, pincode } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.addresses.push({
      label: label || 'Home',
      fullName: fullName || full_name || '',
      phone: phone || '',
      line1: line1 || '',
      line2: line2 || '',
      city: city || '',
      state: state || '',
      pincode: pincode || '',
    });
    await user.save();
    res.status(201).json({ success: true, addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── DELETE /api/auth/me/addresses/:addressId ──────────────────
const deleteAddress = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.addressId);
    await user.save();
    res.json({ success: true, addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/auth/forgot-password ───────────────────────────
// In production: email the reset token. Here we return it directly for dev.
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email required.' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'No account with that email.' });

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000; // 15 min
    await user.save({ validateBeforeSave: false });

    // TODO: In production, send resetToken via email (e.g. nodemailer/sendgrid).
    // The token is intentionally NOT returned in the response for security.
    // Example email link: `${process.env.FRONTEND_URL}/reset-password/${resetToken}`
    console.log(`[DEV ONLY] Reset token for ${email}: ${resetToken}`);
    res.json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/auth/reset-password/:token ─────────────────────
const resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) return res.status(400).json({ success: false, message: 'Token invalid or expired.' });

    const { password } = req.body;
    if (!password || password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    const token = signToken(user._id);
    res.json({ success: true, message: 'Password reset successful.', token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { register, login, getMe, updateMe, addAddress, deleteAddress, forgotPassword, resetPassword };
