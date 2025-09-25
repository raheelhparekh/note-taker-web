import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import { sendTokenResponse } from '../utils/jwt.js';
import User from '../models/User.js';

/**
 * @desc    Register user (child or parent)
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, parentEmail } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ErrorResponse('User with this email already exists', 400));
  }

  // Create user object
  const userData = {
    name,
    email,
    password,
    role,
  };

  // If registering a child, handle parent relationship
  if (role === 'child' && parentEmail) {
    // Find parent by email
    const parent = await User.findOne({ email: parentEmail, role: 'parent' });
    if (!parent) {
      return next(new ErrorResponse('Parent not found with this email', 404));
    }
    userData.parent = parent._id;
  }

  // Create user
  const user = await User.create(userData);

  // If child was created and has a parent, update parent's children array
  if (role === 'child' && userData.parent) {
    await User.findByIdAndUpdate(
      userData.parent,
      { $push: { children: user._id } },
      { new: true }
    );
  }

  sendTokenResponse(user, 201, res, 'User registered successfully');
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Check for user
  const user = await User.findOne({ email, isActive: true })
    .select('+password')
    .populate('children', 'name email')
    .populate('parent', 'name email');

  if (!user) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  sendTokenResponse(user, 200, res, 'Login successful');
});

/**
 * @desc    Logout user / clear cookie
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logout = asyncHandler(async (req, res, next) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'Logout successful',
    data: {},
  });
});

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id)
    .populate('children', 'name email createdAt')
    .populate('parent', 'name email');

  res.status(200).json({
    success: true,
    message: 'User profile retrieved successfully',
    data: { user },
  });
});

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res, next) => {
  const { name } = req.body;

  const fieldsToUpdate = {};
  if (name) fieldsToUpdate.name = name;

  const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
    new: true,
    runValidators: true,
  })
    .populate('children', 'name email createdAt')
    .populate('parent', 'name email');

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});

/**
 * @desc    Change password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with current password
  const user = await User.findById(req.user.id).select('+password');

  // Check current password
  const isMatch = await user.matchPassword(currentPassword);
  if (!isMatch) {
    return next(new ErrorResponse('Current password is incorrect', 400));
  }

  // Set new password
  user.password = newPassword;
  await user.save();

  sendTokenResponse(user, 200, res, 'Password changed successfully');
});

/**
 * @desc    Link child to parent
 * @route   POST /api/auth/link-child
 * @access  Private (Parent only)
 */
export const linkChild = asyncHandler(async (req, res, next) => {
  const { childEmail } = req.body;

  if (req.user.role !== 'parent') {
    return next(new ErrorResponse('Only parents can link children', 403));
  }

  // Find child user
  const child = await User.findOne({ email: childEmail, role: 'child' });
  if (!child) {
    return next(new ErrorResponse('Child user not found with this email', 404));
  }

  // Check if child already has a parent
  if (child.parent) {
    return next(new ErrorResponse('This child is already linked to a parent', 400));
  }

  // Update child's parent
  child.parent = req.user._id;
  await child.save();

  // Add child to parent's children array
  await User.findByIdAndUpdate(
    req.user._id,
    { $addToSet: { children: child._id } },
    { new: true }
  );

  res.status(200).json({
    success: true,
    message: 'Child linked successfully',
    data: { child: { name: child.name, email: child.email } },
  });
});