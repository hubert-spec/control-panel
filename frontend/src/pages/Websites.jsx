import { useState, useEffect, useCallback } from 'react';
import { Globe, Plus, Eye, Play, RefreshCw, Trash2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { websitesApi, templatesApi, logsApi } from '../api/client';

export default function Websites() {
  const [websites, setWebsites] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [detailLogs, setDetailLogs] = useState([]);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', domain: '', template_id: '' });

  const fetchWebsites = useCallback(async () => {
    try {
      const res = await websitesApi.list();
      setWebsites(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {
      toast.error('Kon websites niet laden');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTemplates = useCallback(async () => {
    try {
      const res = await templatesApi.list();
      setTemplates(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {
      /* non-critical */
    }
  }, []);

  useEffect(() => {
    fetchWebsites();
    fetchTemplates();
  }, [fetchWebsites, fetchTemplates]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.domain.trim()) {
      toast.error('Naam en domein zijn verplicht');
      return;
    }
    setCreating(true);
    try {
      await websitesApi.create(form);
      toast.success('Website aangemaakt');
      setShowCreate(false);
      setForm({ name: '', domain: '', template_id: '' });
      fetchWebsites();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Fout bij aanmaken');
    } finally {
      setCreating(false);
    }
  };

  const handleGenerate = async (id) => {
    try {
      await websitesApi.generate(id);
      toast.success('Generatie gestart');
      fetchWebsites();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Generatie mislukt');
    }
  };

  const handleRegenerate = async (id) => {
    try {
      await websitesApi.regenerate(id);
      toast.success('Regeneratie gestart');
      fetchWebsites();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Regeneratie mislukt');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Weet je zeker dat je deze website wilt verwijderen?')) return;
    try {
      await websitesApi.delete(id);
      toast.success('Website verwijderd');
      fetchWebsites();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Verwijderen mislukt');
    }
  };

  const handleRowClick = async (row) => {
    setShowDetail(row);
    try {
      const res = await logsApi.list({ website_id: row.id, limit: 20 });
      setDetailLogs(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {
      setDetailLogs([]);
    }
  };

  const columns = [
    { key: 'name', label: 'Naam', render: (val) => <span className="font-medium text-white">{val}</span> },
    { key: 'domain', label: 'Domein', render: (val) => <span className="text-brand-400">{val}</span> },
    {
      key: 'template_name',
      label: 'Template',
      render: (val, row) => val || row.template_id || '-',
    },
    {
      key: 'status',
      label: 'Status',
      render: (val) => <StatusBadge status={val} />,
    },
    {
      key: 'created_at',
      label: 'Aangemaakt',
      render: (val) =>
        val
          ? new Date(val).toLocaleDateString('nl-NL', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })
          : '-',
    },
    {
      key: 'actions',
      label: 'Acties',
      render: (_, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleRowClick(row)}
            className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-white"
            title="Bekijken"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleGenerate(row.id)}
            className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-brand-400"
            title="Genereren"
          >
            <Play className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleRegenerate(row.id)}
            className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-brand-400"
            title="Regenereren"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDelete(row.id)}
            className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-red-400"
            title="Verwijderen"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Websites</h2>
          <p className="text-sm text-surface-400">{websites.length} website(s) totaal</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Nieuwe website
        </button>
      </div>

      {/* Table */}
      {websites.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="Geen websites"
          message="Maak je eerste website aan om te beginnen"
          action={
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Nieuwe website
            </button>
          }
        />
      ) : (
        <DataTable columns={columns} data={websites} onRowClick={handleRowClick} />
      )}

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nieuwe website">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Naam</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Mijn website"
              required
            />
          </div>
          <div>
            <label className="label">Domein</label>
            <input
              className="input"
              value={form.domain}
              onChange={(e) => setForm({ ...form, domain: e.target.value })}
              placeholder="voorbeeld.nl"
              required
            />
          </div>
          <div>
            <label className="label">Template</label>
            <select
              className="input"
              value={form.template_id}
              onChange={(e) => setForm({ ...form, template_id: e.target.value })}
            >
              <option value="">Selecteer een template...</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">
              Annuleren
            </button>
            <button type="submit" disabled={creating} className="btn-primary">
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Aanmaken
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={!!showDetail}
        onClose={() => setShowDetail(null)}
        title={showDetail?.name || 'Website details'}
        size="lg"
      >
        {showDetail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-surface-400">Domein</p>
                <p className="text-sm font-medium text-brand-400">{showDetail.domain}</p>
              </div>
              <div>
                <p className="text-xs text-surface-400">Status</p>
                <StatusBadge status={showDetail.status} />
              </div>
              <div>
                <p className="text-xs text-surface-400">Template</p>
                <p className="text-sm text-surface-200">
                  {showDetail.template_name || showDetail.template_id || '-'}
                </p>
              </div>
              <div>
                <p className="text-xs text-surface-400">Aangemaakt</p>
                <p className="text-sm text-surface-200">
                  {showDetail.created_at
                    ? new Date(showDetail.created_at).toLocaleString('nl-NL')
                    : '-'}
                </p>
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-medium text-white">Logs</h4>
              {detailLogs.length === 0 ? (
                <p className="text-sm text-surface-500">Geen logs beschikbaar</p>
              ) : (
                <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg bg-surface-900 p-3">
                  {detailLogs.map((log, idx) => (
                    <div key={log.id || idx} className="flex gap-2 text-xs">
                      <span className="flex-shrink-0 text-surface-500">
                        {log.created_at
                          ? new Date(log.created_at).toLocaleTimeString('nl-NL')
                          : ''}
                      </span>
                      <span
                        className={`flex-shrink-0 font-mono uppercase ${
                          log.level === 'error'
                            ? 'text-red-400'
                            : log.level === 'warning'
                            ? 'text-yellow-400'
                            : 'text-surface-400'
                        }`}
                      >
                        {log.level}
                      </span>
                      <span className="text-surface-300">{log.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
