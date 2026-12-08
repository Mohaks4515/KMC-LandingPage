import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  Download,
  Plus,
  LayoutGrid,
  Table as TableIcon,
  Eye,
  Archive,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  X,
} from 'lucide-react';
import { crmApi } from '../../api/crmApi';
import { useAuth } from '../../context/AuthContext';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import { LEAD_PRIORITIES, LEAD_STATUSES } from '../../utils/constants';
import { PriorityBadge, StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { SEOHead } from '../../components/common/SEOHead';
import { LeadKanban } from '../../components/crm/LeadKanban';
import { EnquiryForm } from '../../components/public/EnquiryForm';

export default function CrmLeadsPage() {
  const { isManagerOrAdmin } = useAuth();
  const { countries } = useSiteContent();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState('table'); // table | kanban
  const [leads, setLeads] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [country, setCountry] = useState(searchParams.get('country') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [priority, setPriority] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkCounsellorId, setBulkCounsellorId] = useState('');
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Sync URL status param (e.g. sidebar "New Enquiries" link)
  useEffect(() => {
    const urlStatus = searchParams.get('status') || '';
    setStatus(urlStatus);
    setPage(1);
  }, [searchParams]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await crmApi.getLeads({
        search,
        country,
        status,
        priority,
        assignedTo,
        dateFrom,
        dateTo,
        sortBy,
        sortOrder,
        page: viewMode === 'kanban' ? 1 : page,
        limit: viewMode === 'kanban' ? 150 : 15,
      });
      setLeads(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 15, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [search, country, status, priority, assignedTo, dateFrom, dateTo, sortBy, sortOrder, page, viewMode, toast]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    if (isManagerOrAdmin) {
      crmApi.getUsers().then(setTeam).catch(() => {});
    }
  }, [isManagerOrAdmin]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      await crmApi.updateLeadStatus(leadId, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      fetchLeads();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleBulkAssign = async () => {
    if (!bulkCounsellorId || selectedIds.length === 0) return;
    try {
      const res = await crmApi.bulkAssignLeads({
        leadIds: selectedIds,
        assignedTo: bulkCounsellorId,
      });
      toast.success(res.message);
      setSelectedIds([]);
      setBulkCounsellorId('');
      fetchLeads();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExportCsv = async () => {
    try {
      const blob = await crmApi.exportLeadsCsv({ country, status, priority });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kmc-leads-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('CSV exported');
    } catch (err) {
      toast.error(err.message || 'Failed to export CSV');
    }
  };

  const handleArchiveConfirm = async () => {
    if (!archiveTarget) return;
    try {
      const res = await crmApi.archiveLead(archiveTarget._id);
      toast.success(res.message);
      setArchiveTarget(null);
      fetchLeads();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleSelectAll = (checked) => {
    setSelectedIds(checked ? leads.map((l) => l._id) : []);
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <>
      <SEOHead title="Lead Management | KMC CRM" noIndex canonicalPath="/CRM/leads" />

      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-navy">
              {status === 'New' ? 'New Enquiries' : 'Lead Management'}
            </h1>
            <p className="text-xs text-slate-500">
              {meta.total} lead(s) synchronized directly from website forms and manual entries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                  viewMode === 'table' ? 'bg-navy text-white' : 'text-slate-600'
                }`}
              >
                <TableIcon className="h-3.5 w-3.5" /> Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${
                  viewMode === 'kanban' ? 'bg-navy text-white' : 'text-slate-600'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Pipeline
              </button>
            </div>

            {isManagerOrAdmin && (
              <button type="button" onClick={handleExportCsv} className="btn-outline py-2 text-xs">
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn-primary py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> Add Lead
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="card-surface grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, phone, email, or Lead ID..."
              className="input-field py-2 pl-9 text-xs"
            />
          </div>

          <select
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              setPage(1);
            }}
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
            value={status}
            onChange={(e) => {
              const val = e.target.value;
              setStatus(val);
              setSearchParams(val ? { status: val } : {});
              setPage(1);
            }}
            className="input-field py-2 text-xs"
          >
            <option value="">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="input-field py-2 text-xs"
          >
            <option value="">All Priorities</option>
            {LEAD_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {isManagerOrAdmin ? (
            <select
              value={assignedTo}
              onChange={(e) => {
                setAssignedTo(e.target.value);
                setPage(1);
              }}
              className="input-field py-2 text-xs"
            >
              <option value="">All Counsellors</option>
              <option value="unassigned">Unassigned</option>
              {team.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="input-field py-2 text-xs"
              aria-label="Filter from date"
            />
          )}
        </div>

        {/* Date range + Bulk Assign Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-500">Date range:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
            />
            {(search || country || status || priority || assignedTo || dateFrom || dateTo) && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCountry('');
                  setStatus('');
                  setPriority('');
                  setAssignedTo('');
                  setDateFrom('');
                  setDateTo('');
                  setSearchParams({});
                  setPage(1);
                }}
                className="font-semibold text-royal hover:underline"
              >
                Clear All
              </button>
            )}
          </div>

          {isManagerOrAdmin && selectedIds.length > 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-royal/20 bg-royal-50 px-3 py-1.5">
              <UserCheck className="h-4 w-4 text-royal" />
              <span className="text-xs font-semibold text-navy">
                {selectedIds.length} selected
              </span>
              <select
                value={bulkCounsellorId}
                onChange={(e) => setBulkCounsellorId(e.target.value)}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
              >
                <option value="">Assign to...</option>
                {team.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleBulkAssign}
                disabled={!bulkCounsellorId}
                className="rounded bg-royal px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50"
              >
                Apply
              </button>
            </div>
          )}
        </div>

        {/* Main View */}
        {loading ? (
          <div className="card-surface p-10 text-center text-sm text-slate-500">
            Loading leads...
          </div>
        ) : leads.length === 0 ? (
          <EmptyState
            title="No leads found"
            description="No student enquiries match your current search or filter criteria."
          />
        ) : viewMode === 'kanban' ? (
          <LeadKanban leads={leads} onStatusChange={handleStatusChange} />
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <tr>
                    {isManagerOrAdmin && (
                      <th className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.length === leads.length && leads.length > 0}
                          onChange={(e) => toggleSelectAll(e.target.checked)}
                        />
                      </th>
                    )}
                    <th className="p-3 font-semibold">Lead ID</th>
                    <th
                      className="cursor-pointer p-3 font-semibold hover:text-royal"
                      onClick={() => handleSort('fullName')}
                    >
                      Student Name
                    </th>
                    <th className="p-3 font-semibold">Phone</th>
                    <th className="p-3 font-semibold">Email</th>
                    <th
                      className="cursor-pointer p-3 font-semibold hover:text-royal"
                      onClick={() => handleSort('country')}
                    >
                      Country
                    </th>
                    <th className="p-3 font-semibold">NEET</th>
                    <th className="p-3 font-semibold">Source</th>
                    <th className="p-3 font-semibold">Counsellor</th>
                    <th
                      className="cursor-pointer p-3 font-semibold hover:text-royal"
                      onClick={() => handleSort('status')}
                    >
                      Status
                    </th>
                    <th className="p-3 font-semibold">Priority</th>
                    <th
                      className="cursor-pointer p-3 font-semibold hover:text-royal"
                      onClick={() => handleSort('createdAt')}
                    >
                      Created
                    </th>
                    <th className="p-3 font-semibold">Next Follow-up</th>
                    <th className="p-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {leads.map((lead) => (
                    <tr key={lead._id} className="hover:bg-slate-50/70">
                      {isManagerOrAdmin && (
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(lead._id)}
                            onChange={() => toggleSelect(lead._id)}
                          />
                        </td>
                      )}
                      <td className="p-3 font-bold text-royal whitespace-nowrap">
                        <Link to={`/CRM/leads/${lead._id}`} className="hover:underline">
                          {lead.leadId}
                        </Link>
                      </td>
                      <td className="p-3 font-semibold text-navy whitespace-nowrap">
                        <Link to={`/CRM/leads/${lead._id}`} className="hover:text-royal">
                          {lead.fullName}
                        </Link>
                      </td>
                      <td className="p-3 whitespace-nowrap">{lead.phone}</td>
                      <td className="p-3 text-slate-500">{lead.email}</td>
                      <td className="p-3 font-medium whitespace-nowrap">{lead.country}</td>
                      <td className="p-3 whitespace-nowrap">
                        {lead.neetScore || lead.neetStatus}
                      </td>
                      <td className="p-3 whitespace-nowrap text-slate-600">{lead.source}</td>
                      <td className="p-3 whitespace-nowrap">
                        {lead.assignedTo?.name || (
                          <span className="text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <StatusBadge status={lead.status} />
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <PriorityBadge priority={lead.priority} />
                      </td>
                      <td className="p-3 whitespace-nowrap text-slate-500">
                        {new Date(lead.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="p-3 whitespace-nowrap text-slate-500">
                        {lead.nextFollowUp
                          ? new Date(lead.nextFollowUp).toLocaleDateString('en-IN')
                          : '—'}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/CRM/leads/${lead._id}`}
                            className="rounded p-1.5 text-royal hover:bg-royal-50"
                            title="View Lead Details"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          {isManagerOrAdmin && (
                            <button
                              type="button"
                              onClick={() => setArchiveTarget(lead)}
                              className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                              title="Archive Lead"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
              <span>
                Page {meta.page} of {meta.totalPages} ({meta.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Manual Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy/60 p-4">
          <div className="relative my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <EnquiryForm
              source="Manual CRM"
              sourceForm="CRM Add Lead Modal"
              title="Add New Lead Manually"
              subtitle="Creates a tracked enquiry in MongoDB using the centralized lead pipeline."
              onSuccessCallback={() => {
                setShowAddModal(false);
                fetchLeads();
              }}
            />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        danger
        title="Archive Lead"
        message={`Are you sure you want to archive lead ${archiveTarget?.leadId} (${archiveTarget?.fullName})? Archived leads are hidden from the active pipeline.`}
        confirmLabel="Archive Lead"
        onConfirm={handleArchiveConfirm}
        onCancel={() => setArchiveTarget(null)}
      />
    </>
  );
}
