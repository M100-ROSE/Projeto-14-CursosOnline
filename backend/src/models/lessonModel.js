const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  videoUrl: String,
  text: String,
  pdf: String,
  type: {
    type: String,
    enum: ['video', 'texto', 'pdf'],
    default: 'video',
  },
  durationMinutes: { type: Number },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Lesson', lessonSchema);
