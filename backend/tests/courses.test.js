const path = require('path');
const fs = require('fs');

const src = path.join(__dirname, '..', 'src');

describe('Cursos Online (Projeto 14) - estrutura do domínio', () => {
  it('deve conter os models de course, lesson, enrollment e progress', () => {
    ['models/courseModel.js', 'models/lessonModel.js', 'models/enrollmentModel.js', 'models/progressModel.js'].forEach(
      (f) => expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  it('deve conter as rotas do domínio', () => {
    ['routes/courses.js', 'routes/lessons.js', 'routes/enrollments.js', 'routes/progress.js'].forEach((f) =>
      expect(fs.existsSync(path.join(src, f))).toBe(true)
    );
  });

  it('controllers devem exportar funções CRUD', () => {
    const courseController = require('../src/controllers/courseController');
    expect(typeof courseController.list).toBe('function');
    expect(typeof courseController.create).toBe('function');
  });
});
