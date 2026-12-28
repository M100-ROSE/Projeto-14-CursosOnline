require('reflect-metadata');
const { Module, Controller, Get } = require('@nestjs/common');

const AuthController = require('./routes/auth');
const CourseController = require('./routes/courses');
const LessonController = require('./routes/lessons');
const EnrollmentController = require('./routes/enrollments');
const ProgressController = require('./routes/progress');
const EstoqueController = require('./routes/estoque');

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

Module({
  controllers: [
    AppController,
    AuthController,
    CourseController,
    LessonController,
    EnrollmentController,
    ProgressController,
    EstoqueController,
  ],
})(AppModule);

module.exports = { AppModule };
