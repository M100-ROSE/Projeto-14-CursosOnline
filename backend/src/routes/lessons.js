const express = require('express');
const router = express.Router();
const lessonController = require('../controllers/lessonController');
const authMiddleware = require('../middleware/auth');

// GET /api/lessons - Listar aulas
router.get('/', authMiddleware, lessonController.list);

// GET /api/lessons/:id - Buscar aula por ID
router.get('/:id', authMiddleware, lessonController.getById);

// POST /api/lessons - Criar aula
router.post('/', authMiddleware, lessonController.create);

// PUT /api/lessons/:id - Atualizar aula
router.put('/:id', authMiddleware, lessonController.update);

// DELETE /api/lessons/:id - Remover aula
router.delete('/:id', authMiddleware, lessonController.remove);

module.exports = router;