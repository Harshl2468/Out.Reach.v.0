import bcrypt from 'bcryptjs';
import Workspace from '../models/Workspace.js';
import User from '../models/User.js';

export const listWorkspaces = async (req, res, next) => {
  try {
    const workspaces = await Workspace.find().sort({ name: 1 });
    res.json({ success: true, data: workspaces });
  } catch (error) {
    next(error);
  }
};

export const createWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.create(req.body);
    res.status(201).json({ success: true, message: 'Workspace created', data: workspace });
  } catch (error) {
    next(error);
  }
};

export const getWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });
    res.json({ success: true, data: workspace });
  } catch (error) {
    next(error);
  }
};

export const updateWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });
    res.json({ success: true, message: 'Workspace updated', data: workspace });
  } catch (error) {
    next(error);
  }
};

export const deleteWorkspace = async (req, res, next) => {
  try {
    const workspace = await Workspace.findByIdAndDelete(req.params.id);
    if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });
    await User.updateMany(
      { 'memberships.workspace': workspace._id },
      { $pull: { memberships: { workspace: workspace._id } } }
    );
    res.json({ success: true, message: 'Workspace deleted' });
  } catch (error) {
    next(error);
  }
};

export const listWorkspaceUsers = async (req, res, next) => {
  try {
    const users = await User.find({ 'memberships.workspace': req.params.workspaceId })
      .select('-password')
      .sort({ name: 1 });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const createWorkspaceUser = async (req, res, next) => {
  try {
    const { name, email, password, role = 'Viewer', isActive = true } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }
    if (!['Editor', 'Viewer'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be Editor or Viewer' });
    }

    const workspace = await Workspace.findById(req.params.workspaceId);
    if (!workspace) return res.status(404).json({ success: false, message: 'Workspace not found' });

    const normalizedEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      const alreadyMember = user.memberships.some(
        (membership) => membership.workspace.toString() === req.params.workspaceId
      );
      if (alreadyMember) {
        return res.status(409).json({ success: false, message: 'User already belongs to this workspace' });
      }
      user.memberships.push({ workspace: workspace._id, role });
      user.isActive = isActive;
      await user.save();
    } else {
      user = await User.create({
        name,
        email: normalizedEmail,
        password: await bcrypt.hash(password, 12),
        role: 'workspace',
        memberships: [{ workspace: workspace._id, role }],
        isActive
      });
    }

    const result = await User.findById(user._id).select('-password');
    res.status(201).json({ success: true, message: 'Workspace user created', data: result });
  } catch (error) {
    next(error);
  }
};

export const getWorkspaceUser = async (req, res, next) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      'memberships.workspace': req.params.workspaceId
    }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'Workspace user not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

export const updateWorkspaceUser = async (req, res, next) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      'memberships.workspace': req.params.workspaceId
    });
    if (!user) return res.status(404).json({ success: false, message: 'Workspace user not found' });

    if (req.body.name) user.name = req.body.name;
    if (typeof req.body.isActive === 'boolean') user.isActive = req.body.isActive;
    if (req.body.password) user.password = await bcrypt.hash(req.body.password, 12);
    if (req.body.role) {
      if (!['Editor', 'Viewer'].includes(req.body.role)) {
        return res.status(400).json({ success: false, message: 'Role must be Editor or Viewer' });
      }
      const membership = user.memberships.find(
        (item) => item.workspace.toString() === req.params.workspaceId
      );
      membership.role = req.body.role;
    }

    await user.save();
    const result = await User.findById(user._id).select('-password');
    res.json({ success: true, message: 'Workspace user updated', data: result });
  } catch (error) {
    next(error);
  }
};

export const deleteWorkspaceUser = async (req, res, next) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      'memberships.workspace': req.params.workspaceId
    });
    if (!user) return res.status(404).json({ success: false, message: 'Workspace user not found' });

    user.memberships = user.memberships.filter(
      (membership) => membership.workspace.toString() !== req.params.workspaceId
    );
    await user.save();

    res.json({ success: true, message: 'Workspace user removed' });
  } catch (error) {
    next(error);
  }
};
