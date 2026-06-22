import { useState, useEffect, useCallback } from 'react';
import { FileCode, Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { templatesApi } from '../api/client';

export default function Templates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', version: '1.0.0', content: '' });

  const fetchTemplates = useCallback(async () => {
    try {
      const res = await templatesApi.list();
      setTemplates(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {
      toast.error('Kon templates niet laden');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', version: '1.0.0', content: '' });
    setShowModal(true);
  };

  const openEdit = (template) => {
    setEditing(template);
    setForm({
      name: template.name || '',
      description: template.description || '',
      version: template.version || '1.0.0',
      content: template.content || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Naam is verplicht');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await templatesApi.update(editing.id, form);
        toast.success('Template bijgewerkt');
      } else {
        await templatesApi.create(form);
        toast.success('Template aangemaakt');
      }
      setShowModal(false);
      fetchTemplates();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Opslaan mislukt');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (template) => {
    try {
      if (template.is_active || template.status === 'active') {
        await templatesApi.deactivate(template.id);
        toast.success('Template gedeactiveerd');
      } else {
        await templatesApi.activate(template.id);
        toast.success('Template geactiveerd');
      }
      fetchTemplates();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Statuswijziging mislukt');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Weet je zeker dat je dit template wilt verwijderen?')) return;
    try {
      await templatesApi.delete(id);
      toast.success('Template verwijderd');
      fetchTemplates();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Verwijderen mislukt');
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const isActive = (t) => t.is_active || t.status === 'active';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Templates</h2>
          <p className="text-sm text-surface-400">{templates.length} template(s)</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Nieuw template
        </button>
      </div>

      {templates.length === 0 ? (
        <EmptyState
          icon={FileCode}
          title="Geen templates"
          message="Maak een template aan om websites te genereren"
          action={
            <button onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" />
              Nieuw template
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <div
              key={t.id}
              className="card group relative transition-all duration-200 hover:border-surface-600"
            >
              <div className="mb-3 flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-white">{t.name}</h3>
                  <p className="mt-1 text-xs text-surface-400">Versie {t.version || '1.0.0'}</p>
                </div>
                <StatusBadge status={isActive(t) ? 'active' : 'inactive'} />
              </div>

              <p className="mb-4 line-clamp-2 text-sm text-surface-400">
                {t.description || 'Geen beschrijving'}
              </p>

              <div className="flex items-center gap-1 border-t border-surface-700/50 pt-3">
                <button
                  onClick={() => handleToggle(t)}
                  className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-white"
                  title={isActive(t) ? 'Deactiveren' : 'Activeren'}
                >
                  {isActive(t) ? (
                    <ToggleRight className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <ToggleLeft className="h-4 w-4" />
                  )}
                </button>
                <button
                  onClick={() => openEdit(t)}
                  className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-white"
                  title="Bewerken"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-red-400"
                  title="Verwijderen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Template bewerken' : 'Nieuw template'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Naam</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Template naam"
              required
            />
          </div>
          <div>
            <label className="label">Beschrijving</label>
            <textarea
              className="input min-h-[80px] resize-y"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Korte beschrijving..."
              rows={3}
            />
          </div>
          <div>
            <label className="label">Versie</label>
            <input
              className="input"
              value={form.version}
              onChange={(e) => setForm({ ...form, version: e.target.value })}
              placeholder="1.0.0"
            />
          </div>
          <div>
            <label className="label">Inhoud / Configuratie</label>
            <textarea
              className="input min-h-[120px] resize-y font-mono text-xs"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Template inhoud..."
              rows={5}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
              Annuleren
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {editing ? 'Opslaan' : 'Aanmaken'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
