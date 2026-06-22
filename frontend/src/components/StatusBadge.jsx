const statusConfig = {
  pending: {
    bg: 'bg-yellow-400/10',
    text: 'text-yellow-400',
    dot: 'bg-yellow-400',
    pulse: false,
  },
  active: {
    bg: 'bg-emerald-400/10',
    text: 'text-emerald-400',
    dot: 'bg-emerald-400',
    pulse: false,
  },
  deployed: {
    bg: 'bg-emerald-400/10',
    text: 'text-emerald-400',
    dot: 'bg-emerald-400',
    pulse: false,
  },
  success: {
    bg: 'bg-emerald-400/10',
    text: 'text-emerald-400',
    dot: 'bg-emerald-400',
    pulse: false,
  },
  verified: {
    bg: 'bg-emerald-400/10',
    text: 'text-emerald-400',
    dot: 'bg-emerald-400',
    pulse: false,
  },
  failed: {
    bg: 'bg-red-400/10',
    text: 'text-red-400',
    dot: 'bg-red-400',
    pulse: false,
  },
  error: {
    bg: 'bg-red-400/10',
    text: 'text-red-400',
    dot: 'bg-red-400',
    pulse: false,
  },
  generating: {
    bg: 'bg-brand-400/10',
    text: 'text-brand-400',
    dot: 'bg-brand-400',
    pulse: true,
  },
  deploying: {
    bg: 'bg-brand-400/10',
    text: 'text-brand-400',
    dot: 'bg-brand-400',
    pulse: true,
  },
  inactive: {
    bg: 'bg-surface-400/10',
    text: 'text-surface-400',
    dot: 'bg-surface-400',
    pulse: false,
  },
  draft: {
    bg: 'bg-surface-400/10',
    text: 'text-surface-400',
    dot: 'bg-surface-400',
    pulse: false,
  },
  unknown: {
    bg: 'bg-surface-400/10',
    text: 'text-surface-400',
    dot: 'bg-surface-400',
    pulse: false,
  },
};

export default function StatusBadge({ status }) {
  const key = (status || 'unknown').toLowerCase();
  const config = statusConfig[key] || statusConfig.unknown;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.bg} ${config.text}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${config.dot} ${
          config.pulse ? 'animate-pulse-slow' : ''
        }`}
      />
      {status || 'Onbekend'}
    </span>
  );
}
