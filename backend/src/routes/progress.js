require('reflect-metadata');
const { Controller, Get, Post, Put, Delete, UseGuards } = require('@nestjs/common');
const ProgressController = require('../controllers/progressController');
const AuthGuard = require('../middleware/auth');
const {
  applyMethod,
  bodyParam,
  idParam,
  queryParam,
} = require('../utils/routeDecorators');

Controller('api/progress')(ProgressController);
UseGuards(AuthGuard)(ProgressController);

// GET /api/progress - Listar progresso
applyMethod(ProgressController, 'list', Get(), [queryParam(0)]);

// GET /api/progress/:id - Buscar progresso por ID
applyMethod(ProgressController, 'getById', Get(':id'), [idParam(0)]);

// POST /api/progress - Criar progresso de um aluno em uma aula
applyMethod(ProgressController, 'create', Post(), [bodyParam(0)]);

// PUT /api/progress/:id - Atualizar progresso
applyMethod(ProgressController, 'update', Put(':id'), [idParam(0), bodyParam(1)]);

// DELETE /api/progress/:id - Remover progresso
applyMethod(ProgressController, 'remove', Delete(':id'), [idParam(0)]);

module.exports = ProgressController;
