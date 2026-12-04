import Campaign from '../models/Campaign.js';
import CampaignMessage from '../models/CampaignMessage.js';
import Contact from '../models/Contact.js';
import mongoose from 'mongoose';

const getDateRange = (req) => {
  const end = req.query.to ? new Date(req.query.to) : new Date();
  const start = req.query.from
    ? new Date(req.query.from)
    : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

export const dashboardSummary = async (req, res, next) => {
  try {
    const [totalContacts, activeCampaigns, sentMessages, reachedContacts] = await Promise.all([
      Contact.countDocuments({ workspace: req.workspaceId }),
      Campaign.countDocuments({ workspace: req.workspaceId, status: { $in: ['draft', 'running'] } }),
      CampaignMessage.countDocuments({ workspace: req.workspaceId }),
      CampaignMessage.distinct('contact', { workspace: req.workspaceId })
    ]);

    const deliveryRate = sentMessages === 0
      ? 0
      : Number(((sentMessages / Math.max(sentMessages, 1)) * 100).toFixed(2));

    res.json({
      success: true,
      data: {
        totalContacts,
        activeCampaigns,
        deliveryRate,
        reachedContacts: reachedContacts.length
      }
    });
  } catch (error) {
    next(error);
  }
};

export const campaignsByDay = async (req, res, next) => {
  try {
    const range = getDateRange(req);
    if (!range) return res.status(400).json({ success: false, message: 'Invalid date range' });

    const data = await Campaign.aggregate([
      {
        $match: {
          workspace: new mongoose.Types.ObjectId(req.workspaceId),
          launchedAt: { $gte: range.start, $lte: range.end }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$launchedAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', count: 1 } }
    ]);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const messagesByDay = async (req, res, next) => {
  try {
    const range = getDateRange(req);
    if (!range) return res.status(400).json({ success: false, message: 'Invalid date range' });

    const data = await CampaignMessage.aggregate([
      {
        $match: {
          workspace: new mongoose.Types.ObjectId(req.workspaceId),
          createdAt: { $gte: range.start, $lte: range.end }
        }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            type: '$templateSnapshot.type'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.date': 1, '_id.type': 1 } },
      { $project: { _id: 0, date: '$_id.date', type: '$_id.type', count: 1 } }
    ]);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const contactsReachedByDay = async (req, res, next) => {
  try {
    const range = getDateRange(req);
    if (!range) return res.status(400).json({ success: false, message: 'Invalid date range' });

    const data = await CampaignMessage.aggregate([
      {
        $match: {
          workspace: new mongoose.Types.ObjectId(req.workspaceId),
          createdAt: { $gte: range.start, $lte: range.end }
        }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            contact: '$contact'
          }
        }
      },
      {
        $group: {
          _id: '$_id.date',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', count: 1 } }
    ]);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const recentCampaigns = async (req, res, next) => {
  try {
    const data = await Campaign.find({ workspace: req.workspaceId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name targetTags status launchedAt completedAt');
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

export const topTags = async (req, res, next) => {
  try {
    const data = await Contact.aggregate([
      { $match: { workspace: new mongoose.Types.ObjectId(req.workspaceId) } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 5 },
      { $project: { _id: 0, tag: '$_id', count: 1 } }
    ]);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};
