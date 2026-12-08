import { Lead, LEAD_STATUSES } from '../models/Lead.js';
import { FollowUp } from '../models/FollowUp.js';
import { Student } from '../models/Student.js';
import { Application } from '../models/Application.js';
import { User } from '../models/User.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getDashboardStats(req, res, next) {
  try {
    const isCounsellor = req.user.role === 'COUNSELLOR';
    const leadScope = { isArchived: false, ...(isCounsellor ? { assignedTo: req.user._id } : {}) };
    const followUpScope = isCounsellor ? { assignedTo: req.user._id } : {};
    const studentScope = isCounsellor ? { assignedCounsellor: req.user._id } : {};
    const appScope = isCounsellor ? { assignedCounsellor: req.user._id } : {};

    const now = new Date();
    const inProgressStatuses = [
      'Draft',
      'Submitted',
      'Invitation Issued',
      'Visa Applied',
      'Visa Approved',
    ];

    const [
      totalLeads,
      newLeads,
      contactedLeads,
      interestedLeads,
      followUpsDue,
      overdueFollowUps,
      applicationsInProgress,
      convertedStudents,
      lostLeads,
      recentEnquiries,
      upcomingFollowUps,
    ] = await Promise.all([
      Lead.countDocuments(leadScope),
      Lead.countDocuments({ ...leadScope, status: 'New' }),
      Lead.countDocuments({ ...leadScope, status: 'Contacted' }),
      Lead.countDocuments({ ...leadScope, status: 'Interested' }),
      FollowUp.countDocuments({ ...followUpScope, status: 'Pending' }),
      FollowUp.countDocuments({ ...followUpScope, status: 'Pending', scheduledAt: { $lt: now } }),
      Application.countDocuments({ ...appScope, applicationStatus: { $in: inProgressStatuses } }),
      Student.countDocuments(studentScope),
      Lead.countDocuments({ ...leadScope, status: { $in: ['Lost', 'Not Interested'] } }),
      Lead.find(leadScope)
        .populate('assignedTo', 'name')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      FollowUp.find({ ...followUpScope, status: 'Pending' })
        .populate('lead', 'leadId fullName phone country status')
        .populate('assignedTo', 'name')
        .sort({ scheduledAt: 1 })
        .limit(6)
        .lean(),
    ]);

    return sendSuccess(res, {
      data: {
        cards: {
          totalLeads,
          newLeads,
          contactedLeads,
          interestedLeads,
          followUpsDue,
          overdueFollowUps,
          applicationsInProgress,
          convertedStudents,
          lostLeads,
        },
        recentEnquiries,
        upcomingFollowUps,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getDashboardAnalytics(req, res, next) {
  try {
    const isCounsellor = req.user.role === 'COUNSELLOR';
    const matchScope = {
      isArchived: false,
      ...(isCounsellor ? { assignedTo: req.user._id } : {}),
    };

    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      dailyAgg,
      monthlyAgg,
      countryAgg,
      statusAgg,
      sourceAgg,
      counsellorAgg,
    ] = await Promise.all([
      Lead.aggregate([
        { $match: { ...matchScope, createdAt: { $gte: fourteenDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            leads: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Lead.aggregate([
        { $match: { ...matchScope, createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            enquiries: { $sum: 1 },
            converted: {
              $sum: { $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Lead.aggregate([
        { $match: matchScope },
        { $group: { _id: '$country', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Lead.aggregate([
        { $match: matchScope },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Lead.aggregate([
        { $match: matchScope },
        { $group: { _id: '$source', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      isCounsellor
        ? Promise.resolve([])
        : Lead.aggregate([
            { $match: { isArchived: false, assignedTo: { $ne: null } } },
            {
              $group: {
                _id: '$assignedTo',
                totalLeads: { $sum: 1 },
                converted: { $sum: { $cond: [{ $eq: ['$status', 'Converted'] }, 1, 0] } },
                active: {
                  $sum: {
                    $cond: [
                      { $not: [{ $in: ['$status', ['Lost', 'Not Interested', 'Converted']] }] },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
          ]),
    ]);

    // Map daily acquisition across all 14 days
    const dailyMap = new Map(dailyAgg.map((d) => [d._id, d.leads]));
    const leadAcquisition = [];
    for (let i = 0; i < 14; i += 1) {
      const dt = new Date(fourteenDaysAgo);
      dt.setDate(fourteenDaysAgo.getDate() + i);
      const key = dt.toISOString().slice(0, 10);
      leadAcquisition.push({
        date: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        isoDate: key,
        leads: dailyMap.get(key) || 0,
      });
    }

    // Map monthly enquiry graph across 6 months
    const monthMap = new Map(monthlyAgg.map((m) => [m._id, m]));
    const monthlyEnquiries = [];
    for (let i = 0; i < 6; i += 1) {
      const dt = new Date(sixMonthsAgo.getFullYear(), sixMonthsAgo.getMonth() + i, 1);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
      const row = monthMap.get(key);
      monthlyEnquiries.push({
        month: dt.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
        enquiries: row?.enquiries || 0,
        converted: row?.converted || 0,
      });
    }

    // Map status funnel in canonical pipeline order
    const statusMap = new Map(statusAgg.map((s) => [s._id, s.count]));
    const conversionFunnel = LEAD_STATUSES.map((st) => ({
      status: st,
      count: statusMap.get(st) || 0,
    }));

    // Hydrate counsellor performance
    let counsellorPerformance = [];
    if (counsellorAgg.length > 0) {
      const userIds = counsellorAgg.map((c) => c._id);
      const users = await User.find({ _id: { $in: userIds } }).select('name email role').lean();
      const userMap = new Map(users.map((u) => [u._id.toString(), u]));
      counsellorPerformance = counsellorAgg
        .map((c) => {
          const u = userMap.get(c._id.toString());
          const rate = c.totalLeads > 0 ? Math.round((c.converted / c.totalLeads) * 100) : 0;
          return {
            userId: c._id.toString(),
            name: u?.name || 'Unknown',
            role: u?.role || 'COUNSELLOR',
            totalLeads: c.totalLeads,
            activeLeads: c.active,
            convertedLeads: c.converted,
            conversionRate: rate,
          };
        })
        .sort((a, b) => b.totalLeads - a.totalLeads);
    }

    return sendSuccess(res, {
      data: {
        leadAcquisition,
        monthlyEnquiries,
        countryDistribution: countryAgg.map((c) => ({ country: c._id || 'Other', count: c.count })),
        conversionFunnel,
        sourceAttribution: sourceAgg.map((s) => ({ source: s._id || 'Direct', count: s.count })),
        counsellorPerformance,
      },
    });
  } catch (err) {
    return next(err);
  }
}
