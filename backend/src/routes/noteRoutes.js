import express from 'express';
import {
  getNotes,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  togglePin,
  toggleArchive,
  getTags,
} from '../controllers/noteController.js';
import {
  validateNoteCreation,
  validateNoteUpdate,
} from '../middleware/validation.js';
import { protect, authorize } from '../middleware/auth.js';
import { restrictToChildren, allowViewOnly } from '../middleware/roleAuth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Routes accessible by both children and parents (for viewing)
router.get('/', allowViewOnly, getNotes);
router.get('/tags', allowViewOnly, getTags);
router.get('/:id', allowViewOnly, getNote);

// Routes accessible only by children (for creating/editing)
router.post('/', restrictToChildren, validateNoteCreation, createNote);
router.put('/:id', restrictToChildren, validateNoteUpdate, updateNote);
router.delete('/:id', restrictToChildren, deleteNote);
router.patch('/:id/pin', restrictToChildren, togglePin);
router.patch('/:id/archive', restrictToChildren, toggleArchive);

export default router;