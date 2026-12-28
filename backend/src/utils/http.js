const { HttpException } = require('@nestjs/common');

function httpError(status, message) {
  return new HttpException({ error: message }, status);
}

function toHttpException(error, fallbackMessage) {
  if (error instanceof HttpException) {
    return error;
  }
  if (error && error.name === 'ValidationError') {
    return httpError(400, error.message);
  }
  if (error && error.name === 'CastError') {
    return httpError(400, 'ID inválido');
  }
  if (error && error.code === 11000) {
    return httpError(400, 'Registro duplicado');
  }
  return httpError(500, fallbackMessage);
}

module.exports = { httpError, toHttpException };
