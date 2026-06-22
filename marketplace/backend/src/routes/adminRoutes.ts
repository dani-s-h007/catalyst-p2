import { Router } from 'express';
import { getStats } from '../controllers/adminController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);
router.use(requireRole(['ADMIN']));

router.get('/stats', getStats);

export default router;
