const express = require('express');
const router = express.Router();
const { ContactSubmission } = require('../db').models;

const isValidEmail = (value) => {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
};

/**
 * POST /api/contact
 * Submit a contact request
 */
router.post('/', async (req, res) => {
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

    const contact = await ContactSubmission.create({
      name: name.trim(),
      email: email.trim(),
      message: message.trim()
    });

    res.status(201).json({
      success: true,
      message: 'Contact request received successfully. We will be in touch shortly.',
      data: {
        id: contact._id,
        name: contact.name,
        email: contact.email,
        message: contact.message,
        submittedAt: contact.submittedAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to process contact request.'
    });
  }
});

/**
 * GET /api/contact
 * Retrieve all contact submissions sorted by submission date descending (Admin only)
 */
router.get('/', async (req, res) => {
  try {
    const submissions = await ContactSubmission.find().sort({ submittedAt: -1 });
    res.status(200).json({
      success: true,
      message: 'Contact submissions retrieved successfully.',
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve contact submissions.'
    });
  }
});

module.exports = router;
