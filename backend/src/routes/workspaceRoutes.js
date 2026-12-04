import express from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  createWorkspace,
  createWorkspaceUser,
  deleteWorkspace,
  deleteWorkspaceUser,
  getWorkspace,
  getWorkspaceUser,
  listWorkspaceUsers,
  listWorkspaces,
  updateWorkspace,
  updateWorkspaceUser
} from '../controllers/workspaceController.js';

const router = express.Router();

router.use(authenticate, requireAdmin);

router.route('/').get(listWorkspaces).post(createWorkspace);
router.route('/:id').get(getWorkspace).put(updateWorkspace).delete(deleteWorkspace);
router.route('/:workspaceId/users').get(listWorkspaceUsers).post(createWorkspaceUser);
router.route('/:workspaceId/users/:id')
  .get(getWorkspaceUser)
  .put(updateWorkspaceUser)
  .delete(deleteWorkspaceUser);

export default router;
