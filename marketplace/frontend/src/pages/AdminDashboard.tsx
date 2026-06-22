import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

const fetchAdminStats = async () => {
  const { data } = await apiClient.get('/admin/stats');
  return data;
};

const AdminDashboard = () => {
  const { data: stats, isLoading, error } = useQuery({
    queryKey: ['adminStats'],
    queryFn: fetchAdminStats,
  });

  if (isLoading) return <div className="p-8 text-center text-slate-500">Loading admin stats...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Error loading admin stats. Access denied?</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
      <p className="text-slate-600 mb-8">Platform overview and statistics.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center space-x-4">
          <div className="h-14 w-14 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-2xl font-bold">
            👥
          </div>
          <div>
            <div className="text-sm text-slate-500 uppercase tracking-wider font-bold">Total Users</div>
            <div className="text-3xl font-extrabold text-slate-900">{stats?.totalUsers || 0}</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center space-x-4">
          <div className="h-14 w-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 text-2xl font-bold">
            📁
          </div>
          <div>
            <div className="text-sm text-slate-500 uppercase tracking-wider font-bold">Total Projects</div>
            <div className="text-3xl font-extrabold text-slate-900">{stats?.totalProjects || 0}</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center space-x-4">
          <div className="h-14 w-14 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 text-2xl font-bold">
            🤝
          </div>
          <div>
            <div className="text-sm text-slate-500 uppercase tracking-wider font-bold">Active Contracts</div>
            <div className="text-3xl font-extrabold text-slate-900">{stats?.activeContracts || 0}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
