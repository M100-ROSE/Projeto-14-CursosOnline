const Enrollment = require('../models/enrollmentModel');
const { httpError, toHttpException } = require('../utils/http');
const { isValidObjectId, pick } = require('../utils/validation');

const ENROLLMENT_FIELDS = ['studentId', 'courseId', 'role', 'enrolledAt'];

class EnrollmentController {
  async list(query) {
    try {
      const { courseId } = query || {};
      const filter = {};
      if (courseId) filter.courseId = courseId;
      return await Enrollment.find(filter).sort({ createdAt: -1 });
    } catch (error) {
      throw toHttpException(error, 'Erro ao listar inscrições');
    }
  }

  async getById(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const enrollment = await Enrollment.findById(id);
      if (!enrollment) throw httpError(404, 'Inscrição não encontrada');
      return enrollment;
    } catch (error) {
      throw toHttpException(error, 'Erro ao buscar inscrição');
    }
  }

  async create(body) {
    try {
      const { studentId, courseId, role } = body || {};
      if (!studentId) throw httpError(400, 'studentId é obrigatório');
      if (!courseId) throw httpError(400, 'courseId é obrigatório');
      if (!isValidObjectId(studentId) || !isValidObjectId(courseId)) {
        throw httpError(400, 'studentId e courseId devem ser IDs válidos');
      }
      const existing = await Enrollment.findOne({ studentId, courseId });
      if (existing) throw httpError(400, 'Aluno já está inscrito neste curso');
      const enrollment = new Enrollment({ studentId, courseId, role });
      return await enrollment.save();
    } catch (error) {
      throw toHttpException(error, 'Erro ao criar inscrição');
    }
  }

  async update(id, body) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const updateData = pick(body, ENROLLMENT_FIELDS);
      const enrollment = await Enrollment.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });
      if (!enrollment) throw httpError(404, 'Inscrição não encontrada');
      return enrollment;
    } catch (error) {
      throw toHttpException(error, 'Erro ao atualizar inscrição');
    }
  }

  async remove(id) {
    try {
      if (!isValidObjectId(id)) throw httpError(400, 'ID inválido');
      const enrollment = await Enrollment.findByIdAndDelete(id);
      if (!enrollment) throw httpError(404, 'Inscrição não encontrada');
      return { message: 'Inscrição removida com sucesso' };
    } catch (error) {
      throw toHttpException(error, 'Erro ao remover inscrição');
    }
  }
}

module.exports = EnrollmentController;
