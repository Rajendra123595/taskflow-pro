const mongoose = require('mongoose');

const checklistItemSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 120 },
    completed: { type: Boolean, default: false },
    dueDate: { type: Date, default: null },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const attachmentSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['link', 'document', 'image', 'reference'], default: 'link' },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    url: { type: String, required: true, trim: true, maxlength: 500 },
    mimeType: { type: String, default: '' },
  },
  { _id: true }
);

const tagSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 30 },
    color: { type: String, default: '#4F46E5' },
  },
  { _id: false }
);

const activitySchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    message: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const pomodoroSessionSchema = new mongoose.Schema(
  {
    duration: { type: Number, default: 25 },
    completedAt: { type: Date, default: Date.now },
    type: { type: String, enum: ['work', 'short_break', 'long_break'], default: 'work' },
  },
  { _id: true }
);

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [80, 'Title cannot exceed 80 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'in-progress', 'review', 'completed'],
      default: 'pending',
      required: true,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      required: [true, 'Priority is required'],
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    tags: {
      type: [tagSchema],
      default: [],
      validate: [(v) => v.length <= 10, 'Maximum 10 tags allowed'],
    },
    dueDate: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    isFavorite: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    archivedAt: { type: Date, default: null },
    checklist: {
      type: [checklistItemSchema],
      default: [],
    },
    attachments: {
      type: [attachmentSchema],
      default: [],
      validate: [(v) => v.length <= 20, 'Maximum 20 attachments allowed'],
    },
    activityLog: {
      type: [activitySchema],
      default: [],
    },
    pomodoroSessions: {
      type: [pomodoroSessionSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.virtual('checklistProgress').get(function () {
  if (!this.checklist?.length) return 0;
  const done = this.checklist.filter((i) => i.completed).length;
  return Math.round((done / this.checklist.length) * 100);
});

taskSchema.set('toJSON', { virtuals: true });
taskSchema.set('toObject', { virtuals: true });

taskSchema.index({ title: 'text', description: 'text', notes: 'text' });
taskSchema.index({ status: 1, priority: 1, dueDate: 1 });
taskSchema.index({ isArchived: 1, isPinned: -1, isFavorite: -1 });
taskSchema.index({ 'tags.name': 1 });

module.exports = mongoose.model('Task', taskSchema);
