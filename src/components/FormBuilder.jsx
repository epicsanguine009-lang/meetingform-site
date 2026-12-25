import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Save,
  Clock,
  Video,
  Phone,
  MapPin,
  Globe,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import {
  ACCENT_PRESETS,
  DAY_LABELS,
  LOCATION_LABELS,
  formatTime12h,
  getUpcomingDates,
} from '../api.js';

const DEFAULT_FORM = {
  title: 'Introductory Meeting',
  slug: 'intro-meeting',
  hostName: 'Jordan Ellis',
  hostRole: 'Team Lead',
  description:
    'Pick a time that works for you and share a few quick details so we can make the most of our conversation.',
  durationMinutes: 30,
  locationType: 'video',
  locationDetail: 'Video call link sent upon approval',
  accentColor: '#4f46e5',
  isActive: true,
  availabilityDays: [1, 2, 3, 4, 5],
  timeSlots: ['09:30', '11:00', '14:00', '15:30'],
  questions: [
    {
      id: 'q_topic',
      label: 'What would you like to discuss?',
      type: 'textarea',
      required: true,
      placeholder: 'Briefly describe your goals or questions...',
    },
  ],
};

function makeSlug(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export default function FormBuilder({ initialForm, onSave, onCancel, onPreview }) {
  const isEditing = Boolean(initialForm?.id);
  const [draft, setDraft] = useState(() =>
    initialForm ? JSON.parse(JSON.stringify(initialForm)) : JSON.parse(JSON.stringify(DEFAULT_FORM))
  );
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [newSlot, setNewSlot] = useState('10:00');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialForm) {
      setDraft(JSON.parse(JSON.stringify(initialForm)));
      setSlugTouched(true);
    } else {
      setDraft(JSON.parse(JSON.stringify(DEFAULT_FORM)));
      setSlugTouched(false);
    }
    setError('');
  }, [initialForm]);

  const updateField = (key, value) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'title' && !slugTouched) {
        next.slug = makeSlug(value) || 'meeting';
      }
      return next;
    });
  };

  const toggleDay = (dayVal) => {
    setDraft((prev) => {
      const exists = prev.availabilityDays.includes(dayVal);
      if (exists && prev.availabilityDays.length === 1) return prev;
      const nextDays = exists
        ? prev.availabilityDays.filter((d) => d !== dayVal)
        : [...prev.availabilityDays, dayVal].sort();
      return { ...prev, availabilityDays: nextDays };
    });
  };

  const addTimeSlot = () => {
    if (!/^\d{2}:\d{2}$/.test(newSlot)) return;
    setDraft((prev) => {
      if (prev.timeSlots.includes(newSlot)) return prev;
      return { ...prev, timeSlots: [...prev.timeSlots, newSlot].sort() };
    });
  };

  const removeTimeSlot = (slot) => {
    setDraft((prev) => {
      if (prev.timeSlots.length === 1) return prev;
      return { ...prev, timeSlots: prev.timeSlots.filter((s) => s !== slot) };
    });
  };

  const addQuestion = (type = 'text') => {
    const id = `q_${Date.now().toString(36)}`;
    const base = {
      id,
      label:
        type === 'select'
          ? 'Select an option'
          : type === 'checkbox'
          ? 'Send calendar prep checklist ahead of time'
          : type === 'textarea'
          ? 'Additional context or links'
          : 'Your role or department',
      type,
      required: false,
      placeholder: '',
    };
    if (type === 'select') {
      base.options = ['Option A', 'Option B', 'Option C'];
    }
    setDraft((prev) => ({ ...prev, questions: [...prev.questions, base] }));
  };

  const updateQuestion = (index, patch) => {
    setDraft((prev) => {
      const next = [...prev.questions];
      const merged = { ...next[index], ...patch };
      if (merged.type === 'select' && (!Array.isArray(merged.options) || merged.options.length === 0)) {
        merged.options = ['Option 1', 'Option 2'];
      }
      next[index] = merged;
      return { ...prev, questions: next };
    });
  };

  const moveQuestion = (index, delta) => {
    setDraft((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.questions.length) return prev;
      const next = [...prev.questions];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, questions: next };
    });
  };

  const removeQuestion = (index) => {
    setDraft((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave(draft, initialForm?.id || null);
    } catch (err) {
      setError(err.message || 'Unable to save form.');
    } finally {
      setSaving(false);
    }
  };

  const previewDates = getUpcomingDates(draft.availabilityDays, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {isEditing ? `Edit "${initialForm.title}"` : 'Create a New Meeting Form'}
            </h1>
            <p className="text-xs text-slate-500">
              Customize scheduling rules, branding, and pre-meeting intake questions.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isEditing && (
            <button
              type="button"
              onClick={() => onPreview(initialForm.slug)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Live Form
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Publish Meeting Form'}
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Form Editor */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-6">
          {/* Card 1: Basics & Branding */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              1. Meeting Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Form Title *
                </label>
                <input
                  type="text"
                  required
                  value={draft.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="e.g. Product Discovery Call"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Shareable Link Slug *
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 overflow-hidden focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
                  <span className="px-3 text-xs font-medium text-slate-500 border-r border-slate-200 py-2.5">
                    meetingform.site/m/
                  </span>
                  <input
                    type="text"
                    required
                    value={draft.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      updateField('slug', makeSlug(e.target.value));
                    }}
                    className="flex-1 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Host Name
                </label>
                <input
                  type="text"
                  value={draft.hostName}
                  onChange={(e) => updateField('hostName', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Host Title / Team
                </label>
                <input
                  type="text"
                  value={draft.hostRole}
                  onChange={(e) => updateField('hostRole', e.target.value)}
                  placeholder="e.g. Solutions Lead"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Welcome Message
                </label>
                <textarea
                  rows={2}
                  value={draft.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Duration
                </label>
                <select
                  value={draft.durationMinutes}
                  onChange={(e) => updateField('durationMinutes', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                >
                  {[15, 20, 30, 45, 60, 90].map((m) => (
                    <option key={m} value={m}>
                      {m} minutes
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Location Type
                </label>
                <select
                  value={draft.locationType}
                  onChange={(e) => updateField('locationType', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                >
                  {Object.entries(LOCATION_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Location Details / Instructions
                </label>
                <input
                  type="text"
                  value={draft.locationDetail}
                  onChange={(e) => updateField('locationDetail', e.target.value)}
                  placeholder="e.g. Video meeting link included in confirmation"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Accent Color
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {ACCENT_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => updateField('accentColor', preset.value)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                        draft.accentColor === preset.value
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: preset.value }}
                      />
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Availability & Time Slots */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              2. Availability &amp; Time Slots
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Available Days
              </label>
              <div className="flex flex-wrap gap-2">
                {DAY_LABELS.map((day) => {
                  const active = draft.availabilityDays.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition cursor-pointer ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Selectable Time Slots
              </label>
              <div className="flex flex-wrap gap-2 mb-3">
                {draft.timeSlots.map((slot) => (
                  <span
                    key={slot}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {formatTime12h(slot)}
                    <button
                      type="button"
                      onClick={() => removeTimeSlot(slot)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      aria-label={`Remove ${slot}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={addTimeSlot}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Time Slot
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Custom Intake Questions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                3. Custom Intake Questions
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { type: 'text', label: '+ Short Text' },
                  { type: 'textarea', label: '+ Long Text' },
                  { type: 'select', label: '+ Dropdown' },
                  { type: 'checkbox', label: '+ Checkbox' },
                ].map((btn) => (
                  <button
                    key={btn.type}
                    type="button"
                    onClick={() => addQuestion(btn.type)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition cursor-pointer"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            {draft.questions.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-xl">
                No custom questions yet. Invitees will still provide their name, email, company, and agenda.
              </p>
            ) : (
              <div className="space-y-3">
                {draft.questions.map((q, index) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Question {index + 1} · {q.type}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveQuestion(index, -1)}
                          disabled={index === 0}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveQuestion(index, 1)}
                          disabled={index === draft.questions.length - 1}
                          className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeQuestion(index)}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-8">
                        <input
                          type="text"
                          value={q.label}
                          onChange={(e) => updateQuestion(index, { label: e.target.value })}
                          placeholder="Question label"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <select
                          value={q.type}
                          onChange={(e) => updateQuestion(index, { type: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
                        >
                          <option value="text">Short Text</option>
                          <option value="textarea">Long Text</option>
                          <option value="select">Single Select</option>
                          <option value="checkbox">Checkbox</option>
                        </select>
                      </div>
                    </div>

                    {q.type === 'select' && (
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">
                          Dropdown options (comma-separated)
                        </label>
                        <input
                          type="text"
                          value={(q.options || []).join(', ')}
                          onChange={(e) =>
                            updateQuestion(index, {
                              options: e.target.value.split(',').map((s) => s.trim()),
                            })
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
                        />
                      </div>
                    )}

                    {(q.type === 'text' || q.type === 'textarea') && (
                      <input
                        type="text"
                        value={q.placeholder || ''}
                        onChange={(e) => updateQuestion(index, { placeholder: e.target.value })}
                        placeholder="Optional placeholder hint"
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-500"
                      />
                    )}

                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(q.required)}
                        onChange={(e) => updateQuestion(index, { required: e.target.checked })}
                        className="rounded border-slate-300 text-indigo-600"
                      />
                      Required field
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Right: Live Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="bg-slate-900 px-4 py-2.5 flex items-center justify-between text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="font-mono text-[11px] truncate max-w-[230px]">
                meetingform.site/m/{draft.slug || 'preview'}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Preview</span>
            </div>

            <div className="h-1.5 w-full" style={{ backgroundColor: draft.accentColor }} />

            <div className="p-5 space-y-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0"
                    style={{ backgroundColor: draft.accentColor }}
                  >
                    {(draft.hostName || 'H')
                      .split(' ')
                      .map((p) => p[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {draft.hostName || 'Host'}
                    </div>
                    {draft.hostRole && (
                      <div className="text-[11px] text-slate-500 truncate">{draft.hostRole}</div>
                    )}
                  </div>
                </div>
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {draft.title || 'Untitled Meeting Form'}
                </h3>
                {draft.description && (
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">{draft.description}</p>
                )}
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium">
                    <Clock className="w-3 h-3" /> {draft.durationMinutes} min
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 font-medium">
                    {draft.locationType === 'video' ? (
                      <Video className="w-3 h-3" />
                    ) : draft.locationType === 'phone' ? (
                      <Phone className="w-3 h-3" />
                    ) : draft.locationType === 'in_person' ? (
                      <MapPin className="w-3 h-3" />
                    ) : (
                      <Globe className="w-3 h-3" />
                    )}
                    {LOCATION_LABELS[draft.locationType]}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Upcoming Dates
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {previewDates.map((d, i) => (
                    <div
                      key={d.iso}
                      className="rounded-lg border px-2 py-2 text-center"
                      style={
                        i === 0
                          ? {
                              borderColor: draft.accentColor,
                              backgroundColor: `${draft.accentColor}12`,
                            }
                          : { borderColor: '#e2e8f0' }
                      }
                    >
                      <div className="text-[10px] text-slate-500">{d.weekday}</div>
                      <div className="text-sm font-bold text-slate-900">{d.dayNum}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {draft.timeSlots.slice(0, 6).map((slot, i) => (
                    <span
                      key={slot}
                      className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                      style={
                        i === 0
                          ? {
                              borderColor: draft.accentColor,
                              backgroundColor: draft.accentColor,
                              color: '#fff',
                            }
                          : { borderColor: '#e2e8f0', color: '#334155' }
                      }
                    >
                      {formatTime12h(slot)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Intake Fields ({draft.questions.length + 3})
                </div>
                <div className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-400">
                  Full Name * &amp; Email Address *
                </div>
                {draft.questions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 flex items-center justify-between gap-2"
                  >
                    <span className="truncate">
                      {q.label || 'Untitled question'}
                      {q.required ? ' *' : ''}
                    </span>
                    <span className="text-[10px] uppercase text-slate-400 shrink-0">{q.type}</span>
                  </div>
                ))}
                <div
                  className="w-full rounded-xl py-2.5 text-center text-xs font-semibold text-white mt-2"
                  style={{ backgroundColor: draft.accentColor }}
                >
                  Request Meeting
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
