import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';

/**
 * Restrict routes to children only
 */
export const restrictToChildren = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can perform this action', 403));
  }
  next();
});

/**
 * Restrict routes to parents only
 */
export const restrictToParents = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'parent') {
    return next(new ErrorResponse('Only parents can perform this action', 403));
  }
  next();
});

/**
 * Allow both parents and children, but restrict parent actions on child resources
 */
export const allowViewOnly = asyncHandler(async (req, res, next) => {
  // Set a flag to indicate this is a view-only request for parents
  req.isViewOnly = req.user.role === 'parent';
  next();
});