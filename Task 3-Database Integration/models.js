const mongoose = require('mongoose');

const Schema = mongoose.Schema;

// Static content schemas (using String IDs to match seeded data)
const RoadmapSchema = new Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  path: [{ type: String }]
}, { versionKey: false });

const CourseSchema = new Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String },
  level: { type: String },
  duration: { type: String },
  image: { type: String }
}, { versionKey: false });

const ToolSchema = new Schema({
  _id: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String }
}, { versionKey: false });

const CareerSchema = new Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String }
}, { versionKey: false });

const ResourceSchema = new Schema({
  _id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String }
}, { versionKey: false });

// User interaction/logging schemas
const ContactSubmissionSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now }
}, { versionKey: false });

const RoadmapEnrollmentSchema = new Schema({
  roadmapId: { type: String, required: true },
  userId: { type: String, required: true },
  enrolledAt: { type: Date, default: Date.now }
}, { versionKey: false });

const CourseEnrollmentSchema = new Schema({
  courseId: { type: String, required: true },
  userId: { type: String, required: true },
  email: { type: String, required: true },
  enrolledAt: { type: Date, default: Date.now }
}, { versionKey: false });

const SavedToolSchema = new Schema({
  toolId: { type: String, required: true },
  userId: { type: String, required: true },
  savedAt: { type: Date, default: Date.now }
}, { versionKey: false });

const CareerInterestSchema = new Schema({
  careerId: { type: String, required: true },
  userId: { type: String, required: true },
  email: { type: String, required: true },
  experience: { type: String, required: true },
  registeredAt: { type: Date, default: Date.now }
}, { versionKey: false });

const ResourceAccessLogSchema = new Schema({
  resourceId: { type: String, required: true },
  userId: { type: String, required: true },
  accessedAt: { type: Date, default: Date.now }
}, { versionKey: false });

// Export Models
module.exports = {
  Roadmap: mongoose.model('Roadmap', RoadmapSchema),
  Course: mongoose.model('Course', CourseSchema),
  Tool: mongoose.model('Tool', ToolSchema),
  Career: mongoose.model('Career', CareerSchema),
  Resource: mongoose.model('Resource', ResourceSchema),
  ContactSubmission: mongoose.model('ContactSubmission', ContactSubmissionSchema),
  RoadmapEnrollment: mongoose.model('RoadmapEnrollment', RoadmapEnrollmentSchema),
  CourseEnrollment: mongoose.model('CourseEnrollment', CourseEnrollmentSchema),
  SavedTool: mongoose.model('SavedTool', SavedToolSchema),
  CareerInterest: mongoose.model('CareerInterest', CareerInterestSchema),
  ResourceAccessLog: mongoose.model('ResourceAccessLog', ResourceAccessLogSchema)
};
