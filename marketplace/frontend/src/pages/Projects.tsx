import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { Link } from 'react-router-dom';

interface Project {
  id: string;
  title: string;
  description: string;
  budget: number;
  category: string;
  status: string;
  createdAt: string;
  client: {
    id: string;
    name: string;
  };
}

const fetchProjects = async (search?: string, category?: string) => {
  const params = new URLSearchParams();
  if (search) params.append('search', search);
  if (category) params.append('category', category);
  
  const { data } = await apiClient.get(`/projects?${params.toString()}`);
  return data as Project[];
};

const Projects = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');

  const { data: projects, isLoading, error } = useQuery({
    queryKey: ['projects', searchTerm, category],
    queryFn: () => fetchProjects(searchTerm, category),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Browse Projects</h1>
          <p className="text-slate-600 mt-1">Find the perfect project for your skills.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search projects..."
            className="border border-slate-300 rounded-md px-4 py-2 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="border border-slate-300 rounded-md px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Web Development">Web Development</option>
            <option value="Mobile Development">Mobile Development</option>
            <option value="Design">Design</option>
            <option value="Writing">Writing</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-500">Loading projects...</div>
      ) : error ? (
        <div className="text-center py-12 text-red-500">Error loading projects.</div>
      ) : projects?.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
          <p className="text-slate-600">No projects found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects?.map((project) => (
            <div key={project.id} className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 flex flex-col hover:shadow-md transition">
              <div className="flex justify-between items-start mb-4">
                <span className="inline-block bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded font-medium">
                  {project.category || 'Uncategorized'}
                </span>
                <span className="text-lg font-bold text-emerald-600">
                  ${project.budget}
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">{project.title}</h3>
              <p className="text-slate-600 mb-4 line-clamp-3 text-sm flex-grow">
                {project.description}
              </p>
              <div className="mt-auto pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="text-xs text-slate-500">Posted by {project.client.name}</span>
                <Link to={`/projects/${project.id}`} className="text-indigo-600 text-sm font-medium hover:underline">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Projects;
