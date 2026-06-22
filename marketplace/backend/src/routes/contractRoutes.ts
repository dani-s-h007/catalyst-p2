import { Router } from 'express';
import { getMyContracts, getContractById } from '../controllers/contractController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getMyContracts);
router.get('/:id', getContractById);

export default router;
