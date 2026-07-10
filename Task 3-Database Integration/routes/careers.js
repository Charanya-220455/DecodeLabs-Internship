const express = require('express');
const router = express.Router();
const { Career, CareerInterest } = require('../db').models;

/**
 * GET /api/careers
 * Retrieve all available AI career paths
 */
router.get('/', async (req, res) => {
  try {
    const careers = await Career.find();
    res.status(200).json({
      success: true,
      message: 'Career paths retrieved successfully.',
      count: careers.length,
      data: careers
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve career paths.'
    });
  }
});

/**
 * GET /api/careers/:id
 * Retrieve a specific career path by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Career ID is required and must be a valid string.'
      });
    }

    const career = await Career.findById(id.trim());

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
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve career path.'
    });
  }
});

/**
 * POST /api/careers/:id/interest
 * Express interest in a career path
 */
router.post('/:id/interest', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, email, experience } = req.body;
    const errors = [];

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

    const career = await Career.findById(id.trim());
    if (!career) {
      return res.status(404).json({
        success: false,
        message: `Career with ID '${id}' not found.`
      });
    }

    const interest = await CareerInterest.create({
      careerId: id.trim(),
      userId: userId.trim(),
      email: email.trim(),
      experience: experience.trim()
    });

    res.status(201).json({
      success: true,
      message: `Interest recorded in '${career.title}' career path.`,
      data: {
        id: interest._id,
        userId: interest.userId,
        email: interest.email,
        careerId: interest.careerId,
        careerTitle: career.title,
        experience: interest.experience,
        registeredAt: interest.registeredAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to process career interest.'
    });
  }
});

/**
 * POST /api/careers
 * Create a new career path (Admin CRUD)
 */
router.post('/', async (req, res) => {
  try {
    const { id, title, description } = req.body;
    const errors = [];

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Career ID is required.' });
    }
    if (!title || typeof title !== 'string' || !title.trim()) {
      errors.push({ field: 'title', message: 'Title is required.' });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
        message: 'Validation failed.'
      });
    }

    const existing = await Career.findById(id.trim());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Career with ID '${id}' already exists.`
      });
    }

    const career = await Career.create({
      _id: id.trim(),
      title: title.trim(),
      description: description ? description.trim() : undefined
    });

    res.status(201).json({
      success: true,
      message: 'Career created successfully.',
      data: career
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to create career.'
    });
  }
});

/**
 * PUT /api/careers/:id
 * Update an existing career (Admin CRUD)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Career ID is required.'
      });
    }

    const existing = await Career.findById(id.trim());
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Career with ID '${id}' not found.`
      });
    }

    if (title !== undefined) existing.title = title.trim();
    if (description !== undefined) existing.description = description ? description.trim() : undefined;

    await existing.save();

    res.status(200).json({
      success: true,
      message: 'Career updated successfully.',
      data: existing
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to update career.'
    });
  }
});

/**
 * DELETE /api/careers/:id
 * Delete a career (Admin CRUD)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Career ID is required.'
      });
    }

    const career = await Career.findByIdAndDelete(id.trim());
    if (!career) {
      return res.status(404).json({
        success: false,
        message: `Career with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Career '${id}' deleted successfully.`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete career.'
    });
  }
});

module.exports = router;
