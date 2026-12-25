import {
  buildIcsContent,
  createQuickForm,
  ensureInitialized,
  getStoreState,
  normalizeBaseUrl,
  resetLocalData,
  slugify,
  toggleFormActive,
  updateSettings,
  updateSubmissionStatus,
} from '../lib/store.js';

const LOCATION_LABELS = {
  video: 'Video Call',
  phone: 'Phone Call',
  in_person: 'In Person',
  custom: 'Custom',
};

const ui = {
  tab: 'forms',
  inboxFilter: 'all',
  inboxSearch: '',
  state: { forms: [], submissions: [], settings: {} },
  toastTimer: null,
};

const els = {
  syncStatus: document.getElementById('sync-status'),
  syncBtn: document.getElementById('sync-btn'),
  pendingPill: document.getElementById('pending-pill'),
  tabs: document.querySelectorAll('.tab'),
  views: {
    forms: document.getElementById('view-forms'),
    inbox: document.getElementById('view-inbox'),
    settings: document.getElementById('view-settings'),
  },
  toggleNewFormBtn: document.getElementById('toggle-new-form-btn'),
  cancelNewFormBtn: document.getElementById('cancel-new-form-btn'),
  quickCreateForm: document.getElementById('quick-create-form'),
  newTitle: document.getElementById('new-title'),
  newSlug: document.getElementById('new-slug'),
  newDuration: document.getElementById('new-duration'),
  newHost: document.getElementById('new-host'),
  newLocation: document.getElementById('new-location'),
  formsList: document.getElementById('forms-list'),
  inboxFilterPills: document.getElementById('inbox-filter-pills'),
  inboxSearch: document.getElementById('inbox-search'),
  submissionsList: document.getElementById('submissions-list'),
  settingsForm: document.getElementById('settings-form'),
  settingBaseUrl: document.getElementById('setting-base-url'),
  settingSyncMode: document.getElementById('setting-sync-mode'),
  resetDemoBtn: document.getElementById('reset-demo-btn'),
  toast: document.getElementById('toast'),
};

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.remove('hidden');
  clearTimeout(ui.toastTimer);
  ui.toastTimer = setTimeout(() => {
    els.toast.classList.add('hidden');
  }, 2400);
}

function formatReadableDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime12h(time24) {
  if (!time24 || !time24.includes(':')) return time24 || '';
  const [h, m] = time24.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`;
}

function downloadIcs(sub) {
  const ics = buildIcsContent(sub);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `meeting-${sub.id}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function setActiveTab(tabName) {
  ui.tab = tabName;
  for (const btn of els.tabs) {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  }
  for (const [name, section] of Object.entries(els.views)) {
    section.classList.toggle('hidden', name !== tabName);
  }
}

function renderHeaderStatus() {
  const { settings, submissions } = ui.state;
  const pending = submissions.filter((s) => s.status === 'pending').length;

  els.pendingPill.textContent = String(pending);
  els.pendingPill.classList.toggle('hidden', pending === 0);

  if (settings.syncMode === 'local') {
    els.syncStatus.textContent = 'Offline local workspace';
  } else if (settings.lastSyncStatus === 'connected') {
    els.syncStatus.textContent = `Synced with ${normalizeBaseUrl(settings.apiBaseUrl).replace(/^https?:\/\//, '')}`;
  } else {
    els.syncStatus.textContent = 'Local cache (server offline)';
  }
}

function renderForms() {
  const { forms, submissions, settings } = ui.state;
  const base = normalizeBaseUrl(settings.apiBaseUrl);
  els.formsList.replaceChildren();

  if (forms.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'No meeting forms yet. Click "+ New Form" to create one.';
    els.formsList.appendChild(empty);
    return;
  }

  for (const form of forms) {
    const card = document.createElement('article');
    card.className = 'card form-card';

    const bar = document.createElement('div');
    bar.className = 'accent-bar';
    bar.style.background = form.isActive ? form.accentColor || '#4f46e5' : '#94a3b8';

    const body = document.createElement('div');
    body.className = 'card-body';

    const top = document.createElement('div');
    top.className = 'card-top';

    const titleWrap = document.createElement('div');
    const title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = form.title;

    const meta = document.createElement('div');
    meta.className = 'card-meta';
    const pendingForForm = submissions.filter(
      (s) => s.formId === form.id && s.status === 'pending'
    ).length;
    meta.textContent = `${form.durationMinutes} min · ${LOCATION_LABELS[form.locationType] || 'Online'}${
      pendingForForm > 0 ? ` · ${pendingForForm} pending` : ''
    }`;

    titleWrap.append(title, meta);

    const statusBadge = document.createElement('span');
    statusBadge.className = `badge ${form.isActive ? 'badge-live' : ''}`;
    statusBadge.textContent = form.isActive ? 'Live' : 'Paused';

    top.append(titleWrap, statusBadge);

    const shareUrl = `${base}/m/${encodeURIComponent(form.slug)}`;
    const linkRow = document.createElement('div');
    linkRow.className = 'link-row';

    const code = document.createElement('code');
    code.textContent = shareUrl.replace(/^https?:\/\//, '');

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn-primary';
    copyBtn.textContent = 'Copy Link';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast(`Copied /m/${form.slug}`);
      } catch {
        showToast(shareUrl);
      }
    });

    linkRow.append(code, copyBtn);

    const actions = document.createElement('div');
    actions.className = 'actions';

    const openBtn = document.createElement('button');
    openBtn.type = 'button';
    openBtn.className = 'btn-ghost';
    openBtn.textContent = 'Open Tab';
    openBtn.addEventListener('click', async () => {
      await chrome.tabs.create({ url: shareUrl });
    });

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn-ghost';
    toggleBtn.textContent = form.isActive ? 'Pause' : 'Activate';
    toggleBtn.addEventListener('click', async () => {
      try {
        const updated = await toggleFormActive(form.id);
        await reloadState();
        showToast(updated.isActive ? 'Form activated' : 'Form paused');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to update form');
      }
    });

    actions.append(openBtn, toggleBtn);
    body.append(top, linkRow, actions);
    card.append(bar, body);
    els.formsList.appendChild(card);
  }
}

function renderSubmissions() {
  const { submissions } = ui.state;
  const term = ui.inboxSearch.trim().toLowerCase();

  const filtered = submissions.filter((sub) => {
    if (ui.inboxFilter !== 'all' && sub.status !== ui.inboxFilter) return false;
    if (term) {
      const hay = [sub.attendeeName, sub.attendeeEmail, sub.company, sub.formTitle, sub.agenda]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(term)) return false;
    }
    return true;
  });

  els.submissionsList.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'No matching meeting requests.';
    els.submissionsList.appendChild(empty);
    return;
  }

  for (const sub of filtered) {
    const card = document.createElement('article');
    card.className = 'card stack';

    const top = document.createElement('div');
    top.className = 'card-top';

    const info = document.createElement('div');
    const name = document.createElement('h3');
    name.className = 'card-title';
    name.textContent = sub.attendeeName;

    const meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.textContent = `${sub.formTitle} · ${formatReadableDate(sub.selectedDate)} at ${formatTime12h(
      sub.selectedTime
    )}`;

    const email = document.createElement('div');
    email.className = 'card-meta';
    email.textContent = `${sub.attendeeEmail}${sub.company ? ` · ${sub.company}` : ''}`;

    info.append(name, meta, email);

    const badge = document.createElement('span');
    badge.className = `badge badge-${sub.status}`;
    badge.textContent = sub.status;

    top.append(info, badge);
    card.appendChild(top);

    if (sub.agenda) {
      const agenda = document.createElement('div');
      agenda.className = 'agenda-box';
      agenda.textContent = sub.agenda;
      card.appendChild(agenda);
    }

    const actions = document.createElement('div');
    actions.className = 'actions';

    if (sub.status !== 'confirmed') {
      const approveBtn = document.createElement('button');
      approveBtn.type = 'button';
      approveBtn.className = 'btn-success';
      approveBtn.textContent = 'Approve';
      approveBtn.addEventListener('click', async () => {
        await handleStatusChange(sub.id, 'confirmed');
      });
      actions.appendChild(approveBtn);
    }

    if (sub.status !== 'declined') {
      const declineBtn = document.createElement('button');
      declineBtn.type = 'button';
      declineBtn.className = 'btn-danger';
      declineBtn.textContent = 'Decline';
      declineBtn.addEventListener('click', async () => {
        await handleStatusChange(sub.id, 'declined');
      });
      actions.appendChild(declineBtn);
    }

    if (sub.status !== 'pending') {
      const reopenBtn = document.createElement('button');
      reopenBtn.type = 'button';
      reopenBtn.className = 'btn-ghost';
      reopenBtn.textContent = 'Reopen';
      reopenBtn.addEventListener('click', async () => {
        await handleStatusChange(sub.id, 'pending');
      });
      actions.appendChild(reopenBtn);
    }

    const copyBriefBtn = document.createElement('button');
    copyBriefBtn.type = 'button';
    copyBriefBtn.className = 'btn-ghost';
    copyBriefBtn.textContent = 'Copy Brief';
    copyBriefBtn.addEventListener('click', async () => {
      const brief = [
        `${sub.formTitle} (${sub.status.toUpperCase()})`,
        `Attendee: ${sub.attendeeName} <${sub.attendeeEmail}>`,
        `When: ${formatReadableDate(sub.selectedDate)} at ${formatTime12h(sub.selectedTime)}`,
        sub.agenda ? `Agenda: ${sub.agenda}` : '',
      ]
        .filter(Boolean)
        .join('\n');
      try {
        await navigator.clipboard.writeText(brief);
        showToast('Copied meeting brief');
      } catch {
        showToast('Unable to copy brief');
      }
    });
    actions.appendChild(copyBriefBtn);

    const icsBtn = document.createElement('button');
    icsBtn.type = 'button';
    icsBtn.className = 'btn-ghost';
    icsBtn.textContent = '.ics';
    icsBtn.addEventListener('click', () => {
      downloadIcs(sub);
      showToast('Downloaded calendar invite');
    });
    actions.appendChild(icsBtn);

    card.appendChild(actions);
    els.submissionsList.appendChild(card);
  }
}

function renderSettings() {
  els.settingBaseUrl.value = ui.state.settings.apiBaseUrl || 'https://meetingform.site';
  els.settingSyncMode.value = ui.state.settings.syncMode || 'auto';
}

function renderAll() {
  renderHeaderStatus();
  renderForms();
  renderSubmissions();
  renderSettings();
}

async function reloadState() {
  ui.state = await getStoreState();
  renderAll();
}

async function handleStatusChange(submissionId, status) {
  try {
    await updateSubmissionStatus(submissionId, status);
    await chrome.runtime.sendMessage({ type: 'REFRESH_BADGE' });
    await reloadState();
    showToast(`Marked as ${status}`);
  } catch (err) {
    showToast(err instanceof Error ? err.message : 'Update failed');
  }
}

async function triggerSync() {
  els.syncBtn.disabled = true;
  els.syncBtn.textContent = 'Syncing...';
  try {
    const res = await chrome.runtime.sendMessage({ type: 'SYNC_NOW' });
    await reloadState();
    if (res?.synced) {
      showToast('Synced with workspace');
    } else if (res?.reason === 'local-mode') {
      showToast('Running in offline local mode');
    } else {
      showToast('Server unreachable — using local cache');
    }
  } catch {
    showToast('Sync failed — using local cache');
  } finally {
    els.syncBtn.disabled = false;
    els.syncBtn.textContent = 'Sync';
  }
}

function wireEvents() {
  for (const btn of els.tabs) {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
  }

  els.syncBtn.addEventListener('click', triggerSync);

  els.toggleNewFormBtn.addEventListener('click', () => {
    els.quickCreateForm.classList.toggle('hidden');
    if (!els.quickCreateForm.classList.contains('hidden')) {
      els.newTitle.focus();
    }
  });

  els.cancelNewFormBtn.addEventListener('click', () => {
    els.quickCreateForm.classList.add('hidden');
  });

  els.newTitle.addEventListener('input', () => {
    if (!els.newSlug.dataset.edited) {
      els.newSlug.value = slugify(els.newTitle.value);
    }
  });

  els.newSlug.addEventListener('input', () => {
    els.newSlug.dataset.edited = '1';
  });

  els.quickCreateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await createQuickForm({
        title: els.newTitle.value,
        slug: els.newSlug.value,
        durationMinutes: Number(els.newDuration.value),
        hostName: els.newHost.value,
        locationType: els.newLocation.value,
      });
      els.quickCreateForm.reset();
      delete els.newSlug.dataset.edited;
      els.quickCreateForm.classList.add('hidden');
      await reloadState();
      showToast('Meeting form created');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to create form');
    }
  });

  els.inboxFilterPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.filter-pill');
    if (!pill) return;
    ui.inboxFilter = pill.dataset.filter;
    for (const p of els.inboxFilterPills.querySelectorAll('.filter-pill')) {
      p.classList.toggle('active', p === pill);
    }
    renderSubmissions();
  });

  els.inboxSearch.addEventListener('input', () => {
    ui.inboxSearch = els.inboxSearch.value;
    renderSubmissions();
  });

  els.settingsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await updateSettings({
      apiBaseUrl: els.settingBaseUrl.value,
      syncMode: els.settingSyncMode.value,
    });
    await triggerSync();
    showToast('Settings saved');
  });

  els.resetDemoBtn.addEventListener('click', async () => {
    await resetLocalData();
    await chrome.runtime.sendMessage({ type: 'REFRESH_BADGE' });
    await reloadState();
    showToast('Sample data restored');
  });

  chrome.storage.onChanged.addListener(async (_changes, areaName) => {
    if (areaName === 'local') {
      await reloadState();
    }
  });
}

async function init() {
  wireEvents();
  ui.state = await ensureInitialized();
  renderAll();
}

init();
