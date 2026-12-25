const Lesson = require('../models/lessonModel');

// GET /api/lessons - Listar aulas (com filtros opcionais por curso)
exports.list = async (req, res) => {
  try {
    const { courseId } = req.query;
    let query = {};
    if (courseId) {
      query.courseId = courseId;
    }
    const lessons = await Lesson.find(query).sort({ createdAt: 1 });
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar aulas' });
  }
};

// GET /api/lessons/:id - Buscar aula por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const lesson = await Lesson.findById(id);
    if (!lesson) {
      return res.status(404).json({ error: 'Aula não encontrada' });
    }
    res.json(lesson);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar aula' });
  }
};

// POST /api/lessons - Criar aula (video, texto ou PDF)
exports.create = async (req, res) => {
  try {
    const data = req.body;
    if (!data.title || !String(data.title).trim()) {
      return res.status(400).json({ error: 'Título da aula é obrigatório' });
    }
    if (!data.courseId) {
      return res.status(400).json({ error: 'courseId é obrigatório' });
    }
    if (!data.type || !['video', 'texto', 'pdf'].includes(data.type)) {
      return res.status(400).json({ error: 'type deve ser video, texto ou pdf' });
    }
    const lesson = new Lesson(data);
    const saved = await lesson.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// PUT /api/lessons/:id - Atualizar aula
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    if (updateData.type && !['video', 'texto', 'pdf'].includes(updateData.type)) {
      return res.status(400).json({ error: 'type deve ser video, texto ou pdf' });
    }
    const lesson = await Lesson.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!lesson) {
      return res.status(404).json({ error: 'Aula não encontrada' });
    }
    res.json(lesson);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/lessons/:id - Remover aula
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const lesson = await Lesson.findByIdAndDelete(id);
    if (!lesson) {
      return res.status(404).json({ error: 'Aula não encontrada' });
    }
    res.json({ message: 'Aula removida com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover aula' });
  }
};
