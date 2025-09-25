import mongoose from 'mongoose';

const folderSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a folder name'],
      trim: true,
      maxlength: [100, 'Folder name cannot be more than 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot be more than 500 characters'],
      trim: true,
    },
    owner: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    parentFolder: {
      type: mongoose.Schema.ObjectId,
      ref: 'Folder',
      default: null,
    },
    color: {
      type: String,
      default: '#3b82f6',
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please provide a valid color hex code'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
folderSchema.index({ owner: 1, name: 1 });
folderSchema.index({ owner: 1, parentFolder: 1 });

// Virtual for subfolders
folderSchema.virtual('subfolders', {
  ref: 'Folder',
  localField: '_id',
  foreignField: 'parentFolder',
});

// Virtual for notes in this folder
folderSchema.virtual('notes', {
  ref: 'Note',
  localField: '_id',
  foreignField: 'folder',
});

// Ensure virtual fields are serialized
folderSchema.set('toJSON', { virtuals: true });
folderSchema.set('toObject', { virtuals: true });

export default mongoose.model('Folder', folderSchema);