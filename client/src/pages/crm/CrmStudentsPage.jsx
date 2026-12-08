import { useCallback, useEffect, useState } from 'react';
import { GraduationCap, Search } from 'lucide-react';
import { crmApi } from '../../api/crmApi';
import { useToast } from '../../context/ToastContext';
import { EmptyState } from '../../components/common/EmptyState';
import { SEOHead } from '../../components/common/SEOHead';

export default function CrmStudentsPage() {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await crmApi.getStudents({ search });
      setStudents(res.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, toast]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  return (
    <>
      <SEOHead title="Students | KMC CRM" noIndex canonicalPath="/CRM/students" />

      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy">Enrolled Students</h1>
            <p className="text-xs text-slate-500">
              Converted leads progressing through admission and pre-departure support.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, ID, or university..."
              className="input-field py-2 pl-9 text-xs"
            />
          </div>
        </div>

        {loading ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500">
            Loading students...
          </div>
        ) : students.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="No student records yet"
            description="Students appear here automatically when a lead is converted."
          />
        ) : (
          <div className="card-surface overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3 font-semibold">Student ID</th>
                  <th className="p-3 font-semibold">Name</th>
                  <th className="p-3 font-semibold">Contact</th>
                  <th className="p-3 font-semibold">Country</th>
                  <th className="p-3 font-semibold">University</th>
                  <th className="p-3 font-semibold">NEET / Academics</th>
                  <th className="p-3 font-semibold">Counsellor</th>
                  <th className="p-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((st) => (
                  <tr key={st._id} className="hover:bg-slate-50/60">
                    <td className="p-3 font-bold text-royal whitespace-nowrap">{st.studentId}</td>
                    <td className="p-3 font-semibold text-navy">{st.fullName}</td>
                    <td className="p-3">
                      <p>{st.phone}</p>
                      <p className="text-[11px] text-slate-400">{st.email}</p>
                    </td>
                    <td className="p-3">{st.country}</td>
                    <td className="p-3 font-medium text-navy">{st.universityName || '—'}</td>
                    <td className="p-3 text-slate-600">
                      {st.academicInfo?.neetStatus} {st.academicInfo?.neetScore ? `(${st.academicInfo.neetScore})` : ''} · {st.academicInfo?.qualification}
                    </td>
                    <td className="p-3">{st.assignedCounsellor?.name || '—'}</td>
                    <td className="p-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {st.status}
                      </span>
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
