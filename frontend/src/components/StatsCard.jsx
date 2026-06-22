export default function StatsCard({ icon: Icon, label, value, trend, trendColor = 'text-surface-400' }) {
  return (
    <div className="card flex items-start gap-4">
      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-brand-600/10">
        <Icon className="h-6 w-6 text-brand-400" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-surface-400">{label}</p>
        <p className="mt-1 text-2xl font-bold text-white">{value}</p>
        {trend !== undefined && (
          <p className={`mt-1 text-xs ${trendColor}`}>{trend}</p>
        )}
      </div>
    </div>
  );
}
