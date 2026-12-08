import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, User } from 'lucide-react';
import { LEAD_STATUSES } from '../../utils/constants';
import { PriorityBadge } from '../common/StatusBadge';

export function LeadKanban({ leads, onStatusChange }) {
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDragStart = (e, leadId) => {
    setDraggingId(leadId);
    e.dataTransfer.setData('text/plain', leadId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggingId;
    setDragOverCol(null);
    setDraggingId(null);
    if (!id) return;
    const lead = leads.find((l) => l._id === id);
    if (lead && lead.status !== targetStatus) {
      await onStatusChange(id, targetStatus);
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {LEAD_STATUSES.map((status) => {
        const columnLeads = leads.filter((l) => l.status === status);
        const isOver = dragOverCol === status;

        return (
          <div
            key={status}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(status);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={(e) => handleDrop(e, status)}
            className={`flex w-72 shrink-0 flex-col rounded-xl border p-3 transition ${
              isOver ? 'border-royal bg-royal-50/70' : 'border-slate-200 bg-slate-100/70'
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-navy">{status}</h3>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-royal shadow-xs">
                {columnLeads.length}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-2.5 min-h-[160px]">
              {columnLeads.map((lead) => (
                <div
                  key={lead._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, lead._id)}
                  className="cursor-grab rounded-lg border border-slate-200 bg-white p-3 shadow-xs transition hover:border-royal/40 active:cursor-grabbing"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/CRM/leads/${lead._id}`}
                      className="text-xs font-bold text-royal hover:underline"
                    >
                      {lead.leadId}
                    </Link>
                    <PriorityBadge priority={lead.priority} />
                  </div>
                  <Link
                    to={`/CRM/leads/${lead._id}`}
                    className="mt-1 block text-sm font-bold text-navy hover:text-royal"
                  >
                    {lead.fullName}
                  </Link>
                  <div className="mt-2 space-y-1 text-[11px] text-slate-500">
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3 w-3" /> {lead.phone}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3 w-3" /> {lead.country}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <User className="h-3 w-3" /> {lead.assignedTo?.name || 'Unassigned'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
