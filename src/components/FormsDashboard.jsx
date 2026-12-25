import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Copy,
  Check,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  Video,
  Phone,
  MapPin,
  Globe,
  Inbox,
  Sparkles,
  Power,
} from 'lucide-react';
import { LOCATION_LABELS, DAY_LABELS } from '../api.js';

function LocationIcon({ type, className = 'w-3.5 h-3.5' }) {
  if (type === 'video') return <Video className={className} />;
  if (type === 'phone') return <Phone className={className} />;
  if (type === 'in_person') return <MapPin className={className} />;
  return <Globe className={className} />;
}

export default function FormsDashboard({
  forms,
  submissions,
  loading,
  onNewForm,
  onEditForm,
  onPreviewForm,
  onToggleActive,
  onDeleteForm,
  onOpenInbox,
  onNotify,
}) {
  const [copiedId, setCopiedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const activeCount = forms.filter((f) => f.isActive).length;
  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  const confirmedCount = submissions.filter((s) => s.status === 'confirmed').length;

  const handleCopy = async (form) => {
    const isGhPages = window.location.hostname.endsWith('github.io');
    const base = window.location.origin + window.location.pathname.replace(/\/+$/, '');
    const shareUrl = isGhPages
      ? `${base}/#/m/${form.slug}`
      : `${window.location.origin}/m/${form.slug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(form.id);
      onNotify(`Copied link: /m/${form.slug}`);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      onNotify(`Share link: ${shareUrl}`);
    }
  };

  const handleDelete = async (form) => {
    if (!window.confirm(`Delete "${form.title}" and its submitted requests?`)) return;
    setDeletingId(form.id);
    try {
      await onDeleteForm(form.id);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDays = (days = []) => {
    const ordered = DAY_LABELS.filter((d) => days.includes(d.value)).map((d) => d.short);
    if (ordered.length === 5 && !days.includes(0) && !days.includes(6)) return 'Mon–Fri';
    if (ordered.length === 7) return 'Every day';
    return ordered.join(', ');
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner & Quick Stats */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Structured meeting intake &amp; scheduling
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Collect meeting context before you get on the call
            </h1>
            <p className="mt-2 text-slate-600 text-sm sm:text-base leading-relaxed">
              Design tailored meeting forms with custom intake questions, share clean booking links,
              and approve or decline incoming requests from one organized inbox.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenInbox}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <Inbox className="w-4 h-4 text-slate-500" />
              Review Inbox
              {pendingCount > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                  {pendingCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={onNewForm}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              New Meeting Form
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-slate-100">
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
            <div className="text-xs font-medium text-slate-500">Active Forms</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">{activeCount}</div>
          </div>
          <div className="rounded-xl bg-amber-50/70 p-3.5 border border-amber-100">
            <div className="text-xs font-medium text-amber-700">Pending Requests</div>
            <div className="mt-1 text-2xl font-bold text-amber-900">{pendingCount}</div>
          </div>
          <div className="rounded-xl bg-emerald-50/70 p-3.5 border border-emerald-100">
            <div className="text-xs font-medium text-emerald-700">Confirmed Meetings</div>
            <div className="mt-1 text-2xl font-bold text-emerald-900">{confirmedCount}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
            <div className="text-xs font-medium text-slate-500">Total Submissions</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">{submissions.length}</div>
          </div>
        </div>
      </section>

      {/* Forms Grid */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Your Meeting Forms</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each form has a live booking page you can share directly with clients, candidates, or teammates.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl border border-slate-200 bg-white p-6 animate-pulse"
              />
            ))}
          </div>
        ) : forms.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-slate-900">No meeting forms yet</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              Create your first shareable meeting form with custom questions and selectable time slots.
            </p>
            <button
              type="button"
              onClick={onNewForm}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create First Form
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {forms.map((form) => {
              const pending = form.stats?.pending || 0;
              const total = form.stats?.total || 0;
              return (
                <article
                  key={form.id}
                  className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition"
                >
                  <div
                    className="h-1.5 w-full"
                    style={{ backgroundColor: form.isActive ? form.accentColor : '#cbd5e1' }}
                  />
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                              form.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                form.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                              }`}
                            />
                            {form.isActive ? 'Live' : 'Paused'}
                          </span>
                          {pending > 0 && (
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                              {pending} pending
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-base font-bold text-slate-900 truncate">
                          {form.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          Hosted by {form.hostName}
                          {form.hostRole ? ` · ${form.hostRole}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleActive(form)}
                        title={form.isActive ? 'Pause form' : 'Activate form'}
                        className={`p-2 rounded-lg border transition cursor-pointer ${
                          form.isActive
                            ? 'border-slate-200 text-slate-500 hover:text-amber-600 hover:border-amber-200 hover:bg-amber-50'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="mt-3 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {form.description || 'No description provided.'}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {form.durationMinutes} min
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                        <LocationIcon type={form.locationType} className="w-3.5 h-3.5 text-slate-400" />
                        {LOCATION_LABELS[form.locationType] || 'Online'}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDays(form.availabilityDays)}
                      </span>
                    </div>

                    <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 flex items-center justify-between gap-2">
                      <code className="text-[11px] text-slate-600 truncate">
                        meetingform.site/m/{form.slug}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(form)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 shrink-0 cursor-pointer"
                      >
                        {copiedId === form.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">
                        {form.questions?.length || 0} custom{' '}
                        {form.questions?.length === 1 ? 'question' : 'questions'} · {total}{' '}
                        {total === 1 ? 'request' : 'requests'}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onPreviewForm(form.slug)}
                          title="Open live booking form"
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditForm(form.id)}
                          title="Edit form"
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === form.id}
                          onClick={() => handleDelete(form)}
                          title="Delete form"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
