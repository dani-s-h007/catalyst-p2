import { Router } from 'express';
import { updateBidStatus } from '../controllers/bidController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.put('/:id/status', authenticate, requireRole(['CLIENT', 'ADMIN']), updateBidStatus);

export default router;
