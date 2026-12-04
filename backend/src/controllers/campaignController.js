import Campaign from '../models/Campaign.js';
import CampaignMessage from '../models/CampaignMessage.js';
import Contact from '../models/Contact.js';
import MessageTemplate from '../models/MessageTemplate.js';

export const listCampaigns = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const filter = { workspace: req.workspaceId };
    if (req.query.status) filter.status = req.query.status;

    const [campaigns, total] = await Promise.all([
      Campaign.find(filter)
        .populate('template', 'name type content imageUrl')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Campaign.countDocuments(filter)
    ]);
    res.json({ success: true, data: campaigns, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

export const createCampaign = async (req, res, next) => {
  try {
    const template = await MessageTemplate.findOne({
      _id: req.body.template,
      workspace: req.workspaceId
    });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found in this workspace' });

    const campaign = await Campaign.create({
      ...req.body,
      workspace: req.workspaceId,
      status: 'draft'
    });
    res.status(201).json({ success: true, message: 'Campaign created in draft state', data: campaign });
  } catch (error) {
    next(error);
  }
};

export const getCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      workspace: req.workspaceId
    }).populate('template', 'name type content imageUrl');
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

export const updateCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      workspace: req.workspaceId
    });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (campaign.status !== 'draft') {
      return res.status(409).json({ success: false, message: 'Only draft campaigns can be updated' });
    }

    if (req.body.template) {
      const template = await MessageTemplate.findOne({
        _id: req.body.template,
        workspace: req.workspaceId
      });
      if (!template) return res.status(404).json({ success: false, message: 'Template not found in this workspace' });
    }

    const updated = await Campaign.findByIdAndUpdate(campaign._id, req.body, {
      new: true,
      runValidators: true
    }).populate('template', 'name type content imageUrl');
    res.json({ success: true, message: 'Campaign updated', data: updated });
  } catch (error) {
    next(error);
  }
};

export const deleteCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findOneAndDelete({
      _id: req.params.id,
      workspace: req.workspaceId
    });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    await CampaignMessage.deleteMany({ campaign: campaign._id, workspace: req.workspaceId });
    res.json({ success: true, message: 'Campaign deleted' });
  } catch (error) {
    next(error);
  }
};

export const copyCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      workspace: req.workspaceId
    });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    const copy = await Campaign.create({
      workspace: campaign.workspace,
      name: `${campaign.name} Copy`,
      template: campaign.template,
      targetTags: campaign.targetTags,
      status: 'draft'
    });
    res.status(201).json({ success: true, message: 'Campaign copied', data: copy });
  } catch (error) {
    next(error);
  }
};

export const launchCampaign = async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      workspace: req.workspaceId
    });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (campaign.status !== 'draft') {
      return res.status(409).json({ success: false, message: 'Only draft campaigns can be launched' });
    }

    const template = await MessageTemplate.findOne({
      _id: campaign.template,
      workspace: req.workspaceId
    });
    if (!template) return res.status(404).json({ success: false, message: 'Campaign template not found' });

    campaign.status = 'running';
    campaign.launchedAt = new Date();
    await campaign.save();

    const contactFilter = { workspace: req.workspaceId };
    if (campaign.targetTags.length > 0) contactFilter.tags = { $in: campaign.targetTags };
    const contacts = await Contact.find(contactFilter);

    await CampaignMessage.insertMany(
      contacts.map((contact) => ({
        workspace: req.workspaceId,
        campaign: campaign._id,
        contact: contact._id,
        contactSnapshot: {
          name: contact.name,
          email: contact.email,
          phone: contact.phone
        },
        templateSnapshot: {
          name: template.name,
          type: template.type,
          content: template.content,
          imageUrl: template.imageUrl
        },
        status: 'sent'
      }))
    );

    campaign.status = 'completed';
    campaign.completedAt = new Date();
    await campaign.save();

    res.json({
      success: true,
      message: 'Campaign launched and completed',
      data: { campaign, messagesCreated: contacts.length }
    });
  } catch (error) {
    next(error);
  }
};

export const listCampaignMessages = async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      workspace: req.workspaceId
    });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });

    const messages = await CampaignMessage.find({
      campaign: campaign._id,
      workspace: req.workspaceId
    }).sort({ createdAt: -1 });
    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};
