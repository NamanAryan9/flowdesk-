import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: 'dashboard' },
    { name: 'Projects', path: '/projects', icon: 'folder_open' },
  ];

  return (
    <nav className="w-64 h-screen fixed left-0 top-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col py-6 z-20">
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center font-bold">F</div>
        <div>
          <div className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Flowdesk</div>
          <div className="font-label-sm text-label-sm text-slate-500">Professional Workspace</div>
        </div>
      </div>
      
      <div className="flex-1 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2 font-inter antialiased text-sm font-medium transition-all duration-150 ease-in-out active:scale-[0.98] ${
                isActive
                  ? 'bg-slate-200/50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-50 border-l-2 border-slate-900 dark:border-slate-50'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-50'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span> {item.name}
            </Link>
          );
        })}
      </div>
      
      <div className="px-2 mt-auto pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2 text-slate-500 dark:text-slate-400 font-inter antialiased text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-slate-50 transition-all duration-150 ease-in-out active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span> Logout
        </button>
      </div>
    </nav>
  );
}
