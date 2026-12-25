const Enrollment = require('../models/enrollmentModel');

// GET /api/enrollments - Listar inscrições (com filtros opcionais por courseId)
exports.list = async (req, res) => {
  try {
    const { courseId } = req.query;
    const filter = {};
    if (courseId) {
      filter.courseId = courseId;
    }
    const enrollments = await Enrollment.find(filter).sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar inscrições' });
  }
};

// GET /api/enrollments/:id - Buscar inscrição por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const enrollment = await Enrollment.findById(id);
    if (!enrollment) {
      return res.status(404).json({ error: 'Inscrição não encontrada' });
    }
    res.json(enrollment);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar inscrição' });
  }
};

// POST /api/enrollments - Criar inscrição (aluno em curso)
exports.create = async (req, res) => {
  try {
    const { studentId, courseId } = req.body;
    if (!studentId) {
      return res.status(400).json({ error: 'studentId é obrigatório' });
    }
    if (!courseId) {
      return res.status(400).json({ error: 'courseId é obrigatório' });
    }
    const existing = await Enrollment.findOne({ studentId, courseId });
    if (existing) {
      return res.status(400).json({ error: 'Aluno já está inscrito neste curso' });
    }
    const enrollment = new Enrollment({ studentId, courseId });
    const saved = await enrollment.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// PUT /api/enrollments/:id - Atualizar inscrição (por exemplo, alterar role)
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const enrollment = await Enrollment.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!enrollment) {
      return res.status(404).json({ error: 'Inscrição não encontrada' });
    }
    res.json(enrollment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/enrollments/:id - Remover inscrição
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const enrollment = await Enrollment.findByIdAndDelete(id);
    if (!enrollment) {
      return res.status(404).json({ error: 'Inscrição não encontrada' });
    }
    res.json({ message: 'Inscrição removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover inscrição' });
  }
};
