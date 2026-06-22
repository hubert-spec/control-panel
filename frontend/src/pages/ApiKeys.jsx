import { useState, useEffect, useCallback } from 'react';
import { Key, Plus, Trash2, Loader2, Copy, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { apiKeysApi } from '../api/client';

export default function ApiKeys() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newKey, setNewKey] = useState(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', scopes: '' });

  const fetchKeys = useCallback(async () => {
    try {
      const res = await apiKeysApi.list();
      setKeys(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {
      toast.error('Kon API keys niet laden');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Naam is verplicht');
      return;
    }
    setCreating(true);
    try {
      const payload = {
        name: form.name,
        scopes: form.scopes
          ? form.scopes.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      };
      const res = await apiKeysApi.create(payload);
      setNewKey(res.data);
      toast.success('API key aangemaakt');
      fetchKeys();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Aanmaken mislukt');
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id, name) => {
    if (!window.confirm(`Weet je zeker dat je "${name}" wilt intrekken?`)) return;
    try {
      await apiKeysApi.delete(id);
      toast.success('API key ingetrokken');
      fetchKeys();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Intrekken mislukt');
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Gekopieerd naar klembord');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Kopiëren mislukt');
    }
  };

  const closeCreateModal = () => {
    setShowCreate(false);
    setNewKey(null);
    setCopied(false);
    setForm({ name: '', scopes: '' });
  };

  const columns = [
    {
      key: 'name',
      label: 'Naam',
      render: (val) => <span className="font-medium text-white">{val}</span>,
    },
    {
      key: 'prefix',
      label: 'Prefix',
      render: (val) => (
        <code className="rounded bg-surface-900 px-2 py-0.5 text-xs text-surface-300">
          {val ? `${val}...` : '-'}
        </code>
      ),
    },
    {
      key: 'scopes',
      label: 'Scopes',
      render: (val) => {
        const scopes = Array.isArray(val) ? val : [];
        if (scopes.length === 0) return <span className="text-surface-500">Geen scopes</span>;
        return (
          <div className="flex flex-wrap gap-1">
            {scopes.map((scope) => (
              <span
                key={scope}
                className="rounded bg-brand-400/10 px-1.5 py-0.5 text-xs text-brand-400"
              >
                {scope}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      key: 'last_used_at',
      label: 'Laatst gebruikt',
      render: (val) =>
        val
          ? new Date(val).toLocaleDateString('nl-NL', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric',
            })
          : 'Nooit',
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
        <div onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleRevoke(row.id, row.name)}
            className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-red-400"
            title="Intrekken"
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">API Keys</h2>
          <p className="text-sm text-surface-400">{keys.length} key(s)</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Nieuwe API key
        </button>
      </div>

      {keys.length === 0 ? (
        <EmptyState
          icon={Key}
          title="Geen API keys"
          message="Maak een API key aan voor programmatische toegang"
          action={
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Nieuwe API key
            </button>
          }
        />
      ) : (
        <DataTable columns={columns} data={keys} />
      )}

      {/* Create Modal */}
      <Modal open={showCreate} onClose={closeCreateModal} title="Nieuwe API key">
        {newKey ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-yellow-500/30 bg-yellow-400/5 p-4">
              <p className="mb-2 text-sm font-medium text-yellow-400">
                Bewaar deze key veilig! Je kunt deze maar een keer zien.
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 break-all rounded bg-surface-900 px-3 py-2 text-sm text-white">
                  {newKey.key || newKey.access_token || newKey.api_key || JSON.stringify(newKey)}
                </code>
                <button
                  onClick={() =>
                    handleCopy(newKey.key || newKey.access_token || newKey.api_key || '')
                  }
                  className="flex-shrink-0 rounded-lg p-2 text-surface-400 transition-colors hover:bg-surface-700 hover:text-white"
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex justify-end">
              <button onClick={closeCreateModal} className="btn-primary">
                Sluiten
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="label">Naam</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Mijn API key"
                required
              />
            </div>
            <div>
              <label className="label">Scopes (komma-gescheiden)</label>
              <input
                className="input"
                value={form.scopes}
                onChange={(e) => setForm({ ...form, scopes: e.target.value })}
                placeholder="read, write, admin"
              />
              <p className="mt-1 text-xs text-surface-500">
                Laat leeg voor alle scopes
              </p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={closeCreateModal} className="btn-secondary">
                Annuleren
              </button>
              <button type="submit" disabled={creating} className="btn-primary">
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Aanmaken
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
