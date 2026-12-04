import express from 'express';
import { authenticate, requireRole, requireWorkspace } from '../middleware/auth.js';
import {
  campaignsByDay,
  contactsReachedByDay,
  dashboardSummary,
  messagesByDay,
  recentCampaigns,
  topTags
} from '../controllers/dashboardController.js';

const router = express.Router();
router.use(authenticate, requireWorkspace, requireRole('Editor', 'Viewer'));

router.get('/summary', dashboardSummary);
router.get('/campaigns/daily', campaignsByDay);
router.get('/messages/daily', messagesByDay);
router.get('/contacts/daily', contactsReachedByDay);
router.get('/campaigns/recent', recentCampaigns);
router.get('/tags/top', topTags);

export default router;
