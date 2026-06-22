import { useState, useEffect, useCallback } from 'react';
import { Rocket, Plus, Eye, Wifi, Trash2, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { deploymentsApi, logsApi } from '../api/client';

export default function Deployments() {
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetail, setShowDetail] = useState(null);
  const [detailLogs, setDetailLogs] = useState([]);
  const [checking, setChecking] = useState(null);

  const fetchDeployments = useCallback(async () => {
    try {
      const res = await deploymentsApi.list();
      setDeployments(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {
      toast.error('Kon deployments niet laden');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeployments();
  }, [fetchDeployments]);

  const handleDnsCheck = async (id) => {
    setChecking(id);
    try {
      const res = await deploymentsApi.dnsCheck(id);
      toast.success(`DNS check: ${res.data?.status || 'voltooid'}`);
      fetchDeployments();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'DNS check mislukt');
    } finally {
      setChecking(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Weet je zeker dat je deze deployment wilt verwijderen?')) return;
    try {
      await deploymentsApi.delete(id);
      toast.success('Deployment verwijderd');
      fetchDeployments();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Verwijderen mislukt');
    }
  };

  const handleRowClick = async (row) => {
    setShowDetail(row);
    try {
      const res = await logsApi.list({ website_id: row.website_id, limit: 20 });
      setDetailLogs(Array.isArray(res.data) ? res.data : res.data?.items || []);
    } catch {
      setDetailLogs([]);
    }
  };

  const columns = [
    {
      key: 'website_name',
      label: 'Website',
      render: (val, row) => (
        <span className="font-medium text-white">{val || row.website_id || '-'}</span>
      ),
    },
    {
      key: 'domain',
      label: 'Domein',
      render: (val) => <span className="text-brand-400">{val || '-'}</span>,
    },
    {
      key: 'dns_status',
      label: 'DNS',
      render: (val) => <StatusBadge status={val || 'pending'} />,
    },
    {
      key: 'ssl_status',
      label: 'SSL',
      render: (val) => <StatusBadge status={val || 'pending'} />,
    },
    {
      key: 'status',
      label: 'Deploy status',
      render: (val) => <StatusBadge status={val} />,
    },
    {
      key: 'actions',
      label: 'Acties',
      render: (_, row) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleRowClick(row)}
            className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-white"
            title="Details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => handleDnsCheck(row.id)}
            disabled={checking === row.id}
            className="rounded-lg p-1.5 text-surface-400 transition-colors hover:bg-surface-700 hover:text-brand-400 disabled:opacity-50"
            title="DNS Check"
          >
            {checking === row.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wifi className="h-4 w-4" />
            )}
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Deployments</h2>
          <p className="text-sm text-surface-400">{deployments.length} deployment(s)</p>
        </div>
        <button onClick={fetchDeployments} className="btn-secondary">
          <RefreshCw className="h-4 w-4" />
          Vernieuwen
        </button>
      </div>

      {deployments.length === 0 ? (
        <EmptyState
          icon={Rocket}
          title="Geen deployments"
          message="Deployments verschijnen hier nadat een website is gegenereerd"
        />
      ) : (
        <DataTable columns={columns} data={deployments} onRowClick={handleRowClick} />
      )}

      {/* Detail Modal */}
      <Modal
        open={!!showDetail}
        onClose={() => setShowDetail(null)}
        title={`Deployment: ${showDetail?.domain || showDetail?.website_name || ''}`}
        size="lg"
      >
        {showDetail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-surface-400">Website</p>
                <p className="text-sm font-medium text-white">
                  {showDetail.website_name || showDetail.website_id}
                </p>
              </div>
              <div>
                <p className="text-xs text-surface-400">Domein</p>
                <p className="text-sm text-brand-400">{showDetail.domain || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-surface-400">Status</p>
                <StatusBadge status={showDetail.status} />
              </div>
              <div>
                <p className="text-xs text-surface-400">DNS status</p>
                <StatusBadge status={showDetail.dns_status || 'pending'} />
              </div>
              <div>
                <p className="text-xs text-surface-400">SSL status</p>
                <StatusBadge status={showDetail.ssl_status || 'pending'} />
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
              <h4 className="mb-2 text-sm font-medium text-white">Deployment logs</h4>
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
