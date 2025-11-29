import { Router } from 'express';
import { newOrder, listByEmail } from '../controllers/orderController.js';

const router = Router();

router.post('/', newOrder);
router.get('/', listByEmail);

export default router;
