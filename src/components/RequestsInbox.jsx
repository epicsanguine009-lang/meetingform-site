import React, { useState, useMemo } from 'react';
import {
  Check,
  X,
  RotateCcw,
  Search,
  Calendar,
  Clock,
  Mail,
  Building2,
  Download,
  Copy,
  Trash2,
  Inbox,
  FileText,
} from 'lucide-react';
import { downloadSubmissionIcs, formatReadableDate, formatTime12h } from '../api.js';

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  declined: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function RequestsInbox({
  forms,
  submissions,
  onUpdateSubmission,
  onDeleteSubmission,
  onNotify,
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [formFilter, setFormFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [notesDraft, setNotesDraft] = useState({});
  const [busyId, setBusyId] = useState(null);

  const formMap = useMemo(() => {
    const map = new Map();
    for (const f of forms) map.set(f.id, f);
    return map;
  }, [forms]);

  const filtered = useMemo(() => {
    return submissions.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (formFilter !== 'all' && s.formId !== formFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = [s.attendeeName, s.attendeeEmail, s.company, s.formTitle, s.agenda]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [submissions, statusFilter, formFilter, search]);

  const counts = useMemo(
    () => ({
      all: submissions.length,
      pending: submissions.filter((s) => s.status === 'pending').length,
      confirmed: submissions.filter((s) => s.status === 'confirmed').length,
      declined: submissions.filter((s) => s.status === 'declined').length,
    }),
    [submissions]
  );

  const handleStatusChange = async (sub, status) => {
    setBusyId(sub.id);
    try {
      const hostNotes = notesDraft[sub.id] !== undefined ? notesDraft[sub.id] : sub.hostNotes;
      await onUpdateSubmission(sub.id, { status, hostNotes });
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveNotes = async (sub) => {
    setBusyId(sub.id);
    try {
      await onUpdateSubmission(sub.id, { hostNotes: notesDraft[sub.id] ?? sub.hostNotes });
      onNotify('Host notes saved');
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyBrief = async (sub) => {
    const form = formMap.get(sub.formId);
    const questionLines = Object.entries(sub.answers || {}).map(([qId, val]) => {
      const qObj = form?.questions?.find((q) => q.id === qId);
      const label = qObj?.label || qId;
      const formatted = typeof val === 'boolean' ? (val ? 'Yes' : 'No') : val || '—';
      return `- ${label}: ${formatted}`;
    });

    const brief = [
      `Meeting Brief: ${sub.formTitle}`,
      `Status: ${sub.status.toUpperCase()}`,
      `When: ${formatReadableDate(sub.selectedDate)} at ${formatTime12h(sub.selectedTime)} (${sub.timezone})`,
      `Attendee: ${sub.attendeeName} <${sub.attendeeEmail}>${sub.company ? ` — ${sub.company}` : ''}`,
      sub.agenda ? `Agenda: ${sub.agenda}` : null,
      questionLines.length ? `Intake Answers:\n${questionLines.join('\n')}` : null,
      sub.hostNotes ? `Host Notes: ${sub.hostNotes}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(brief);
      onNotify('Meeting brief copied to clipboard');
    } catch {
      onNotify('Unable to access clipboard');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Requests Inbox</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Review intake answers, approve or decline time slots, and export calendar invites.
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: 'Pending' },
            { id: 'confirmed', label: 'Confirmed' },
            { id: 'declined', label: 'Declined' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {tab.label}
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  statusFilter === tab.id ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                }`}
              >
                {counts[tab.id]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={formFilter}
            onChange={(e) => setFormFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-indigo-500"
          >
            <option value="all">All Meeting Forms</option>
            {forms.map((f) => (
              <option key={f.id} value={f.id}>
                {f.title}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search attendee or topic..."
              className="w-full rounded-xl border border-slate-200 pl-8 pr-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Submissions List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
          <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900">No matching requests</h3>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your filters or share a meeting form link to collect new submissions.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((sub) => {
            const form = formMap.get(sub.formId);
            const currentNotes = notesDraft[sub.id] !== undefined ? notesDraft[sub.id] : sub.hostNotes || '';
            const notesChanged = currentNotes !== (sub.hostNotes || '');
            const entries = Object.entries(sub.answers || {});

            return (
              <article
                key={sub.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          STATUS_STYLES[sub.status] || STATUS_STYLES.pending
                        }`}
                      >
                        {sub.status}
                      </span>
                      <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                        {sub.formTitle}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">{sub.id}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{sub.attendeeName}</h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {sub.attendeeEmail}
                      </span>
                      {sub.company && (
                        <span className="inline-flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          {sub.company}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                        {formatReadableDate(sub.selectedDate)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                        <Clock className="w-3.5 h-3.5 text-indigo-500" />
                        {formatTime12h(sub.selectedTime)} · {sub.durationMinutes} min ({sub.timezone})
                      </span>
                    </div>
                  </div>

                  {/* Quick Decision Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {sub.status !== 'confirmed' && (
                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => handleStatusChange(sub, 'confirmed')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                    )}
                    {sub.status !== 'declined' && (
                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => handleStatusChange(sub, 'declined')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition cursor-pointer disabled:opacity-50"
                      >
                        <X className="w-3.5 h-3.5" />
                        Decline
                      </button>
                    )}
                    {sub.status !== 'pending' && (
                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => handleStatusChange(sub, 'pending')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Pending
                      </button>
                    )}
                  </div>
                </div>

                {/* Agenda & Custom Answers */}
                {(sub.agenda || entries.length > 0) && (
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-3">
                    {sub.agenda && (
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                          <FileText className="w-3 h-3" /> Agenda
                        </div>
                        <p className="mt-1 text-sm text-slate-700">{sub.agenda}</p>
                      </div>
                    )}

                    {entries.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {entries.map(([qId, val]) => {
                          const qDef = form?.questions?.find((q) => q.id === qId);
                          const displayVal =
                            typeof val === 'boolean' ? (val ? 'Yes' : 'No') : val || '—';
                          return (
                            <div
                              key={qId}
                              className="rounded-lg bg-white border border-slate-200/70 p-3"
                            >
                              <div className="text-[11px] font-medium text-slate-500">
                                {qDef?.label || qId}
                              </div>
                              <div className="mt-1 text-xs font-semibold text-slate-800 whitespace-pre-wrap">
                                {displayVal}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Host Notes & Utilities */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={currentNotes}
                      onChange={(e) =>
                        setNotesDraft((prev) => ({ ...prev, [sub.id]: e.target.value }))
                      }
                      placeholder="Add internal host note (prep links, follow-ups)..."
                      className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500"
                    />
                    {notesChanged && (
                      <button
                        type="button"
                        disabled={busyId === sub.id}
                        onClick={() => handleSaveNotes(sub)}
                        className="rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Save Note
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopyBrief(sub)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy Brief
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadSubmissionIcs(sub)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      .ics
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Delete meeting request from ${sub.attendeeName}?`)) {
                          onDeleteSubmission(sub.id);
                        }
                      }}
                      title="Delete request"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
