const express = require('express');
const router = express.Router();
const { Resource, ResourceAccessLog } = require('../db').models;

/**
 * GET /api/resources
 * Retrieve all available learning resources
 */
router.get('/', async (req, res) => {
  try {
    const resources = await Resource.find();
    res.status(200).json({
      success: true,
      message: 'Resources retrieved successfully.',
      count: resources.length,
      data: resources
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resources.'
    });
  }
});

/**
 * GET /api/resources/:id
 * Retrieve a specific resource by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Resource ID is required and must be a valid string.'
      });
    }

    const resource = await Resource.findById(id.trim());

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: `Resource with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Resource retrieved successfully.',
      data: resource
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resource.'
    });
  }
});

/**
 * POST /api/resources/:id/access
 * Log access to a resource (tracking learning progress)
 */
router.post('/:id/access', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const errors = [];

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Resource ID is required.' });
    }

    if (!userId || typeof userId !== 'string' || !userId.trim()) {
      errors.push({ field: 'userId', message: 'User ID is required.' });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
        message: 'Validation failed for resource access.'
      });
    }

    const resource = await Resource.findById(id.trim());
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: `Resource with ID '${id}' not found.`
      });
    }

    const log = await ResourceAccessLog.create({
      resourceId: id.trim(),
      userId: userId.trim()
    });

    res.status(201).json({
      success: true,
      message: `Successfully accessed '${resource.title}'.`,
      data: {
        id: log._id,
        userId: log.userId,
        resourceId: log.resourceId,
        resourceTitle: resource.title,
        accessedAt: log.accessedAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to log resource access.'
    });
  }
});

/**
 * POST /api/resources
 * Create a new resource (Admin CRUD)
 */
router.post('/', async (req, res) => {
  try {
    const { id, title, description } = req.body;
    const errors = [];

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Resource ID is required.' });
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

    const existing = await Resource.findById(id.trim());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Resource with ID '${id}' already exists.`
      });
    }

    const resource = await Resource.create({
      _id: id.trim(),
      title: title.trim(),
      description: description ? description.trim() : undefined
    });

    res.status(201).json({
      success: true,
      message: 'Resource created successfully.',
      data: resource
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to create resource.'
    });
  }
});

/**
 * PUT /api/resources/:id
 * Update an existing resource (Admin CRUD)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description } = req.body;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Resource ID is required.'
      });
    }

    const existing = await Resource.findById(id.trim());
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Resource with ID '${id}' not found.`
      });
    }

    if (title !== undefined) existing.title = title.trim();
    if (description !== undefined) existing.description = description ? description.trim() : undefined;

    await existing.save();

    res.status(200).json({
      success: true,
      message: 'Resource updated successfully.',
      data: existing
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to update resource.'
    });
  }
});

/**
 * DELETE /api/resources/:id
 * Delete a resource (Admin CRUD)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Resource ID is required.'
      });
    }

    const resource = await Resource.findByIdAndDelete(id.trim());
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: `Resource with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Resource '${id}' deleted successfully.`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete resource.'
    });
  }
});

module.exports = router;
