import { Router } from 'express';
import {
  listRecipients,
  getRecipient,
  createRecipient,
  updateRecipient,
  toggleRecipientStatus,
  regenerateRecipientSlug,
  deleteRecipient
} from '../controllers/recipientController.js';
import {
  uploadRecipientPhoto,
  deleteUploadedPhoto
} from '../controllers/uploadController.js';
import { requireAdmin } from '../middleware/auth.js';
import { imageUpload } from '../middleware/upload.js';

const router = Router();

router.use(requireAdmin);

router.post('/upload-photo', imageUpload.single('photo'), uploadRecipientPhoto);
router.delete('/upload-photo', deleteUploadedPhoto);

router.get('/', listRecipients);
router.post('/', createRecipient);
router.get('/:id', getRecipient);
router.put('/:id', updateRecipient);
router.patch('/:id/status', toggleRecipientStatus);
router.post('/:id/regenerate-slug', regenerateRecipientSlug);
router.delete('/:id', deleteRecipient);

export default router;
