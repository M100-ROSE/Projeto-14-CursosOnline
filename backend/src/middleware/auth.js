const { Injectable, HttpException } = require('@nestjs/common');
const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');

class AuthGuard {
  canActivate(context) {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new HttpException({ error: 'Token não fornecido' }, 401);
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new HttpException({ error: 'Token não fornecido' }, 401);
    }

    let secret;
    try {
      secret = getJwtSecret();
    } catch (error) {
      throw new HttpException({ error: 'JWT_SECRET não configurado' }, 500);
    }

    try {
      request.user = jwt.verify(token, secret);
    } catch (error) {
      throw new HttpException({ error: 'Token inválido ou expirado' }, 401);
    }

    return true;
  }
}

Injectable()(AuthGuard);

module.exports = AuthGuard;
