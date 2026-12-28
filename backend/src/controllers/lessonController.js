const Lesson = require('../models/lessonModel');
const { httpError, toHttpException } = require('../utils/http');
const { isValidObjectId, pick } = require('../utils/validation');

const LESSON_FIELDS = [
  'title',
  'courseId',
  'videoUrl',
  'text',
  'pdf',
  'type',
  'durationMinutes',
];
const LESSON_TYPES = ['video', 'texto', 'pdf'];

class LessonController {
  async list(query) {
    try {
      const { courseId } = query || {};
      const filter = {};
      if (courseId) filter.courseId = courseId;
      return await Lesson.find(filter).sort({ createdAt: 1 });
    } catch (error) {
      throw toHttpException(error, 'Erro ao listar aulas');
    }
  }

  async getById(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const lesson = await Lesson.findById(id);
      if (!lesson) throw httpError(404, 'Aula não encontrada');
      return lesson;
    } catch (error) {
      throw toHttpException(error, 'Erro ao buscar aula');
    }
  }

  async create(body) {
    try {
      const data = pick(body, LESSON_FIELDS);
      if (!data.title || !String(data.title).trim()) {
        throw httpError(400, 'Título da aula é obrigatório');
      }
      if (!data.courseId) throw httpError(400, 'courseId é obrigatório');
      if (!isValidObjectId(data.courseId)) throw httpError(400, 'courseId inválido');
      if (!data.type || !LESSON_TYPES.includes(data.type)) {
        throw httpError(400, 'type deve ser video, texto ou pdf');
      }
      const lesson = new Lesson(data);
      return await lesson.save();
    } catch (error) {
      throw toHttpException(error, 'Erro ao criar aula');
    }
  }

  async update(id, body) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const updateData = pick(body, LESSON_FIELDS);
      if (updateData.type && !LESSON_TYPES.includes(updateData.type)) {
        throw httpError(400, 'type deve ser video, texto ou pdf');
      }
      if (updateData.courseId && !isValidObjectId(updateData.courseId)) {
        throw httpError(400, 'courseId inválido');
      }
      const lesson = await Lesson.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });
      if (!lesson) throw httpError(404, 'Aula não encontrada');
      return lesson;
    } catch (error) {
      throw toHttpException(error, 'Erro ao atualizar aula');
    }
  }

  async remove(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const lesson = await Lesson.findByIdAndDelete(id);
      if (!lesson) throw httpError(404, 'Aula não encontrada');
      return { message: 'Aula removida com sucesso' };
    } catch (error) {
      throw toHttpException(error, 'Erro ao remover aula');
    }
  }
}

module.exports = LessonController;
