import { Router } from 'express';
import { getOverviewStats, getDetailedAnalytics } from '../controllers/analyticsController.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(requireAdmin);

router.get('/overview', getOverviewStats);
router.get('/details', getDetailedAnalytics);

export default router;
