import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-surface-700 py-16">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-800">
        <Icon className="h-8 w-8 text-surface-500" />
      </div>
      <h3 className="mt-4 text-sm font-medium text-surface-300">{title}</h3>
      {message && <p className="mt-1 text-sm text-surface-500">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
