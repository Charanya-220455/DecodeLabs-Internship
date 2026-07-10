const express = require('express');
const router = express.Router();
const { Tool, SavedTool } = require('../db').models;

/**
 * GET /api/tools
 * Retrieve all available AI tools and frameworks
 * Query Params: category (optional) - Filter by category (Framework, Model hub, Library)
 */
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let tools;

    if (category) {
      const validCategories = ['Framework', 'Model hub', 'Library'];
      if (!validCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category. Must be one of: ${validCategories.join(', ')}`
        });
      }
      tools = await Tool.find({ category });
    } else {
      tools = await Tool.find();
    }

    res.status(200).json({
      success: true,
      message: 'Tools retrieved successfully.',
      count: tools.length,
      data: tools
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tools.'
    });
  }
});

/**
 * GET /api/tools/:id
 * Retrieve a specific tool by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Tool ID is required and must be a valid string.'
      });
    }

    const tool = await Tool.findById(id.trim());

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
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tool.'
    });
  }
});

/**
 * POST /api/tools/:id/save
 * Save/bookmark a tool for later reference
 */
router.post('/:id/save', async (req, res) => {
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

    const tool = await Tool.findById(id.trim());
    if (!tool) {
      return res.status(404).json({
        success: false,
        message: `Tool with ID '${id}' not found.`
      });
    }

    const saved = await SavedTool.create({
      toolId: id.trim(),
      userId: userId.trim()
    });

    res.status(201).json({
      success: true,
      message: `Successfully saved '${tool.name}'.`,
      data: {
        id: saved._id,
        userId: saved.userId,
        toolId: saved.toolId,
        toolName: tool.name,
        category: tool.category,
        savedAt: saved.savedAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to save tool.'
    });
  }
});

/**
 * POST /api/tools
 * Create a new tool (Admin CRUD)
 */
router.post('/', async (req, res) => {
  try {
    const { id, name, description, category } = req.body;
    const errors = [];

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Tool ID is required.' });
    }
    if (!name || typeof name !== 'string' || !name.trim()) {
      errors.push({ field: 'name', message: 'Name is required.' });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
        message: 'Validation failed.'
      });
    }

    const existing = await Tool.findById(id.trim());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Tool with ID '${id}' already exists.`
      });
    }

    const tool = await Tool.create({
      _id: id.trim(),
      name: name.trim(),
      description: description ? description.trim() : undefined,
      category: category ? category.trim() : undefined
    });

    res.status(201).json({
      success: true,
      message: 'Tool created successfully.',
      data: tool
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to create tool.'
    });
  }
});

/**
 * PUT /api/tools/:id
 * Update an existing tool (Admin CRUD)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category } = req.body;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Tool ID is required.'
      });
    }

    const existing = await Tool.findById(id.trim());
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Tool with ID '${id}' not found.`
      });
    }

    if (name !== undefined) existing.name = name.trim();
    if (description !== undefined) existing.description = description ? description.trim() : undefined;
    if (category !== undefined) existing.category = category ? category.trim() : undefined;

    await existing.save();

    res.status(200).json({
      success: true,
      message: 'Tool updated successfully.',
      data: existing
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to update tool.'
    });
  }
});

/**
 * DELETE /api/tools/:id
 * Delete a tool (Admin CRUD)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Tool ID is required.'
      });
    }

    const tool = await Tool.findByIdAndDelete(id.trim());
    if (!tool) {
      return res.status(404).json({
        success: false,
        message: `Tool with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Tool '${id}' deleted successfully.`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete tool.'
    });
  }
});

module.exports = router;
