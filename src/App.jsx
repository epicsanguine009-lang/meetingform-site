import React, { useEffect, useState, useCallback } from 'react';
import { CalendarCheck2, LayoutGrid, Inbox, PlusCircle } from 'lucide-react';
import { api } from './api.js';
import FormsDashboard from './components/FormsDashboard.jsx';
import FormBuilder from './components/FormBuilder.jsx';
import PublicMeetingForm from './components/PublicMeetingForm.jsx';
import RequestsInbox from './components/RequestsInbox.jsx';

const USE_HASH_ROUTING =
  window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:';

function getCurrentRoutePath() {
  if (USE_HASH_ROUTING) {
    const hash = window.location.hash.replace(/^#/, '');
    return hash.startsWith('/') ? hash : '/';
  }
  return window.location.pathname || '/';
}

function parseRoute(pathname) {
  if (pathname.startsWith('/m/')) {
    const slug = decodeURIComponent(pathname.slice(3).replace(/\/+$/, ''));
    if (slug) return { view: 'public', slug };
  }
  if (pathname === '/inbox') return { view: 'inbox' };
  if (pathname === '/builder') return { view: 'builder', formId: null };
  if (pathname.startsWith('/builder/')) {
    const formId = decodeURIComponent(pathname.slice(9).replace(/\/+$/, ''));
    return { view: 'builder', formId: formId || null };
  }
  return { view: 'dashboard' };
}

export default function App() {
  const [route, setRoute] = useState(() => parseRoute(getCurrentRoutePath()));
  const [forms, setForms] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const notify = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const navigate = useCallback((path) => {
    if (USE_HASH_ROUTING) {
      const nextHash = `#${path}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      setRoute(parseRoute(path));
    } else {
      if (window.location.pathname !== path) {
        window.history.pushState({}, '', path);
      }
      setRoute(parseRoute(path));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onRouteChange = () => setRoute(parseRoute(getCurrentRoutePath()));
    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
    };
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [formsRes, subsRes] = await Promise.all([api.listForms(), api.listSubmissions()]);
      setForms(formsRes.forms || []);
      setSubmissions(subsRes.submissions || []);
    } catch (err) {
      notify(err.message || 'Could not load workspace data.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleSaveForm = async (payload, formId) => {
    if (formId) {
      await api.updateForm(formId, payload);
      notify('Meeting form updated');
    } else {
      await api.createForm(payload);
      notify('New meeting form published');
    }
    await refreshData();
    navigate('/');
  };

  const handleToggleActive = async (form) => {
    await api.updateForm(form.id, { isActive: !form.isActive });
    notify(form.isActive ? `"${form.title}" paused` : `"${form.title}" is now live`);
    await refreshData();
  };

  const handleDeleteForm = async (id) => {
    await api.deleteForm(id);
    notify('Meeting form deleted');
    await refreshData();
  };

  const handleUpdateSubmission = async (id, patch) => {
    await api.updateSubmission(id, patch);
    if (patch.status) {
      notify(`Request marked as ${patch.status}`);
    }
    await refreshData();
  };

  const handleDeleteSubmission = async (id) => {
    await api.deleteSubmission(id);
    notify('Meeting request deleted');
    await refreshData();
  };

  const pendingCount = submissions.filter((s) => s.status === 'pending').length;
  const editingForm =
    route.view === 'builder' && route.formId
      ? forms.find((f) => f.id === route.formId) || null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Navigation */}
      {route.view !== 'public' && (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left cursor-pointer group"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs group-hover:bg-indigo-600 transition">
                <CalendarCheck2 className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-base tracking-tight text-slate-900 leading-none">
                  meetingform<span className="text-indigo-600">.site</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">
                  Meeting intake &amp; scheduling
                </div>
              </div>
            </button>

            <nav className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => navigate('/')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  route.view === 'dashboard'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Forms
              </button>
              <button
                type="button"
                onClick={() => navigate('/inbox')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  route.view === 'inbox'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Inbox className="w-3.5 h-3.5" />
                Inbox
                {pendingCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                      route.view === 'inbox'
                        ? 'bg-amber-400 text-slate-900'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/builder')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                  route.view === 'builder'
                    ? 'bg-indigo-600 text-white'
                    : 'text-indigo-600 hover:bg-indigo-50'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                New Form
              </button>
            </nav>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {route.view === 'dashboard' && (
          <FormsDashboard
            forms={forms}
            submissions={submissions}
            loading={loading}
            onNewForm={() => navigate('/builder')}
            onEditForm={(id) => navigate(`/builder/${id}`)}
            onPreviewForm={(slug) => navigate(`/m/${slug}`)}
            onToggleActive={handleToggleActive}
            onDeleteForm={handleDeleteForm}
            onOpenInbox={() => navigate('/inbox')}
            onNotify={notify}
          />
        )}

        {route.view === 'builder' && (
          <FormBuilder
            initialForm={editingForm}
            onSave={handleSaveForm}
            onCancel={() => navigate('/')}
            onPreview={(slug) => navigate(`/m/${slug}`)}
          />
        )}

        {route.view === 'inbox' && (
          <RequestsInbox
            forms={forms}
            submissions={submissions}
            onUpdateSubmission={handleUpdateSubmission}
            onDeleteSubmission={handleDeleteSubmission}
            onNotify={notify}
          />
        )}

        {route.view === 'public' && (
          <PublicMeetingForm
            slug={route.slug}
            onBackToWorkspace={() => navigate('/')}
            onSubmissionCreated={refreshData}
          />
        )}
      </main>

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
