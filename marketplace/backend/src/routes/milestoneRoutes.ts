import { Router } from 'express';
import { updateMilestoneStatus, payMilestone } from '../controllers/milestoneController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.put('/:id/status', updateMilestoneStatus);
router.post('/:id/pay', requireRole(['CLIENT']), payMilestone);

export default router;
