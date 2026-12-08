import { useEffect, useState } from 'react';
import { Save, Plus, Trash2 } from 'lucide-react';
import { crmApi } from '../../api/crmApi';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import { SEOHead } from '../../components/common/SEOHead';

export default function CrmSettingsPage() {
  const { content, testimonials, reloadSiteData } = useSiteContent();
  const toast = useToast();

  const [draft, setDraft] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [saving, setSaving] = useState(false);
  const [newTest, setNewTest] = useState({ name: '', location: '', country: '', quote: '' });

  useEffect(() => {
    setDraft(JSON.parse(JSON.stringify(content)));
    crmApi.getAuditLogs(25).then(setAuditLogs).catch(() => {});
  }, [content]);

  if (!draft) return null;

  const handleSaveContent = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await crmApi.updateContent({
        companyName: draft.companyName,
        phone: draft.phone,
        whatsappNumber: draft.whatsappNumber,
        email: draft.email,
        address: draft.address,
        announcementBanner: draft.announcementBanner,
        hero: draft.hero,
        stats: draft.stats,
      });
      await reloadSiteData();
      toast.success('Public website content and settings saved!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddTestimonial = async (e) => {
    e.preventDefault();
    try {
      await crmApi.createTestimonial(newTest);
      setNewTest({ name: '', location: '', country: '', quote: '' });
      await reloadSiteData();
      toast.success('Testimonial added');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteTestimonial = async (id) => {
    try {
      await crmApi.deleteTestimonial(id);
      await reloadSiteData();
      toast.success('Testimonial removed');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEOHead title="CRM & Website Settings | KMC CRM" noIndex canonicalPath="/CRM/settings" />

      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy">
            CRM & Public Website Settings
          </h1>
          <p className="text-xs text-slate-500">
            Update company details, announcement banners, hero copy, editable statistics, and
            student testimonials without redeploying code.
          </p>
        </div>

        <form onSubmit={handleSaveContent} className="card-surface p-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Company Name</label>
              <input
                className="input-field py-2 text-xs"
                value={draft.companyName || ''}
                onChange={(e) => setDraft((p) => ({ ...p, companyName: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Contact Email</label>
              <input
                className="input-field py-2 text-xs"
                value={draft.email || ''}
                onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Phone</label>
              <input
                className="input-field py-2 text-xs"
                value={draft.phone || ''}
                onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">
                WhatsApp Number (digits only)
              </label>
              <input
                className="input-field py-2 text-xs"
                value={draft.whatsappNumber || ''}
                onChange={(e) => setDraft((p) => ({ ...p, whatsappNumber: e.target.value }))}
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-navy">Office Address</label>
              <input
                className="input-field py-2 text-xs"
                value={draft.address || ''}
                onChange={(e) => setDraft((p) => ({ ...p, address: e.target.value }))}
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 space-y-4">
            <h2 className="text-sm font-bold text-navy">Homepage Banner & Hero</h2>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={Boolean(draft.announcementBanner?.isActive)}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    announcementBanner: { ...p.announcementBanner, isActive: e.target.checked },
                  }))
                }
              />
              <input
                className="input-field py-2 text-xs"
                value={draft.announcementBanner?.text || ''}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    announcementBanner: { ...p.announcementBanner, text: e.target.value },
                  }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Hero Headline</label>
              <input
                className="input-field py-2 text-xs"
                value={draft.hero?.headline || ''}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, hero: { ...p.hero, headline: e.target.value } }))
                }
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-navy">Hero Subheadline</label>
              <textarea
                rows={2}
                className="input-field resize-none text-xs"
                value={draft.hero?.subheadline || ''}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, hero: { ...p.hero, subheadline: e.target.value } }))
                }
              />
            </div>
          </div>

          {/* Editable Website Stats */}
          <div className="border-t border-slate-100 pt-5">
            <h2 className="mb-3 text-sm font-bold text-navy">Editable Website Statistics</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(draft.stats || []).map((st, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 p-3 space-y-2">
                  <input
                    className="input-field py-1.5 text-xs font-bold"
                    value={st.value}
                    onChange={(e) => {
                      const next = [...draft.stats];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setDraft((p) => ({ ...p, stats: next }));
                    }}
                  />
                  <input
                    className="input-field py-1.5 text-xs"
                    value={st.label}
                    onChange={(e) => {
                      const next = [...draft.stats];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setDraft((p) => ({ ...p, stats: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary py-2.5 text-xs">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Website Settings'}
            </button>
          </div>
        </form>

        {/* Testimonials Editor */}
        <div className="card-surface p-6 space-y-5">
          <h2 className="text-base font-bold text-navy">Manage Student Testimonials</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {testimonials.map((t) => (
              <div
                key={t._id}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-4 text-xs"
              >
                <div>
                  <p className="font-bold text-navy">
                    {t.name} ({t.location})
                  </p>
                  <p className="mt-1 text-slate-600">“{t.quote}”</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteTestimonial(t._id)}
                  className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddTestimonial} className="grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            <input
              placeholder="Student / Doctor Name *"
              className="input-field py-2 text-xs"
              value={newTest.name}
              onChange={(e) => setNewTest((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <input
              placeholder="City / State"
              className="input-field py-2 text-xs"
              value={newTest.location}
              onChange={(e) => setNewTest((p) => ({ ...p, location: e.target.value }))}
            />
            <input
              placeholder="Country"
              className="input-field py-2 text-xs"
              value={newTest.country}
              onChange={(e) => setNewTest((p) => ({ ...p, country: e.target.value }))}
            />
            <textarea
              placeholder="Testimonial quote *"
              rows={2}
              className="input-field resize-none text-xs sm:col-span-3"
              value={newTest.quote}
              onChange={(e) => setNewTest((p) => ({ ...p, quote: e.target.value }))}
              required
            />
            <div>
              <button type="submit" className="btn-navy py-2 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add Testimonial
              </button>
            </div>
          </form>
        </div>

        {/* Recent Audit Logs */}
        <div className="card-surface p-6">
          <h2 className="mb-3 text-base font-bold text-navy">Recent System Audit Logs</h2>
          <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 text-xs">
            {auditLogs.map((log) => (
              <div key={log._id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>
                  <strong className="text-navy">{log.action}</strong> on {log.resourceType}{' '}
                  {log.resourceId ? `(${log.resourceId})` : ''} by{' '}
                  <span className="text-royal">{log.actorEmail}</span>
                </span>
                <span className="text-slate-400">
                  {new Date(log.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
