import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api/axios';
import TaskModal from '../components/TaskModal';

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const projRes = await api.get(`/projects/${id}`);
      setProject(projRes.data);
      
      const tasksRes = await api.get(`/projects/${id}/tasks`);
      setTasks(tasksRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    const { source, destination, draggableId } = result;
    if (source.droppableId === destination.droppableId) return;

    // Optimistic update
    const newStatus = destination.droppableId;
    setTasks(prev => prev.map(t => t.id.toString() === draggableId ? { ...t, status: newStatus } : t));

    try {
      await api.patch(`/tasks/${draggableId}`, { status: newStatus });
    } catch (err) {
      console.error(err);
      fetchData(); // Revert on failure
    }
  };

  const handleCreateOrUpdateTask = async (data) => {
    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask.id}`, data);
      } else {
        await api.post(`/projects/${id}/tasks`, data);
      }
      setIsModalOpen(false);
      setEditingTask(null);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm('Delete task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Error deleting task');
    }
  };

  if (loading) return <div>Loading project...</div>;
  if (!project) return <div>Project not found.</div>;

  const columns = [
    { id: 'todo', title: 'To Do', color: 'bg-outline', container: 'bg-surface-container-low' },
    { id: 'in_progress', title: 'In Progress', color: 'bg-secondary', container: 'bg-surface-container-low' },
    { id: 'done', title: 'Done', color: 'bg-outline-variant', container: 'bg-surface-container-lowest opacity-70' }
  ];

  const getTasksByStatus = (status) => tasks.filter(t => t.status === status);

  return (
    <div className="flex flex-col h-full -m-8">
      {/* Project Header */}
      <div className="px-xl py-lg shrink-0 border-b border-outline-variant bg-surface">
        <div className="max-w-[1200px] mx-auto flex items-end justify-between">
          <div>
            <div className="flex items-center gap-sm mb-xs text-on-surface-variant text-label-sm font-label-sm">
              <Link to="/projects" className="hover:underline">Projects</Link>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span>{project.name}</span>
            </div>
            <h1 className="font-display text-display text-on-surface mb-xs">{project.name}</h1>
            <p className="font-body-base text-body-base text-on-surface-variant">{project.description}</p>
          </div>
          <div className="flex items-center gap-md">
            <Link to={`/projects/${id}/team`} className="text-on-surface-variant hover:text-on-surface text-sm font-medium mr-4">Manage Team</Link>
            
            <div className="flex -space-x-2">
              {project.members.slice(0, 3).map(m => (
                <div key={m.id} title={m.name} className="w-8 h-8 rounded-full border-2 border-surface bg-primary-container text-on-primary-container flex items-center justify-center text-xs font-bold">
                  {m.name.charAt(0).toUpperCase()}
                </div>
              ))}
              {project.members.length > 3 && (
                <div className="w-8 h-8 rounded-full border-2 border-surface bg-surface-container-high flex items-center justify-center text-label-sm font-label-sm text-on-surface">
                  +{project.members.length - 3}
                </div>
              )}
            </div>
            <div className="h-6 w-px bg-outline-variant"></div>
            <button onClick={() => { setEditingTask(null); setIsModalOpen(true); }} className="bg-primary text-on-primary font-label-sm text-label-sm px-md py-[6px] rounded-DEFAULT hover:bg-inverse-surface transition-colors duration-150 flex items-center gap-xs">
              <span className="material-symbols-outlined text-[16px]">add</span> Add Task
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden bg-surface-bright p-xl">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-lg h-full max-w-[1200px] mx-auto items-start">
            {columns.map(col => (
              <Droppable key={col.id} droppableId={col.id}>
                {(provided) => (
                  <div ref={provided.innerRef} {...provided.droppableProps} className={`flex flex-col w-[320px] shrink-0 rounded-lg p-sm border border-outline-variant ${col.container}`}>
                    <div className="flex items-center justify-between px-sm py-xs mb-sm">
                      <div className="flex items-center gap-sm">
                        <span className={`w-2 h-2 rounded-full ${col.color}`}></span>
                        <h3 className={`font-h2 text-h2 text-on-surface ${col.id === 'done' ? 'line-through' : ''}`}>{col.title}</h3>
                        <span className="bg-surface-container-high text-on-surface font-label-sm text-label-sm px-2 py-xs rounded-full">
                          {getTasksByStatus(col.id).length}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-sm pr-xs min-h-[100px]">
                      {getTasksByStatus(col.id).map((task, index) => (
                        <Draggable key={task.id.toString()} draggableId={task.id.toString()} index={index}>
                          {(provided) => (
                            <div 
                              ref={provided.innerRef} 
                              {...provided.draggableProps} 
                              {...provided.dragHandleProps}
                              className={`p-md rounded-DEFAULT border border-outline-variant hover:shadow-[0_4px_12px_rgba(0,0,0,0.05)] transition-shadow duration-150 bg-surface ${col.id === 'done' ? 'bg-surface-container-low border-outline-variant/50' : ''}`}
                            >
                              <div className="flex items-start justify-between mb-sm">
                                <span className={`font-label-caps text-label-caps px-2 py-xs rounded-DEFAULT ${
                                  task.priority === 'high' ? 'bg-error text-on-error' : 
                                  task.priority === 'medium' ? 'bg-secondary text-on-secondary' : 
                                  'bg-surface-container-high text-on-surface opacity-70'
                                }`}>
                                  {task.priority} Priority
                                </span>
                                <div className="flex gap-1">
                                  <span className="text-on-surface-variant font-label-sm text-label-sm">FD-{task.id}</span>
                                </div>
                              </div>
                              <h4 className={`font-body-base text-body-base font-medium mb-xs line-clamp-2 ${col.id === 'done' ? 'text-on-surface-variant line-through' : 'text-on-surface'}`}>
                                {task.title}
                              </h4>
                              
                              <div className="flex items-center justify-between mt-md pt-sm border-t border-outline-variant/50">
                                {task.due_date && (
                                  <div className={`flex items-center gap-xs font-label-sm text-label-sm ${new Date(task.due_date) < new Date() && task.status !== 'done' ? 'text-error' : 'text-on-surface-variant'}`}>
                                    <span className="material-symbols-outlined text-[16px]">{col.id === 'done' ? 'check_circle' : (new Date(task.due_date) < new Date() ? 'warning' : 'calendar_today')}</span>
                                    <span>{new Date(task.due_date).toLocaleDateString()}</span>
                                  </div>
                                )}
                                <div className="flex items-center gap-2">
                                  <button onClick={() => { setEditingTask(task); setIsModalOpen(true); }} className="text-xs text-secondary hover:underline">Edit</button>
                                  {project.userRole === 'admin' && (
                                    <button onClick={() => handleDeleteTask(task.id)} className="text-xs text-error hover:underline">Del</button>
                                  )}
                                  {task.assignee_name && (
                                    <div title={task.assignee_name} className="w-6 h-6 rounded-full bg-surface-container text-on-surface-variant flex items-center justify-center text-[10px] font-bold">
                                      {task.assignee_name.charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      </div>

      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => { setIsModalOpen(false); setEditingTask(null); }}
        onSubmit={handleCreateOrUpdateTask}
        members={project.members}
        initialData={editingTask}
      />
    </div>
  );
}
