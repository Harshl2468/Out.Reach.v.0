import express from 'express';
import { authenticate, requireRole, requireWorkspace } from '../middleware/auth.js';
import {
  copyCampaign,
  createCampaign,
  deleteCampaign,
  getCampaign,
  launchCampaign,
  listCampaignMessages,
  listCampaigns,
  updateCampaign
} from '../controllers/campaignController.js';

const router = express.Router();
router.use(authenticate, requireWorkspace);

router.route('/')
  .get(requireRole('Editor', 'Viewer'), listCampaigns)
  .post(requireRole('Editor'), createCampaign);
router.post('/:id/copy', requireRole('Editor'), copyCampaign);
router.post('/:id/launch', requireRole('Editor'), launchCampaign);
router.get('/:id/messages', requireRole('Editor', 'Viewer'), listCampaignMessages);
router.route('/:id')
  .get(requireRole('Editor', 'Viewer'), getCampaign)
  .put(requireRole('Editor'), updateCampaign)
  .delete(requireRole('Editor'), deleteCampaign);

export default router;
