import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarClock, CheckCircle2, Trash2 } from 'lucide-react';
import { crmApi } from '../../api/crmApi';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../../components/common/EmptyState';
import { SEOHead } from '../../components/common/SEOHead';

export default function CrmFollowUpsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const toast = useToast();
  const [bucket, setBucket] = useState(searchParams.get('bucket') || 'pending');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await crmApi.getFollowUps({ bucket });
      setItems(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [bucket, toast]);

  useEffect(() => {
    loadFollowUps();
  }, [loadFollowUps]);

  const handleComplete = async (id) => {
    const outcome = window.prompt('Optional follow-up outcome note:', 'Connected with student/parent');
    if (outcome === null) return;
    try {
      await crmApi.updateFollowUp(id, { status: 'Completed', outcome });
      toast.success('Follow-up marked completed');
      loadFollowUps();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await crmApi.deleteFollowUp(id);
      toast.success('Follow-up deleted');
      loadFollowUps();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const tabs = [
    ['pending', 'Pending'],
    ['overdue', 'Overdue'],
    ['completed', 'Completed'],
    ['all', 'All'],
  ];

  return (
    <>
      <SEOHead title="Follow-ups | KMC CRM" noIndex canonicalPath="/CRM/followups" />

      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">Follow-up Schedule</h1>
          <p className="text-xs text-slate-500">
            Track scheduled calls, counselling sessions, and overdue follow-up reminders.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setBucket(key);
                setSearchParams({ bucket: key });
              }}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                bucket === key
                  ? 'bg-navy text-white'
                  : 'border border-slate-200 bg-white text-ink hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500">
            Loading follow-ups...
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title={`No ${bucket} follow-ups`}
            description="Schedule follow-ups directly from any Lead Detail page."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((fu) => {
              const isOverdue = fu.status === 'Pending' && new Date(fu.scheduledAt) < new Date();
              return (
                <div
                  key={fu._id}
                  className={`card-surface flex flex-col justify-between p-5 ${
                    isOverdue ? 'border-rose-200 bg-rose-50/30' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-royal-50 px-2.5 py-1 text-xs font-bold text-royal">
                        {fu.type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          fu.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : isOverdue
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isOverdue ? 'Overdue' : fu.status}
                      </span>
                    </div>

                    <Link
                      to={`/CRM/leads/${fu.lead?._id}`}
                      className="mt-3 block text-base font-bold text-navy hover:text-royal"
                    >
                      {fu.lead?.fullName} ({fu.lead?.leadId})
                    </Link>
                    <p className="text-xs text-slate-500">
                      {fu.lead?.phone} · {fu.lead?.country}
                    </p>
                    <p className="mt-2 text-xs font-semibold text-navy">
                      Scheduled: {new Date(fu.scheduledAt).toLocaleString('en-IN')}
                    </p>
                    {fu.notes && <p className="mt-1 text-xs text-slate-600">{fu.notes}</p>}
                    {fu.outcome && (
                      <p className="mt-1 text-xs font-medium text-emerald-700">
                        Outcome: {fu.outcome}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[11px] text-slate-400">
                      Owner: {fu.assignedTo?.name || 'Team'}
                    </span>
                    <div className="flex items-center gap-2">
                      {fu.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => handleComplete(fu._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(fu._id)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete Follow-up"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
