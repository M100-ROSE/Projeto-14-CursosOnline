const Course = require('../models/courseModel');

// GET /api/courses - Listar cursos (com filtro opcional por categoria)
exports.list = async (req, res) => {
  try {
    const { category } = req.query;
    let query = {};
    if (category) {
      query.category = category;
    }
    const courses = await Course.find(query).sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao listar cursos' });
  }
};

// GET /api/courses/:id - Buscar curso por ID
exports.getById = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ error: 'Curso não encontrado' });
    }
    res.json(course);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar curso' });
  }
};

// POST /api/courses - Criar curso
exports.create = async (req, res) => {
  try {
    const courseData = req.body;
    if (!courseData.title || !String(courseData.title).trim()) {
      return res.status(400).json({ error: 'Título do curso é obrigatório' });
    }
    const course = new Course(courseData);
    const saved = await course.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// PUT /api/courses/:id - Atualizar curso
exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const course = await Course.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!course) {
      return res.status(404).json({ error: 'Curso não encontrado' });
    }
    res.json(course);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE /api/courses/:id - Remover curso
exports.remove = async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findByIdAndDelete(id);
    if (!course) {
      return res.status(404).json({ error: 'Curso não encontrado' });
    }
    res.json({ message: 'Curso removido com sucesso' });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao remover curso' });
  }
};
