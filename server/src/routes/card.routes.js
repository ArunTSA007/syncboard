import { Router } from 'express';
import { createCard, updateCard, deleteCard, moveCard } from '../controllers/card.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);

router.post('/', createCard);
router.put('/:id', updateCard);
router.put('/:id/move', moveCard);
router.delete('/:id', deleteCard);

export default router;
