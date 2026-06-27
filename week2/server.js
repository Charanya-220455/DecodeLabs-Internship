const path = require('path');
const express = require('express');
const cors = require('cors');

const roadmapsRouter = require('./routes/roadmaps');
const coursesRouter = require('./routes/courses');
const toolsRouter = require('./routes/tools');
const careersRouter = require('./routes/careers');
const resourcesRouter = require('./routes/resources');
const contactRouter = require('./routes/contact');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use('/api/roadmaps', roadmapsRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/tools', toolsRouter);
app.use('/api/careers', careersRouter);
app.use('/api/resources', resourcesRouter);
app.use('/api/contact', contactRouter);

app.use(express.static(path.join(__dirname)));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: `No API route or page found for ${req.originalUrl}`
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: 'Server error',
    message: err.message || 'An unexpected error occurred.'
  });
});

app.listen(PORT, () => {
  console.log(`AI Learning Hub backend running on http://localhost:${PORT}`);
});
