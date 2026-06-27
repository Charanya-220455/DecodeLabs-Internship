const express = require('express');
const router = express.Router();
const roadmaps = require('../data/roadmaps');

/**
 * GET /api/roadmaps
 * Retrieve all available learning roadmaps
 * Response: Array of roadmap objects with id, title, description, and path
 */
router.get('/', (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Roadmaps retrieved successfully.',
      data: roadmaps
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve roadmaps.'
    });
  }
});

/**
 * GET /api/roadmaps/:id
 * Retrieve a specific roadmap by ID
 * Params: id (string) - The roadmap ID
 * Response: Single roadmap object or 404 error
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Roadmap ID is required and must be a valid string.'
      });
    }

    const roadmap = roadmaps.find(r => r.id === id.trim());

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: `Roadmap with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Roadmap retrieved successfully.',
      data: roadmap
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve roadmap.'
    });
  }
});

/**
 * POST /api/roadmaps/:id/enroll
 * Enroll in a specific roadmap
 * Body: { userId (string) }
 * Response: Success message with enrollment data
 */
router.post('/:id/enroll', (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const errors = [];

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Roadmap ID is required.' });
    }

    if (!userId || typeof userId !== 'string' || !userId.trim()) {
      errors.push({ field: 'userId', message: 'User ID is required.' });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
        message: 'Validation failed for roadmap enrollment.'
      });
    }

    const roadmap = roadmaps.find(r => r.id === id.trim());
    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: `Roadmap with ID '${id}' not found.`
      });
    }

    res.status(201).json({
      success: true,
      message: `Successfully enrolled in '${roadmap.title}' roadmap.`,
      data: {
        userId: userId.trim(),
        roadmapId: id.trim(),
        roadmapTitle: roadmap.title,
        enrolledAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process roadmap enrollment.'
    });
  }
});

module.exports = router;
