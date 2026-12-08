import { useState } from 'react';
import { Plus, Edit3, X } from 'lucide-react';
import { crmApi } from '../../api/crmApi';
import { useAuth } from '../../context/AuthContext';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import { SEOHead } from '../../components/common/SEOHead';

export default function CrmUniversitiesPage() {
  const { universities, countries, reloadSiteData } = useSiteContent();
  const { isManagerOrAdmin } = useAuth();
  const toast = useToast();

  const [filterCountry, setFilterCountry] = useState('');
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const visible = filterCountry
    ? universities.filter((u) => u.countrySlug === filterCountry)
    : universities;

  const openEdit = (u) => {
    setEditing({ ...u });
    setShowModal(true);
  };

  const openNew = () => {
    setEditing({
      name: '',
      countryName: countries[0]?.name || 'Russia',
      countrySlug: countries[0]?.slug || 'russia',
      city: '',
      establishedYear: '',
      duration: '6 Years',
      medium: 'English',
      tuitionFeeNote: '',
      overview: '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing._id) {
        await crmApi.updateUniversity(editing._id, editing);
        toast.success('University updated');
      } else {
        await crmApi.createUniversity(editing);
        toast.success('University added');
      }
      setShowModal(false);
      await reloadSiteData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEOHead title="Universities | KMC CRM" noIndex canonicalPath="/CRM/universities" />

      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy">
              Partner Universities ({universities.length})
            </h1>
            <p className="text-xs text-slate-500">
              Manage public directory listings, verified fee notes, and campus details.
            </p>
          </div>
          <div className="flex gap-2">
            <select
              value={filterCountry}
              onChange={(e) => setFilterCountry(e.target.value)}
              className="input-field py-2 text-xs"
            >
              <option value="">All Countries</option>
              {countries.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            {isManagerOrAdmin && (
              <button type="button" onClick={openNew} className="btn-primary py-2 text-xs shrink-0">
                <Plus className="h-3.5 w-3.5" /> Add University
              </button>
            )}
          </div>
        </div>

        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="p-3 font-semibold">University</th>
                <th className="p-3 font-semibold">Country</th>
                <th className="p-3 font-semibold">City</th>
                <th className="p-3 font-semibold">Duration</th>
                <th className="p-3 font-semibold">Medium</th>
                <th className="p-3 font-semibold">Fee / Note</th>
                {isManagerOrAdmin && <th className="p-3 text-right font-semibold">Edit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/60">
                  <td className="p-3 font-semibold text-navy">{u.name}</td>
                  <td className="p-3">{u.countryName}</td>
                  <td className="p-3">{u.city}</td>
                  <td className="p-3">{u.duration}</td>
                  <td className="p-3">{u.medium}</td>
                  <td className="p-3 max-w-xs truncate text-slate-500">{u.tuitionFeeNote}</td>
                  {isManagerOrAdmin && (
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="rounded p-1.5 text-royal hover:bg-royal-50"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy/60 p-4">
          <form
            onSubmit={handleSave}
            className="relative my-8 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy">
                {editing._id ? 'Edit University' : 'Add University'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">University Name *</label>
              <input
                className="input-field py-2 text-xs"
                value={editing.name}
                onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Country *</label>
                <select
                  className="input-field py-2 text-xs"
                  value={editing.countryName}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      countryName: e.target.value,
                      countrySlug: e.target.value.toLowerCase(),
                    }))
                  }
                >
                  {countries.map((c) => (
                    <option key={c.slug} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">City</label>
                <input
                  className="input-field py-2 text-xs"
                  value={editing.city}
                  onChange={(e) => setEditing((p) => ({ ...p, city: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Duration</label>
                <input
                  className="input-field py-2 text-xs"
                  value={editing.duration}
                  onChange={(e) => setEditing((p) => ({ ...p, duration: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Medium</label>
                <input
                  className="input-field py-2 text-xs"
                  value={editing.medium}
                  onChange={(e) => setEditing((p) => ({ ...p, medium: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Fee / Tuition Note (Editable)</label>
              <input
                className="input-field py-2 text-xs"
                value={editing.tuitionFeeNote}
                onChange={(e) => setEditing((p) => ({ ...p, tuitionFeeNote: e.target.value }))}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Overview</label>
              <textarea
                rows={3}
                className="input-field resize-none text-xs"
                value={editing.overview}
                onChange={(e) => setEditing((p) => ({ ...p, overview: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn-outline py-2 text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary py-2 text-xs">
                Save University
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
