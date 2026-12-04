import MessageTemplate from '../models/MessageTemplate.js';

export const listTemplates = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const search = (req.query.search || '').trim();
    const filter = { workspace: req.workspaceId };
    if (search) filter.name = { $regex: search, $options: 'i' };

    const [templates, total] = await Promise.all([
      MessageTemplate.find(filter).sort({ name: 1 }).skip((page - 1) * limit).limit(limit),
      MessageTemplate.countDocuments(filter)
    ]);
    res.json({ success: true, data: templates, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

export const createTemplate = async (req, res, next) => {
  try {
    const template = await MessageTemplate.create({ ...req.body, workspace: req.workspaceId });
    res.status(201).json({ success: true, message: 'Template created', data: template });
  } catch (error) {
    next(error);
  }
};

export const getTemplate = async (req, res, next) => {
  try {
    const template = await MessageTemplate.findOne({ _id: req.params.id, workspace: req.workspaceId });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, data: template });
  } catch (error) {
    next(error);
  }
};

export const updateTemplate = async (req, res, next) => {
  try {
    const template = await MessageTemplate.findOneAndUpdate(
      { _id: req.params.id, workspace: req.workspaceId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, message: 'Template updated', data: template });
  } catch (error) {
    next(error);
  }
};

export const deleteTemplate = async (req, res, next) => {
  try {
    const template = await MessageTemplate.findOneAndDelete({
      _id: req.params.id,
      workspace: req.workspaceId
    });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    next(error);
  }
};
