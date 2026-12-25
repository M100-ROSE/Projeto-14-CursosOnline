const Progress = require('../models/progressModel');

// GET /api/progress - Listar progresso (com filtros opcionais por studentId, courseId, lessonId)
exports.list = async (req, res) => {
  try {
    const { studentId, courseId, lessonId } = req.query;
    const filter = {};
    if (studentId) {
      filter.studentId = studentId;
    }
    if (courseId) {
      filter.courseId = courseId;
    }
    if (lessonId) {
      filter.lessonId = lessonId;
    }
    const progresses = await Progress.find(filter).sort({ updatedAt: -1 });
    res.json(progresses);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar progresso' });
  }
};

// GET /api/progress/:id - Buscar progresso por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const progress = await Progress.findById(id);
    if (!progress) {
      return res.status(404).json({ error: 'Progresso não encontrado' });
    }
    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar progresso' });
  }
};

// POST /api/progress - Criar/atualizar progresso de um aluno em uma aula
exports.create = async (req, res) => {
  try {
    const { studentId, courseId, lessonId } = req.body;
    if (!studentId) {
      return res.status(400).json({ error: 'studentId é obrigatório' });
    }
    if (!courseId) {
      return res.status(400).json({ error: 'courseId é obrigatório' });
    }
    if (!lessonId) {
      return res.status(400).json({ error: 'lessonId é obrigatório' });
    }
    const data = { studentId, courseId, lessonId };
    if (data.completed !== undefined) {
      data.completed = !!data.completed;
    }
    if (data.percentage !== undefined) {
      data.percentage = Math.min(100, Math.max(0, Number(data.percentage)));
    }
    const progress = new Progress(data);
    const saved = await progress.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// PUT /api/progress/:id - Atualizar progresso
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    if (updateData.percentage !== undefined) {
      updateData.percentage = Math.min(100, Math.max(0, Number(updateData.percentage)));
    }
    if (updateData.completed !== undefined) {
      updateData.completed = !!updateData.completed;
    }
    const progress = await Progress.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!progress) {
      return res.status(404).json({ error: 'Progresso não encontrado' });
    }
    res.json(progress);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/progress/:id - Remover progresso
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const progress = await Progress.findByIdAndDelete(id);
    if (!progress) {
      return res.status(404).json({ error: 'Progresso não encontrado' });
    }
    res.json({ message: 'Progresso removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover progresso' });
  }
};
