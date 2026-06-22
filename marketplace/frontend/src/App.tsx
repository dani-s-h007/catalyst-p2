import React from 'react';
import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Landing from './pages/Landing';
import PostProject from './pages/PostProject';
import ProjectDetail from './pages/ProjectDetail';
import PlaceBid from './pages/PlaceBid';
import Contracts from './pages/Contracts';
import ContractDetail from './pages/ContractDetail';
import Messages from './pages/Messages';
import AdminDashboard from './pages/AdminDashboard';

import Login from './pages/Login';
import Register from './pages/Register';
import Projects from './pages/Projects';

// Placeholder components for routing before they are fully built
const Dashboard = () => <div className="p-8 text-center text-2xl font-bold">Dashboard Home</div>;
const NotFound = () => <div className="p-8 text-center text-2xl font-bold text-red-600">404 Not Found</div>;

function App() {
  return (
    <Routes>
      {/* Public Routes with Main Navbar */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/projects/:id/bid" element={<PlaceBid />} />
      </Route>

      {/* Protected Routes with Sidebar */}
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="post-project" element={<PostProject />} />
        <Route path="contracts" element={<Contracts />} />
        <Route path="contracts/:id" element={<ContractDetail />} />
        <Route path="messages" element={<Messages />} />
        <Route path="admin" element={<AdminDashboard />} />
      </Route>

      {/* Catch-all 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
