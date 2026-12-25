const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const authMiddleware = require('../middleware/auth');

// GET /api/progress - Listar progresso
router.get('/', authMiddleware, progressController.list);

// GET /api/progress/:id - Buscar progresso por ID
router.get('/:id', authMiddleware, progressController.getById);

// POST /api/progress - Criar/atualizar progresso
router.post('/', authMiddleware, progressController.create);

// PUT /api/progress/:id - Atualizar progresso
router.put('/:id', authMiddleware, progressController.update);

// DELETE /api/progress/:id - Remover progresso
router.delete('/:id', authMiddleware, progressController.remove);

module.exports = router;