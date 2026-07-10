const express = require('express');
const router = express.Router();
const { Roadmap, RoadmapEnrollment } = require('../db').models;

/**
 * GET /api/roadmaps
 * Retrieve all available learning roadmaps
 */
router.get('/', async (req, res) => {
  try {
    const roadmaps = await Roadmap.find();
    res.status(200).json({
      success: true,
      message: 'Roadmaps retrieved successfully.',
      data: roadmaps
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve roadmaps.'
    });
  }
});

/**
 * GET /api/roadmaps/:id
 * Retrieve a specific roadmap by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Roadmap ID is required and must be a valid string.'
      });
    }

    const roadmap = await Roadmap.findById(id.trim());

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
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve roadmap.'
    });
  }
});

/**
 * POST /api/roadmaps/:id/enroll
 * Enroll in a specific roadmap
 */
router.post('/:id/enroll', async (req, res) => {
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

    const roadmap = await Roadmap.findById(id.trim());
    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: `Roadmap with ID '${id}' not found.`
      });
    }

    const enrollment = await RoadmapEnrollment.create({
      roadmapId: id.trim(),
      userId: userId.trim()
    });

    res.status(201).json({
      success: true,
      message: `Successfully enrolled in '${roadmap.title}' roadmap.`,
      data: {
        id: enrollment._id,
        userId: enrollment.userId,
        roadmapId: enrollment.roadmapId,
        roadmapTitle: roadmap.title,
        enrolledAt: enrollment.enrolledAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to process roadmap enrollment.'
    });
  }
});

/**
 * POST /api/roadmaps
 * Create a new roadmap (Admin CRUD)
 */
router.post('/', async (req, res) => {
  try {
    const { id, title, description, path } = req.body;
    const errors = [];

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Roadmap ID is required.' });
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

    const existing = await Roadmap.findById(id.trim());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Roadmap with ID '${id}' already exists.`
      });
    }

    const roadmap = await Roadmap.create({
      _id: id.trim(),
      title: title.trim(),
      description: description ? description.trim() : undefined,
      path: Array.isArray(path) ? path : []
    });

    res.status(201).json({
      success: true,
      message: 'Roadmap created successfully.',
      data: roadmap
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to create roadmap.'
    });
  }
});

/**
 * PUT /api/roadmaps/:id
 * Update an existing roadmap (Admin CRUD)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, path } = req.body;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Roadmap ID is required.'
      });
    }

    const existing = await Roadmap.findById(id.trim());
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Roadmap with ID '${id}' not found.`
      });
    }

    if (title !== undefined) existing.title = title.trim();
    if (description !== undefined) existing.description = description ? description.trim() : undefined;
    if (path !== undefined) existing.path = Array.isArray(path) ? path : [];

    await existing.save();

    res.status(200).json({
      success: true,
      message: 'Roadmap updated successfully.',
      data: existing
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to update roadmap.'
    });
  }
});

/**
 * DELETE /api/roadmaps/:id
 * Delete a roadmap (Admin CRUD)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Roadmap ID is required.'
      });
    }

    const roadmap = await Roadmap.findByIdAndDelete(id.trim());
    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: `Roadmap with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Roadmap '${id}' deleted successfully.`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete roadmap.'
    });
  }
});

module.exports = router;
