require('reflect-metadata');
const { Module, Controller, Get } = require('@nestjs/common');

class AppController {
  health() {
    return { status: 'online', service: 'Cursos Online', timestamp: new Date().toISOString() };
  }
}

Controller('api')(AppController);
Get('health')(
  AppController.prototype,
  'health',
  Object.getOwnPropertyDescriptor(AppController.prototype, 'health')
);

class AppModule {}

Module({ controllers: [AppController] })(AppModule);

module.exports = { AppModule };
