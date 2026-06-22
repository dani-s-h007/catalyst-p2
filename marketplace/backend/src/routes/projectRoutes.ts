import { Router } from 'express';
import { getProjects, getProjectById, createProject, updateProject, deleteProject } from '../controllers/projectController';
import { placeBid, getBidsForProject } from '../controllers/bidController';
import { authenticate, requireRole } from '../middleware/authMiddleware';

const router = Router();

router.get('/', getProjects);
router.get('/:id', getProjectById);
router.post('/', authenticate, requireRole(['CLIENT', 'ADMIN']), createProject);
router.put('/:id', authenticate, requireRole(['CLIENT', 'ADMIN']), updateProject);
router.delete('/:id', authenticate, requireRole(['CLIENT', 'ADMIN']), deleteProject);

// Bid routes under projects
router.post('/:id/bids', authenticate, requireRole(['FREELANCER', 'ADMIN']), placeBid);
router.get('/:id/bids', authenticate, requireRole(['CLIENT', 'ADMIN']), getBidsForProject);

export default router;
