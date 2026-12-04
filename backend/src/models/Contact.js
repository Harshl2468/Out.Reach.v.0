import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
      match: [/^$|^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address']
    },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    company: { type: String, trim: true, maxlength: 100, default: '' },
    tags: { type: [String], default: [], set: (tags) => [...new Set(tags.map((tag) => tag.trim()).filter(Boolean))] }
  },
  { timestamps: true }
);

contactSchema.index({ workspace: 1, phone: 1 }, { unique: true });
contactSchema.index({ workspace: 1, name: 1 });
contactSchema.index({ workspace: 1, email: 1 });
contactSchema.index({ workspace: 1, company: 1 });

export default mongoose.model('Contact', contactSchema);
