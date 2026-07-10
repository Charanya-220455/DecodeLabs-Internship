const express = require('express');
const router = express.Router();
const careers = require('../data/careers');

/**
 * GET /api/careers
 * Retrieve all available AI career paths
 * Response: Array of career objects with id, title, and description
 */
router.get('/', (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Career paths retrieved successfully.',
      count: careers.length,
      data: careers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve career paths.'
    });
  }
});

/**
 * GET /api/careers/:id
 * Retrieve a specific career path by ID
 * Params: id (string) - The career ID
 * Response: Single career object or 404 error
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Career ID is required and must be a valid string.'
      });
    }

    const career = careers.find(c => c.id === id.trim());

    if (!career) {
      return res.status(404).json({
        success: false,
        message: `Career with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Career path retrieved successfully.',
      data: career
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve career path.'
    });
  }
});

/**
 * POST /api/careers/:id/interest
 * Express interest in a career path
 * Body: { userId (string), email (string), experience (string) }
 * Response: Success message with interest registration
 */
router.post('/:id/interest', (req, res) => {
  try {
    const { id } = req.params;
    const { userId, email, experience } = req.body;
    const errors = [];

    // Validation helper
    const isValidEmail = (value) => {
      return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    };

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Career ID is required.' });
    }

    if (!userId || typeof userId !== 'string' || !userId.trim()) {
      errors.push({ field: 'userId', message: 'User ID is required.' });
    }

    if (!email || !isValidEmail(email)) {
      errors.push({ field: 'email', message: 'A valid email address is required.' });
    }

    if (!experience || typeof experience !== 'string' || !experience.trim()) {
      errors.push({ field: 'experience', message: 'Experience level is required.' });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
        message: 'Validation failed for career interest.'
      });
    }

    const career = careers.find(c => c.id === id.trim());
    if (!career) {
      return res.status(404).json({
        success: false,
        message: `Career with ID '${id}' not found.`
      });
    }

    res.status(201).json({
      success: true,
      message: `Interest recorded in '${career.title}' career path.`,
      data: {
        userId: userId.trim(),
        email: email.trim(),
        careerId: id.trim(),
        careerTitle: career.title,
        experience: experience.trim(),
        registeredAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process career interest.'
    });
  }
});

module.exports = router;
