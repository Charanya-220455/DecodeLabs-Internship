const express = require('express');
const router = express.Router();
const tools = require('../data/tools');

/**
 * GET /api/tools
 * Retrieve all available AI tools and frameworks
 * Query Params: category (optional) - Filter by category (Framework, Model hub, Library)
 * Response: Array of tool objects
 */
router.get('/', (req, res) => {
  try {
    const { category } = req.query;
    let filteredTools = tools;

    if (category) {
      const validCategories = ['Framework', 'Model hub', 'Library'];
      if (!validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Must be one of: ${validCategories.join(', ')}`
        });
      }
      filteredTools = tools.filter(t => t.category === category);
    }

    res.status(200).json({
      success: true,
      message: 'Tools retrieved successfully.',
      count: filteredTools.length,
      data: filteredTools
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tools.'
    });
  }
});

/**
 * GET /api/tools/:id
 * Retrieve a specific tool by ID
 * Params: id (string) - The tool ID
 * Response: Single tool object or 404 error
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Tool ID is required and must be a valid string.'
      });
    }

    const tool = tools.find(t => t.id === id.trim());

    if (!tool) {
      return res.status(404).json({
        success: false,
        message: `Tool with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Tool retrieved successfully.',
      data: tool
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tool.'
    });
  }
});

/**
 * POST /api/tools/:id/save
 * Save/bookmark a tool for later reference
 * Body: { userId (string) }
 * Response: Success message with save confirmation
 */
router.post('/:id/save', (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const errors = [];

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Tool ID is required.' });
    }

    if (!userId || typeof userId !== 'string' || !userId.trim()) {
      errors.push({ field: 'userId', message: 'User ID is required.' });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
        message: 'Validation failed for saving tool.'
      });
    }

    const tool = tools.find(t => t.id === id.trim());
    if (!tool) {
      return res.status(404).json({
        success: false,
        message: `Tool with ID '${id}' not found.`
      });
    }

    res.status(201).json({
      success: true,
      message: `Successfully saved '${tool.name}'.`,
      data: {
        userId: userId.trim(),
        toolId: id.trim(),
        toolName: tool.name,
        category: tool.category,
        savedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to save tool.'
    });
  }
});

module.exports = router;
