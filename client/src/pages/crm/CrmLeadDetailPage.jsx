import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  CalendarClock,
  GraduationCap,
  MessageSquarePlus,
  Edit3,
  Archive,
  CheckCircle2,
  X,
} from 'lucide-react';
import { crmApi } from '../../api/crmApi';
import { useAuth } from '../../context/AuthContext';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import {
  FOLLOWUP_TYPES,
  LEAD_PRIORITIES,
  LEAD_STATUSES,
  NEET_STATUSES,
} from '../../utils/constants';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { PageLoader } from '../../components/common/Skeleton';
import { SEOHead } from '../../components/common/SEOHead';

export default function CrmLeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isManagerOrAdmin } = useAuth();
  const { countries, universities } = useSiteContent();
  const toast = useToast();

  const [data, setData] = useState(null);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [fuForm, setFuForm] = useState({ scheduledAt: '', type: 'Call', notes: '' });
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false);
  const [editDraft, setEditDraft] = useState({});
  const [convertDraft, setConvertDraft] = useState({
    universityName: '',
    country: '',
    intake: 'September 2026',
    pcbPercentage: '',
    remarks: '',
  });

  const loadLead = useCallback(async () => {
    setLoading(true);
    try {
      const res = await crmApi.getLeadById(id);
      setData(res);
      setEditDraft({
        fullName: res.lead.fullName,
        phone: res.lead.phone,
        email: res.lead.email,
        country: res.lead.country,
        neetStatus: res.lead.neetStatus,
        neetScore: res.lead.neetScore || '',
        qualification: res.lead.qualification,
        passingYear: res.lead.passingYear,
        preferredUniversity: res.lead.preferredUniversity || '',
        priority: res.lead.priority,
        message: res.lead.message || '',
      });
      setConvertDraft({
        universityName: res.lead.preferredUniversity || '',
        country: res.lead.country,
        intake: 'September 2026',
        pcbPercentage: '',
        remarks: '',
      });
    } catch (err) {
      toast.error(err.message || 'Could not load lead');
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    loadLead();
    if (isManagerOrAdmin) {
      crmApi.getUsers().then(setTeam).catch(() => {});
    }
  }, [loadLead, isManagerOrAdmin]);

  if (loading) return <PageLoader />;
  if (!data?.lead) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-slate-600">Lead not found or access denied.</p>
        <Link to="/CRM/leads" className="btn-primary mt-4">
          Back to Leads
        </Link>
      </div>
    );
  }

  const { lead, activities, followUps, applications } = data;

  const handleStatusChange = async (newStatus) => {
    try {
      await crmApi.updateLeadStatus(lead._id, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      loadLead();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAssign = async (assignedTo) => {
    try {
      await crmApi.assignLead(lead._id, assignedTo || null);
      toast.success('Counsellor assignment updated');
      loadLead();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      await crmApi.addLeadNote(lead._id, noteText.trim());
      setNoteText('');
      toast.success('Note added');
      loadLead();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleScheduleFollowUp = async (e) => {
    e.preventDefault();
    if (!fuForm.scheduledAt) {
      toast.error('Please pick a date and time');
      return;
    }
    try {
      await crmApi.createFollowUp({
        leadId: lead._id,
        scheduledAt: new Date(fuForm.scheduledAt).toISOString(),
        type: fuForm.type,
        notes: fuForm.notes,
      });
      setFuForm({ scheduledAt: '', type: 'Call', notes: '' });
      toast.success('Follow-up scheduled');
      loadLead();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await crmApi.updateLead(lead._id, editDraft);
      toast.success('Lead updated');
      setShowEditModal(false);
      loadLead();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConvert = async (e) => {
    e.preventDefault();
    try {
      const res = await crmApi.convertLead(lead._id, convertDraft);
      toast.success(res.message);
      setShowConvertModal(false);
      loadLead();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleArchive = async () => {
    try {
      const res = await crmApi.archiveLead(lead._id);
      toast.success(res.message);
      navigate('/CRM/leads');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEOHead title={`Lead ${lead.leadId} | KMC CRM`} noIndex canonicalPath={`/CRM/leads/${id}`} />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link
              to="/CRM/leads"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to All Leads
            </Link>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl font-extrabold text-navy">{lead.fullName}</h1>
              <span className="rounded-md bg-navy px-2.5 py-1 text-xs font-bold text-gold">
                {lead.leadId}
              </span>
              <StatusBadge status={lead.status} />
              <PriorityBadge priority={lead.priority} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowEditModal(true)}
              className="btn-outline py-2 text-xs"
            >
              <Edit3 className="h-3.5 w-3.5" /> Edit Lead
            </button>

            {!lead.convertedStudent ? (
              <button
                type="button"
                onClick={() => setShowConvertModal(true)}
                className="btn-primary py-2 text-xs"
              >
                <GraduationCap className="h-3.5 w-3.5" /> Convert to Student
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Converted ({lead.convertedStudent.studentId})
              </span>
            )}

            {isManagerOrAdmin && (
              <button
                type="button"
                onClick={() => setShowArchiveConfirm(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Archive className="h-3.5 w-3.5" /> Archive
              </button>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Profile + Attribution + Quick Controls */}
          <div className="space-y-6 lg:col-span-5">
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Student & Academic Profile
              </h2>
              <div className="space-y-2.5 text-sm">
                <p className="flex items-center gap-2 text-navy">
                  <Phone className="h-4 w-4 text-royal" /> <strong>{lead.phone}</strong>
                </p>
                <p className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-4 w-4 text-royal" /> {lead.email}
                </p>
                <p className="flex items-center gap-2 text-slate-600">
                  <MapPin className="h-4 w-4 text-royal" /> Interested in <strong>{lead.country}</strong>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
                <div>
                  <p className="text-slate-400">NEET Status</p>
                  <p className="font-semibold text-navy">{lead.neetStatus}</p>
                </div>
                <div>
                  <p className="text-slate-400">NEET Score</p>
                  <p className="font-semibold text-navy">{lead.neetScore || '—'}</p>
                </div>
                <div>
                  <p className="text-slate-400">Qualification</p>
                  <p className="font-semibold text-navy">{lead.qualification}</p>
                </div>
                <div>
                  <p className="text-slate-400">Passing Year</p>
                  <p className="font-semibold text-navy">{lead.passingYear}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-slate-400">Preferred University</p>
                  <p className="font-semibold text-navy">
                    {lead.preferredUniversity || 'Open to counsellor recommendation'}
                  </p>
                </div>
                {lead.message && (
                  <div className="col-span-2">
                    <p className="text-slate-400">Message / Notes</p>
                    <p className="mt-0.5 whitespace-pre-line rounded-lg bg-slate-50 p-2.5 text-slate-700">
                      {lead.message}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Pipeline & Assignment Controls */}
            <div className="card-surface p-6 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                Pipeline Controls
              </h2>

              <div>
                <label className="mb-1 block text-xs font-semibold text-navy">Lead Status</label>
                <select
                  value={lead.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="input-field py-2 text-xs"
                >
                  {LEAD_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {isManagerOrAdmin && (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-navy">
                    Assigned Counsellor
                  </label>
                  <select
                    value={lead.assignedTo?._id || ''}
                    onChange={(e) => handleAssign(e.target.value)}
                    className="input-field py-2 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {team.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="border-t border-slate-100 pt-3 text-xs space-y-1 text-slate-500">
                <p>
                  <strong>Source:</strong> {lead.source} ({lead.sourceForm})
                </p>
                <p>
                  <strong>Page:</strong> {lead.sourcePage}
                </p>
                {lead.campaign?.utmCampaign && (
                  <p>
                    <strong>Campaign:</strong> {lead.campaign.utmSource} / {lead.campaign.utmCampaign}
                  </p>
                )}
                {lead.duplicateCount > 0 && (
                  <p className="font-semibold text-amber-700">
                    Repeat Enquiries Merged: {lead.duplicateCount}
                  </p>
                )}
              </div>
            </div>

            {/* Application Info if converted */}
            {applications.length > 0 && (
              <div className="card-surface p-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                  Linked Applications
                </h2>
                <div className="mt-3 space-y-2.5">
                  {applications.map((app) => (
                    <div key={app._id} className="rounded-lg border border-slate-200 p-3 text-xs">
                      <p className="font-bold text-navy">{app.applicationId}</p>
                      <p className="text-slate-600">
                        {app.universityName} ({app.country})
                      </p>
                      <p className="mt-1 text-royal font-semibold">
                        Status: {app.applicationStatus} · Docs: {app.documentStatus}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Schedule Follow-up, Add Note, Interaction & Status Timeline */}
          <div className="space-y-6 lg:col-span-7">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Add Note */}
              <form onSubmit={handleAddNote} className="card-surface p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-navy">
                  <MessageSquarePlus className="h-4 w-4 text-royal" />
                  Add Interaction Note
                </div>
                <textarea
                  rows={3}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Log call summary, parent feedback, or document updates..."
                  className="input-field resize-none text-xs"
                  required
                />
                <button type="submit" className="btn-primary w-full py-2 text-xs">
                  Save Note
                </button>
              </form>

              {/* Schedule Follow-up */}
              <form onSubmit={handleScheduleFollowUp} className="card-surface p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-navy">
                  <CalendarClock className="h-4 w-4 text-royal" />
                  Schedule Follow-up
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="datetime-local"
                    value={fuForm.scheduledAt}
                    onChange={(e) => setFuForm((p) => ({ ...p, scheduledAt: e.target.value }))}
                    className="input-field py-1.5 text-xs col-span-2"
                    required
                  />
                  <select
                    value={fuForm.type}
                    onChange={(e) => setFuForm((p) => ({ ...p, type: e.target.value }))}
                    className="input-field py-1.5 text-xs col-span-2"
                  >
                    {FOLLOWUP_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={fuForm.notes}
                  onChange={(e) => setFuForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Agenda / reminder note"
                  className="input-field py-1.5 text-xs"
                />
                <button type="submit" className="btn-navy w-full py-2 text-xs">
                  Schedule Reminder
                </button>
              </form>
            </div>

            {/* Follow-up Schedule */}
            {followUps.length > 0 && (
              <div className="card-surface p-5">
                <h2 className="text-sm font-bold text-navy">Scheduled Follow-ups</h2>
                <div className="mt-3 space-y-2">
                  {followUps.map((fu) => (
                    <div
                      key={fu._id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-navy">{fu.type}</span> ·{' '}
                        <span>{new Date(fu.scheduledAt).toLocaleString('en-IN')}</span>
                        {fu.notes && <p className="text-slate-600">{fu.notes}</p>}
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold ${
                          fu.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {fu.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Interaction & Status History */}
            <div className="card-surface p-6">
              <h2 className="text-sm font-bold text-navy">Interaction & Status History</h2>
              <div className="mt-4 space-y-4">
                {activities.map((act) => (
                  <div key={act._id} className="relative border-l-2 border-royal/25 pl-4 pb-1">
                    <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-royal" />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-navy">{act.type.replace('_', ' ')}</span>
                      <span className="text-slate-400">
                        {new Date(act.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{act.description}</p>
                    {act.performedBy?.name && (
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        By {act.performedBy.name} ({act.performedBy.role})
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Lead Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy/60 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="relative my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy">Edit Lead Details</h3>
              <button type="button" onClick={() => setShowEditModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Full Name</label>
                <input
                  className="input-field py-2 text-xs"
                  value={editDraft.fullName}
                  onChange={(e) => setEditDraft((p) => ({ ...p, fullName: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Phone</label>
                <input
                  className="input-field py-2 text-xs"
                  value={editDraft.phone}
                  onChange={(e) => setEditDraft((p) => ({ ...p, phone: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Email</label>
                <input
                  type="email"
                  className="input-field py-2 text-xs"
                  value={editDraft.email}
                  onChange={(e) => setEditDraft((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Country</label>
                <select
                  className="input-field py-2 text-xs"
                  value={editDraft.country}
                  onChange={(e) => setEditDraft((p) => ({ ...p, country: e.target.value }))}
                >
                  {countries.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">NEET Status</label>
                <select
                  className="input-field py-2 text-xs"
                  value={editDraft.neetStatus}
                  onChange={(e) => setEditDraft((p) => ({ ...p, neetStatus: e.target.value }))}
                >
                  {NEET_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">NEET Score</label>
                <input
                  className="input-field py-2 text-xs"
                  value={editDraft.neetScore}
                  onChange={(e) => setEditDraft((p) => ({ ...p, neetScore: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Priority</label>
                <select
                  className="input-field py-2 text-xs"
                  value={editDraft.priority}
                  onChange={(e) => setEditDraft((p) => ({ ...p, priority: e.target.value }))}
                >
                  {LEAD_PRIORITIES.map((pr) => (
                    <option key={pr} value={pr}>
                      {pr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Preferred University</label>
                <input
                  className="input-field py-2 text-xs"
                  value={editDraft.preferredUniversity}
                  onChange={(e) =>
                    setEditDraft((p) => ({ ...p, preferredUniversity: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowEditModal(false)} className="btn-outline py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-primary py-2 text-xs">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Convert to Student Modal */}
      {showConvertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy/60 p-4">
          <form
            onSubmit={handleConvert}
            className="relative my-8 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy">Convert Lead to Student</h3>
              <button type="button" onClick={() => setShowConvertModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Creates an official Student record and initial University Application, and marks this
              lead as Converted.
            </p>
            <div>
              <label className="mb-1 block text-xs font-semibold">Country</label>
              <select
                className="input-field py-2 text-xs"
                value={convertDraft.country}
                onChange={(e) => setConvertDraft((p) => ({ ...p, country: e.target.value }))}
                required
              >
                {countries.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Target University *</label>
              <select
                className="input-field py-2 text-xs"
                value={convertDraft.universityName}
                onChange={(e) =>
                  setConvertDraft((p) => ({ ...p, universityName: e.target.value }))
                }
                required
              >
                <option value="">Select University</option>
                {universities
                  .filter(
                    (u) =>
                      !convertDraft.country ||
                      u.countryName.toLowerCase() === convertDraft.country.toLowerCase()
                  )
                  .map((u) => (
                    <option key={u.slug} value={u.name}>
                      {u.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Intake</label>
                <input
                  className="input-field py-2 text-xs"
                  value={convertDraft.intake}
                  onChange={(e) => setConvertDraft((p) => ({ ...p, intake: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">12th PCB %</label>
                <input
                  className="input-field py-2 text-xs"
                  placeholder="e.g. 74%"
                  value={convertDraft.pcbPercentage}
                  onChange={(e) =>
                    setConvertDraft((p) => ({ ...p, pcbPercentage: e.target.value }))
                  }
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Remarks</label>
              <textarea
                rows={2}
                className="input-field resize-none text-xs"
                value={convertDraft.remarks}
                onChange={(e) => setConvertDraft((p) => ({ ...p, remarks: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConvertModal(false)}
                className="btn-outline py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary py-2 text-xs">
                Confirm Conversion
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={showArchiveConfirm}
        danger
        title="Archive Lead"
        message={`Archive lead ${lead.leadId} (${lead.fullName})?`}
        confirmLabel="Archive"
        onConfirm={handleArchive}
        onCancel={() => setShowArchiveConfirm(false)}
      />
    </>
  );
}
