import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Globe,
  FileCode,
  Rocket,
  Users,
  Key,
  ScrollText,
  Zap,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { name: 'Websites', to: '/websites', icon: Globe },
  { name: 'Templates', to: '/templates', icon: FileCode },
  { name: 'Deployments', to: '/deployments', icon: Rocket },
  { name: 'Gebruikers', to: '/users', icon: Users },
  { name: 'API Keys', to: '/api-keys', icon: Key },
  { name: 'Logs', to: '/logs', icon: ScrollText },
];

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-surface-700/50 bg-surface-900/80 backdrop-blur-xl">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-surface-700/50 px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 shadow-lg shadow-brand-600/25">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <span className="text-lg font-bold text-white">Control Panel</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-brand-600/10 text-brand-400 shadow-sm'
                  : 'text-surface-400 hover:bg-surface-800 hover:text-surface-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon
                  className={`h-5 w-5 flex-shrink-0 transition-colors ${
                    isActive ? 'text-brand-400' : 'text-surface-500 group-hover:text-surface-300'
                  }`}
                />
                {item.name}
                {isActive && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-surface-700/50 px-4 py-3">
        <p className="text-xs text-surface-500">v1.0.0</p>
      </div>
    </aside>
  );
}
