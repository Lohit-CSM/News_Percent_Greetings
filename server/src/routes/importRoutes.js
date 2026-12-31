import { Router } from 'express';
import {
  downloadTemplate,
  previewImport,
  confirmImport
} from '../controllers/importController.js';
import { requireAdmin } from '../middleware/auth.js';
import { spreadsheetUpload } from '../middleware/upload.js';

const router = Router();

router.use(requireAdmin);

router.get('/template', downloadTemplate);
router.post('/preview', spreadsheetUpload.single('file'), previewImport);
router.post('/confirm', confirmImport);

export default router;
