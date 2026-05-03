import { useState, useEffect } from 'react';

export default function TaskModal({ isOpen, onClose, onSubmit, members, initialData }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignee_id: '',
    due_date: '',
    priority: 'medium',
    status: 'todo'
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        assignee_id: initialData.assignee_id || '',
        due_date: initialData.due_date ? initialData.due_date.split('T')[0] : '',
        priority: initialData.priority || 'medium',
        status: initialData.status || 'todo'
      });
    } else {
      setFormData({ title: '', description: '', assignee_id: '', due_date: '', priority: 'medium', status: 'todo' });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-surface-tint/50 backdrop-blur-[2px] z-40 flex items-center justify-center p-md">
      <div aria-labelledby="modal-title" aria-modal="true" className="bg-surface-container-lowest w-full max-w-[600px] rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-outline-variant flex flex-col z-50 overflow-hidden" role="dialog">
        <div className="flex items-center justify-between px-lg py-md border-b border-outline-variant">
          <div>
            <h2 className="font-h2 text-h2 text-on-surface" id="modal-title">{initialData ? 'Edit Task' : 'Create Task'}</h2>
            <p className="font-body-base text-body-base text-on-surface-variant mt-xs">Add or edit an item in your workspace.</p>
          </div>
          <button onClick={onClose} aria-label="Close modal" className="p-xs text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-DEFAULT transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-lg overflow-y-auto max-h-[716px]">
          <form id="task-form" className="space-y-lg" onSubmit={handleSubmit}>
            <div>
              <label className="block font-label-sm text-label-sm text-on-surface-variant mb-sm" htmlFor="task-title">Task Title</label>
              <input required className="w-full bg-surface-container-lowest border border-outline-variant rounded-DEFAULT px-md py-sm font-body-base text-body-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-outline-variant" id="task-title" name="task-title" placeholder="e.g., Update documentation" type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>

            <div>
              <label className="block font-label-sm text-label-sm text-on-surface-variant mb-sm" htmlFor="task-desc">Description</label>
              <textarea className="w-full bg-surface-container-lowest border border-outline-variant rounded-DEFAULT px-md py-sm font-body-base text-body-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-outline-variant resize-y" id="task-desc" name="task-desc" placeholder="Provide details about this task..." rows="4" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-sm" htmlFor="task-assignee">Assignee</label>
                <div className="relative">
                  <select className="w-full appearance-none bg-surface-container-lowest border border-outline-variant rounded-DEFAULT px-md py-sm pr-10 font-body-base text-body-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" id="task-assignee" value={formData.assignee_id} onChange={e => setFormData({...formData, assignee_id: e.target.value})}>
                    <option value="">Unassigned</option>
                    {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
                </div>
              </div>

              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-sm" htmlFor="task-date">Due Date</label>
                <div className="relative">
                  <input className="w-full appearance-none bg-surface-container-lowest border border-outline-variant rounded-DEFAULT px-md py-sm pr-10 font-body-base text-body-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all [&::-webkit-calendar-picker-indicator]:opacity-0" id="task-date" type="date" value={formData.due_date} onChange={e => setFormData({...formData, due_date: e.target.value})} />
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">calendar_today</span>
                </div>
              </div>

              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-sm" htmlFor="task-priority">Priority</label>
                <div className="relative">
                  <select className="w-full appearance-none bg-surface-container-lowest border border-outline-variant rounded-DEFAULT px-md py-sm pr-10 font-body-base text-body-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" id="task-priority" value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
                </div>
              </div>

              <div>
                <label className="block font-label-sm text-label-sm text-on-surface-variant mb-sm" htmlFor="task-status">Status</label>
                <div className="relative">
                  <select className="w-full appearance-none bg-surface-container-lowest border border-outline-variant rounded-DEFAULT px-md py-sm pr-10 font-body-base text-body-base text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" id="task-status" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none">expand_more</span>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="px-lg py-md border-t border-outline-variant bg-surface-container-lowest flex justify-end gap-sm">
          <button onClick={onClose} className="px-lg py-sm font-label-sm text-label-sm text-on-surface bg-transparent border border-outline-variant rounded-DEFAULT hover:bg-surface-container-low transition-colors duration-150 ease-in-out active:scale-[0.98]" type="button">
            Cancel
          </button>
          <button form="task-form" className="px-lg py-sm font-label-sm text-label-sm text-on-primary bg-primary rounded-DEFAULT hover:bg-primary/90 transition-colors duration-150 ease-in-out active:scale-[0.98]" type="submit">
            {initialData ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </div>
  );
}
