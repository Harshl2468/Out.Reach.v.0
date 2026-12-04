import express from 'express';
import { authenticate, requireRole, requireWorkspace } from '../middleware/auth.js';
import {
  createTemplate,
  deleteTemplate,
  getTemplate,
  listTemplates,
  updateTemplate
} from '../controllers/templateController.js';

const router = express.Router();
router.use(authenticate, requireWorkspace);

router.route('/')
  .get(requireRole('Editor', 'Viewer'), listTemplates)
  .post(requireRole('Editor'), createTemplate);
router.route('/:id')
  .get(requireRole('Editor', 'Viewer'), getTemplate)
  .put(requireRole('Editor'), updateTemplate)
  .delete(requireRole('Editor'), deleteTemplate);

export default router;
