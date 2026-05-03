import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Team() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const projRes = await api.get(`/projects/${id}`);
      setProject(projRes.data);
      const memRes = await api.get(`/projects/${id}/members`);
      setMembers(memRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    setInviteLoading(true);
    try {
      await api.post(`/projects/${id}/members`, { email: inviteEmail });
      setInviteEmail('');
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Error inviting user');
    } finally {
      setInviteLoading(false);
    }
  };

  const handleRemove = async (userId) => {
    if (!confirm('Remove member?')) return;
    try {
      await api.delete(`/projects/${id}/members/${userId}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Error removing user');
    }
  };

  const handleRoleChange = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'member' : 'admin';
    if (!confirm(`Change role to ${newRole}?`)) return;
    try {
      await api.patch(`/projects/${id}/members/${userId}`, { role: newRole });
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Error changing role');
    }
  };

  if (loading) return <div>Loading team...</div>;
  if (!project) return <div>Project not found.</div>;

  const isAdmin = project.userRole === 'admin';

  return (
    <div className="max-w-[max-content-width] mx-auto w-full">
      <div className="flex items-end justify-between mb-lg">
        <div>
          <div className="flex items-center gap-sm mb-xs text-on-surface-variant text-label-sm font-label-sm">
            <Link to="/projects" className="hover:underline">Projects</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <Link to={`/projects/${id}`} className="hover:underline">{project.name}</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span>Team</span>
          </div>
          <h1 className="font-display text-display text-on-background">Team</h1>
          <p className="font-body-large text-body-large text-on-surface-variant mt-2">Manage workspace members, assign roles, and review access logs.</p>
        </div>
      </div>

      {isAdmin && (
        <form onSubmit={handleInvite} className="mb-8 flex gap-4 p-4 bg-surface rounded border border-outline-variant">
          <input 
            type="email" 
            placeholder="User email to invite..." 
            className="flex-1 bg-surface-container-low border border-outline-variant rounded px-4 py-2 font-body-base text-on-surface focus:border-primary focus:ring-1 focus:ring-primary"
            value={inviteEmail} 
            onChange={e => setInviteEmail(e.target.value)}
            required
          />
          <button disabled={inviteLoading} type="submit" className="h-10 px-4 bg-primary text-on-primary font-label-sm text-label-sm rounded flex items-center gap-2 hover:opacity-90 disabled:opacity-50">
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            Invite Member
          </button>
        </form>
      )}

      <div className="bg-surface-container-lowest border border-outline-variant rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant bg-surface-container-low">
              <th className="py-3 px-6 font-label-caps text-label-caps text-on-surface-variant w-[40%]">Name</th>
              <th className="py-3 px-6 font-label-caps text-label-caps text-on-surface-variant w-[20%]">Role</th>
              <th className="py-3 px-6 font-label-caps text-label-caps text-on-surface-variant w-[15%] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {members.map(member => (
              <tr key={member.user_id} className="hover:bg-surface-container-low/50 transition-colors duration-150 group">
                <td className="py-4 px-6">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-surface-variant overflow-hidden flex items-center justify-center flex-shrink-0 font-bold text-on-surface">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-body-base text-body-base font-medium text-on-surface">{member.name} {member.user_id === user.id ? '(You)' : ''}</div>
                      <div className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">{member.email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <span className={`inline-flex items-center px-2 py-1 rounded-DEFAULT font-label-caps text-[10px] ${member.role === 'admin' ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-high text-on-surface'}`}>
                    {member.role === 'admin' ? 'Admin' : 'Member'}
                  </span>
                </td>
                <td className="py-4 px-6 text-right">
                  {isAdmin && member.user_id !== user.id && (
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                      <button title="Change Role" onClick={() => handleRoleChange(member.user_id, member.role)} className="w-8 h-8 rounded-DEFAULT border border-outline-variant text-on-surface-variant hover:border-outline hover:text-on-surface flex items-center justify-center transition-colors">
                        <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
                      </button>
                      <button title="Remove" onClick={() => handleRemove(member.user_id)} className="w-8 h-8 rounded-DEFAULT border border-outline-variant text-error hover:bg-error-container hover:border-error-container flex items-center justify-center transition-colors">
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
