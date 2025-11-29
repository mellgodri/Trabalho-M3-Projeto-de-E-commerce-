import { Router } from 'express';
import { runImport } from '../controllers/importController.js';

const router = Router();

router.post('/', runImport);

export default router;
