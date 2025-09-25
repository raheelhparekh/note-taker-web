import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import Folder from '../models/Folder.js';
import Note from '../models/Note.js';
import User from '../models/User.js';

/**
 * @desc    Get all folders for a user
 * @route   GET /api/folders
 * @access  Private
 */
export const getFolders = asyncHandler(async (req, res, next) => {
  const { parentFolder } = req.query;
  let targetUserId = req.user._id;

  // If parent is accessing child's folders
  if (req.user.role === 'parent' && req.query.childId) {
    const child = await User.findById(req.query.childId);
    if (!child || !req.user.children.includes(req.query.childId)) {
      return next(new ErrorResponse('Child not found or not authorized', 403));
    }
    targetUserId = req.query.childId;
  }

  const query = { 
    owner: targetUserId, 
    isActive: true,
    parentFolder: parentFolder || null
  };

  const folders = await Folder.find(query)
    .populate('parentFolder', 'name')
    .sort('name');

  // Get note count for each folder
  const foldersWithCounts = await Promise.all(
    folders.map(async folder => {
      const noteCount = await Note.countDocuments({
        folder: folder._id,
        owner: targetUserId,
        isActive: true,
      });
      
      const subfolderCount = await Folder.countDocuments({
        parentFolder: folder._id,
        owner: targetUserId,
        isActive: true,
      });

      return {
        ...folder.toObject(),
        noteCount,
        subfolderCount,
      };
    })
  );

  res.status(200).json({
    success: true,
    message: 'Folders retrieved successfully',
    data: { folders: foldersWithCounts },
  });
});

/**
 * @desc    Get single folder with its contents
 * @route   GET /api/folders/:id
 * @access  Private
 */
export const getFolder = asyncHandler(async (req, res, next) => {
  const folder = await Folder.findById(req.params.id)
    .populate('parentFolder', 'name color');

  if (!folder || !folder.isActive) {
    return next(new ErrorResponse('Folder not found', 404));
  }

  // Check ownership or parent access
  const canAccess = 
    folder.owner.toString() === req.user._id.toString() ||
    (req.user.role === 'parent' && req.user.children.includes(folder.owner));

  if (!canAccess) {
    return next(new ErrorResponse('Not authorized to access this folder', 403));
  }

  // Get subfolders
  const subfolders = await Folder.find({
    parentFolder: folder._id,
    isActive: true,
  }).sort('name');

  // Get notes in this folder
  const notes = await Note.find({
    folder: folder._id,
    isActive: true,
  }).sort('-createdAt');

  res.status(200).json({
    success: true,
    message: 'Folder retrieved successfully',
    data: { 
      folder: {
        ...folder.toObject(),
        subfolders,
        notes,
        noteCount: notes.length,
        subfolderCount: subfolders.length,
      }
    },
  });
});

/**
 * @desc    Create new folder
 * @route   POST /api/folders
 * @access  Private (Children only)
 */
export const createFolder = asyncHandler(async (req, res, next) => {
  const { name, description, parentFolder, color } = req.body;

  // Only children can create folders
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can create folders', 403));
  }

  // Check if parent folder exists and belongs to the user
  if (parentFolder) {
    const parent = await Folder.findById(parentFolder);
    if (!parent || parent.owner.toString() !== req.user._id.toString()) {
      return next(new ErrorResponse('Parent folder not found or not authorized', 404));
    }
  }

  // Check for duplicate folder name in the same parent
  const existingFolder = await Folder.findOne({
    name,
    owner: req.user._id,
    parentFolder: parentFolder || null,
    isActive: true,
  });

  if (existingFolder) {
    return next(new ErrorResponse('Folder with this name already exists in this location', 400));
  }

  const folderData = {
    name,
    description,
    parentFolder: parentFolder || null,
    color: color || '#3b82f6',
    owner: req.user._id,
  };

  const folder = await Folder.create(folderData);
  await folder.populate('parentFolder', 'name color');

  res.status(201).json({
    success: true,
    message: 'Folder created successfully',
    data: { folder },
  });
});

/**
 * @desc    Update folder
 * @route   PUT /api/folders/:id
 * @access  Private (Children only - Owner only)
 */
export const updateFolder = asyncHandler(async (req, res, next) => {
  let folder = await Folder.findById(req.params.id);

  if (!folder || !folder.isActive) {
    return next(new ErrorResponse('Folder not found', 404));
  }

  // Only children can edit folders, and only their own folders
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can edit folders', 403));
  }

  // Check ownership - only owner can edit their own folders
  if (folder.owner.toString() !== req.user._id.toString()) {
    return next(new ErrorResponse('Not authorized to update this folder', 403));
  }

  const { name, description, color, parentFolder } = req.body;

  // If updating name, check for duplicates
  if (name && name !== folder.name) {
    const existingFolder = await Folder.findOne({
      name,
      owner: req.user._id,
      parentFolder: parentFolder !== undefined ? parentFolder : folder.parentFolder,
      isActive: true,
      _id: { $ne: folder._id },
    });

    if (existingFolder) {
      return next(new ErrorResponse('Folder with this name already exists in this location', 400));
    }
  }

  // Prevent moving folder to be a child of itself or its descendants
  if (parentFolder && parentFolder.toString() !== folder.parentFolder?.toString()) {
    const isDescendant = await checkIfDescendant(folder._id, parentFolder);
    if (isDescendant || parentFolder === folder._id.toString()) {
      return next(new ErrorResponse('Cannot move folder to be a child of itself or its descendants', 400));
    }
  }

  const updateData = {};
  if (name) updateData.name = name;
  if (description !== undefined) updateData.description = description;
  if (color) updateData.color = color;
  if (parentFolder !== undefined) updateData.parentFolder = parentFolder || null;

  folder = await Folder.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate('parentFolder', 'name color');

  res.status(200).json({
    success: true,
    message: 'Folder updated successfully',
    data: { folder },
  });
});

/**
 * @desc    Delete folder (soft delete)
 * @route   DELETE /api/folders/:id
 * @access  Private (Children only - Owner only)
 */
export const deleteFolder = asyncHandler(async (req, res, next) => {
  const folder = await Folder.findById(req.params.id);

  if (!folder || !folder.isActive) {
    return next(new ErrorResponse('Folder not found', 404));
  }

  // Only children can delete folders, and only their own folders
  if (req.user.role !== 'child') {
    return next(new ErrorResponse('Only children can delete folders', 403));
  }

  // Check ownership - only owner can delete their own folders
  if (folder.owner.toString() !== req.user._id.toString()) {
    return next(new ErrorResponse('Not authorized to delete this folder', 403));
  }

  // Check if folder has subfolders or notes
  const subfolderCount = await Folder.countDocuments({
    parentFolder: folder._id,
    isActive: true,
  });

  const noteCount = await Note.countDocuments({
    folder: folder._id,
    isActive: true,
  });

  if (subfolderCount > 0 || noteCount > 0) {
    return next(new ErrorResponse('Cannot delete folder that contains subfolders or notes. Move or delete contents first.', 400));
  }

  // Soft delete
  await Folder.findByIdAndUpdate(req.params.id, { isActive: false });

  res.status(200).json({
    success: true,
    message: 'Folder deleted successfully',
    data: {},
  });
});

/**
 * @desc    Get folder hierarchy/breadcrumb
 * @route   GET /api/folders/:id/breadcrumb
 * @access  Private
 */
export const getFolderBreadcrumb = asyncHandler(async (req, res, next) => {
  const folder = await Folder.findById(req.params.id);

  if (!folder || !folder.isActive) {
    return next(new ErrorResponse('Folder not found', 404));
  }

  // Check ownership or parent access
  const canAccess = 
    folder.owner.toString() === req.user._id.toString() ||
    (req.user.role === 'parent' && req.user.children.includes(folder.owner));

  if (!canAccess) {
    return next(new ErrorResponse('Not authorized to access this folder', 403));
  }

  const breadcrumb = await buildBreadcrumb(folder);

  res.status(200).json({
    success: true,
    message: 'Folder breadcrumb retrieved successfully',
    data: { breadcrumb },
  });
});

// Helper function to check if a folder is a descendant of another
async function checkIfDescendant(parentId, potentialDescendantId) {
  if (!potentialDescendantId) return false;
  
  const descendants = await getAllDescendants(parentId);
  return descendants.some(desc => desc._id.toString() === potentialDescendantId);
}

// Helper function to get all descendants of a folder
async function getAllDescendants(folderId) {
  const descendants = [];
  const directChildren = await Folder.find({ parentFolder: folderId, isActive: true });
  
  for (const child of directChildren) {
    descendants.push(child);
    const childDescendants = await getAllDescendants(child._id);
    descendants.push(...childDescendants);
  }
  
  return descendants;
}

// Helper function to build breadcrumb trail
async function buildBreadcrumb(folder) {
  const breadcrumb = [];
  let currentFolder = folder;

  while (currentFolder) {
    breadcrumb.unshift({
      _id: currentFolder._id,
      name: currentFolder.name,
      color: currentFolder.color,
    });

    if (currentFolder.parentFolder) {
      currentFolder = await Folder.findById(currentFolder.parentFolder);
    } else {
      currentFolder = null;
    }
  }

  return breadcrumb;
}