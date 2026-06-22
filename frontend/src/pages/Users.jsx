import { useState, useEffect, useCallback } from 'react';
import { Users as UsersIcon, Plus, Trash2, Loader2, Shield, Code, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { usersApi } from '../api/client';

const roleBadgeStyles = {
  admin: 'bg-purple-400/10 text-purple-400',
  developer: 'bg-brand-400/10 text-brand-400',
  viewer: 'bg-surface-400/10 text-surface-400',
};

const roleIcons = {
  admin: Shield,
  developer: Code,
  viewer: Eye,
};

function RoleBadge({ role }) {
  const style = roleBadgeStyles[role] || roleBadgeStyles.viewer;
  const Icon = roleIcons[role] || Eye;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style}`}>
      <Icon className="h-3 w-3" />
      {role || 'viewer'}
    </span>
  );
}

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', full_name: '', role: 'viewer' });

  const fetchUsers = useCallback(async () => {
    try {
      const res = await usersApi.list();
      setUsers(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {
      toast.error('Kon gebruikers niet laden');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      toast.error('E-mail en wachtwoord zijn verplicht');
      return;
    }
    setCreating(true);
    try {
      await usersApi.create(form);
      toast.success('Gebruiker aangemaakt');
      setShowCreate(false);
      setForm({ email: '', password: '', full_name: '', role: 'viewer' });
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Aanmaken mislukt');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, email) => {
    if (!window.confirm(`Weet je zeker dat je ${email} wilt verwijderen?`)) return;
    try {
      await usersApi.delete(id);
      toast.success('Gebruiker verwijderd');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Verwijderen mislukt');
    }
  };

  const columns = [
    {
      key: 'full_name',
      label: 'Naam',
      render: (val) => <span className="font-medium text-white">{val || '-'}</span>,
    },
    { key: 'email', label: 'E-mail' },
    {
      key: 'role',
      label: 'Rol',
      render: (val) => <RoleBadge role={val} />,
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (val) => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
            val !== false
              ? 'bg-emerald-400/10 text-emerald-400'
              : 'bg-surface-400/10 text-surface-400'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              val !== false ? 'bg-emerald-400' : 'bg-surface-400'
            }`}
          />
          {val !== false ? 'Actief' : 'Inactief'}
        </span>
      ),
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
            onClick={() => handleDelete(row.id, row.email)}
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Gebruikers</h2>
          <p className="text-sm text-surface-400">{users.length} gebruiker(s)</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Nieuwe gebruiker
        </button>
      </div>

      {users.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="Geen gebruikers"
          message="Voeg gebruikers toe om toegang te geven tot het paneel"
          action={
            <button onClick={() => setShowCreate(true)} className="btn-primary">
              <Plus className="h-4 w-4" />
              Nieuwe gebruiker
            </button>
          }
        />
      ) : (
        <DataTable columns={columns} data={users} />
      )}

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nieuwe gebruiker">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Volledige naam</label>
            <input
              className="input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Jan de Vries"
            />
          </div>
          <div>
            <label className="label">E-mailadres</label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="jan@voorbeeld.nl"
              required
            />
          </div>
          <div>
            <label className="label">Wachtwoord</label>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Sterk wachtwoord"
              required
            />
          </div>
          <div>
            <label className="label">Rol</label>
            <select
              className="input"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="viewer">Viewer</option>
              <option value="developer">Developer</option>
              <option value="admin">Admin</option>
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
    </div>
  );
}
