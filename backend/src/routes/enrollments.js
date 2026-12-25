const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const authMiddleware = require('../middleware/auth');

// GET /api/enrollments - Listar inscrições
router.get('/', authMiddleware, enrollmentController.list);

// GET /api/enrollments/:id - Buscar inscrição por ID
router.get('/:id', authMiddleware, enrollmentController.getById);

// POST /api/enrollments - Criar inscrição
router.post('/', authMiddleware, enrollmentController.create);

// PUT /api/enrollments/:id - Atualizar inscrição
router.put('/:id', authMiddleware, enrollmentController.update);

// DELETE /api/enrollments/:id - Remover inscrição
router.delete('/:id', authMiddleware, enrollmentController.remove);

module.exports = router;