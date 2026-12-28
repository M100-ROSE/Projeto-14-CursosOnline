require('reflect-metadata');
const { Controller, Post } = require('@nestjs/common');
const AuthController = require('../controllers/authController');
const { applyMethod, bodyParam, httpCode } = require('../utils/routeDecorators');

Controller('api/auth')(AuthController);

// POST /api/auth/register - Criar usuário
applyMethod(AuthController, 'register', Post('register'), [bodyParam(0)]);

// POST /api/auth/login - Autenticar usuário
applyMethod(AuthController, 'login', Post('login'), [bodyParam(0)], [httpCode(200)]);

module.exports = AuthController;
