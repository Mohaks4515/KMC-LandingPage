import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, UserCheck, UserX, X } from 'lucide-react';
import { crmApi } from '../../api/crmApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SEOHead } from '../../components/common/SEOHead';

export default function CrmTeamPage() {
  const { user: currentUser, isAdmin } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'COUNSELLOR',
    phone: '',
    designation: 'Admissions Counsellor',
  });

  const loadTeam = useCallback(async () => {
    setLoading(true);
    try {
      const res = await crmApi.getUsers();
      setUsers(res || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await crmApi.createUser(form);
      toast.success('Team member created');
      setShowAdd(false);
      setForm({
        name: '',
        email: '',
        password: '',
        role: 'COUNSELLOR',
        phone: '',
        designation: 'Admissions Counsellor',
      });
      loadTeam();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleToggleActive = async (u) => {
    try {
      await crmApi.updateUser(u._id, { isActive: !u.isActive });
      toast.success(`${u.name} ${u.isActive ? 'deactivated' : 'activated'}`);
      loadTeam();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRoleChange = async (u, role) => {
    try {
      await crmApi.updateUser(u._id, { role });
      toast.success(`Updated ${u.name}'s role to ${role}`);
      loadTeam();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await crmApi.deleteUser(deleteTarget._id);
      toast.success('User deleted');
      setDeleteTarget(null);
      loadTeam();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <SEOHead title="Team Management | KMC CRM" noIndex canonicalPath="/CRM/team" />

      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy">
              Counsellors & Team
            </h1>
            <p className="text-xs text-slate-500">
              Manage ADMIN, MANAGER, and COUNSELLOR accounts and role permissions.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="btn-primary py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add Team Member
            </button>
          )}
        </div>

        <div className="card-surface overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading team...</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-3 font-semibold">Name</th>
                  <th className="p-3 font-semibold">Email</th>
                  <th className="p-3 font-semibold">Designation</th>
                  <th className="p-3 font-semibold">Role</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold">Last Login</th>
                  {isAdmin && <th className="p-3 text-right font-semibold">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u._id === currentUser?.id;
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/60">
                      <td className="p-3 font-semibold text-navy">{u.name}</td>
                      <td className="p-3 text-slate-600">{u.email}</td>
                      <td className="p-3 text-slate-500">{u.designation}</td>
                      <td className="p-3">
                        {isAdmin && !isSelf ? (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                          >
                            <option value="ADMIN">ADMIN</option>
                            <option value="MANAGER">MANAGER</option>
                            <option value="COUNSELLOR">COUNSELLOR</option>
                          </select>
                        ) : (
                          <span className="rounded bg-royal-50 px-2 py-0.5 font-semibold text-royal">
                            {u.role}
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            u.isActive
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400">
                        {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString('en-IN') : 'Never'}
                      </td>
                      {isAdmin && (
                        <td className="p-3 text-right">
                          {!isSelf && (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleToggleActive(u)}
                                className="rounded p-1.5 text-slate-600 hover:bg-slate-100"
                                title={u.isActive ? 'Deactivate' : 'Activate'}
                              >
                                {u.isActive ? (
                                  <UserX className="h-4 w-4 text-amber-600" />
                                ) : (
                                  <UserCheck className="h-4 w-4 text-emerald-600" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                                title="Delete User"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-navy">Add CRM Team Member</h3>
              <button type="button" onClick={() => setShowAdd(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name *</label>
              <input
                className="input-field py-2 text-xs"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Email *</label>
              <input
                type="email"
                className="input-field py-2 text-xs"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Temporary Password (min 8 chars) *</label>
              <input
                type="password"
                minLength={8}
                className="input-field py-2 text-xs"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Role</label>
                <select
                  className="input-field py-2 text-xs"
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                >
                  <option value="COUNSELLOR">COUNSELLOR</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Phone</label>
                <input
                  className="input-field py-2 text-xs"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Designation</label>
              <input
                className="input-field py-2 text-xs"
                value={form.designation}
                onChange={(e) => setForm((p) => ({ ...p, designation: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowAdd(false)} className="btn-outline py-2 text-xs">
                Cancel
              </button>
              <button type="submit" className="btn-primary py-2 text-xs">
                Create Account
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        danger
        title="Delete Team Member"
        message={`Delete ${deleteTarget?.name} (${deleteTarget?.email}) permanently?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
