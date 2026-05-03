import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { formatDistanceToNow } from 'date-fns';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  const { stats, activity } = data || { stats: {}, activity: [] };

  return (
    <div className="max-w-[1200px] mx-auto space-y-8">
      <div>
        <h1 className="font-h1 text-h1 text-on-background">Dashboard Overview</h1>
        <p className="font-body-base text-body-base text-on-surface-variant mt-1">Track your team's progress and recent activities.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-surface p-4 rounded border border-outline-variant flex flex-col">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Total Tasks</span>
          <div className="flex items-end justify-between mt-2">
            <span className="font-display text-display text-on-background">{stats?.total_tasks || 0}</span>
          </div>
        </div>
        <div className="bg-surface p-4 rounded border border-outline-variant flex flex-col">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">In Progress</span>
          <div className="flex items-end justify-between mt-2">
            <span className="font-display text-display text-on-background">{stats?.in_progress || 0}</span>
          </div>
        </div>
        <div className="bg-surface p-4 rounded border border-outline-variant flex flex-col">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Completed</span>
          <div className="flex items-end justify-between mt-2">
            <span className="font-display text-display text-on-background">{stats?.done || 0}</span>
          </div>
        </div>
        <div className="bg-surface p-4 rounded border border-outline-variant flex flex-col">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Overdue</span>
          <div className="flex items-end justify-between mt-2">
            <span className="font-display text-display text-error">{stats?.overdue || 0}</span>
            <span className="text-sm text-error flex items-center"><span className="material-symbols-outlined text-[16px]">warning</span> Action needed</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-h2 text-h2 text-on-background">Active Projects</h2>
            <Link to="/projects" className="font-label-sm text-label-sm text-secondary hover:text-secondary-container transition-colors">View All</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* The projects will actually come from /projects endpoint, but for now let's just make a New Project button, wait, the spec says "Project cards show name... + New Project card". 
                I need to fetch projects too. Let's do that in a separate useEffect or just fetch here. */}
            <ProjectsList />
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-h2 text-h2 text-on-background">Recent Activity</h2>
          <div className="bg-surface rounded border border-outline-variant p-4">
            <div className="space-y-6">
              {activity.length === 0 && <div className="text-on-surface-variant text-sm">No recent activity.</div>}
              {activity.map(act => (
                <div key={act.id} className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 font-label-sm text-label-sm">
                     <span className="material-symbols-outlined text-[16px]">{act.status === 'done' ? 'check' : 'edit'}</span>
                  </div>
                  <div>
                    <p className="font-body-base text-body-base text-on-background">
                      <span className="font-medium">Task '{act.title}'</span> updated to {act.status.replace('_', ' ')}
                    </p>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {formatDistanceToNow(new Date(act.created_at), { addSuffix: true })} • {act.project_name}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProjectsList() {
  const [projects, setProjects] = useState([]);
  
  useEffect(() => {
    api.get('/projects').then(res => setProjects(res.data)).catch(console.error);
  }, []);

  return (
    <>
      {projects.map(project => {
         const progress = project.total_tasks > 0 ? Math.round((project.done_tasks / project.total_tasks) * 100) : 0;
         return (
           <Link key={project.id} to={`/projects/${project.id}`} className="bg-surface rounded border border-outline-variant p-5 hover:shadow-sm transition-shadow duration-150 cursor-pointer flex flex-col block text-inherit">
             <div className="flex justify-between items-start mb-4">
               <div className="w-10 h-10 rounded bg-surface-container flex items-center justify-center text-primary">
                 <span className="material-symbols-outlined">folder</span>
               </div>
             </div>
             <h3 className="font-body-large text-body-large font-medium text-on-background mb-1">{project.name}</h3>
             <p className="font-body-base text-body-base text-on-surface-variant mb-4 line-clamp-2">{project.description}</p>
             <div className="mt-auto pt-4 border-t border-outline-variant/50">
               <div className="flex justify-between text-sm mb-1">
                 <span className="text-on-surface-variant">Progress</span>
                 <span className="font-medium text-on-background">{progress}%</span>
               </div>
               <div className="w-full bg-surface-container rounded h-1.5">
                 <div className="bg-primary h-1.5 rounded" style={{ width: `${progress}%` }}></div>
               </div>
             </div>
           </Link>
         );
      })}
      
      <Link to="/projects/new" className="bg-surface rounded border border-outline-variant p-5 flex items-center justify-center border-dashed cursor-pointer hover:bg-surface-container-lowest transition-colors text-inherit">
        <div className="text-center">
          <div className="w-10 h-10 rounded-full bg-surface-container mx-auto flex items-center justify-center text-on-surface-variant mb-2">
            <span className="material-symbols-outlined">add</span>
          </div>
          <span className="font-body-base text-body-base text-on-surface-variant font-medium">New Project</span>
        </div>
      </Link>
    </>
  );
}
