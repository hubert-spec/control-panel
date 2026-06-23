import { useState, useEffect, useCallback } from 'react';
import { Globe, Clock, Activity, AlertTriangle, Users, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import StatsCard from '../components/StatsCard';
import { dashboardApi, logsApi } from '../api/client';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, logsRes] = await Promise.all([
        dashboardApi.getStats(),
        logsApi.list({ limit: 5, offset: 0 }),
      ]);
      setStats(statsRes.data);
      setLogs(Array.isArray(logsRes.data) ? logsRes.data : logsRes.data?.items || []);
    } catch (err) {
      toast.error('Kon dashboard gegevens niet laden');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  const isOperational = stats?.system_status === 'operational' || stats?.system_status === 'healthy';

  const levelColors = {
    error: 'text-red-400',
    warning: 'text-yellow-400',
    info: 'text-brand-400',
    debug: 'text-surface-400',
  };

  return (
    <div className="space-y-6">
      {/* System Status */}
      <div className="card flex items-center gap-3">
        {isOperational ? (
          <>
            <CheckCircle className="h-5 w-5 text-emerald-400" />
            <span className="text-sm font-medium text-emerald-400">Alle systemen operationeel</span>
            <span className="ml-auto h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50" />
          </>
        ) : (
          <>
            <XCircle className="h-5 w-5 text-red-400" />
            <span className="text-sm font-medium text-red-400">
              Systeemstatus: {stats?.system_status || 'onbekend'}
            </span>
            <span className="ml-auto h-2.5 w-2.5 rounded-full bg-red-400 shadow-lg shadow-red-400/50" />
          </>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatsCard
          icon={Globe}
          label="Totaal websites"
          value={stats?.website_count ?? 0}
        />
        <StatsCard
          icon={Clock}
          label="Wachtrij wachtend"
          value={stats?.queue_status?.pending ?? 0}
          trendColor={(stats?.queue_status?.pending ?? 0) > 0 ? 'text-yellow-400' : 'text-surface-400'}
        />
        <StatsCard
          icon={Activity}
          label="Wachtrij actief"
          value={stats?.queue_status?.active ?? 0}
          trendColor={(stats?.queue_status?.active ?? 0) > 0 ? 'text-brand-400' : 'text-surface-400'}
        />
        <StatsCard
          icon={AlertTriangle}
          label="Fouten"
          value={stats?.error_count ?? 0}
          trendColor={stats?.error_count > 0 ? 'text-red-400' : 'text-emerald-400'}
        />
        <StatsCard
          icon={Users}
          label="Actieve gebruikers"
          value={stats?.active_users ?? 0}
        />
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-white">Recente activiteit</h2>
        {logs.length === 0 ? (
          <p className="text-sm text-surface-400">Geen recente activiteit</p>
        ) : (
          <div className="space-y-3">
            {logs.map((log, idx) => (
              <div
                key={log.id || idx}
                className="flex items-start gap-3 rounded-lg bg-surface-900/50 p-3"
              >
                <span
                  className={`mt-0.5 inline-block h-2 w-2 flex-shrink-0 rounded-full ${
                    log.level === 'error'
                      ? 'bg-red-400'
                      : log.level === 'warning'
                      ? 'bg-yellow-400'
                      : log.level === 'info'
                      ? 'bg-brand-400'
                      : 'bg-surface-500'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-surface-200">{log.message}</p>
                  <div className="mt-1 flex items-center gap-3 text-xs text-surface-500">
                    <span className={levelColors[log.level] || 'text-surface-400'}>
                      {log.level?.toUpperCase()}
                    </span>
                    {log.source && <span>{log.source}</span>}
                    {log.created_at && (
                      <span>
                        {new Date(log.created_at).toLocaleString('nl-NL', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
