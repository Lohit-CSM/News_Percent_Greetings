import { Router } from 'express';
import { getPublicGreeting, getPublicBrandConfig } from '../controllers/greetingController.js';
import { publicGreetingLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/brand', publicGreetingLimiter, getPublicBrandConfig);
router.get('/:slug', publicGreetingLimiter, getPublicGreeting);

export default router;
