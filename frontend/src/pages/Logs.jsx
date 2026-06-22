import { useState, useEffect, useCallback, useRef } from 'react';
import { ScrollText, Filter, ArrowDownToLine, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';
import { logsApi } from '../api/client';

const LEVELS = ['', 'error', 'warning', 'info', 'debug'];
const LIMIT = 50;

const levelColors = {
  error: 'text-red-400 bg-red-400/10',
  warning: 'text-yellow-400 bg-yellow-400/10',
  info: 'text-brand-400 bg-brand-400/10',
  debug: 'text-surface-400 bg-surface-400/10',
};

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [autoScroll, setAutoScroll] = useState(false);
  const [filters, setFilters] = useState({ level: '', source: '' });
  const tableEndRef = useRef(null);

  const fetchLogs = useCallback(async () => {
    try {
      const params = {
        limit: LIMIT,
        offset: (page - 1) * LIMIT,
      };
      if (filters.level) params.level = filters.level;
      if (filters.source) params.source = filters.source;

      const res = await logsApi.list(params);
      const data = res.data;
      if (Array.isArray(data)) {
        setLogs(data);
        setTotal(data.length >= LIMIT ? page * LIMIT + 1 : (page - 1) * LIMIT + data.length);
      } else {
        setLogs(data?.items || []);
        setTotal(data?.total || data?.items?.length || 0);
      }
    } catch {
      toast.error('Kon logs niet laden');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    setLoading(true);
    fetchLogs();
  }, [fetchLogs]);

  useEffect(() => {
    if (autoScroll && tableEndRef.current) {
      tableEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Logs</h2>
          <p className="text-sm text-surface-400">{total} logregels</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`btn-secondary text-xs ${autoScroll ? 'border-brand-500 text-brand-400' : ''}`}
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
            Auto-scroll
          </button>
          <button
            onClick={() => {
              setLoading(true);
              fetchLogs();
            }}
            className="btn-secondary text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Vernieuwen
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-3">
          <Filter className="h-4 w-4 text-surface-400" />
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div>
              <label className="sr-only">Niveau</label>
              <select
                className="input py-1.5 text-xs"
                value={filters.level}
                onChange={(e) => handleFilterChange('level', e.target.value)}
              >
                <option value="">Alle niveaus</option>
                {LEVELS.filter(Boolean).map((l) => (
                  <option key={l} value={l}>
                    {l.charAt(0).toUpperCase() + l.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="sr-only">Bron</label>
              <input
                className="input py-1.5 text-xs"
                placeholder="Filter op bron..."
                value={filters.source}
                onChange={(e) => handleFilterChange('source', e.target.value)}
              />
            </div>
            {(filters.level || filters.source) && (
              <button
                onClick={() => {
                  setFilters({ level: '', source: '' });
                  setPage(1);
                }}
                className="text-xs text-surface-400 transition-colors hover:text-white"
              >
                Filters wissen
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Logs Table */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      ) : logs.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="Geen logs gevonden"
          message="Pas de filters aan of wacht op nieuwe logberichten"
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-surface-700/50 bg-surface-800/50">
          <div className="max-h-[600px] overflow-y-auto">
            <table className="w-full">
              <thead className="sticky top-0 z-10 bg-surface-800">
                <tr className="border-b border-surface-700/50">
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-surface-400" style={{ width: '160px' }}>
                    Tijdstip
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-surface-400" style={{ width: '90px' }}>
                    Niveau
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-surface-400" style={{ width: '140px' }}>
                    Bron
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-surface-400">
                    Bericht
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-700/30">
                {logs.map((log, idx) => {
                  const levelStyle = levelColors[log.level] || levelColors.debug;
                  return (
                    <tr key={log.id || idx} className="transition-colors hover:bg-surface-700/20">
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-surface-400">
                        {log.created_at
                          ? new Date(log.created_at).toLocaleString('nl-NL', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })
                          : '-'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5">
                        <span
                          className={`inline-block rounded px-2 py-0.5 text-xs font-medium uppercase ${levelStyle}`}
                        >
                          {log.level}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-xs text-surface-300">
                        {log.source || '-'}
                      </td>
                      <td className="px-4 py-2.5 text-sm text-surface-200">
                        {log.message}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div ref={tableEndRef} />
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-surface-700/50 px-4 py-3">
              <span className="text-xs text-surface-400">
                Pagina {page} van {totalPages}
              </span>
              <div className="flex gap-1">
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 7) {
                    pageNum = i + 1;
                  } else if (page <= 4) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 3) {
                    pageNum = totalPages - 6 + i;
                  } else {
                    pageNum = page - 3 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`min-w-[32px] rounded-lg px-2 py-1 text-xs transition-colors ${
                        pageNum === page
                          ? 'bg-brand-600 text-white'
                          : 'text-surface-400 hover:bg-surface-700 hover:text-white'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
