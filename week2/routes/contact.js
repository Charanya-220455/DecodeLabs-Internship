const express = require('express');
const router = express.Router();

const isValidEmail = (value) => {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

router.post('/', (req, res) => {
  try {
    const { name, email, message } = req.body;
    const errors = [];

    if (!name || typeof name !== 'string' || !name.trim()) {
      errors.push({ field: 'name', message: 'Name is required.' });
    }
    if (!email || !isValidEmail(email)) {
      errors.push({ field: 'email', message: 'A valid email address is required.' });
    }
    if (!message || typeof message !== 'string' || !message.trim()) {
      errors.push({ field: 'message', message: 'Message cannot be empty.' });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
        message: 'Validation failed for contact submission.'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Contact request received successfully. We will be in touch shortly.',
      data: {
        name: name.trim(),
        email: email.trim(),
        message: message.trim(),
        submittedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process contact request.'
    });
  }
});

module.exports = router;
