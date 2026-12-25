import {
  ensureInitialized,
  getStoreState,
  normalizeBaseUrl,
  syncWithServer,
} from './lib/store.js';

const ALARM_NAME = 'sync-meetingform';
const MENU_OPEN_PANEL = 'open-meetingform-panel';
const MENU_OPEN_PRIMARY = 'open-primary-meeting-form';

async function updatePendingBadge() {
  try {
    const { submissions } = await getStoreState();
    const pendingCount = submissions.filter((s) => s.status === 'pending').length;
    await chrome.action.setBadgeText({ text: pendingCount > 0 ? String(pendingCount) : '' });
    if (pendingCount > 0) {
      await chrome.action.setBadgeBackgroundColor({ color: '#d97706' });
    }
  } catch (err) {
    console.error('Failed to update badge:', err);
  }
}

async function setupContextMenus() {
  try {
    await chrome.contextMenus.removeAll();
    chrome.contextMenus.create({
      id: MENU_OPEN_PANEL,
      title: 'Open meetingform.site Side Panel',
      contexts: ['page', 'selection', 'link'],
    });
    chrome.contextMenus.create({
      id: MENU_OPEN_PRIMARY,
      title: 'Open Primary Meeting Form',
      contexts: ['page'],
    });
  } catch (err) {
    console.error('Failed to create context menus:', err);
  }
}

async function configureSidePanelBehavior() {
  try {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  } catch (err) {
    console.error('Failed to set side panel behavior:', err);
  }
}

// Register all listeners synchronously at top level (Manifest V3 requirement)

chrome.runtime.onInstalled.addListener(async () => {
  await ensureInitialized();
  await configureSidePanelBehavior();
  await setupContextMenus();
  await chrome.alarms.create(ALARM_NAME, { periodInMinutes: 5 });
  await syncWithServer();
  await updatePendingBadge();
});

chrome.runtime.onStartup.addListener(async () => {
  await ensureInitialized();
  await configureSidePanelBehavior();
  await syncWithServer();
  await updatePendingBadge();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM_NAME) return;
  await syncWithServer();
  await updatePendingBadge();
});

chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName === 'local' && changes.submissions) {
    await updatePendingBadge();
  }
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  try {
    if (info.menuItemId === MENU_OPEN_PANEL && tab?.windowId) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
      return;
    }

    if (info.menuItemId === MENU_OPEN_PRIMARY) {
      const { forms, settings } = await ensureInitialized();
      const primary = forms.find((f) => f.isActive) || forms[0];
      if (!primary) {
        await chrome.notifications.create('no-meeting-form', {
          type: 'basic',
          iconUrl: chrome.runtime.getURL('icons/icon-128.png'),
          title: 'meetingform.site',
          message: 'No meeting forms found. Open the side panel to create one.',
        });
        return;
      }

      const base = normalizeBaseUrl(settings.apiBaseUrl);
      const targetUrl = `${base}/m/${encodeURIComponent(primary.slug)}`;
      await chrome.tabs.create({ url: targetUrl });
      await chrome.notifications.create(`opened-${primary.id}`, {
        type: 'basic',
        iconUrl: chrome.runtime.getURL('icons/icon-128.png'),
        title: 'Opened Meeting Form',
        message: `${primary.title} (${base.replace(/^https?:\/\//, '')}/m/${primary.slug})`,
      });
    }
  } catch (err) {
    console.error('Context menu action failed:', err);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'open-meetingform-panel') return;
  try {
    const win = await chrome.windows.getLastFocused();
    if (win?.id) {
      await chrome.sidePanel.open({ windowId: win.id });
    }
  } catch (err) {
    console.error('Command failed to open side panel:', err);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      if (message?.type === 'SYNC_NOW') {
        const result = await syncWithServer();
        await updatePendingBadge();
        sendResponse({ ok: true, ...result });
        return;
      }
      if (message?.type === 'REFRESH_BADGE') {
        await updatePendingBadge();
        sendResponse({ ok: true });
        return;
      }
      sendResponse({ ok: false, error: 'Unknown message type' });
    } catch (err) {
      sendResponse({ ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  })();
  return true;
});
