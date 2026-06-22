import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store';
import { logout } from '../store/slices/authSlice';

const MainLayout = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <Link to="/" className="flex-shrink-0 flex items-center">
                <span className="text-2xl font-bold text-indigo-600">Catalyst</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/projects" className="text-slate-600 hover:text-indigo-600 font-medium">Browse Projects</Link>
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="text-slate-600 hover:text-indigo-600 font-medium">Dashboard</Link>
                  <button onClick={handleLogout} className="text-slate-600 hover:text-indigo-600 font-medium">Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-slate-600 hover:text-indigo-600 font-medium">Login</Link>
                  <Link to="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 transition">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 text-center text-slate-500">
          &copy; {new Date().getFullYear()} Innovexa Catalyst. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
