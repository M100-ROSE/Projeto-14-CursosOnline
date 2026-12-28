require('reflect-metadata');
const { Controller, Get, Post, Put, Delete, UseGuards } = require('@nestjs/common');
const EstoqueController = require('../controllers/estoqueController');
const AuthGuard = require('../middleware/auth');
const {
  applyMethod,
  bodyParam,
  idParam,
  queryParam,
} = require('../utils/routeDecorators');

Controller('api/estoque')(EstoqueController);
UseGuards(AuthGuard)(EstoqueController);

// GET /api/estoque - Listar itens
applyMethod(EstoqueController, 'getAll', Get(), [queryParam(0)]);

// GET /api/estoque/:id - Buscar item por ID
applyMethod(EstoqueController, 'getById', Get(':id'), [idParam(0)]);

// POST /api/estoque - Criar item
applyMethod(EstoqueController, 'create', Post(), [bodyParam(0)]);

// PUT /api/estoque/:id - Atualizar item
applyMethod(EstoqueController, 'update', Put(':id'), [idParam(0), bodyParam(1)]);

// DELETE /api/estoque/:id - Remover item
applyMethod(EstoqueController, 'remove', Delete(':id'), [idParam(0)]);

// PUT /api/estoque/:id/stock - Atualizar quantidade em estoque
applyMethod(EstoqueController, 'updateStock', Put(':id/stock'), [idParam(0), bodyParam(1)]);

module.exports = EstoqueController;
