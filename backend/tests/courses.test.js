const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Course = require('../src/models/courseModel');
const packageJson = require('../package.json');

jest.setTimeout(20000);

const src = path.join(__dirname, '..', 'src');

function listen(app) {
  return app.listen(0, '127.0.0.1');
}

describe('Cursos Online - Estrutura e modelos', () => {
  it('deve conter os models do domínio (caminhos em minúsculas)', () => {
    [
      'models/courseModel.js',
      'models/lessonModel.js',
      'models/enrollmentModel.js',
      'models/progressModel.js',
      'models/inventoryModel.js',
      'models/userModel.js',
    ].forEach((f) => expect(fs.existsSync(path.join(src, f))).toBe(true));
  });

  it('deve exportar controllers NestJS nas rotas do domínio', () => {
    [
      'auth',
      'courses',
      'lessons',
      'enrollments',
      'progress',
      'estoque',
    ].forEach((name) => {
      const ControllerClass = require(`../src/routes/${name}`);
      expect(typeof ControllerClass).toBe('function');
      expect(typeof ControllerClass.prototype).toBe('object');
    });
  });

  it('deve rejeitar curso sem título', () => {
    const error = new Course({}).validateSync();
    expect(error.errors.title).toBeDefined();
  });

  it('não deve depender diretamente de Express', () => {
    expect(packageJson.dependencies).not.toHaveProperty('express');
    expect(packageJson.dependencies).toHaveProperty('@nestjs/core');
    const routeFiles = fs.readdirSync(path.join(src, 'routes'));
    routeFiles.forEach((file) => {
      const content = fs.readFileSync(path.join(src, 'routes', file), 'utf8');
      expect(content).not.toMatch(/require\(['"]express['"]\)/);
    });
  });

  it('deve responder health e exigir autenticação nas rotas protegidas', async () => {
    const { createApp } = require('../server');
    const app = await createApp({ logger: false });
    await app.listen(0, '127.0.0.1');
    try {
      const base = `http://127.0.0.1:${app.getHttpServer().address().port}`;
      const health = await fetch(`${base}/api/health`);
      expect(health.status).toBe(200);
      const healthBody = await health.json();
      expect(healthBody.status).toBe('online');

      const unauthorized = await fetch(`${base}/api/courses`);
      expect(unauthorized.status).toBe(401);
      expect((await unauthorized.json()).error).toBe('Token não fornecido');
    } finally {
      await app.close();
    }
  });
});

const describeIntegration = process.env.MONGO_URI ? describe : describe.skip;

describeIntegration('Cursos Online - API NestJS com MongoDB', () => {
  const mongoose = require('mongoose');
  const { createApp, connectDb } = require('../server');

  let app;
  let baseUrl;
  let token;
  let userId;

  const request = async (method, url, { payload, authToken = token } = {}) => {
    const headers = {};
    if (authToken) headers.authorization = `Bearer ${authToken}`;
    if (payload !== undefined) headers['content-type'] = 'application/json';
    const response = await fetch(`${baseUrl}${url}`, {
      method,
      headers,
      body: payload !== undefined ? JSON.stringify(payload) : undefined,
    });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : null;
    } catch (error) {
      result = text;
    }
    return { statusCode: response.status, result };
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
    await connectDb(process.env.MONGO_URI);
    await mongoose.connection.dropDatabase();
    app = await createApp({ logger: false });
    await listen(app);
    baseUrl = `http://127.0.0.1:${app.getHttpServer().address().port}`;
  });

  afterAll(async () => {
    if (app) await app.close();
    await mongoose.disconnect();
  });

  it('registra, autentica e rejeita credenciais/tokens inválidos', async () => {
    const invalid = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Sem Senha', email: 'sem@teste.com' },
    });
    expect(invalid.statusCode).toBe(400);

    const shortPassword = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Curto', email: 'curto@teste.com', password: '123' },
    });
    expect(shortPassword.statusCode).toBe(400);

    const registered = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: {
        name: 'Aluno Teste',
        email: 'aluno@teste.com',
        password: 'senha123',
        role: 'admin',
      },
    });
    expect(registered.statusCode).toBe(201);
    expect(registered.result.token).toBeTruthy();
    expect(registered.result.user.email).toBe('aluno@teste.com');
    expect(registered.result.user.password).toBeUndefined();
    token = registered.result.token;
    userId = registered.result.user.id;

    const duplicate = await request('POST', '/api/auth/register', {
      authToken: null,
      payload: { name: 'Outro', email: 'aluno@teste.com', password: 'senha123' },
    });
    expect(duplicate.statusCode).toBe(400);

    const wrongLogin = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'aluno@teste.com', password: 'errada' },
    });
    expect(wrongLogin.statusCode).toBe(401);

    const login = await request('POST', '/api/auth/login', {
      authToken: null,
      payload: { email: 'aluno@teste.com', password: 'senha123' },
    });
    expect(login.statusCode).toBe(200);
    expect(login.result.token).toBeTruthy();

    const invalidToken = await request('GET', '/api/courses', { authToken: 'token-invalido' });
    expect(invalidToken.statusCode).toBe(401);
  });

  it('executa CRUD de cursos', async () => {
    const missingTitle = await request('POST', '/api/courses', {
      payload: { description: 'Sem título' },
    });
    expect(missingTitle.statusCode).toBe(400);

    const created = await request('POST', '/api/courses', {
      payload: {
        title: 'Curso de Eletrônica Básica',
        description: 'Introdução a circuitos',
        category: 'eletronico',
        credits: 4,
        price: 199.9,
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.title).toBe('Curso de Eletrônica Básica');
    const id = created.result._id;

    const list = await request('GET', '/api/courses?category=eletronico');
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/courses/${id}`);
    expect(byId.statusCode).toBe(200);
    expect(byId.result.credits).toBe(4);

    const updated = await request('PUT', `/api/courses/${id}`, {
      payload: { title: 'Curso de Eletrônica Avançada', credits: 6 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.title).toBe('Curso de Eletrônica Avançada');
    expect(updated.result.credits).toBe(6);

    const invalidId = await request('PUT', '/api/courses/nao-e-id', {
      payload: { title: 'X' },
    });
    expect(invalidId.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/courses/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/courses/${id}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD de aulas', async () => {
    const course = await request('POST', '/api/courses', {
      payload: { title: 'Curso para Aulas', category: 'outros' },
    });
    expect(course.statusCode).toBe(201);
    const courseId = course.result._id;

    const missingType = await request('POST', '/api/lessons', {
      payload: { title: 'Aula sem tipo', courseId },
    });
    expect(missingType.statusCode).toBe(400);

    const invalidType = await request('POST', '/api/lessons', {
      payload: { title: 'Aula inválida', courseId, type: 'audio' },
    });
    expect(invalidType.statusCode).toBe(400);

    const created = await request('POST', '/api/lessons', {
      payload: {
        title: 'Aula 1 - Introdução',
        courseId,
        type: 'video',
        videoUrl: 'https://example.com/video.mp4',
        durationMinutes: 12,
      },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.title).toBe('Aula 1 - Introdução');
    const id = created.result._id;

    const list = await request('GET', `/api/lessons?courseId=${courseId}`);
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/lessons/${id}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/lessons/${id}`, {
      payload: { title: 'Aula 1 - Revisada', type: 'texto', text: 'Conteúdo da aula' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.title).toBe('Aula 1 - Revisada');
    expect(updated.result.type).toBe('texto');

    const invalidUpdate = await request('PUT', `/api/lessons/${id}`, {
      payload: { type: 'audio' },
    });
    expect(invalidUpdate.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/lessons/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('DELETE', `/api/lessons/${id}`);
    expect(notFound.statusCode).toBe(404);

    await request('DELETE', `/api/courses/${courseId}`);
  });

  it('executa CRUD de inscrições', async () => {
    const course = await request('POST', '/api/courses', {
      payload: { title: 'Curso para Inscrições', category: 'outros' },
    });
    expect(course.statusCode).toBe(201);
    const courseId = course.result._id;

    const missing = await request('POST', '/api/enrollments', {
      payload: { studentId: userId },
    });
    expect(missing.statusCode).toBe(400);

    const invalid = await request('POST', '/api/enrollments', {
      payload: { studentId: 'invalido', courseId },
    });
    expect(invalid.statusCode).toBe(400);

    const created = await request('POST', '/api/enrollments', {
      payload: { studentId: userId, courseId, role: 'student' },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.studentId).toBe(userId);
    expect(created.result.courseId).toBe(courseId);
    const id = created.result._id;

    const duplicate = await request('POST', '/api/enrollments', {
      payload: { studentId: userId, courseId },
    });
    expect(duplicate.statusCode).toBe(400);

    const list = await request('GET', `/api/enrollments?courseId=${courseId}`);
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/enrollments/${id}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/enrollments/${id}`, {
      payload: { role: 'instructor' },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.role).toBe('instructor');

    const invalidRole = await request('PUT', `/api/enrollments/${id}`, {
      payload: { role: 'admin' },
    });
    expect(invalidRole.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/enrollments/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/enrollments/${id}`);
    expect(notFound.statusCode).toBe(404);

    await request('DELETE', `/api/courses/${courseId}`);
  });

  it('executa CRUD de progresso preservando completed e percentage', async () => {
    const studentId = userId;
    const courseId = new mongoose.Types.ObjectId().toString();
    const lessonId = new mongoose.Types.ObjectId().toString();

    const missing = await request('POST', '/api/progress', {
      payload: { studentId, courseId },
    });
    expect(missing.statusCode).toBe(400);

    const created = await request('POST', '/api/progress', {
      payload: { studentId, courseId, lessonId, completed: true, percentage: 50 },
    });
    expect(created.statusCode).toBe(201);
    expect(created.result.completed).toBe(true);
    expect(created.result.percentage).toBe(50);
    const id = created.result._id;

    const list = await request('GET', `/api/progress?courseId=${courseId}`);
    expect(list.statusCode).toBe(200);
    expect(list.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/progress/${id}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/progress/${id}`, {
      payload: { percentage: 150, completed: false },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.percentage).toBe(100);
    expect(updated.result.completed).toBe(false);

    const invalidPercentage = await request('PUT', `/api/progress/${id}`, {
      payload: { percentage: 'abc' },
    });
    expect(invalidPercentage.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/progress/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('DELETE', `/api/progress/${id}`);
    expect(notFound.statusCode).toBe(404);
  });

  it('executa CRUD e movimentação de estoque', async () => {
    const invalid = await request('POST', '/api/estoque', {
      payload: { name: 'Sem SKU' },
    });
    expect(invalid.statusCode).toBe(400);

    const created = await request('POST', '/api/estoque', {
      payload: {
        name: 'Kit Arduino',
        sku: 'KIT-001',
        quantity: 3,
        minQuantity: 5,
        category: 'eletronico',
        price: 250,
      },
    });
    expect(created.statusCode).toBe(201);
    const id = created.result._id;

    const lowStock = await request('GET', '/api/estoque?lowStock=true');
    expect(lowStock.statusCode).toBe(200);
    expect(lowStock.result.some((item) => item._id === id)).toBe(true);

    const byId = await request('GET', `/api/estoque/${id}`);
    expect(byId.statusCode).toBe(200);

    const updated = await request('PUT', `/api/estoque/${id}`, {
      payload: { name: 'Kit Arduino Uno', price: 270 },
    });
    expect(updated.statusCode).toBe(200);
    expect(updated.result.name).toBe('Kit Arduino Uno');

    const stock = await request('PUT', `/api/estoque/${id}/stock`, {
      payload: { quantity: 10 },
    });
    expect(stock.statusCode).toBe(200);
    expect(stock.result.quantity).toBe(10);

    const invalidStock = await request('PUT', `/api/estoque/${id}/stock`, {
      payload: { quantity: -1 },
    });
    expect(invalidStock.statusCode).toBe(400);

    const missingStock = await request('PUT', `/api/estoque/${id}/stock`, {
      payload: {},
    });
    expect(missingStock.statusCode).toBe(400);

    const removed = await request('DELETE', `/api/estoque/${id}`);
    expect(removed.statusCode).toBe(200);

    const notFound = await request('GET', `/api/estoque/${id}`);
    expect(notFound.statusCode).toBe(404);
  });
});
