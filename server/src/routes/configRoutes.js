import { Router } from 'express';
import { getConfig, updateConfig } from '../controllers/configController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(requireAdmin);

router.get('/', getConfig);
router.put('/', updateConfig);

export default router;
