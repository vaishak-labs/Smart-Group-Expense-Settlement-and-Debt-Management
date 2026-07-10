import React, { useEffect, useState, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { groupService, userService } from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Users, TrendingUp, Database, Trash2, Plus, Wallet, Layers3, MailPlus, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [groups, setGroups] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [newGroupName, setNewGroupName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isLoadingSample, setIsLoadingSample] = useState(false);
  const [isLoadingGroups, setIsLoadingGroups] = useState(true);
  const [isLoadingInvitations, setIsLoadingInvitations] = useState(true);
  const { user, logout } = useContext(AuthContext);

  const fetchGroups = useCallback(async () => {
    try {
      setIsLoadingGroups(true);
      const res = await groupService.getUserGroups();
      setGroups(res.data.data);
    } catch (error) {
      console.error('Failed to fetch groups', error);
      toast.error('Failed to load your groups');
    } finally {
      setIsLoadingGroups(false);
    }
  }, []);

  const fetchInvitations = useCallback(async () => {
    try {
      setIsLoadingInvitations(true);
      const res = await groupService.getMyInvitations();
      setInvitations(res.data.data);
    } catch (error) {
      console.error('Failed to fetch invitations', error);
      toast.error('Failed to load your invitations');
    } finally {
      setIsLoadingInvitations(false);
    }
  }, []);

  useEffect(() => {
    const loadDashboard = async () => {
      await fetchGroups();
      await fetchInvitations();
    };

    loadDashboard();
  }, [fetchGroups, fetchInvitations]);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    try {
      await groupService.createGroup({ name: newGroupName.trim() });
      setNewGroupName('');
      setIsCreating(false);
      toast.success('Group created');
      await fetchGroups();
    } catch (error) {
      console.error('Failed to create group', error);
      toast.error(error.response?.data?.message || 'Failed to create group');
    }
  };

  const handleLoadSampleData = async () => {
    setIsLoadingSample(true);
    const toastId = toast.loading('Generating realistic sample data...');

    try {
      await userService.loadSampleData();
      await fetchGroups();
      toast.success('Sample data loaded successfully!', { id: toastId });
    } catch (error) {
      console.error('Failed to load sample data', error);
      toast.error('Failed to load sample data', { id: toastId });
    } finally {
      setIsLoadingSample(false);
    }
  };

  const handleInvitationResponse = async (groupId, action) => {
    try {
      await groupService.respondToInvitation(groupId, { action });
      toast.success(action === 'accept' ? 'Invitation accepted' : 'Invitation declined');
      await Promise.all([fetchGroups(), fetchInvitations()]);
    } catch (error) {
      console.error(`Failed to ${action} invitation`, error);
      toast.error(error.response?.data?.message || `Failed to ${action} invitation`);
    }
  };

  const handleDeleteGroup = async (e, groupId) => {
    e.preventDefault();
    e.stopPropagation();

    if (window.confirm('Are you sure you want to delete this group? All expenses will be lost.')) {
      try {
        await groupService.deleteGroup(groupId);
        toast.success('Group deleted');
        await fetchGroups();
      } catch (error) {
        console.error('Failed to delete group', error);
        toast.error(error.response?.data?.message || 'Failed to delete group');
      }
    }
  };

  return (
    <div className="app-shell min-h-screen px-4 py-5 sm:px-6">
      <nav className="panel mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-6">
        <div>
          <p className="section-title">Expense Command Center</p>
          <h1 className="text-2xl font-black text-slate-900">Smart Split</h1>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="hidden rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 md:block">
            Hello, {user?.name || 'there'}
          </span>
          <Link to="/analytics" className="btn-secondary !py-3 text-sm">
            <TrendingUp size={16} />
            Analytics
          </Link>
          <button onClick={logout} className="btn-secondary !rounded-full !p-3 text-slate-500 hover:text-red-500" title="Logout">
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <main className="mx-auto mt-6 flex max-w-6xl flex-col gap-6">
        <section className="grid gap-4 md:grid-cols-3">
          <div className="metric-card">
            <p className="section-title">Groups</p>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-3xl font-black text-slate-900">{groups.length}</p>
                <p className="mt-1 text-sm text-slate-500">Active shared spaces</p>
              </div>
              <Users className="text-[var(--color-accent)]" size={24} />
            </div>
          </div>
          <div className="metric-card">
            <p className="section-title">Sample Data</p>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-3xl font-black text-slate-900">{groups.length > 0 ? 'Ready' : 'Empty'}</p>
                <p className="mt-1 text-sm text-slate-500">Useful for demo and testing</p>
              </div>
              <Database className="text-[var(--color-warm)]" size={24} />
            </div>
          </div>
          <div className="metric-card">
            <p className="section-title">Access</p>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-3xl font-black text-slate-900">Private</p>
                <p className="mt-1 text-sm text-slate-500">Protected by your account session</p>
              </div>
              <Wallet className="text-slate-700" size={24} />
            </div>
          </div>
          <div className="metric-card md:col-span-3 xl:col-span-1">
            <p className="section-title">Invitations</p>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-3xl font-black text-slate-900">{invitations.length}</p>
                <p className="mt-1 text-sm text-slate-500">Pending group invites for your account</p>
              </div>
              <MailPlus className="text-[var(--color-accent)]" size={24} />
            </div>
          </div>
        </section>

        <section className="panel p-5 sm:p-6">
          <div className="mb-5">
            <p className="section-title">Collaboration</p>
            <h2 className="mt-2 text-2xl font-black text-slate-900">Pending invitations</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Accept an invitation to join a shared group and instantly view its expenses and settlements.
            </p>
          </div>

          {isLoadingInvitations ? (
            <div className="rounded-[24px] border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center text-slate-500">
              Loading invitations...
            </div>
          ) : invitations.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center text-slate-500">
              No pending invitations.
            </div>
          ) : (
            <div className="grid gap-4">
              {invitations.map((invite) => (
                <div key={invite.groupId} className="rounded-[24px] border border-slate-200 bg-white/85 p-5 shadow-sm">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{invite.groupName}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-500">
                        Invited by {invite.invitedBy?.name || invite.createdBy?.name || 'Group owner'}
                      </p>
                      {invite.groupDescription ? (
                        <p className="mt-1 text-sm leading-6 text-slate-500">{invite.groupDescription}</p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button type="button" onClick={() => handleInvitationResponse(invite.groupId, 'accept')} className="btn-primary">
                        <Check size={16} />
                        Accept
                      </button>
                      <button type="button" onClick={() => handleInvitationResponse(invite.groupId, 'reject')} className="btn-secondary">
                        <X size={16} />
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel p-5 sm:p-6">
          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <p className="section-title">Workspace</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">Your groups</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Create separate spaces for trips, rent, office meals, or any recurring shared expense flow.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={handleLoadSampleData} disabled={isLoadingSample} className="btn-secondary">
                <Database size={16} />
                {isLoadingSample ? 'Loading...' : 'Load Sample Data'}
              </button>
              <button onClick={() => setIsCreating(!isCreating)} disabled={isLoadingSample} className="btn-primary">
                <Plus size={16} />
                {isCreating ? 'Cancel' : 'New Group'}
              </button>
            </div>
          </div>

          {isCreating && (
            <form onSubmit={handleCreateGroup} className="mb-8 grid gap-3 rounded-[24px] border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-[1fr_auto]">
              <input
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="Enter group name (e.g. Miami Trip)"
                className="field"
                autoFocus
                required
              />
              <button type="submit" className="btn-primary">
                Create
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {isLoadingGroups && (
              <div className="col-span-full rounded-[24px] border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center text-slate-500">
                Loading your groups...
              </div>
            )}

            {!isLoadingGroups && groups.length === 0 && !isCreating && (
              <div className="col-span-full rounded-[24px] border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
                <Layers3 className="mx-auto mb-4 text-slate-400" size={34} />
                <h3 className="text-xl font-bold text-slate-900">No groups yet</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  Start with one group and you immediately get a cleaner place to record expenses and review settlements.
                </p>
              </div>
            )}

            {groups.map((group) => (
              <div key={group._id} className="group relative overflow-hidden rounded-[24px] border border-slate-200 bg-white/85 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <Link to={`/group/${group._id}`} className="block h-full">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-[var(--color-accent)] transition group-hover:scale-110">
                    <Users size={24} />
                  </div>
                  <h3 className="pr-12 text-xl font-bold text-slate-900">{group.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Open expenses, recent activity, and settlement recommendations.
                  </p>
                </Link>
                <button
                  onClick={(e) => handleDeleteGroup(e, group._id)}
                  className="absolute right-4 top-4 z-10 rounded-full p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                  title="Delete Group"
                  type="button"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
