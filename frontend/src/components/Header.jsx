import { useLocation } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import useAuthStore from '../store/auth';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/websites': 'Websites',
  '/templates': 'Templates',
  '/deployments': 'Deployments',
  '/users': 'Gebruikers',
  '/api-keys': 'API Keys',
  '/logs': 'Logs',
};

export default function Header() {
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const title = pageTitles[location.pathname] || 'Control Panel';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-surface-700/50 bg-surface-900/80 px-6 backdrop-blur-xl">
      <h1 className="text-xl font-semibold text-white">{title}</h1>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 rounded-lg bg-surface-800/50 px-3 py-1.5">
          <User className="h-4 w-4 text-surface-400" />
          <span className="text-sm text-surface-300">{user?.email || 'Gebruiker'}</span>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm text-surface-400 transition-colors hover:bg-surface-800 hover:text-red-400"
          title="Uitloggen"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Uitloggen</span>
        </button>
      </div>
    </header>
  );
}
