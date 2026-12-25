export const DEFAULT_SETTINGS = {
  apiBaseUrl: 'https://meetingform.site',
  syncMode: 'auto', // 'auto' | 'local'
  lastSyncedAt: null,
  lastSyncStatus: 'local',
};

function futureIso(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createSeedData() {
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
          'Share workflow goals ahead of time so we can jump straight into a tailored walkthrough.',
        durationMinutes: 30,
        locationType: 'video',
        locationDetail: 'Video link shared upon confirmation',
        accentColor: '#4f46e5',
        isActive: true,
        availabilityDays: [1, 2, 3, 4, 5],
        timeSlots: ['09:30', '10:30', '11:30', '14:00', '15:00'],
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
            label: 'Main outcome you want from this call',
            type: 'textarea',
            required: true,
          },
        ],
        createdAt: now,
      },
      {
        id: 'frm_kickoff02',
        slug: 'client-kickoff',
        title: 'Client Onboarding & Kickoff',
        hostName: 'Maya Chen',
        hostRole: 'Customer Success Lead',
        description: 'Align on milestones, stakeholders, and launch targets before project kickoff.',
        durationMinutes: 45,
        locationType: 'video',
        locationDetail: 'Conference link in confirmation invite',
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
        ],
        createdAt: now,
      },
      {
        id: 'frm_advisory03',
        slug: 'office-hours',
        title: '1:1 Design & Strategy Office Hours',
        hostName: 'Alex Rivera',
        hostRole: 'Principal Advisor',
        description: 'Quick feedback session on product positioning, flows, or launch messaging.',
        durationMinutes: 20,
        locationType: 'phone',
        locationDetail: 'Direct phone or audio call',
        accentColor: '#d97706',
        isActive: true,
        availabilityDays: [2, 4],
        timeSlots: ['10:00', '10:30', '11:00', '15:00'],
        questions: [],
        createdAt: now,
      },
    ],
    submissions: [
      {
        id: 'sub_demo01',
        formId: 'frm_discovery01',
        formTitle: 'Product Discovery Call',
        durationMinutes: 30,
        locationDetail: 'Video link shared upon confirmation',
        attendeeName: 'Priya Nair',
        attendeeEmail: 'priya@northstarops.io',
        company: 'Northstar Ops',
        selectedDate: futureIso(2),
        selectedTime: '10:30',
        timezone: 'America/New_York',
        agenda: 'Standardize client intake forms across 4 regional account teams.',
        answers: {
          q_team_size: '26–100 people',
          q_goal: 'Cut pre-call prep time with structured intake and approvals.',
        },
        status: 'pending',
        hostNotes: '',
        createdAt: now,
      },
      {
        id: 'sub_demo02',
        formId: 'frm_kickoff02',
        formTitle: 'Client Onboarding & Kickoff',
        durationMinutes: 45,
        locationDetail: 'Conference link in confirmation invite',
        attendeeName: 'David Okafor',
        attendeeEmail: 'david@kestrelstudio.co',
        company: 'Kestrel Studio',
        selectedDate: futureIso(3),
        selectedTime: '13:30',
        timezone: 'Europe/London',
        agenda: 'Kick off Q1 rollout and finalize training schedule.',
        answers: { q_launch_window: 'This month' },
        status: 'confirmed',
        hostNotes: 'Shared onboarding checklist.',
        createdAt: now,
      },
    ],
  };
}

export function normalizeBaseUrl(raw) {
  const trimmed = String(raw || '').trim().replace(/\/+$/, '');
  if (!trimmed) return DEFAULT_SETTINGS.apiBaseUrl;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return DEFAULT_SETTINGS.apiBaseUrl;
    }
    return parsed.origin;
  } catch {
    return DEFAULT_SETTINGS.apiBaseUrl;
  }
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export async function ensureInitialized() {
  const stored = await chrome.storage.local.get(['forms', 'submissions', 'settings']);
  const updates = {};
  if (!Array.isArray(stored.forms) || !Array.isArray(stored.submissions)) {
    const seed = createSeedData();
    updates.forms = seed.forms;
    updates.submissions = seed.submissions;
  }
  if (!stored.settings) {
    updates.settings = { ...DEFAULT_SETTINGS };
  }
  if (Object.keys(updates).length > 0) {
    await chrome.storage.local.set(updates);
  }
  return getStoreState();
}

export async function getStoreState() {
  const stored = await chrome.storage.local.get(['forms', 'submissions', 'settings']);
  return {
    forms: Array.isArray(stored.forms) ? stored.forms : [],
    submissions: Array.isArray(stored.submissions) ? stored.submissions : [],
    settings: { ...DEFAULT_SETTINGS, ...(stored.settings || {}) },
  };
}

export async function updateSettings(patch) {
  const { settings } = await getStoreState();
  const next = {
    ...settings,
    ...patch,
    apiBaseUrl:
      patch.apiBaseUrl !== undefined ? normalizeBaseUrl(patch.apiBaseUrl) : settings.apiBaseUrl,
  };
  await chrome.storage.local.set({ settings: next });
  return next;
}

export async function syncWithServer() {
  const state = await ensureInitialized();
  const { settings } = state;
  if (settings.syncMode === 'local') {
    await updateSettings({ lastSyncStatus: 'local' });
    return { synced: false, reason: 'local-mode', state };
  }

  const base = normalizeBaseUrl(settings.apiBaseUrl);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const [formsRes, subsRes] = await Promise.all([
      fetch(`${base}/api/forms`, { signal: controller.signal }),
      fetch(`${base}/api/submissions`, { signal: controller.signal }),
    ]);
    if (!formsRes.ok || !subsRes.ok) {
      throw new Error(`Server responded with HTTP ${formsRes.status}/${subsRes.status}`);
    }
    const formsJson = await formsRes.json();
    const subsJson = await subsRes.json();
    const forms = Array.isArray(formsJson.forms) ? formsJson.forms : state.forms;
    const submissions = Array.isArray(subsJson.submissions) ? subsJson.submissions : state.submissions;
    const nextSettings = {
      ...settings,
      lastSyncedAt: new Date().toISOString(),
      lastSyncStatus: 'connected',
    };
    await chrome.storage.local.set({ forms, submissions, settings: nextSettings });
    return { synced: true, state: { forms, submissions, settings: nextSettings } };
  } catch (err) {
    const nextSettings = {
      ...settings,
      lastSyncStatus: 'offline',
    };
    await chrome.storage.local.set({ settings: nextSettings });
    return {
      synced: false,
      reason: err instanceof Error ? err.message : 'Unable to reach server',
      state: { ...state, settings: nextSettings },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function createQuickForm(payload) {
  const state = await ensureInitialized();
  const title = String(payload.title || '').trim().slice(0, 100);
  if (!title) throw new Error('Form title is required.');

  const baseSlug = slugify(payload.slug || title) || 'meeting';
  const durationMinutes = Number(payload.durationMinutes) || 30;
  const locationType = payload.locationType || 'video';
  const accentColor = payload.accentColor || '#4f46e5';

  const body = {
    title,
    slug: baseSlug,
    hostName: String(payload.hostName || 'Host').trim() || 'Host',
    hostRole: String(payload.hostRole || '').trim(),
    description: String(payload.description || '').trim(),
    durationMinutes,
    locationType,
    locationDetail:
      locationType === 'video'
        ? 'Video link shared upon confirmation'
        : locationType === 'phone'
        ? 'Direct phone or audio call'
        : 'Meeting details shared upon confirmation',
    accentColor,
    isActive: true,
    availabilityDays: [1, 2, 3, 4, 5],
    timeSlots: ['09:30', '11:00', '14:00', '15:30'],
    questions: [],
  };

  if (state.settings.syncMode !== 'local') {
    try {
      const base = normalizeBaseUrl(state.settings.apiBaseUrl);
      const res = await fetch(`${base}/api/forms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const json = await res.json();
        const forms = [json.form, ...state.forms];
        await chrome.storage.local.set({ forms });
        return { form: json.form, remote: true };
      }
    } catch {
      // Fall through to local storage persistence
    }
  }

  let slug = baseSlug;
  let counter = 2;
  while (state.forms.some((f) => f.slug === slug)) {
    slug = `${baseSlug}-${counter++}`;
  }
  const now = new Date().toISOString();
  const created = {
    ...body,
    id: `frm_${Math.random().toString(36).slice(2, 10)}`,
    slug,
    createdAt: now,
    updatedAt: now,
  };
  const forms = [created, ...state.forms];
  await chrome.storage.local.set({ forms });
  return { form: created, remote: false };
}

export async function toggleFormActive(formId) {
  const state = await ensureInitialized();
  const idx = state.forms.findIndex((f) => f.id === formId);
  if (idx === -1) throw new Error('Meeting form not found.');

  const updated = { ...state.forms[idx], isActive: !state.forms[idx].isActive };

  if (state.settings.syncMode !== 'local') {
    try {
      const base = normalizeBaseUrl(state.settings.apiBaseUrl);
      await fetch(`${base}/api/forms/${encodeURIComponent(formId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: updated.isActive }),
      });
    } catch {
      // Keep local update
    }
  }

  const forms = [...state.forms];
  forms[idx] = updated;
  await chrome.storage.local.set({ forms });
  return updated;
}

export async function updateSubmissionStatus(submissionId, status) {
  const state = await ensureInitialized();
  const idx = state.submissions.findIndex((s) => s.id === submissionId);
  if (idx === -1) throw new Error('Meeting request not found.');

  const updated = {
    ...state.submissions[idx],
    status,
    updatedAt: new Date().toISOString(),
  };

  if (state.settings.syncMode !== 'local') {
    try {
      const base = normalizeBaseUrl(state.settings.apiBaseUrl);
      await fetch(`${base}/api/submissions/${encodeURIComponent(submissionId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
    } catch {
      // Keep local update
    }
  }

  const submissions = [...state.submissions];
  submissions[idx] = updated;
  await chrome.storage.local.set({ submissions });
  return updated;
}

export async function resetLocalData() {
  const seed = createSeedData();
  await chrome.storage.local.set({ forms: seed.forms, submissions: seed.submissions });
  return getStoreState();
}

export function buildIcsContent(sub) {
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

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//meetingform.site//ChromeExtension//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${sub.id}@meetingform.site`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(`${sub.formTitle} — ${sub.attendeeName}`)}`,
    `LOCATION:${esc(sub.locationDetail || 'Online')}`,
    `DESCRIPTION:${esc(sub.agenda || '')}`,
    `STATUS:${sub.status === 'confirmed' ? 'CONFIRMED' : 'TENTATIVE'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
