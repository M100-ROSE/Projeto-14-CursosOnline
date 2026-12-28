require('reflect-metadata');
const { Controller, Get, Post, Put, Delete, UseGuards } = require('@nestjs/common');
const LessonController = require('../controllers/lessonController');
const AuthGuard = require('../middleware/auth');
const {
  applyMethod,
  bodyParam,
  idParam,
  queryParam,
} = require('../utils/routeDecorators');

Controller('api/lessons')(LessonController);
UseGuards(AuthGuard)(LessonController);

// GET /api/lessons - Listar aulas
applyMethod(LessonController, 'list', Get(), [queryParam(0)]);

// GET /api/lessons/:id - Buscar aula por ID
applyMethod(LessonController, 'getById', Get(':id'), [idParam(0)]);

// POST /api/lessons - Criar aula
applyMethod(LessonController, 'create', Post(), [bodyParam(0)]);

// PUT /api/lessons/:id - Atualizar aula
applyMethod(LessonController, 'update', Put(':id'), [idParam(0), bodyParam(1)]);

// DELETE /api/lessons/:id - Remover aula
applyMethod(LessonController, 'remove', Delete(':id'), [idParam(0)]);

module.exports = LessonController;
