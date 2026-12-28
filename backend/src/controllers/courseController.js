const Course = require('../models/courseModel');
const { httpError, toHttpException } = require('../utils/http');
const { isValidObjectId, pick } = require('../utils/validation');

const COURSE_FIELDS = [
  'title',
  'description',
  'startDate',
  'endDate',
  'credits',
  'category',
  'price',
  'instructorId',
];

class CourseController {
  async list(query) {
    try {
      const { category } = query || {};
      const filter = {};
      if (category) filter.category = category;
      return await Course.find(filter).sort({ createdAt: -1 });
    } catch (error) {
      throw toHttpException(error, 'Erro ao listar cursos');
    }
  }

  async getById(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const course = await Course.findById(id);
      if (!course) throw httpError(404, 'Curso não encontrado');
      return course;
    } catch (error) {
      throw toHttpException(error, 'Erro ao buscar curso');
    }
  }

  async create(body) {
    try {
      const courseData = pick(body, COURSE_FIELDS);
      if (!courseData.title || !String(courseData.title).trim()) {
        throw httpError(400, 'Título do curso é obrigatório');
      }
      const course = new Course(courseData);
      return await course.save();
    } catch (error) {
      throw toHttpException(error, 'Erro ao criar curso');
    }
  }

  async update(id, body) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const updateData = pick(body, COURSE_FIELDS);
      const course = await Course.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });
      if (!course) throw httpError(404, 'Curso não encontrado');
      return course;
    } catch (error) {
      throw toHttpException(error, 'Erro ao atualizar curso');
    }
  }

  async remove(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const course = await Course.findByIdAndDelete(id);
      if (!course) throw httpError(404, 'Curso não encontrado');
      return { message: 'Curso removido com sucesso' };
    } catch (error) {
      throw toHttpException(error, 'Erro ao remover curso');
    }
  }
}

module.exports = CourseController;
