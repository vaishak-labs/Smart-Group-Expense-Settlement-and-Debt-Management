import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { analyticsService } from '../services/api';
import { formatCurrency } from '../utils/format';

const COLORS = ['#0f766e', '#14b8a6', '#f59e0b', '#ef4444', '#6366f1', '#ec4899'];

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await analyticsService.getSummary();
        setData(res.data.data);
      } catch (error) {
        console.error('Failed to fetch analytics', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return <div className="app-shell flex min-h-screen items-center justify-center px-6 text-slate-500">Loading analytics...</div>;
  }

  return (
    <div className="app-shell min-h-screen px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link to="/dashboard" className="mb-6 inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800">
          <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
        </Link>

        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-[var(--color-accent)]">
            <TrendingUp size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900">Your Analytics</h1>
            <p className="text-slate-500">Overview of your spending across all groups.</p>
          </div>
        </div>

        <div className="panel mb-8 flex flex-col items-center justify-center px-6 py-10 text-center">
          <p className="section-title mb-2">Total Amount Spent</p>
          <h2 className="text-5xl font-black text-slate-900">{formatCurrency(data?.totalSpending)}</h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="panel p-6">
            <h3 className="mb-6 text-lg font-bold text-slate-800">Monthly Spending</h3>
            <div className="h-[300px] w-full">
              {data?.monthlySpending?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthlySpending}>
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => formatCurrency(val)} />
                    <Tooltip
                      cursor={{ fill: '#ecfeff' }}
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(15,23,42,0.12)' }}
                    />
                    <Bar dataKey="amount" fill="#0f766e" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">No monthly data available.</div>
              )}
            </div>
          </div>

          <div className="panel p-6">
            <h3 className="mb-6 text-lg font-bold text-slate-800">Spending By Group</h3>
            <div className="h-[300px] w-full">
              {data?.groupSpending?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.groupSpending}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="amount"
                      nameKey="groupName"
                    >
                      {data.groupSpending.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(15,23,42,0.12)' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#64748b' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-slate-400">No group data available.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
