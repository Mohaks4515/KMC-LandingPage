import { useCallback, useEffect, useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { crmApi } from '../../api/crmApi';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import { ADMISSION_STATUSES, APPLICATION_STATUSES, DOCUMENT_STATUSES } from '../../utils/constants';
import { EmptyState } from '../../components/common/EmptyState';
import { SEOHead } from '../../components/common/SEOHead';

export default function CrmApplicationsPage() {
  const { countries } = useSiteContent();
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [country, setCountry] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await crmApi.getApplications({ country, applicationStatus: statusFilter });
      setApplications(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [country, statusFilter, toast]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleFieldUpdate = async (appId, field, value) => {
    try {
      await crmApi.updateApplication(appId, { [field]: value });
      toast.success('Application status updated');
      loadApplications();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEOHead title="Applications | KMC CRM" noIndex canonicalPath="/CRM/applications" />

      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy">
              University Applications
            </h1>
            <p className="text-xs text-slate-500">
              Track offer letters, document verification, and visa progression for converted
              students.
            </p>
          </div>
          <div className="flex gap-2">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="input-field py-2 text-xs"
            >
              <option value="">All Countries</option>
              {countries.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field py-2 text-xs"
            >
              <option value="">All App Statuses</option>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500">
            Loading applications...
          </div>
        ) : applications.length === 0 ? (
          <EmptyState
            icon={FileSpreadsheet}
            title="No applications yet"
            description="Convert qualified leads into student applications from any Lead Detail page."
          />
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3 font-semibold">App ID</th>
                  <th className="p-3 font-semibold">Student</th>
                  <th className="p-3 font-semibold">University & Country</th>
                  <th className="p-3 font-semibold">Intake</th>
                  <th className="p-3 font-semibold">Application Status</th>
                  <th className="p-3 font-semibold">Documents</th>
                  <th className="p-3 font-semibold">Admission</th>
                  <th className="p-3 font-semibold">Counsellor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/60">
                    <td className="p-3 font-bold text-royal whitespace-nowrap">
                      {app.applicationId}
                    </td>
                    <td className="p-3">
                      <p className="font-semibold text-navy">{app.student?.fullName}</p>
                      <p className="text-[11px] text-slate-400">
                        {app.student?.studentId} · {app.student?.phone}
                      </p>
                    </td>
                    <td className="p-3">
                      <p className="font-medium text-navy">{app.universityName}</p>
                      <p className="text-[11px] text-slate-500">{app.country}</p>
                    </td>
                    <td className="p-3 whitespace-nowrap">{app.intake}</td>
                    <td className="p-3">
                      <select
                        value={app.applicationStatus}
                        onChange={(e) =>
                          handleFieldUpdate(app._id, 'applicationStatus', e.target.value)
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        {APPLICATION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <select
                        value={app.documentStatus}
                        onChange={(e) =>
                          handleFieldUpdate(app._id, 'documentStatus', e.target.value)
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        {DOCUMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3">
                      <select
                        value={app.admissionStatus}
                        onChange={(e) =>
                          handleFieldUpdate(app._id, 'admissionStatus', e.target.value)
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        {ADMISSION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 whitespace-nowrap text-slate-600">
                      {app.assignedCounsellor?.name || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
