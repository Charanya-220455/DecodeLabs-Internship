const express = require('express');
const router = express.Router();
const { Course, CourseEnrollment } = require('../db').models;

/**
 * GET /api/courses
 * Retrieve all available courses
 * Query Params: level (optional) - Filter by level (Beginner, Intermediate, Advanced)
 */
router.get('/', async (req, res) => {
  try {
    const { level } = req.query;
    let courses;

    if (level) {
      const validLevels = ['Beginner', 'Intermediate', 'Advanced'];
      if (!validLevels.includes(level)) {
        return res.status(400).json({
          success: false,
          message: `Invalid level. Must be one of: ${validLevels.join(', ')}`
        });
      }
      courses = await Course.find({ level });
    } else {
      courses = await Course.find();
    }

    res.status(200).json({
      success: true,
      message: 'Courses retrieved successfully.',
      count: courses.length,
      data: courses
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve courses.'
    });
  }
});

/**
 * GET /api/courses/:id
 * Retrieve a specific course by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Course ID is required and must be a valid string.'
      });
    }

    const course = await Course.findById(id.trim());

    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Course with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course retrieved successfully.',
      data: course
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve course.'
    });
  }
});

/**
 * POST /api/courses/:id/enroll
 * Enroll in a specific course
 */
router.post('/:id/enroll', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, email } = req.body;
    const errors = [];

    const isValidEmail = (value) => {
      return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    };

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Course ID is required.' });
    }

    if (!userId || typeof userId !== 'string' || !userId.trim()) {
      errors.push({ field: 'userId', message: 'User ID is required.' });
    }

    if (!email || !isValidEmail(email)) {
      errors.push({ field: 'email', message: 'A valid email address is required.' });
    }

    if (errors.length) {
      return res.status(400).json({
        success: false,
        errors,
        message: 'Validation failed for course enrollment.'
      });
    }

    const course = await Course.findById(id.trim());
    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Course with ID '${id}' not found.`
      });
    }

    const enrollment = await CourseEnrollment.create({
      courseId: id.trim(),
      userId: userId.trim(),
      email: email.trim()
    });

    res.status(201).json({
      success: true,
      message: `Successfully enrolled in '${course.title}'.`,
      data: {
        id: enrollment._id,
        userId: enrollment.userId,
        email: enrollment.email,
        courseId: enrollment.courseId,
        courseTitle: course.title,
        level: course.level,
        duration: course.duration,
        enrolledAt: enrollment.enrolledAt
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to process course enrollment.'
    });
  }
});

/**
 * POST /api/courses
 * Create a new course (Admin CRUD)
 */
router.post('/', async (req, res) => {
  try {
    const { id, title, description, level, duration, image } = req.body;
    const errors = [];

    if (!id || typeof id !== 'string' || !id.trim()) {
      errors.push({ field: 'id', message: 'Course ID is required.' });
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

    const existing = await Course.findById(id.trim());
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Course with ID '${id}' already exists.`
      });
    }

    const course = await Course.create({
      _id: id.trim(),
      title: title.trim(),
      description: description ? description.trim() : undefined,
      level: level ? level.trim() : undefined,
      duration: duration ? duration.trim() : undefined,
      image: image ? image.trim() : undefined
    });

    res.status(201).json({
      success: true,
      message: 'Course created successfully.',
      data: course
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to create course.'
    });
  }
});

/**
 * PUT /api/courses/:id
 * Update an existing course (Admin CRUD)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, level, duration, image } = req.body;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Course ID is required.'
      });
    }

    const existing = await Course.findById(id.trim());
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Course with ID '${id}' not found.`
      });
    }

    if (title !== undefined) existing.title = title.trim();
    if (description !== undefined) existing.description = description ? description.trim() : undefined;
    if (level !== undefined) existing.level = level ? level.trim() : undefined;
    if (duration !== undefined) existing.duration = duration ? duration.trim() : undefined;
    if (image !== undefined) existing.image = image ? image.trim() : undefined;

    await existing.save();

    res.status(200).json({
      success: true,
      message: 'Course updated successfully.',
      data: existing
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to update course.'
    });
  }
});

/**
 * DELETE /api/courses/:id
 * Delete a course (Admin CRUD)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Course ID is required.'
      });
    }

    const course = await Course.findByIdAndDelete(id.trim());
    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Course with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Course '${id}' deleted successfully.`
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete course.'
    });
  }
});

module.exports = router;
