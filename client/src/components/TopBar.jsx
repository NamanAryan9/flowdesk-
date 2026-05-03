import { useAuth } from '../context/AuthContext';

export default function TopBar() {
  const { user } = useAuth();
  
  return (
    <header className="h-16 fixed top-0 right-0 left-64 border-b border-slate-200 dark:border-slate-800 z-10 bg-white dark:bg-slate-900 flex items-center justify-between px-8 transition-colors duration-150">
      <div className="flex-1 flex items-center">
        <div className="relative w-64">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
          <input className="w-full pl-10 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded font-body-base text-body-base focus:outline-none focus:border-slate-400 focus:ring-0 transition-colors" placeholder="Search..." type="text"/>
        </div>
      </div>
      <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
        <button className="hover:text-slate-900 dark:hover:text-slate-50 transition-colors duration-150">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <div className="w-px h-6 bg-slate-200 mx-2"></div>
        <div className="flex items-center gap-2">
           <span className="font-medium text-sm">{user?.name}</span>
           <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 font-label-sm text-label-sm">
             {user?.name?.charAt(0).toUpperCase()}
           </div>
        </div>
      </div>
    </header>
  );
}
