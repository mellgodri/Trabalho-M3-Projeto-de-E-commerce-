import { Router } from 'express';
import { listProducts, getDetails, checkStock } from '../controllers/productController.js';

const router = Router();

router.get('/', listProducts);
router.get('/:id', getDetails);
router.post('/validate', checkStock);

export default router;
