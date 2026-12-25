const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const authMiddleware = require('../middleware/auth');

// GET /api/courses - Listar cursos
router.get('/', authMiddleware, courseController.list);

// GET /api/courses/:id - Buscar curso por ID
router.get('/:id', authMiddleware, courseController.getById);

// POST /api/courses - Criar curso
router.post('/', authMiddleware, courseController.create);

// PUT /api/courses/:id - Atualizar curso
router.put('/:id', authMiddleware, courseController.update);

// DELETE /api/courses/:id - Remover curso
router.delete('/:id', authMiddleware, courseController.remove);

module.exports = router;