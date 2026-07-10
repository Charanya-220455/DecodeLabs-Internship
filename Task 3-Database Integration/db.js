const mongoose = require('mongoose');
const models = require('./models');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ai-learning-hub-test';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB database at:', MONGODB_URI);
    initializeDatabase();
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB database:', err.message);
  });

const db = mongoose.connection;

/**
 * Initializes seeding check for MongoDB collections.
 */
async function initializeDatabase() {
  try {
    // 1. Seed Roadmaps
    const roadmapsCount = await models.Roadmap.countDocuments();
    if (roadmapsCount === 0) {
      const roadmapsSeed = require('./data/roadmaps');
      const seededData = roadmapsSeed.map(item => ({
        _id: item.id,
        title: item.title,
        description: item.description,
        path: item.path
      }));
      await models.Roadmap.insertMany(seededData);
      console.log('Seeded roadmaps collection.');
    }

    // 2. Seed Courses
    const coursesCount = await models.Course.countDocuments();
    if (coursesCount === 0) {
      const coursesSeed = require('./data/courses');
      const seededData = coursesSeed.map(item => ({
        _id: item.id,
        title: item.title,
        description: item.description,
        level: item.level,
        duration: item.duration,
        image: item.image
      }));
      await models.Course.insertMany(seededData);
      console.log('Seeded courses collection.');
    }

    // 3. Seed Tools
    const toolsCount = await models.Tool.countDocuments();
    if (toolsCount === 0) {
      const toolsSeed = require('./data/tools');
      const seededData = toolsSeed.map(item => ({
        _id: item.id,
        name: item.name,
        description: item.description,
        category: item.category
      }));
      await models.Tool.insertMany(seededData);
      console.log('Seeded tools collection.');
    }

    // 4. Seed Careers
    const careersCount = await models.Career.countDocuments();
    if (careersCount === 0) {
      const careersSeed = require('./data/careers');
      const seededData = careersSeed.map(item => ({
        _id: item.id,
        title: item.title,
        description: item.description
      }));
      await models.Career.insertMany(seededData);
      console.log('Seeded careers collection.');
    }

    // 5. Seed Resources
    const resourcesCount = await models.Resource.countDocuments();
    if (resourcesCount === 0) {
      const resourcesSeed = require('./data/resources');
      const seededData = resourcesSeed.map(item => ({
        _id: item.id,
        title: item.title,
        description: item.description
      }));
      await models.Resource.insertMany(seededData);
      console.log('Seeded resources collection.');
    }

    console.log('MongoDB verification and auto-seeding checks finished.');
  } catch (error) {
    console.error('Failed to initialize/seed MongoDB database:', error);
  }
}

module.exports = {
  db,
  models
};
