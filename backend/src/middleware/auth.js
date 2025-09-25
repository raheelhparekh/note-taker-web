import jwt from 'jsonwebtoken';
import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import User from '../models/User.js';

/**
 * Protect routes - Authenticate user
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in cookies first, then header
  if (req.cookies.token) {
    token = req.cookies.token;
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // Make sure token exists
  if (!token) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database
    const user = await User.findById(decoded.id).select('-password');

    if (!user || !user.isActive) {
      return next(new ErrorResponse('User not found or inactive', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }
});

/**
 * Grant access to specific roles
 * @param {...string} roles - Allowed roles
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
};

/**
 * Check if user owns the resource or is a parent viewing child's resource
 */
export const checkOwnership = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const currentUser = req.user;

  // If it's a child user, they can only access their own resources
  if (currentUser.role === 'child') {
    req.resourceOwner = currentUser._id;
    return next();
  }

  // If it's a parent user, check if the resource belongs to their child
  if (currentUser.role === 'parent') {
    // For parent users, we need to check if the resource owner is their child
    // This will be handled in individual route controllers
    return next();
  }

  next();
});