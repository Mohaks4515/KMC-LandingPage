import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { crmApi } from '../../api/crmApi';
import { SEOHead } from '../../components/common/SEOHead';
import { Skeleton } from '../../components/common/Skeleton';

export default function CrmReportsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    crmApi
      .getDashboardAnalytics()
      .then(setAnalytics)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  return (
    <>
      <SEOHead title="Reports & Analytics | KMC CRM" noIndex canonicalPath="/CRM/reports" />

      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">Reports & Analytics</h1>
          <p className="text-xs text-slate-500">
            Source attribution, pipeline stage breakdown, and country-wise demand metrics.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card-surface p-6">
            <h2 className="text-sm font-bold text-navy">Lead Source Attribution</h2>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.sourceAttribution || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="source" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2456A6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card-surface p-6">
            <h2 className="text-sm font-bold text-navy">Full Pipeline Status Breakdown</h2>
            <div className="mt-4 space-y-2.5">
              {(analytics?.conversionFunnel || []).map((row) => (
                <div key={row.status} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-navy">{row.status}</span>
                  <span className="rounded bg-slate-100 px-2.5 py-0.5 font-bold text-royal">
                    {row.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
