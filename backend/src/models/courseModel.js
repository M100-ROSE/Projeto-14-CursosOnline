const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Nome do curso é obrigatório'],
    trim: true,
  },
  description: String,
  startDate: { type: Date },
  endDate: { type: Date },
  credits: {
    type: Number,
    default: 0,
    min: [0, 'Créditos não podem ser negativos'],
  },
  category: {
    type: String,
    enum: [
      'eletronico',
      'moveis',
      'alimentos',
      'vestuario',
      'oficina',
      'outros',
    ],
    default: 'outros',
  },
  price: {
    type: Number,
    default: 0,
  },
  instructorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Course', courseSchema);
