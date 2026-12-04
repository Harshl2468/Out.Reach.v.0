import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    template: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MessageTemplate',
      required: true
    },
    targetTags: { type: [String], default: [] },
    status: { type: String, enum: ['draft', 'running', 'completed'], default: 'draft' },
    launchedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

campaignSchema.index({ workspace: 1, status: 1, createdAt: -1 });
campaignSchema.index({ workspace: 1, name: 1 });

export default mongoose.model('Campaign', campaignSchema);
