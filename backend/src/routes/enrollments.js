require('reflect-metadata');
const { Controller, Get, Post, Put, Delete, UseGuards } = require('@nestjs/common');
const EnrollmentController = require('../controllers/enrollmentController');
const AuthGuard = require('../middleware/auth');
const {
  applyMethod,
  bodyParam,
  idParam,
  queryParam,
} = require('../utils/routeDecorators');

Controller('api/enrollments')(EnrollmentController);
UseGuards(AuthGuard)(EnrollmentController);

// GET /api/enrollments - Listar inscrições
applyMethod(EnrollmentController, 'list', Get(), [queryParam(0)]);

// GET /api/enrollments/:id - Buscar inscrição por ID
applyMethod(EnrollmentController, 'getById', Get(':id'), [idParam(0)]);

// POST /api/enrollments - Criar inscrição
applyMethod(EnrollmentController, 'create', Post(), [bodyParam(0)]);

// PUT /api/enrollments/:id - Atualizar inscrição
applyMethod(EnrollmentController, 'update', Put(':id'), [idParam(0), bodyParam(1)]);

// DELETE /api/enrollments/:id - Remover inscrição
applyMethod(EnrollmentController, 'remove', Delete(':id'), [idParam(0)]);

module.exports = EnrollmentController;
