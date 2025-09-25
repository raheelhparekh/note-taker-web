import express from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changePassword,
  linkChild,
} from '../controllers/authController.js';
import {
  validateUserRegistration,
  validateUserLogin,
} from '../middleware/validation.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/register', validateUserRegistration, register);
router.post('/login', validateUserLogin, login);

// Protected routes
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

// Parent-only routes
router.post('/link-child', protect, authorize('parent'), linkChild);

export default router;