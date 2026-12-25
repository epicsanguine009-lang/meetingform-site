const STORAGE_KEY = 'meetingform_site_store_v1';

function futureIso(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function defaultLocalStore() {
  const now = new Date().toISOString();
  return {
    forms: [
      {
        id: 'frm_discovery01',
        slug: 'product-discovery',
        title: 'Product Discovery Call',
        hostName: 'Jordan Ellis',
        hostRole: 'Head of Product',
        description:
          'Share your workflow goals and pain points ahead of time so we can jump straight into a tailored walkthrough and roadmap discussion.',
        durationMinutes: 30,
        locationType: 'video',
        locationDetail: 'Video link shared upon confirmation',
        accentColor: '#4f46e5',
        isActive: true,
        availabilityDays: [1, 2, 3, 4, 5],
        timeSlots: ['09:30', '10:30', '11:30', '14:00', '15:00', '16:30'],
        questions: [
          {
            id: 'q_team_size',
            label: 'How large is your team?',
            type: 'select',
            required: true,
            options: ['1–5 people', '6–25 people', '26–100 people', '100+ people'],
          },
          {
            id: 'q_goal',
            label: 'What is the main outcome you hope to get from this call?',
            type: 'textarea',
            required: true,
            placeholder: 'Share context, key questions, or links to review beforehand...',
          },
          {
            id: 'q_demo',
            label: 'Include a live interactive walkthrough',
            type: 'checkbox',
            required: false,
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'frm_kickoff02',
        slug: 'client-kickoff',
        title: 'Client Onboarding & Kickoff',
        hostName: 'Maya Chen',
        hostRole: 'Customer Success Lead',
        description:
          'Align on milestones, stakeholders, and launch targets before we spin up your shared project workspace.',
        durationMinutes: 45,
        locationType: 'video',
        locationDetail: 'Conference room link in confirmation invite',
        accentColor: '#059669',
        isActive: true,
        availabilityDays: [1, 2, 3, 4, 5],
        timeSlots: ['09:00', '11:00', '13:30', '15:30'],
        questions: [
          {
            id: 'q_launch_window',
            label: 'Target launch window',
            type: 'select',
            required: true,
            options: ['Within 2 weeks', 'This month', 'This quarter', 'Flexible'],
          },
          {
            id: 'q_stakeholders',
            label: 'Who else from your team will join?',
            type: 'text',
            required: false,
            placeholder: 'Names and roles (e.g. Sam — Engineering Lead)',
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'frm_advisory03',
        slug: 'office-hours',
        title: '1:1 Design & Strategy Office Hours',
        hostName: 'Alex Rivera',
        hostRole: 'Principal Advisor',
        description:
          'Quick, focused feedback session on product positioning, user flows, or launch messaging.',
        durationMinutes: 20,
        locationType: 'phone',
        locationDetail: 'Direct phone or audio call',
        accentColor: '#d97706',
        isActive: true,
        availabilityDays: [2, 4],
        timeSlots: ['10:00', '10:30', '11:00', '15:00', '15:30'],
        questions: [
          {
            id: 'q_topic',
            label: 'What should we focus on?',
            type: 'select',
            required: true,
            options: ['UX & Flow Review', 'Launch Positioning', 'Pricing & Packaging', 'Other'],
          },
          {
            id: 'q_link',
            label: 'Link to deck, doc, or prototype (optional)',
            type: 'text',
            required: false,
            placeholder: 'https://...',
          },
        ],
        createdAt: now,
        updatedAt: now,
      },
    ],
    submissions: [
      {
        id: 'sub_demo01',
        formId: 'frm_discovery01',
        formSlug: 'product-discovery',
        formTitle: 'Product Discovery Call',
        durationMinutes: 30,
        locationType: 'video',
        locationDetail: 'Video link shared upon confirmation',
        attendeeName: 'Priya Nair',
        attendeeEmail: 'priya@northstarops.io',
        company: 'Northstar Ops',
        selectedDate: futureIso(2),
        selectedTime: '10:30',
        timezone: 'America/New_York',
        agenda: 'Looking to standardize client intake forms across 4 regional account teams.',
        answers: {
          q_team_size: '26–100 people',
          q_goal: 'See how custom questions and approval workflows can cut pre-call prep time.',
          q_demo: true,
        },
        status: 'pending',
        hostNotes: '',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'sub_demo02',
        formId: 'frm_kickoff02',
        formSlug: 'client-kickoff',
        formTitle: 'Client Onboarding & Kickoff',
        durationMinutes: 45,
        locationType: 'video',
        locationDetail: 'Conference room link in confirmation invite',
        attendeeName: 'David Okafor',
        attendeeEmail: 'david@kestrelstudio.co',
        company: 'Kestrel Studio',
        selectedDate: futureIso(3),
        selectedTime: '13:30',
        timezone: 'Europe/London',
        agenda: 'Kick off Q1 rollout and finalize training schedule for project leads.',
        answers: {
          q_launch_window: 'This month',
          q_stakeholders: 'Elena (Ops Manager), Tunde (Lead Designer)',
        },
        status: 'confirmed',
        hostNotes: 'Shared onboarding checklist beforehand.',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'sub_demo03',
        formId: 'frm_discovery01',
        formSlug: 'product-discovery',
        formTitle: 'Product Discovery Call',
        durationMinutes: 30,
        locationType: 'video',
        locationDetail: 'Video link shared upon confirmation',
        attendeeName: 'Hannah Brooks',
        attendeeEmail: 'hannah@vervehealth.com',
        company: 'Verve Health',
        selectedDate: futureIso(4),
        selectedTime: '15:00',
        timezone: 'America/Los_Angeles',
        agenda: 'Evaluating structured patient & partner consultation scheduling.',
        answers: {
          q_team_size: '6–25 people',
          q_goal: 'Confirm intake field flexibility and calendar invite export.',
          q_demo: true,
        },
        status: 'pending',
        hostNotes: '',
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

function readLocalStore() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const seeded = defaultLocalStore();
  writeLocalStore(seeded);
  return seeded;
}

function writeLocalStore(store) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {}
}

let useStaticFallback = false;

async function request(url, options = {}, fallbackFn = null) {
  if (useStaticFallback && fallbackFn) {
    return fallbackFn();
  }
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json') && fallbackFn) {
      useStaticFallback = true;
      return fallbackFn();
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if ((res.status === 404 || res.status === 405) && fallbackFn && !data.error) {
        useStaticFallback = true;
        return fallbackFn();
      }
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  } catch (err) {
    if (fallbackFn && err instanceof TypeError) {
      useStaticFallback = true;
      return fallbackFn();
    }
    throw err;
  }
}

export const api = {
  listForms: () =>
    request('/api/forms', {}, () => {
      const store = readLocalStore();
      return {
        forms: store.forms.map((form) => {
          const subs = store.submissions.filter((s) => s.formId === form.id);
          return {
            ...form,
            stats: {
              total: subs.length,
              pending: subs.filter((s) => s.status === 'pending').length,
              confirmed: subs.filter((s) => s.status === 'confirmed').length,
            },
          };
        }),
      };
    }),

  getForm: (slugOrId) =>
    request(`/api/forms/${encodeURIComponent(slugOrId)}`, {}, () => {
      const store = readLocalStore();
      const form = store.forms.find((f) => f.slug === slugOrId || f.id === slugOrId);
      if (!form) throw new Error('Meeting form not found.');
      const bookedSlots = store.submissions
        .filter((s) => s.formId === form.id && s.status === 'confirmed')
        .map((s) => `${s.selectedDate}T${s.selectedTime}`);
      return { form, bookedSlots };
    }),

  createForm: (payload) =>
    request(
      '/api/forms',
      { method: 'POST', body: JSON.stringify(payload) },
      () => {
        const store = readLocalStore();
        const now = new Date().toISOString();
        const slugBase = String(payload.slug || payload.title || 'meeting')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '');
        let slug = slugBase || 'meeting';
        let n = 2;
        while (store.forms.some((f) => f.slug === slug)) slug = `${slugBase}-${n++}`;
        const form = {
          ...payload,
          id: `frm_${Math.random().toString(36).slice(2, 10)}`,
          slug,
          createdAt: now,
          updatedAt: now,
        };
        store.forms.unshift(form);
        writeLocalStore(store);
        return { form };
      }
    ),

  updateForm: (id, payload) =>
    request(
      `/api/forms/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      () => {
        const store = readLocalStore();
        const idx = store.forms.findIndex((f) => f.id === id);
        if (idx === -1) throw new Error('Meeting form not found.');
        store.forms[idx] = { ...store.forms[idx], ...payload, updatedAt: new Date().toISOString() };
        writeLocalStore(store);
        return { form: store.forms[idx] };
      }
    ),

  deleteForm: (id) =>
    request(
      `/api/forms/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      () => {
        const store = readLocalStore();
        store.forms = store.forms.filter((f) => f.id !== id);
        store.submissions = store.submissions.filter((s) => s.formId !== id);
        writeLocalStore(store);
        return { deleted: true };
      }
    ),

  listSubmissions: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.formId && params.formId !== 'all') qs.set('formId', params.formId);
    if (params.status && params.status !== 'all') qs.set('status', params.status);
    if (params.q) qs.set('q', params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/api/submissions${suffix}`, {}, () => {
      const store = readLocalStore();
      return { submissions: store.submissions };
    });
  },

  createSubmission: (slug, payload) =>
    request(
      `/api/forms/${encodeURIComponent(slug)}/submissions`,
      { method: 'POST', body: JSON.stringify(payload) },
      () => {
        const store = readLocalStore();
        const form = store.forms.find((f) => f.slug === slug || f.id === slug);
        if (!form) throw new Error('Meeting form not found.');
        const now = new Date().toISOString();
        const submission = {
          id: `sub_${Math.random().toString(36).slice(2, 10)}`,
          formId: form.id,
          formSlug: form.slug,
          formTitle: form.title,
          durationMinutes: form.durationMinutes,
          locationType: form.locationType,
          locationDetail: form.locationDetail,
          ...payload,
          status: 'pending',
          hostNotes: '',
          createdAt: now,
          updatedAt: now,
        };
        store.submissions.unshift(submission);
        writeLocalStore(store);
        return { submission };
      }
    ),

  updateSubmission: (id, payload) =>
    request(
      `/api/submissions/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      () => {
        const store = readLocalStore();
        const idx = store.submissions.findIndex((s) => s.id === id);
        if (idx === -1) throw new Error('Meeting request not found.');
        store.submissions[idx] = {
          ...store.submissions[idx],
          ...payload,
          updatedAt: new Date().toISOString(),
        };
        writeLocalStore(store);
        return { submission: store.submissions[idx] };
      }
    ),

  deleteSubmission: (id) =>
    request(
      `/api/submissions/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      () => {
        const store = readLocalStore();
        store.submissions = store.submissions.filter((s) => s.id !== id);
        writeLocalStore(store);
        return { deleted: true };
      }
    ),
};

export function downloadSubmissionIcs(sub) {
  const [y, m, d] = String(sub.selectedDate || '2026-01-01').split('-');
  const [hh, mm] = String(sub.selectedTime || '09:00').split(':');
  const start = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), 0));
  const end = new Date(start.getTime() + (Number(sub.durationMinutes) || 30) * 60000);
  const fmt = (dt) => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const esc = (s) =>
    String(s || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//meetingform.site//MeetingForm//EN',
    'BEGIN:VEVENT',
    `UID:${sub.id}@meetingform.site`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(`${sub.formTitle} — ${sub.attendeeName}`)}`,
    `LOCATION:${esc(sub.locationDetail || 'Online')}`,
    `DESCRIPTION:${esc(sub.agenda || '')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `meeting-${sub.id}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const LOCATION_LABELS = {
  video: 'Video Call',
  phone: 'Phone Call',
  in_person: 'In Person',
  custom: 'Custom Location',
};

export const DAY_LABELS = [
  { value: 1, short: 'Mon' },
  { value: 2, short: 'Tue' },
  { value: 3, short: 'Wed' },
  { value: 4, short: 'Thu' },
  { value: 5, short: 'Fri' },
  { value: 6, short: 'Sat' },
  { value: 0, short: 'Sun' },
];

export const ACCENT_PRESETS = [
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Amber', value: '#d97706' },
  { name: 'Rose', value: '#e11d48' },
  { name: 'Sky', value: '#0284c7' },
  { name: 'Slate', value: '#334155' },
];

export function formatReadableDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime12h(time24) {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}

export function getUpcomingDates(availabilityDays = [1, 2, 3, 4, 5], count = 14) {
  const allowed = new Set(availabilityDays);
  const dates = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  cursor.setDate(cursor.getDate() + 1);

  let guard = 0;
  while (dates.length < count && guard < 60) {
    guard += 1;
    if (allowed.has(cursor.getDay())) {
      const y = cursor.getFullYear();
      const m = String(cursor.getMonth() + 1).padStart(2, '0');
      const d = String(cursor.getDate()).padStart(2, '0');
      dates.push({
        iso: `${y}-${m}-${d}`,
        weekday: cursor.toLocaleDateString(undefined, { weekday: 'short' }),
        dayNum: cursor.getDate(),
        month: cursor.toLocaleDateString(undefined, { month: 'short' }),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}
