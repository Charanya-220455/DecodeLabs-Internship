const express = require('express');
const router = express.Router();
const resources = require('../data/resources');

/**
 * GET /api/resources
 * Retrieve all available learning resources
 * Response: Array of resource objects with id, title, and description
 */
router.get('/', (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Resources retrieved successfully.',
      count: resources.length,
      data: resources
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resources.'
    });
  }
});

/**
 * GET /api/resources/:id
 * Retrieve a specific resource by ID
 * Params: id (string) - The resource ID
 * Response: Single resource object or 404 error
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Resource ID is required and must be a valid string.'
      });
    }

    const resource = resources.find(r => r.id === id.trim());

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
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve resource.'
    });
  }
});

/**
 * POST /api/resources/:id/access
 * Log access to a resource (tracking learning progress)
 * Body: { userId (string) }
 * Response: Success message with access log
 */
router.post('/:id/access', (req, res) => {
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

    const resource = resources.find(r => r.id === id.trim());
    if (!resource) {
      return res.status(404).json({
        success: false,
        message: `Resource with ID '${id}' not found.`
      });
    }

    res.status(201).json({
      success: true,
      message: `Successfully accessed '${resource.title}'.`,
      data: {
        userId: userId.trim(),
        resourceId: id.trim(),
        resourceTitle: resource.title,
        accessedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to log resource access.'
    });
  }
});

module.exports = router;
