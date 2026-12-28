require('reflect-metadata');
const { Controller, Get, Post, Put, Delete, UseGuards } = require('@nestjs/common');
const CourseController = require('../controllers/courseController');
const AuthGuard = require('../middleware/auth');
const {
  applyMethod,
  bodyParam,
  idParam,
  queryParam,
} = require('../utils/routeDecorators');

Controller('api/courses')(CourseController);
UseGuards(AuthGuard)(CourseController);

// GET /api/courses - Listar cursos
applyMethod(CourseController, 'list', Get(), [queryParam(0)]);

// GET /api/courses/:id - Buscar curso por ID
applyMethod(CourseController, 'getById', Get(':id'), [idParam(0)]);

// POST /api/courses - Criar curso
applyMethod(CourseController, 'create', Post(), [bodyParam(0)]);

// PUT /api/courses/:id - Atualizar curso
applyMethod(CourseController, 'update', Put(':id'), [idParam(0), bodyParam(1)]);

// DELETE /api/courses/:id - Remover curso
applyMethod(CourseController, 'remove', Delete(':id'), [idParam(0)]);

module.exports = CourseController;
