import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/projects').then(res => setProjects(res.data)).catch(console.error);
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/projects', { name, description });
      navigate(`/projects/${res.data.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-h1 text-h1 text-on-background">Projects</h1>
          <p className="font-body-base text-body-base text-on-surface-variant mt-1">Manage your active projects.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-primary text-on-primary px-4 py-2 rounded flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px]">add</span> New Project
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(project => {
           const progress = project.total_tasks > 0 ? Math.round((project.done_tasks / project.total_tasks) * 100) : 0;
           return (
             <div key={project.id} onClick={() => navigate(`/projects/${project.id}`)} className="bg-surface rounded border border-outline-variant p-5 hover:shadow-sm transition-shadow duration-150 cursor-pointer flex flex-col block text-inherit">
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
             </div>
           );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-surface p-6 rounded-lg w-[400px]">
            <h2 className="text-xl font-bold mb-4">Create Project</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input required type="text" className="w-full border p-2 rounded" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea className="w-full border p-2 rounded" value={description} onChange={e => setDescription(e.target.value)} />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-on-primary rounded">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
