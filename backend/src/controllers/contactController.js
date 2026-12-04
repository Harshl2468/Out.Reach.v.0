import Contact from '../models/Contact.js';

export const listContacts = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
    const search = (req.query.search || '').trim();
    const field = req.query.field;
    const tag = (req.query.tag || '').trim();
    const allowedSorts = ['name', '-name', 'createdAt', '-createdAt', 'company', '-company'];
    const sort = allowedSorts.includes(req.query.sort) ? req.query.sort : 'name';

    const filter = { workspace: req.workspaceId };

    if (search) {
      if (['name', 'email', 'company'].includes(field)) {
        filter[field] = { $regex: search, $options: 'i' };
      } else {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { company: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } }
        ];
      }
    }
    if (tag) filter.tags = tag;

    const [contacts, total] = await Promise.all([
      Contact.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
      Contact.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: contacts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const createContact = async (req, res, next) => {
  try {
    const contact = await Contact.create({ ...req.body, workspace: req.workspaceId });
    res.status(201).json({ success: true, message: 'Contact created', data: contact });
  } catch (error) {
    next(error);
  }
};

export const getContact = async (req, res, next) => {
  try {
    const contact = await Contact.findOne({ _id: req.params.id, workspace: req.workspaceId });
    if (!contact) return res.status(404).json({ success: false, message: 'Contact not found' });
    res.json({ success: true, data: contact });
  } catch (error) {
    next(error);
  }
};

export const updateContact = async (req, res, next) => {
  try {
    const contact = await Contact.findOneAndUpdate(
      { _id: req.params.id, workspace: req.workspaceId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!contact) return res.status(404).json({ success: false, message: 'Contact not found' });
    res.json({ success: true, message: 'Contact updated', data: contact });
  } catch (error) {
    next(error);
  }
};

export const deleteContact = async (req, res, next) => {
  try {
    const contact = await Contact.findOneAndDelete({
      _id: req.params.id,
      workspace: req.workspaceId
    });
    if (!contact) return res.status(404).json({ success: false, message: 'Contact not found' });
    res.json({ success: true, message: 'Contact deleted' });
  } catch (error) {
    next(error);
  }
};
