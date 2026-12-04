import express from "express";
import {
  authenticate,
  requireWorkspace,
  requireRole,
} from "../middleware/auth.js";
import {
  createContact,
  deleteContact,
  getContact,
  listContacts,
  updateContact,
} from "../controllers/contactController.js";

const router = express.Router();

router.use(authenticate, requireWorkspace);

router
  .route("/")
  .get(requireRole("Editor", "Viewer"), listContacts)
  .post(requireRole("Editor"), createContact);

router
  .route("/:id")
  .get(requireRole("Editor", "Viewer"), getContact)
  .put(requireRole("Editor"), updateContact)
  .delete(requireRole("Editor"), deleteContact);

export default router;
