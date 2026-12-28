const Progress = require('../models/progressModel');
const { httpError, toHttpException } = require('../utils/http');
const { isValidObjectId, pick } = require('../utils/validation');

const PROGRESS_FIELDS = ['studentId', 'courseId', 'lessonId', 'completed', 'percentage'];

function normalizePercentage(value) {
  const number = Number(value);
  if (Number.isNaN(number)) {
    throw httpError(400, 'percentage deve ser numérico');
  }
  return Math.min(100, Math.max(0, number));
}

class ProgressController {
  async list(query) {
    try {
      const { studentId, courseId, lessonId } = query || {};
      const filter = {};
      if (studentId) filter.studentId = studentId;
      if (courseId) filter.courseId = courseId;
      if (lessonId) filter.lessonId = lessonId;
      return await Progress.find(filter).sort({ updatedAt: -1 });
    } catch (error) {
      throw toHttpException(error, 'Erro ao listar progresso');
    }
  }

  async getById(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const progress = await Progress.findById(id);
      if (!progress) throw httpError(404, 'Progresso não encontrado');
      return progress;
    } catch (error) {
      throw toHttpException(error, 'Erro ao buscar progresso');
    }
  }

  async create(body) {
    try {
      const { studentId, courseId, lessonId, completed, percentage } = body || {};
      if (!studentId) throw httpError(400, 'studentId é obrigatório');
      if (!courseId) throw httpError(400, 'courseId é obrigatório');
      if (!lessonId) throw httpError(400, 'lessonId é obrigatório');
      const data = { studentId, courseId, lessonId };
      if (completed !== undefined) data.completed = !!completed;
      if (percentage !== undefined) {
        data.percentage = normalizePercentage(percentage);
      }
      const progress = new Progress(data);
      return await progress.save();
    } catch (error) {
      throw toHttpException(error, 'Erro ao criar progresso');
    }
  }

  async update(id, body) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const updateData = pick(body, PROGRESS_FIELDS);
      if (updateData.percentage !== undefined) {
        updateData.percentage = normalizePercentage(updateData.percentage);
      }
      if (updateData.completed !== undefined) {
        updateData.completed = !!updateData.completed;
      }
      const progress = await Progress.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });
      if (!progress) throw httpError(404, 'Progresso não encontrado');
      return progress;
    } catch (error) {
      throw toHttpException(error, 'Erro ao atualizar progresso');
    }
  }

  async remove(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const progress = await Progress.findByIdAndDelete(id);
      if (!progress) throw httpError(404, 'Progresso não encontrado');
      return { message: 'Progresso removido com sucesso' };
    } catch (error) {
      throw toHttpException(error, 'Erro ao remover progresso');
    }
  }
}

module.exports = ProgressController;
