import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const createToken = (user, workspaceId = null) =>
  jwt.sign(
    { userId: user._id, role: user.role, workspaceId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );

export const login = async (req, res, next) => {
  try {
    const { email, password, workspaceId } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .populate('memberships.workspace', 'name status');

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.role === 'admin') {
      return res.json({
        success: true,
        message: 'Login successful',
        data: {
          token: createToken(user),
          user: { id: user._id, name: user.name, email: user.email, role: 'admin' }
        }
      });
    }

    const workspaces = user.memberships
      .filter((membership) => membership.workspace && membership.workspace.status === 'active')
      .map((membership) => ({
        id: membership.workspace._id,
        name: membership.workspace.name,
        role: membership.role
      }));

    if (workspaces.length === 0) {
      return res.status(403).json({ success: false, message: 'No active workspace membership found' });
    }

    let selectedWorkspace = null;
    if (workspaceId) {
      selectedWorkspace = workspaces.find((workspace) => workspace.id.toString() === workspaceId);
      if (!selectedWorkspace) {
        return res.status(403).json({ success: false, message: 'Workspace membership not found' });
      }
    } else if (workspaces.length === 1) {
      selectedWorkspace = workspaces[0];
    } else {
      return res.status(409).json({
        success: false,
        message: 'Select a workspace',
        code: 'WORKSPACE_SELECTION_REQUIRED',
        data: { workspaces }
      });
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token: createToken(user, selectedWorkspace.id),
        user: { id: user._id, name: user.name, email: user.email, role: 'workspace' },
        workspace: selectedWorkspace
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
};
