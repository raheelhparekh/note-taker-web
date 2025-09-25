import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import Note from '../models/Note.js';
import User from '../models/User.js';
import mongoose from 'mongoose';

/**
 * @desc    Get all notes for a user (with filtering and search)
 * @route   GET /api/notes
 * @access  Private
 */
export const getNotes = asyncHandler(async (req, res, next) => {
  const {
    search,
    tags,
    folder,
    type,
    pinned,
    archived,
    page = 1,
    limit = 20,
    sort = '-createdAt',
  } = req.query;

  let query = { isActive: true };
  let targetUserId = req.user._id;

  // If parent is accessing child's notes
  if (req.user.role === 'parent' && req.query.childId) {
    const child = await User.findById(req.query.childId);
    if (!child || !req.user.children.includes(req.query.childId)) {
      return next(new ErrorResponse('Child not found or not authorized', 403));
    }
    targetUserId = req.query.childId;
  }

  query.owner = targetUserId;

  // Apply filters
  if (search) {
    query.$text = { $search: search };
  }

  if (tags) {
    const tagArray = tags.split(',').map(tag => tag.trim());
    query.tags = { $in: tagArray };
  }

  if (folder) {
    query.folder = folder === 'null' ? null : folder;
  }

  if (type) {
    query.type = type;
  }

  if (pinned !== undefined) {
    query.isPinned = pinned === 'true';
  }

  if (archived !== undefined) {
    query.isArchived = archived === 'true';
  }

  // Execute query with pagination
  const skip = (page - 1) * limit;
  const notes = await Note.find(query)
    .populate('folder', 'name color')
    .sort(sort)
    .limit(limit * 1)
    .skip(skip);

  // Get total count for pagination
  const total = await Note.countDocuments(query);

  res.status(200).json({
    success: true,
    message: 'Notes retrieved successfully',
    data: {
      notes,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        pages: Math.ceil(total / limit),
        count: notes.length,
        totalCount: total,
      },
    },
  });
});

/**
 * @desc    Get single note
 * @route   GET /api/notes/:id
 * @access  Private
 */
export const getNote = asyncHandler(async (req, res, next) => {
  let note = await Note.findById(req.params.id).populate('folder', 'name color');

  if (!note || !note.isActive) {
    return next(new ErrorResponse('Note not found', 404));
  }

  // Check ownership or parent access
  const canAccess = 
    note.owner.toString() === req.user._id.toString() ||
    (req.user.role === 'parent' && req.user.children.includes(note.owner));

  if (!canAccess) {
    return next(new ErrorResponse('Not authorized to access this note', 403));
  }

  res.status(200).json({
    success: true,
    message: 'Note retrieved successfully',
    data: { note },
  });
});

/**
 * @desc    Create new note
 * @route   POST /api/notes
 * @access  Private (Children only)
 */
export const createNote = asyncHandler(async (req, res, next) => {
  const { title, content, type, checklist, tags, folderId, color, isPinned } = req.body;

  // Only children can create notes
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can create notes', 403));
  }

  const noteData = {
    title,
    content,
    type: type || 'text',
    tags: tags || [],
    folder: folderId || null, // Map folderId to folder field
    color: color || '#1976d2',
    isPinned: isPinned || false,
    owner: req.user._id,
  };

  // Handle checklist data
  if (type === 'checklist' && checklist) {
    noteData.checklist = checklist;
  }

  const note = await Note.create(noteData);
  await note.populate('folder', 'name color');

  res.status(201).json({
    success: true,
    message: 'Note created successfully',
    data: { note },
  });
});

/**
 * @desc    Update note
 * @route   PUT /api/notes/:id
 * @access  Private (Children only - Owner only)
 */
export const updateNote = asyncHandler(async (req, res, next) => {
  let note = await Note.findById(req.params.id);

  if (!note || !note.isActive) {
    return next(new ErrorResponse('Note not found', 404));
  }

  // Only children can edit notes, and only their own notes
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can edit notes', 403));
  }

  // Check ownership - only owner can edit their own notes
  if (note.owner.toString() !== req.user._id.toString()) {
    return next(new ErrorResponse('Not authorized to update this note', 403));
  }

  const updateData = { ...req.body };

  // Handle checklist updates
  if (updateData.type === 'checklist' && updateData.checklist) {
    updateData.checklist = updateData.checklist;
  }

  note = await Note.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('folder', 'name color');

  res.status(200).json({
    success: true,
    message: 'Note updated successfully',
    data: { note },
  });
});

/**
 * @desc    Delete note (soft delete)
 * @route   DELETE /api/notes/:id
 * @access  Private (Children only - Owner only)
 */
export const deleteNote = asyncHandler(async (req, res, next) => {
  const note = await Note.findById(req.params.id);

  if (!note || !note.isActive) {
    return next(new ErrorResponse('Note not found', 404));
  }

  // Only children can delete notes, and only their own notes
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can delete notes', 403));
  }

  // Check ownership - only owner can delete their own notes
  if (note.owner.toString() !== req.user._id.toString()) {
    return next(new ErrorResponse('Not authorized to delete this note', 403));
  }

  // Soft delete
  await Note.findByIdAndUpdate(req.params.id, { isActive: false });

  res.status(200).json({
    success: true,
    message: 'Note deleted successfully',
    data: {},
  });
});

/**
 * @desc    Toggle note pin status
 * @route   PATCH /api/notes/:id/pin
 * @access  Private (Children only - Owner only)
 */
export const togglePin = asyncHandler(async (req, res, next) => {
  const note = await Note.findById(req.params.id);

  if (!note || !note.isActive) {
    return next(new ErrorResponse('Note not found', 404));
  }

  // Only children can pin/unpin notes, and only their own notes
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can pin/unpin notes', 403));
  }

  // Check ownership - only owner can pin/unpin their own notes
  if (note.owner.toString() !== req.user._id.toString()) {
    return next(new ErrorResponse('Not authorized to modify this note', 403));
  }

  note.isPinned = !note.isPinned;
  await note.save();

  res.status(200).json({
    success: true,
    message: `Note ${note.isPinned ? 'pinned' : 'unpinned'} successfully`,
    data: { note },
  });
});

/**
 * @desc    Toggle note archive status
 * @route   PATCH /api/notes/:id/archive
 * @access  Private (Children only - Owner only)
 */
export const toggleArchive = asyncHandler(async (req, res, next) => {
  const note = await Note.findById(req.params.id);

  if (!note || !note.isActive) {
    return next(new ErrorResponse('Note not found', 404));
  }

  // Only children can archive/unarchive notes, and only their own notes
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can archive/unarchive notes', 403));
  }

  // Check ownership - only owner can archive/unarchive their own notes
  if (note.owner.toString() !== req.user._id.toString()) {
    return next(new ErrorResponse('Not authorized to modify this note', 403));
  }

  note.isArchived = !note.isArchived;
  await note.save();

  res.status(200).json({
    success: true,
    message: `Note ${note.isArchived ? 'archived' : 'unarchived'} successfully`,
    data: { note },
  });
});

/**
 * @desc    Get user's tags
 * @route   GET /api/notes/tags
 * @access  Private
 */
export const getTags = asyncHandler(async (req, res, next) => {
  let targetUserId = req.user._id;

  // If parent is accessing child's tags
  if (req.user.role === 'parent' && req.query.childId) {
    const child = await User.findById(req.query.childId);
    if (!child || !req.user.children.includes(req.query.childId)) {
      return next(new ErrorResponse('Child not found or not authorized', 403));
    }
    targetUserId = req.query.childId;
  }

  const tags = await Note.aggregate([
    { $match: { owner: new mongoose.Types.ObjectId(targetUserId), isActive: true } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { tag: '$_id', count: 1, _id: 0 } }
  ]);

  res.status(200).json({
    success: true,
    message: 'Tags retrieved successfully',
    data: { tags },
  });
});
