import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'meetingform.json');
const DIST_DIR = path.join(__dirname, 'dist');

const app = express();
app.use(express.json({ limit: '1mb' }));

function createId(prefix) {
  return `${prefix}_${crypto.randomBytes(5).toString('hex')}`;
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function formatFutureDate(daysAhead) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createSeedData() {
  const now = new Date().toISOString();
  const form1Id = 'frm_discovery01';
  const form2Id = 'frm_kickoff02';
  const form3Id = 'frm_advisory03';

  return {
    forms: [
      {
        id: form1Id,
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
        id: form2Id,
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
        id: form3Id,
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
        formId: form1Id,
        formSlug: 'product-discovery',
        formTitle: 'Product Discovery Call',
        durationMinutes: 30,
        locationType: 'video',
        locationDetail: 'Video link shared upon confirmation',
        attendeeName: 'Priya Nair',
        attendeeEmail: 'priya@northstarops.io',
        company: 'Northstar Ops',
        selectedDate: formatFutureDate(2),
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
        formId: form2Id,
        formSlug: 'client-kickoff',
        formTitle: 'Client Onboarding & Kickoff',
        durationMinutes: 45,
        locationType: 'video',
        locationDetail: 'Conference room link in confirmation invite',
        attendeeName: 'David Okafor',
        attendeeEmail: 'david@kestrelstudio.co',
        company: 'Kestrel Studio',
        selectedDate: formatFutureDate(3),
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
        formId: form1Id,
        formSlug: 'product-discovery',
        formTitle: 'Product Discovery Call',
        durationMinutes: 30,
        locationType: 'video',
        locationDetail: 'Video link shared upon confirmation',
        attendeeName: 'Hannah Brooks',
        attendeeEmail: 'hannah@vervehealth.com',
        company: 'Verve Health',
        selectedDate: formatFutureDate(4),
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

let writeQueue = Promise.resolve();

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    const seed = createSeedData();
    await fs.writeFile(DATA_FILE, JSON.stringify(seed, null, 2), 'utf8');
  }
}

async function readStore() {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

async function mutateStore(mutator) {
  let result;
  const run = writeQueue.then(async () => {
    const store = await readStore();
    result = await mutator(store);
    const tmp = `${DATA_FILE}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(store, null, 2), 'utf8');
    await fs.rename(tmp, DATA_FILE);
  });
  writeQueue = run.catch(() => {});
  await run;
  return result;
}

function sanitizeQuestions(questions) {
  if (!Array.isArray(questions)) return [];
  const validTypes = new Set(['text', 'textarea', 'select', 'checkbox']);
  return questions
    .slice(0, 15)
    .map((q, idx) => {
      const type = validTypes.has(q?.type) ? q.type : 'text';
      const label = String(q?.label || '').trim().slice(0, 140);
      if (!label) return null;
      const item = {
        id: String(q?.id || `q_${idx + 1}_${crypto.randomBytes(2).toString('hex')}`).slice(0, 48),
        label,
        type,
        required: Boolean(q?.required),
        placeholder: String(q?.placeholder || '').trim().slice(0, 160),
      };
      if (type === 'select') {
        const opts = Array.isArray(q?.options)
          ? q.options.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 12)
          : [];
        item.options = opts.length > 0 ? opts : ['Option 1', 'Option 2'];
      }
      return item;
    })
    .filter(Boolean);
}

function sanitizeFormPayload(body, existing = null) {
  const title = String(body?.title ?? existing?.title ?? '').trim().slice(0, 100);
  if (!title) {
    throw Object.assign(new Error('Form title is required.'), { statusCode: 400 });
  }
  const rawSlug = body?.slug !== undefined ? body.slug : existing?.slug || title;
  const slug = slugify(rawSlug) || slugify(title) || `meeting-${crypto.randomBytes(2).toString('hex')}`;
  const durationMinutes = Math.min(180, Math.max(10, Number(body?.durationMinutes ?? existing?.durationMinutes ?? 30) || 30));
  const validLocations = new Set(['video', 'phone', 'in_person', 'custom']);
  const locationType = validLocations.has(body?.locationType)
    ? body.locationType
    : existing?.locationType || 'video';
  const availabilityDays = Array.isArray(body?.availabilityDays)
    ? [...new Set(body.availabilityDays.map(Number).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort()
    : existing?.availabilityDays || [1, 2, 3, 4, 5];
  const timeSlots = Array.isArray(body?.timeSlots)
    ? [...new Set(body.timeSlots.map((t) => String(t).trim()).filter((t) => /^\d{2}:\d{2}$/.test(t)))].sort()
    : existing?.timeSlots || ['09:30', '11:00', '14:00', '16:00'];

  return {
    title,
    slug,
    hostName: String(body?.hostName ?? existing?.hostName ?? 'Host').trim().slice(0, 80) || 'Host',
    hostRole: String(body?.hostRole ?? existing?.hostRole ?? '').trim().slice(0, 80),
    description: String(body?.description ?? existing?.description ?? '').trim().slice(0, 500),
    durationMinutes,
    locationType,
    locationDetail: String(body?.locationDetail ?? existing?.locationDetail ?? '').trim().slice(0, 160),
    accentColor: /^#[0-9a-fA-F]{6}$/.test(String(body?.accentColor || ''))
      ? body.accentColor
      : existing?.accentColor || '#4f46e5',
    isActive: body?.isActive !== undefined ? Boolean(body.isActive) : existing?.isActive ?? true,
    availabilityDays: availabilityDays.length > 0 ? availabilityDays : [1, 2, 3, 4, 5],
    timeSlots: timeSlots.length > 0 ? timeSlots : ['09:30', '11:00', '14:00', '16:00'],
    questions:
      body?.questions !== undefined
        ? sanitizeQuestions(body.questions)
        : existing?.questions || [],
  };
}

function escapeIcsText(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function buildIcs(sub, form) {
  const [y, m, d] = String(sub.selectedDate || '2026-01-01').split('-');
  const [hh, mm] = String(sub.selectedTime || '09:00').split(':');
  const start = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), 0));
  const duration = Number(sub.durationMinutes || form?.durationMinutes || 30);
  const end = new Date(start.getTime() + duration * 60 * 1000);
  const fmt = (dt) => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const nowStamp = fmt(new Date());

  const descriptionLines = [
    `Meeting Form: ${sub.formTitle}`,
    `Attendee: ${sub.attendeeName} (${sub.attendeeEmail})`,
    sub.company ? `Company: ${sub.company}` : null,
    sub.timezone ? `Requested Timezone: ${sub.timezone}` : null,
    sub.agenda ? `Agenda: ${sub.agenda}` : null,
    sub.hostNotes ? `Host Notes: ${sub.hostNotes}` : null,
  ].filter(Boolean);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//meetingform.site//MeetingForm//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${sub.id}@meetingform.site`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${escapeIcsText(`${sub.formTitle} — ${sub.attendeeName}`)}`,
    `LOCATION:${escapeIcsText(sub.locationDetail || form?.locationDetail || 'Online')}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines.join('\n'))}`,
    `STATUS:${sub.status === 'confirmed' ? 'CONFIRMED' : 'TENTATIVE'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'meetingform.site' });
});

app.get('/api/forms', async (_req, res, next) => {
  try {
    const store = await readStore();
    const forms = store.forms.map((form) => {
      const formSubs = store.submissions.filter((s) => s.formId === form.id);
      return {
        ...form,
        stats: {
          total: formSubs.length,
          pending: formSubs.filter((s) => s.status === 'pending').length,
          confirmed: formSubs.filter((s) => s.status === 'confirmed').length,
        },
      };
    });
    res.json({ forms });
  } catch (err) {
    next(err);
  }
});

app.get('/api/forms/:slugOrId', async (req, res, next) => {
  try {
    const key = req.params.slugOrId;
    const store = await readStore();
    const form = store.forms.find((f) => f.slug === key || f.id === key);
    if (!form) {
      return res.status(404).json({ error: 'Meeting form not found.' });
    }
    const bookedSlots = store.submissions
      .filter((s) => s.formId === form.id && s.status === 'confirmed')
      .map((s) => `${s.selectedDate}T${s.selectedTime}`);
    res.json({ form, bookedSlots });
  } catch (err) {
    next(err);
  }
});

app.post('/api/forms', async (req, res, next) => {
  try {
    const form = await mutateStore((store) => {
      const clean = sanitizeFormPayload(req.body);
      let uniqueSlug = clean.slug;
      let counter = 2;
      while (store.forms.some((f) => f.slug === uniqueSlug)) {
        uniqueSlug = `${clean.slug}-${counter++}`;
      }
      const now = new Date().toISOString();
      const created = {
        id: createId('frm'),
        ...clean,
        slug: uniqueSlug,
        createdAt: now,
        updatedAt: now,
      };
      store.forms.unshift(created);
      return created;
    });
    res.status(201).json({ form });
  } catch (err) {
    next(err);
  }
});

app.put('/api/forms/:id', async (req, res, next) => {
  try {
    const updated = await mutateStore((store) => {
      const idx = store.forms.findIndex((f) => f.id === req.params.id);
      if (idx === -1) {
        throw Object.assign(new Error('Meeting form not found.'), { statusCode: 404 });
      }
      const existing = store.forms[idx];
      const clean = sanitizeFormPayload(req.body, existing);
      if (store.forms.some((f) => f.slug === clean.slug && f.id !== existing.id)) {
        throw Object.assign(new Error(`The link slug "/m/${clean.slug}" is already in use.`), {
          statusCode: 409,
        });
      }
      const nextForm = {
        ...existing,
        ...clean,
        updatedAt: new Date().toISOString(),
      };
      store.forms[idx] = nextForm;
      return nextForm;
    });
    res.json({ form: updated });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/forms/:id', async (req, res, next) => {
  try {
    await mutateStore((store) => {
      const idx = store.forms.findIndex((f) => f.id === req.params.id);
      if (idx === -1) {
        throw Object.assign(new Error('Meeting form not found.'), { statusCode: 404 });
      }
      store.forms.splice(idx, 1);
      store.submissions = store.submissions.filter((s) => s.formId !== req.params.id);
    });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

app.get('/api/submissions', async (req, res, next) => {
  try {
    const store = await readStore();
    const { formId, status, q } = req.query;
    let items = [...store.submissions];
    if (formId && formId !== 'all') {
      items = items.filter((s) => s.formId === formId);
    }
    if (status && status !== 'all') {
      items = items.filter((s) => s.status === status);
    }
    if (q && String(q).trim()) {
      const term = String(q).trim().toLowerCase();
      items = items.filter((s) =>
        [s.attendeeName, s.attendeeEmail, s.company, s.formTitle, s.agenda]
          .filter(Boolean)
          .some((field) => field.toLowerCase().includes(term))
      );
    }
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({ submissions: items });
  } catch (err) {
    next(err);
  }
});

app.post('/api/forms/:slug/submissions', async (req, res, next) => {
  try {
    const created = await mutateStore((store) => {
      const form = store.forms.find((f) => f.slug === req.params.slug || f.id === req.params.slug);
      if (!form) {
        throw Object.assign(new Error('Meeting form not found.'), { statusCode: 404 });
      }
      if (!form.isActive) {
        throw Object.assign(new Error('This meeting form is currently paused and not accepting new requests.'), {
          statusCode: 400,
        });
      }

      const attendeeName = String(req.body?.attendeeName || '').trim().slice(0, 100);
      const attendeeEmail = String(req.body?.attendeeEmail || '').trim().slice(0, 120);
      const company = String(req.body?.company || '').trim().slice(0, 100);
      const selectedDate = String(req.body?.selectedDate || '').trim();
      const selectedTime = String(req.body?.selectedTime || '').trim();
      const timezone = String(req.body?.timezone || 'UTC').trim().slice(0, 80);
      const agenda = String(req.body?.agenda || '').trim().slice(0, 1000);

      if (!attendeeName) {
        throw Object.assign(new Error('Please enter your name.'), { statusCode: 400 });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendeeEmail)) {
        throw Object.assign(new Error('Please enter a valid email address.'), { statusCode: 400 });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate) || !/^\d{2}:\d{2}$/.test(selectedTime)) {
        throw Object.assign(new Error('Please pick a valid date and time slot.'), { statusCode: 400 });
      }

      const slotConflict = store.submissions.some(
        (s) =>
          s.formId === form.id &&
          s.status === 'confirmed' &&
          s.selectedDate === selectedDate &&
          s.selectedTime === selectedTime
      );
      if (slotConflict) {
        throw Object.assign(new Error('That time slot was just confirmed for another meeting. Please pick another time.'), {
          statusCode: 409,
        });
      }

      const rawAnswers = req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : {};
      const answers = {};
      for (const question of form.questions) {
        const val = rawAnswers[question.id];
        if (question.type === 'checkbox') {
          answers[question.id] = Boolean(val);
          if (question.required && !answers[question.id]) {
            throw Object.assign(new Error(`Please complete "${question.label}".`), { statusCode: 400 });
          }
        } else {
          const textVal = String(val ?? '').trim().slice(0, 1000);
          if (question.required && !textVal) {
            throw Object.assign(new Error(`Please answer "${question.label}".`), { statusCode: 400 });
          }
          answers[question.id] = textVal;
        }
      }

      const now = new Date().toISOString();
      const submission = {
        id: createId('sub'),
        formId: form.id,
        formSlug: form.slug,
        formTitle: form.title,
        durationMinutes: form.durationMinutes,
        locationType: form.locationType,
        locationDetail: form.locationDetail,
        attendeeName,
        attendeeEmail,
        company,
        selectedDate,
        selectedTime,
        timezone,
        agenda,
        answers,
        status: 'pending',
        hostNotes: '',
        createdAt: now,
        updatedAt: now,
      };
      store.submissions.unshift(submission);
      return submission;
    });
    res.status(201).json({ submission: created });
  } catch (err) {
    next(err);
  }
});

app.patch('/api/submissions/:id', async (req, res, next) => {
  try {
    const updated = await mutateStore((store) => {
      const idx = store.submissions.findIndex((s) => s.id === req.params.id);
      if (idx === -1) {
        throw Object.assign(new Error('Meeting request not found.'), { statusCode: 404 });
      }
      const existing = store.submissions[idx];
      const validStatuses = new Set(['pending', 'confirmed', 'declined']);
      const nextStatus =
        req.body?.status !== undefined && validStatuses.has(req.body.status)
          ? req.body.status
          : existing.status;
      const hostNotes =
        req.body?.hostNotes !== undefined
          ? String(req.body.hostNotes).trim().slice(0, 1000)
          : existing.hostNotes;

      const nextSub = {
        ...existing,
        status: nextStatus,
        hostNotes,
        updatedAt: new Date().toISOString(),
      };
      store.submissions[idx] = nextSub;
      return nextSub;
    });
    res.json({ submission: updated });
  } catch (err) {
    next(err);
  }
});

app.delete('/api/submissions/:id', async (req, res, next) => {
  try {
    await mutateStore((store) => {
      const idx = store.submissions.findIndex((s) => s.id === req.params.id);
      if (idx === -1) {
        throw Object.assign(new Error('Meeting request not found.'), { statusCode: 404 });
      }
      store.submissions.splice(idx, 1);
    });
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

app.get('/api/submissions/:id/ics', async (req, res, next) => {
  try {
    const store = await readStore();
    const sub = store.submissions.find((s) => s.id === req.params.id);
    if (!sub) {
      return res.status(404).json({ error: 'Meeting request not found.' });
    }
    const form = store.forms.find((f) => f.id === sub.formId);
    const ics = buildIcs(sub, form);
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="meeting-${sub.id}.ics"`);
    res.send(ics);
  } catch (err) {
    next(err);
  }
});

app.get('/favicon.ico', (_req, res) => {
  res.status(204).end();
});

app.use(express.static(DIST_DIR));

app.get('*', async (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found.' });
  }
  try {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  } catch (err) {
    next(err);
  }
});

app.use((err, _req, res, _next) => {
  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Unexpected server error.' });
});

app.listen(PORT, HOST, () => {
  console.log(`meetingform.site listening at http://localhost:${PORT}`);
});
