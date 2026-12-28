const { Body, Param, Query, HttpCode } = require('@nestjs/common');

function applyMethod(target, methodName, methodDecorator, paramSpecs = [], extraDecorators = []) {
  const descriptor = Object.getOwnPropertyDescriptor(target.prototype, methodName);
  methodDecorator(target.prototype, methodName, descriptor);
  paramSpecs.forEach(({ index, decorator }) => {
    decorator(target.prototype, methodName, index);
  });
  extraDecorators.forEach((decorator) => {
    decorator(target.prototype, methodName, descriptor);
  });
}

function bodyParam(index = 0) {
  return { index, decorator: Body() };
}

function idParam(index = 0, key = 'id') {
  return { index, decorator: Param(key) };
}

function param(index, key) {
  return { index, decorator: Param(key) };
}

function queryParam(index = 0) {
  return { index, decorator: Query() };
}

function httpCode(code) {
  return (target, property, descriptor) => HttpCode(code)(target, property, descriptor);
}

module.exports = {
  applyMethod,
  bodyParam,
  idParam,
  param,
  queryParam,
  httpCode,
};
