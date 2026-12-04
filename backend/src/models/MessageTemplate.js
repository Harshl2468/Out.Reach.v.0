import mongoose from 'mongoose';

const messageTemplateSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    type: { type: String, enum: ['Text', 'Text & Image'], required: true, default: 'Text' },
    content: { type: String, required: true, trim: true, maxlength: 5000 },
    imageUrl: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

messageTemplateSchema.index({ workspace: 1, name: 1 });

export default mongoose.model('MessageTemplate', messageTemplateSchema);
