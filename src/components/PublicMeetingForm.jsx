import React, { useEffect, useState, useMemo } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Globe,
  MapPin,
  Phone,
  Video,
  Send,
  AlertCircle,
} from 'lucide-react';
import {
  api,
  downloadSubmissionIcs,
  LOCATION_LABELS,
  formatReadableDate,
  formatTime12h,
  getUpcomingDates,
} from '../api.js';

export default function PublicMeetingForm({ slug, onBackToWorkspace, onSubmissionCreated }) {
  const [form, setForm] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [company, setCompany] = useState('');
  const [agenda, setAgenda] = useState('');
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedSub, setConfirmedSub] = useState(null);

  const timezone = useMemo(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    []
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    setConfirmedSub(null);
    api
      .getForm(slug)
      .then((res) => {
        if (!active) return;
        setForm(res.form);
        setBookedSlots(res.bookedSlots || []);
        const dates = getUpcomingDates(res.form.availabilityDays, 14);
        if (dates.length > 0) setSelectedDate(dates[0].iso);
        setSelectedTime('');
        setAnswers({});
      })
      .catch((err) => {
        if (active) setLoadError(err.message || 'Meeting form not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const upcomingDates = useMemo(
    () => (form ? getUpcomingDates(form.availabilityDays, 14) : []),
    [form]
  );

  const bookedSet = useMemo(() => new Set(bookedSlots), [bookedSlots]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!selectedDate || !selectedTime) {
      setSubmitError('Please select a date and time slot first.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.createSubmission(form.slug, {
        attendeeName,
        attendeeEmail,
        company,
        selectedDate,
        selectedTime,
        timezone,
        agenda,
        answers,
      });
      setConfirmedSub(res.submission);
      onSubmissionCreated?.();
    } catch (err) {
      setSubmitError(err.message || 'Could not submit meeting request.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <div className="h-96 rounded-3xl border border-slate-200 bg-white animate-pulse" />
      </div>
    );
  }

  if (loadError || !form) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h1 className="text-xl font-bold text-slate-900">Meeting Form Unavailable</h1>
          <p className="text-sm text-slate-600 mt-2">{loadError}</p>
          <button
            type="button"
            onClick={onBackToWorkspace}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Go to Workspace
          </button>
        </div>
      </div>
    );
  }

  if (confirmedSub) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="h-2 w-full" style={{ backgroundColor: form.accentColor }} />
          <div className="p-8 sm:p-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Meeting Request Received</h1>
            <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
              Your details for <span className="font-semibold text-slate-900">{form.title}</span>{' '}
              have been sent to {form.hostName}. You can save a tentative calendar invite right now.
            </p>

            <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200 p-5 text-left space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Reference</span>
                <span className="font-mono text-xs font-semibold text-slate-700">{confirmedSub.id}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Requested Time</span>
                <span className="font-semibold text-slate-900">
                  {formatReadableDate(confirmedSub.selectedDate)} · {formatTime12h(confirmedSub.selectedTime)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Duration</span>
                <span className="font-medium text-slate-900">{form.durationMinutes} minutes</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Timezone</span>
                <span className="font-medium text-slate-900">{confirmedSub.timezone}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Status</span>
                <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Awaiting Host Approval
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => downloadSubmissionIcs(confirmedSub)}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Calendar Invite (.ics)
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedSub(null);
                  setSelectedTime('');
                  setAttendeeName('');
                  setAttendeeEmail('');
                  setCompany('');
                  setAgenda('');
                  setAnswers({});
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Submit Another Request
              </button>
              <button
                type="button"
                onClick={onBackToWorkspace}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Back to Workspace
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToWorkspace}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Workspace
        </button>
        <span className="text-xs font-mono text-slate-400">meetingform.site/m/{form.slug}</span>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="h-2 w-full" style={{ backgroundColor: form.accentColor }} />

        {!form.isActive && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 text-xs font-medium text-amber-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            This meeting form is currently paused and not accepting new requests.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Summary Rail */}
          <div className="lg:col-span-4 bg-slate-50/80 border-b lg:border-b-0 lg:border-r border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center text-white text-sm font-bold shadow-xs shrink-0"
                  style={{ backgroundColor: form.accentColor }}
                >
                  {(form.hostName || 'H')
                    .split(' ')
                    .map((p) => p[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">{form.hostName}</div>
                  {form.hostRole && <div className="text-xs text-slate-500">{form.hostRole}</div>}
                </div>
              </div>

              <h1 className="mt-5 text-2xl font-bold text-slate-900 leading-tight">{form.title}</h1>
              {form.description && (
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{form.description}</p>
              )}

              <div className="mt-6 space-y-3 text-sm text-slate-700">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-medium">{form.durationMinutes} minutes</span>
                </div>
                <div className="flex items-start gap-2.5">
                  {form.locationType === 'video' ? (
                    <Video className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  ) : form.locationType === 'phone' ? (
                    <Phone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  ) : form.locationType === 'in_person' ? (
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  ) : (
                    <Globe className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-medium">{LOCATION_LABELS[form.locationType]}</div>
                    {form.locationDetail && (
                      <div className="text-xs text-slate-500 mt-0.5">{form.locationDetail}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs text-slate-500">{timezone}</span>
                </div>
              </div>
            </div>

            {selectedDate && selectedTime && (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Selected Slot
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900">
                  {formatReadableDate(selectedDate)}
                </div>
                <div className="text-sm font-semibold" style={{ color: form.accentColor }}>
                  {formatTime12h(selectedTime)} ({form.durationMinutes} min)
                </div>
              </div>
            )}
          </div>

          {/* Right Interactive Scheduling & Intake Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 p-6 sm:p-8 space-y-6">
            {/* Step 1: Date & Time */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                1. Choose a Date &amp; Time
              </h2>

              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {upcomingDates.map((d) => {
                  const isSelected = selectedDate === d.iso;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => {
                        setSelectedDate(d.iso);
                        setSelectedTime('');
                      }}
                      className="rounded-xl border px-2 py-2.5 text-center transition cursor-pointer"
                      style={
                        isSelected
                          ? {
                              borderColor: form.accentColor,
                              backgroundColor: `${form.accentColor}14`,
                            }
                          : { borderColor: '#e2e8f0', backgroundColor: '#fff' }
                      }
                    >
                      <div className="text-[10px] font-medium uppercase text-slate-500">
                        {d.weekday}
                      </div>
                      <div className="text-base font-bold text-slate-900 mt-0.5">{d.dayNum}</div>
                      <div className="text-[10px] text-slate-400">{d.month}</div>
                    </button>
                  );
                })}
              </div>

              {selectedDate && (
                <div>
                  <div className="text-xs font-medium text-slate-500 mb-2">
                    Available times for {formatReadableDate(selectedDate)}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                    {form.timeSlots.map((slot) => {
                      const isBooked = bookedSet.has(`${selectedDate}T${slot}`);
                      const isSelected = selectedTime === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setSelectedTime(slot)}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                            isBooked
                              ? 'border-slate-100 bg-slate-50 text-slate-300 line-through cursor-not-allowed'
                              : 'cursor-pointer hover:border-slate-400'
                          }`}
                          style={
                            isSelected && !isBooked
                              ? {
                                  borderColor: form.accentColor,
                                  backgroundColor: form.accentColor,
                                  color: '#ffffff',
                                }
                              : undefined
                          }
                        >
                          {formatTime12h(slot)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Step 2: Invitee Details */}
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <h2 className="text-sm font-bold text-slate-900">2. Your Details &amp; Agenda</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="Alex Morgan"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={attendeeEmail}
                    onChange={(e) => setAttendeeEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Meeting Agenda / Notes
                  </label>
                  <textarea
                    rows={2}
                    value={agenda}
                    onChange={(e) => setAgenda(e.target.value)}
                    placeholder="Key topics or questions you want to cover..."
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              {/* Custom Questions */}
              {form.questions && form.questions.length > 0 && (
                <div className="space-y-4 pt-2">
                  {form.questions.map((q) => (
                    <div key={q.id}>
                      {q.type !== 'checkbox' && (
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          {q.label} {q.required ? '*' : ''}
                        </label>
                      )}
                      {q.type === 'text' && (
                        <input
                          type="text"
                          required={q.required}
                          value={answers[q.id] || ''}
                          placeholder={q.placeholder || ''}
                          onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                      )}
                      {q.type === 'textarea' && (
                        <textarea
                          rows={3}
                          required={q.required}
                          value={answers[q.id] || ''}
                          placeholder={q.placeholder || ''}
                          onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                      )}
                      {q.type === 'select' && (
                        <select
                          required={q.required}
                          value={answers[q.id] || ''}
                          onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        >
                          <option value="">Select an option...</option>
                          {(q.options || []).map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}
                      {q.type === 'checkbox' && (
                        <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            required={q.required}
                            checked={Boolean(answers[q.id])}
                            onChange={(e) =>
                              setAnswers((p) => ({ ...p, [q.id]: e.target.checked }))
                            }
                            className="rounded border-slate-300 text-indigo-600"
                          />
                          <span>
                            {q.label}
                            {q.required ? ' *' : ''}
                          </span>
                        </label>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
              >
                {submitError}
              </div>
            )}

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                disabled={submitting || !form.isActive}
                className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-xs hover:opacity-95 transition cursor-pointer disabled:opacity-40"
                style={{ backgroundColor: form.accentColor }}
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Confirm & Request Meeting'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
