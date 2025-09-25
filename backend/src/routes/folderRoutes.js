import express from 'express';
import {
  getFolders,
  getFolder,
  createFolder,
  updateFolder,
  deleteFolder,
  getFolderBreadcrumb,
} from '../controllers/folderController.js';
import {
  validateFolderCreation,
  validateFolderUpdate,
} from '../middleware/validation.js';
import { protect, authorize } from '../middleware/auth.js';
import { restrictToChildren, allowViewOnly } from '../middleware/roleAuth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Routes accessible by both children and parents (for viewing)
router.get('/', allowViewOnly, getFolders);
router.get('/:id', allowViewOnly, getFolder);
router.get('/:id/breadcrumb', allowViewOnly, getFolderBreadcrumb);

// Routes accessible only by children (for creating/editing)
router.post('/', restrictToChildren, validateFolderCreation, createFolder);
router.put('/:id', restrictToChildren, validateFolderUpdate, updateFolder);
router.delete('/:id', restrictToChildren, deleteFolder);

export default router;