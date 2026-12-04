import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const authenticate = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    if (!authorization || !authorization.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const token = authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid or inactive account' });
    }

    req.user = user;
    req.tokenPayload = decoded;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
    next(error);
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
};

export const requireWorkspace = (req, res, next) => {
  const workspaceId =
    req.tokenPayload?.workspaceId ||
    req.headers['x-workspace-id'] ||
    req.body?.workspaceId ||
    req.query?.workspaceId;

  if (!workspaceId) {
    return res.status(400).json({ success: false, message: 'Workspace is required' });
  }

  const membership = req.user.memberships.find(
    (item) => item.workspace.toString() === workspaceId.toString()
  );

  if (!membership) {
    return res.status(403).json({ success: false, message: 'You do not belong to this workspace' });
  }

  req.workspaceId = workspaceId.toString();
  req.workspaceRole = membership.role;
  next();
};

export const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.workspaceRole)) {
    return res.status(403).json({ success: false, message: 'You do not have permission for this action' });
  }
  next();
};
