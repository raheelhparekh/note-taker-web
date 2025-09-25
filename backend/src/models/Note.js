import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
  },
  completed: {
    type: Boolean,
    default: false,
  },
});

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a note title'],
      trim: true,
      maxlength: [200, 'Title cannot be more than 200 characters'],
    },
    content: {
      type: String,
      required: [true, 'Please provide note content'],
      maxlength: [10000, 'Content cannot be more than 10000 characters'],
    },
    type: {
      type: String,
      enum: ['text', 'checklist'],
      default: 'text',
    },
    // For checklist type notes
    checklist: [checklistItemSchema],
    tags: [
      {
        type: String,
        trim: true,
        maxlength: [50, 'Tag cannot be more than 50 characters'],
      },
    ],
    folder: {
      type: mongoose.Schema.ObjectId,
      ref: 'Folder',
      default: null,
    },
    owner: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true,
    },
    color: {
      type: String,
      default: '#fbbf24',
      match: [/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Please provide a valid color hex code'],
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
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

// Indexes for efficient querying
noteSchema.index({ owner: 1, createdAt: -1 });
noteSchema.index({ owner: 1, folder: 1 });
noteSchema.index({ owner: 1, tags: 1 });
noteSchema.index({ owner: 1, isPinned: -1, createdAt: -1 });

// Text index for search functionality
noteSchema.index({
  title: 'text',
  content: 'text',
  tags: 'text',
});

// Virtual for completion percentage (for checklist notes)
noteSchema.virtual('completionPercentage').get(function () {
  if (this.type !== 'checklist' || this.checklist.length === 0) {
    return 0;
  }
  
  const completed = this.checklist.filter(item => item.completed).length;
  return Math.round((completed / this.checklist.length) * 100);
});

// Ensure virtual fields are serialized
noteSchema.set('toJSON', { virtuals: true });
noteSchema.set('toObject', { virtuals: true });

export default mongoose.model('Note', noteSchema);