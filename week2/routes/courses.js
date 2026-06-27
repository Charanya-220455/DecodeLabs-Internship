const express = require('express');
const router = express.Router();
const courses = require('../data/courses');

/**
 * GET /api/courses
 * Retrieve all available courses
 * Query Params: level (optional) - Filter by level (Beginner, Intermediate, Advanced)
 * Response: Array of course objects
 */
router.get('/', (req, res) => {
  try {
    const { level } = req.query;
    let filteredCourses = courses;

    if (level) {
      const validLevels = ['Beginner', 'Intermediate', 'Advanced'];
      if (!validLevels.includes(level)) {
        return res.status(400).json({
          success: false,
          message: `Invalid level. Must be one of: ${validLevels.join(', ')}`
        });
      }
      filteredCourses = courses.filter(c => c.level === level);
    }

    res.status(200).json({
      success: true,
      message: 'Courses retrieved successfully.',
      count: filteredCourses.length,
      data: filteredCourses
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve courses.'
    });
  }
});

/**
 * GET /api/courses/:id
 * Retrieve a specific course by ID
 * Params: id (string) - The course ID
 * Response: Single course object or 404 error
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    if (!id || typeof id !== 'string' || !id.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Course ID is required and must be a valid string.'
      });
    }

    const course = courses.find(c => c.id === id.trim());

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
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve course.'
    });
  }
});

/**
 * POST /api/courses/:id/enroll
 * Enroll in a specific course
 * Body: { userId (string), email (string) }
 * Response: Success message with enrollment confirmation
 */
router.post('/:id/enroll', (req, res) => {
  try {
    const { id } = req.params;
    const { userId, email } = req.body;
    const errors = [];

    // Validation helper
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

    const course = courses.find(c => c.id === id.trim());
    if (!course) {
      return res.status(404).json({
        success: false,
        message: `Course with ID '${id}' not found.`
      });
    }

    res.status(201).json({
      success: true,
      message: `Successfully enrolled in '${course.title}'.`,
      data: {
        userId: userId.trim(),
        email: email.trim(),
        courseId: id.trim(),
        courseTitle: course.title,
        level: course.level,
        duration: course.duration,
        enrolledAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process course enrollment.'
    });
  }
});

module.exports = router;
