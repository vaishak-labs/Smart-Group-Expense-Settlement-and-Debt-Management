import React, { useState, useEffect, useCallback, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, HandCoins, ReceiptText, MailPlus, Users } from 'lucide-react';
import { expenseService, settlementService, groupService } from '../services/api';
import ExpenseCard from '../components/ExpenseCard';
import ExpenseForm from '../components/ExpenseForm';
import SettlementList from '../components/SettlementList';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';

const GroupView = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('expenses');
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [group, setGroup] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [isInviting, setIsInviting] = useState(false);
  const [deletingExpenseId, setDeletingExpenseId] = useState('');
  const isCreator = group?.createdBy?._id === user?._id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [groupRes, expRes, setRes] = await Promise.all([
        groupService.getGroupDetails(groupId),
        expenseService.getGroupExpenses(groupId),
        settlementService.getGroupSettlements(groupId),
      ]);
      setGroup(groupRes.data.data);
      setExpenses(expRes.data.data);
      setSettlements(setRes.data.data);
    } catch (error) {
      console.error('Error fetching group data', error);
      if (error.response?.status === 404 || error.response?.status === 403) {
        toast.error('Group not found or deleted.');
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  }, [groupId, navigate]);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) {
      return;
    }

    try {
      setIsInviting(true);
      const res = await groupService.inviteToGroup(groupId, { email: inviteEmail.trim() });
      setGroup(res.data.data);
      setInviteEmail('');
      toast.success('Invitation sent');
    } catch (error) {
      console.error('Failed to invite user', error);
      toast.error(error.response?.data?.message || 'Failed to invite user');
    } finally {
      setIsInviting(false);
    }
  };

  const handleDeleteExpense = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"? This cannot be undone.`)) {
      return;
    }

    try {
      setDeletingExpenseId(expense._id);
      await expenseService.deleteExpense(expense._id);
      toast.success('Expense deleted');
      await fetchData();
    } catch (error) {
      console.error('Failed to delete expense', error);
      toast.error(error.response?.data?.message || 'Failed to delete expense');
    } finally {
      setDeletingExpenseId('');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      await fetchData();
    };

    loadData();
  }, [fetchData]);

  return (
    <div className="app-shell min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <Link to="/dashboard" className="mb-6 inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800">
          <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
        </Link>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="metric-card">
            <p className="section-title">Expenses</p>
            <p className="mt-3 text-3xl font-black text-slate-900">{expenses.length}</p>
            <p className="mt-1 text-sm text-slate-500">Recorded items in this group</p>
          </div>
          <div className="metric-card">
            <p className="section-title">Settlements</p>
            <p className="mt-3 text-3xl font-black text-slate-900">{settlements.length}</p>
            <p className="mt-1 text-sm text-slate-500">Suggested transfers to settle balances</p>
          </div>
          <div className="metric-card">
            <p className="section-title">Members</p>
            <p className="mt-3 text-3xl font-black text-slate-900">{group?.members?.length || 0}</p>
            <p className="mt-1 text-sm text-slate-500">People currently sharing this group</p>
          </div>
        </div>

        <div className="panel mt-4 overflow-hidden">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-900 px-6 py-6 text-white sm:flex-row sm:items-center">
            <div>
              <p className="section-title !text-slate-300">Group Workspace</p>
              <h1 className="mt-2 text-3xl font-black">{group?.name || 'Group Details'}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                Review what has been added so far, then add new spending or check the optimized settlement flow.
              </p>
            </div>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary shrink-0">
              {showForm ? 'Cancel' : '+ Add Expense'}
            </button>
          </div>

          <div className="flex border-b border-slate-200 bg-white">
            <button
              onClick={() => setActiveTab('expenses')}
              className={`flex flex-1 items-center justify-center gap-2 py-4 text-center text-sm font-semibold transition ${activeTab === 'expenses' ? 'border-b-2 border-[var(--color-accent)] text-[var(--color-accent)]' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <ReceiptText size={16} />
              Expenses
            </button>
            <button
              onClick={() => setActiveTab('settlements')}
              className={`flex flex-1 items-center justify-center gap-2 py-4 text-center text-sm font-semibold transition ${activeTab === 'settlements' ? 'border-b-2 border-[var(--color-accent)] text-[var(--color-accent)]' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <HandCoins size={16} />
              Settlements
            </button>
          </div>

          <div className="p-6">
            <div className="mb-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-[24px] border border-slate-200 bg-white/75 p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-50 text-[var(--color-accent)]">
                    <Users size={18} />
                  </div>
                  <div>
                    <p className="section-title">Members</p>
                    <h3 className="text-lg font-bold text-slate-900">People in this group</h3>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  {group?.members?.map((member) => (
                    <span key={member._id} className="rounded-full bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
                      {member.name} ({member.email})
                    </span>
                  ))}
                  {(!group?.members || group.members.length === 0) && (
                    <span className="text-sm text-slate-500">No members found.</span>
                  )}
                </div>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-white/75 p-5">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-50 text-[var(--color-warm)]">
                    <MailPlus size={18} />
                  </div>
                  <div>
                    <p className="section-title">Sharing</p>
                    <h3 className="text-lg font-bold text-slate-900">Invite a registered user</h3>
                  </div>
                </div>

                {isCreator ? (
                  <form onSubmit={handleInvite} className="flex flex-col gap-3">
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="field"
                      placeholder="member@example.com"
                      required
                    />
                    <button type="submit" disabled={isInviting} className="btn-primary">
                      <MailPlus size={16} />
                      {isInviting ? 'Sending...' : 'Send Invitation'}
                    </button>
                  </form>
                ) : (
                  <p className="text-sm leading-6 text-slate-500">
                    Only the group creator can invite new collaborators.
                  </p>
                )}

                {group?.pendingInvites?.length ? (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Pending invites</p>
                    <div className="flex flex-wrap gap-2">
                      {group.pendingInvites.map((invite) => (
                        <span key={invite.email} className="rounded-full bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
                          {invite.email}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {showForm && (
              <div className="mb-8 rounded-[24px] border border-slate-200 bg-slate-50/80 p-4">
                <ExpenseForm
                  groupId={groupId}
                  onSuccess={() => {
                    setShowForm(false);
                    fetchData();
                  }}
                />
              </div>
            )}

            {loading ? (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center text-slate-500">
                Loading group details...
              </div>
            ) : activeTab === 'expenses' ? (
              <div className="space-y-4">
                {expenses.length === 0 ? (
                  <div className="rounded-[24px] border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center">
                    <h3 className="text-xl font-bold text-slate-900">No expenses yet</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Add the first expense to start tracking who paid and what needs to be settled.
                    </p>
                  </div>
                ) : (
                  expenses.map((exp) => (
                    <ExpenseCard
                      key={exp._id}
                      expense={exp}
                      canDelete={isCreator || exp.paidBy?._id === user?._id}
                      isDeleting={deletingExpenseId === exp._id}
                      onDelete={handleDeleteExpense}
                    />
                  ))
                )}
              </div>
            ) : (
              <SettlementList 
                settlements={settlements} 
                groupId={groupId} 
                currentUser={user} 
                onSettled={fetchData} 
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupView;
