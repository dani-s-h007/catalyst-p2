import React from 'react';
import { Outlet, Navigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { logout } from '../store/slices/authSlice';

const DashboardLayout = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-indigo-700 text-white flex flex-col">
        <div className="h-16 flex items-center justify-center border-b border-indigo-600">
          <Link to="/" className="text-2xl font-bold">Catalyst</Link>
        </div>
        <div className="p-4 flex-grow">
          <ul className="space-y-2">
            <li><Link to="/dashboard" className="block p-2 rounded hover:bg-indigo-600">Dashboard</Link></li>
            <li><Link to="/projects" className="block p-2 rounded hover:bg-indigo-600">Browse Projects</Link></li>
            {user?.role === 'CLIENT' && (
              <li><Link to="/dashboard/post-project" className="block p-2 rounded hover:bg-indigo-600">Post Project</Link></li>
            )}
            <li><Link to="/dashboard/contracts" className="block p-2 rounded hover:bg-indigo-600">My Contracts</Link></li>
            <li><Link to="/dashboard/messages" className="block p-2 rounded hover:bg-indigo-600">Messages</Link></li>
            {user?.role === 'ADMIN' && (
              <li><Link to="/dashboard/admin" className="block p-2 rounded hover:bg-indigo-600 font-bold text-amber-200">Admin Panel</Link></li>
            )}
          </ul>
        </div>
        <div className="p-4 border-t border-indigo-600">
          <div className="mb-2 truncate text-sm">{user?.email}</div>
          <button onClick={handleLogout} className="w-full text-left p-2 rounded hover:bg-indigo-600">Logout</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
