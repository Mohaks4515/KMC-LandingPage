import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Sparkles,
  PhoneCall,
  Heart,
  CalendarClock,
  FileSpreadsheet,
  GraduationCap,
  XCircle,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { crmApi } from '../../api/crmApi';
import { useAuth } from '../../context/AuthContext';
import { SEOHead } from '../../components/common/SEOHead';
import { Skeleton } from '../../components/common/Skeleton';
import { StatusBadge } from '../../components/common/StatusBadge';

const PIE_COLORS = ['#2456A6', '#101D35', '#D6A84F', '#0EA5E9', '#10B981', '#6366F1'];

export default function CrmDashboardPage() {
  const { isManagerOrAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([crmApi.getDashboardStats(), crmApi.getDashboardAnalytics()])
      .then(([s, a]) => {
        if (active) {
          setStats(s);
          setAnalytics(a);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  const cards = stats?.cards || {};
  const kpiList = [
    { label: 'Total Leads', value: cards.totalLeads ?? 0, icon: Users, color: 'text-royal bg-royal-50' },
    { label: 'New Leads', value: cards.newLeads ?? 0, icon: Sparkles, color: 'text-sky-600 bg-sky-50' },
    { label: 'Contacted Leads', value: cards.contactedLeads ?? 0, icon: PhoneCall, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Interested Leads', value: cards.interestedLeads ?? 0, icon: Heart, color: 'text-amber-600 bg-amber-50' },
    { label: 'Follow-ups Due', value: cards.followUpsDue ?? 0, icon: CalendarClock, color: 'text-orange-600 bg-orange-50' },
    { label: 'Applications In Progress', value: cards.applicationsInProgress ?? 0, icon: FileSpreadsheet, color: 'text-cyan-600 bg-cyan-50' },
    { label: 'Converted Students', value: cards.convertedStudents ?? 0, icon: GraduationCap, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Lost / Not Interested', value: cards.lostLeads ?? 0, icon: XCircle, color: 'text-rose-600 bg-rose-50' },
  ];

  return (
    <>
      <SEOHead title="CRM Dashboard | KMC Edutech" noIndex canonicalPath="/CRM/dashboard" />

      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy">CRM Overview</h1>
            <p className="text-xs text-slate-500">
              Live admissions pipeline, enquiry velocity, and follow-up reminders from MongoDB.
            </p>
          </div>
          <Link to="/CRM/leads" className="btn-primary py-2 text-xs">
            Manage All Leads <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Overdue follow-up banner */}
        {cards.overdueFollowUps > 0 && (
          <div className="flex flex-col justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                You have <strong>{cards.overdueFollowUps}</strong> overdue follow-up reminder(s)
                requiring action.
              </span>
            </div>
            <Link to="/CRM/followups?bucket=overdue" className="font-bold text-royal hover:underline">
              Review Now →
            </Link>
          </div>
        )}

        {/* 8 Overview Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {kpiList.map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="card-surface flex items-center justify-between gap-2 p-3.5 sm:p-5">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-slate-500 sm:text-xs">{k.label}</p>
                  <p className="mt-1 font-display text-xl font-extrabold text-navy sm:text-2xl">{k.value}</p>
                </div>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${k.color}`}>
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts Row 1 */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface p-5 lg:col-span-7">
            <h2 className="text-sm font-bold text-navy">Lead Acquisition (Last 14 Days)</h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics?.leadAcquisition || []}>
                  <defs>
                    <linearGradient id="leadFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2456A6" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2456A6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    stroke="#2456A6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#leadFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-surface p-5 lg:col-span-5">
            <h2 className="text-sm font-bold text-navy">Country-Wise Lead Distribution</h2>
            <div className="mt-4 h-64">
              {(analytics?.countryDistribution || []).length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">
                  No lead data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.countryDistribution}
                      dataKey="count"
                      nameKey="country"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {analytics.countryDistribution.map((entry, idx) => (
                        <Cell key={entry.country} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="card-surface p-5 lg:col-span-6">
            <h2 className="text-sm font-bold text-navy">Monthly Enquiry Graph</h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.monthlyEnquiries || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="enquiries" name="Enquiries" fill="#2456A6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="converted" name="Converted" fill="#D6A84F" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-surface p-5 lg:col-span-6">
            <h2 className="text-sm font-bold text-navy">Conversion Funnel</h2>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={(analytics?.conversionFunnel || []).filter((f) => f.count > 0 || f.status === 'New' || f.status === 'Converted')}
                  layout="vertical"
                  margin={{ left: 25 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="status" width={130} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#101D35" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Enquiries & Upcoming Follow-ups */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy">Recent Enquiries</h2>
              <Link to="/CRM/leads" className="text-xs font-semibold text-royal hover:underline">
                View All →
              </Link>
            </div>
            {(stats?.recentEnquiries || []).length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No enquiries recorded yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {stats.recentEnquiries.map((lead) => (
                  <Link
                    key={lead._id}
                    to={`/CRM/leads/${lead._id}`}
                    className="flex items-center justify-between gap-3 py-3 hover:bg-slate-50/70 rounded px-2 transition"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy">{lead.fullName}</p>
                      <p className="text-xs text-slate-500">
                        {lead.leadId} · {lead.country} · {lead.source}
                      </p>
                    </div>
                    <StatusBadge status={lead.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy">Upcoming Follow-ups</h2>
              <Link to="/CRM/followups" className="text-xs font-semibold text-royal hover:underline">
                Manage →
              </Link>
            </div>
            {(stats?.upcomingFollowUps || []).length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">No pending follow-ups.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {stats.upcomingFollowUps.map((fu) => (
                  <div key={fu._id} className="flex items-center justify-between gap-3 py-3 px-2">
                    <div className="min-w-0">
                      <Link
                        to={`/CRM/leads/${fu.lead?._id}`}
                        className="truncate text-sm font-semibold text-navy hover:text-royal"
                      >
                        {fu.lead?.fullName || 'Student'}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {fu.type} · {new Date(fu.scheduledAt).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <span className="rounded-md bg-royal-50 px-2.5 py-1 text-[11px] font-semibold text-royal">
                      {fu.assignedTo?.name || 'Team'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Counsellor Performance (Admin & Manager) */}
        {isManagerOrAdmin && (analytics?.counsellorPerformance || []).length > 0 && (
          <div className="card-surface p-5">
            <h2 className="mb-4 text-sm font-bold text-navy">Counsellor Performance</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">Counsellor</th>
                    <th className="py-2.5 px-4 font-semibold">Role</th>
                    <th className="py-2.5 px-4 font-semibold">Assigned Leads</th>
                    <th className="py-2.5 px-4 font-semibold">Active</th>
                    <th className="py-2.5 px-4 font-semibold">Converted</th>
                    <th className="py-2.5 pl-4 font-semibold">Conversion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analytics.counsellorPerformance.map((c) => (
                    <tr key={c.userId}>
                      <td className="py-2.5 pr-4 font-semibold text-navy">{c.name}</td>
                      <td className="py-2.5 px-4 text-slate-500">{c.role}</td>
                      <td className="py-2.5 px-4 font-semibold">{c.totalLeads}</td>
                      <td className="py-2.5 px-4">{c.activeLeads}</td>
                      <td className="py-2.5 px-4 font-semibold text-emerald-700">{c.convertedLeads}</td>
                      <td className="py-2.5 pl-4 font-bold text-royal">{c.conversionRate}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
