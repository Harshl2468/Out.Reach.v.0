import mongoose from 'mongoose';

const campaignMessageSchema = new mongoose.Schema(
  {
    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: true,
      index: true
    },
    contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
    contactSnapshot: {
      name: { type: String, required: true },
      email: { type: String, default: '' },
      phone: { type: String, required: true }
    },
    templateSnapshot: {
      name: { type: String, required: true },
      type: { type: String, required: true },
      content: { type: String, required: true },
      imageUrl: { type: String, default: '' }
    },
    status: { type: String, enum: ['sent', 'failed'], default: 'sent' }
  },
  { timestamps: true }
);

campaignMessageSchema.index({ workspace: 1, campaign: 1, createdAt: -1 });
campaignMessageSchema.index({ workspace: 1, createdAt: -1 });

export default mongoose.model('CampaignMessage', campaignMessageSchema);
