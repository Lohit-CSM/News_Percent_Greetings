import { Recipient } from '../models/Recipient.js';
import { Visit } from '../models/Visit.js';
import { env } from '../config/env.js';

export async function getOverviewStats(_req, res, next) {
  try {
    const [
      totalRecipients,
      activeGreetings,
      disabledGreetings,
      totalVisits,
      uniqueVisitorHashes,
      recentlyAdded,
      recentlyViewed
    ] = await Promise.all([
      Recipient.countDocuments(),
      Recipient.countDocuments({ status: 'active' }),
      Recipient.countDocuments({ status: 'disabled' }),
      Visit.countDocuments(),
      Visit.distinct('visitorHash'),
      Recipient.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select('fullName designation organisation slug status templateId viewCount createdAt photoUrl'),
      Recipient.find({ lastViewedAt: { $ne: null } })
        .sort({ lastViewedAt: -1 })
        .limit(6)
        .select('fullName designation organisation slug viewCount uniqueVisitorCount lastViewedAt')
    ]);

    return res.json({
      stats: {
        totalRecipients,
        totalGreetingsGenerated: totalRecipients,
        activeGreetings,
        disabledGreetings,
        totalVisits,
        uniqueVisitors: uniqueVisitorHashes.length
      },
      recentlyAdded: recentlyAdded.map((r) => ({
        id: r._id.toString(),
        fullName: r.fullName,
        designation: r.designation,
        organisation: r.organisation,
        slug: r.slug,
        greetingUrl: `${env.publicSiteUrl}/greetings/${r.slug}`,
        status: r.status,
        templateId: r.templateId,
        viewCount: r.viewCount,
        photoUrl: r.photoUrl,
        createdAt: r.createdAt
      })),
      recentlyViewed: recentlyViewed.map((r) => ({
        id: r._id.toString(),
        fullName: r.fullName,
        designation: r.designation,
        organisation: r.organisation,
        slug: r.slug,
        greetingUrl: `${env.publicSiteUrl}/greetings/${r.slug}`,
        viewCount: r.viewCount,
        uniqueVisitorCount: r.uniqueVisitorCount,
        lastViewedAt: r.lastViewedAt
      }))
    });
  } catch (err) {
    next(err);
  }
}

export async function getDetailedAnalytics(_req, res, next) {
  try {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalVisits,
      uniqueVisitorHashes,
      totalRecipients,
      openedGreetingsCount,
      dailyVisitsRaw,
      deviceBreakdownRaw,
      topGreetings,
      recentVisitsRaw
    ] = await Promise.all([
      Visit.countDocuments(),
      Visit.distinct('visitorHash'),
      Recipient.countDocuments(),
      Recipient.countDocuments({ viewCount: { $gt: 0 } }),
      Visit.aggregate([
        { $match: { visitedAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$visitedAt' }
            },
            visits: { $sum: 1 },
            uniqueSet: { $addToSet: '$visitorHash' }
          }
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            visits: 1,
            uniqueVisitors: { $size: '$uniqueSet' }
          }
        },
        { $sort: { date: 1 } }
      ]),
      Visit.aggregate([
        {
          $group: {
            _id: '$deviceType',
            count: { $sum: 1 }
          }
        }
      ]),
      Recipient.find({ viewCount: { $gt: 0 } })
        .sort({ viewCount: -1, lastViewedAt: -1 })
        .limit(20)
        .select('fullName designation organisation slug status viewCount uniqueVisitorCount lastViewedAt'),
      Visit.find()
        .sort({ visitedAt: -1 })
        .limit(20)
        .populate('recipientId', 'fullName designation organisation slug')
        .lean()
    ]);

    // Build contiguous 14-day series
    const dayMap = new Map(dailyVisitsRaw.map((d) => [d.date, d]));
    const dailySeries = [];
    for (let i = 0; i < 14; i++) {
      const dt = new Date(fourteenDaysAgo);
      dt.setDate(fourteenDaysAgo.getDate() + i);
      const iso = dt.toISOString().slice(0, 10);
      const entry = dayMap.get(iso);
      dailySeries.push({
        date: iso,
        label: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        visits: entry?.visits || 0,
        uniqueVisitors: entry?.uniqueVisitors || 0
      });
    }

    const deviceBreakdown = { mobile: 0, tablet: 0, desktop: 0, unknown: 0 };
    for (const item of deviceBreakdownRaw) {
      if (item._id in deviceBreakdown) {
        deviceBreakdown[item._id] = item.count;
      }
    }

    return res.json({
      totals: {
        totalVisits,
        uniqueVisitors: uniqueVisitorHashes.length,
        totalRecipients,
        openedGreetingsCount,
        openRate:
          totalRecipients > 0 ? Math.round((openedGreetingsCount / totalRecipients) * 100) : 0
      },
      dailySeries,
      deviceBreakdown,
      topGreetings: topGreetings.map((r) => ({
        id: r._id.toString(),
        fullName: r.fullName,
        designation: r.designation,
        organisation: r.organisation,
        slug: r.slug,
        greetingUrl: `${env.publicSiteUrl}/greetings/${r.slug}`,
        status: r.status,
        viewCount: r.viewCount,
        uniqueVisitorCount: r.uniqueVisitorCount,
        lastViewedAt: r.lastViewedAt
      })),
      recentVisits: recentVisitsRaw
        .filter((v) => v.recipientId)
        .map((v) => ({
          id: v._id.toString(),
          recipientName: v.recipientId.fullName,
          designation: v.recipientId.designation || '',
          slug: v.slug,
          deviceType: v.deviceType,
          referrerHost: v.referrerHost || 'Direct',
          visitedAt: v.visitedAt
        }))
    });
  } catch (err) {
    next(err);
  }
}
