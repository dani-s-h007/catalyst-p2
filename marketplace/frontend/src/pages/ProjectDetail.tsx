import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

const fetchProject = async (id: string) => {
  const { data } = await apiClient.get(`/projects/${id}`);
  return data;
};

const fetchBids = async (projectId: string) => {
  const { data } = await apiClient.get(`/projects/${projectId}/bids`);
  return data;
};

const ProjectDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useSelector((state: RootState) => state.auth);
  const queryClient = useQueryClient();

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => fetchProject(id!),
    enabled: !!id,
  });

  const isOwner = user?.id === project?.clientId;

  const { data: bids, isLoading: bidsLoading } = useQuery({
    queryKey: ['projectBids', id],
    queryFn: () => fetchBids(id!),
    enabled: !!id && isOwner, // Only fetch bids if current user is owner
  });

  const acceptBidMutation = useMutation({
    mutationFn: async (bidId: string) => {
      const { data } = await apiClient.put(`/bids/${bidId}/status`, { status: 'ACCEPTED' });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectBids', id] });
      // Might want to invalidate project status if it changes to IN_PROGRESS
    }
  });

  if (projectLoading) return <div className="p-8 text-center">Loading project...</div>;
  if (!project) return <div className="p-8 text-center text-red-600">Project not found.</div>;

  const skillsList = Array.isArray(project.skills) 
    ? project.skills 
    : (typeof project.skills === 'string' ? JSON.parse(project.skills || '[]') : []);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Project Info */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">{project.title}</h1>
            <div className="flex items-center space-x-4 text-sm text-slate-500 mb-6">
              <span className="bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-medium">{project.category}</span>
              <span>Posted on {new Date(project.createdAt).toLocaleDateString()}</span>
              <span>Status: <strong className="text-slate-700">{project.status}</strong></span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-emerald-600">${project.budget}</div>
            <div className="text-sm text-slate-500 mt-1">Budget</div>
          </div>
        </div>

        <div className="prose max-w-none text-slate-700 mb-8">
          <p className="whitespace-pre-wrap">{project.description}</p>
        </div>

        <div className="mb-8">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Required Skills</h3>
          <div className="flex flex-wrap gap-2">
            {skillsList.map((skill: string, index: number) => (
              <span key={index} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-slate-100">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
              {project.client.name.charAt(0)}
            </div>
            <div>
              <div className="font-medium text-slate-900">{project.client.name}</div>
              <div className="text-xs text-slate-500">Client</div>
            </div>
          </div>

          {user?.role === 'FREELANCER' && project.status === 'OPEN' && (
            <Link 
              to={`/projects/${project.id}/bid`} 
              className="bg-indigo-600 text-white px-6 py-2 rounded-md font-medium hover:bg-indigo-700 transition"
            >
              Place a Bid
            </Link>
          )}
        </div>
      </div>

      {/* Bids Section (Only visible to owner) */}
      {isOwner && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">Proposals ({bids?.length || 0})</h2>
          
          {bidsLoading ? (
            <div className="text-center py-4 text-slate-500">Loading proposals...</div>
          ) : bids?.length === 0 ? (
            <div className="text-center py-8 text-slate-500 border border-dashed border-slate-300 rounded-lg">
              No bids received yet.
            </div>
          ) : (
            <div className="space-y-6">
              {bids?.map((bid: any) => (
                <div key={bid.id} className="border border-slate-200 rounded-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center space-x-3">
                       <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-bold">
                        {bid.freelancer.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{bid.freelancer.name}</div>
                        <div className="text-sm text-slate-500">{new Date(bid.createdAt).toLocaleDateString()}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-emerald-600">${bid.amount}</div>
                      <div className="text-sm text-slate-500">in {bid.deliveryDays} days</div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 p-4 rounded-md text-slate-700 text-sm mb-4 whitespace-pre-wrap border border-slate-100">
                    {bid.coverLetter}
                  </div>

                  <div className="flex justify-between items-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      bid.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' : 
                      bid.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {bid.status}
                    </span>
                    
                    {bid.status === 'PENDING' && (
                      <div className="space-x-3">
                        <button 
                          onClick={() => acceptBidMutation.mutate(bid.id)}
                          disabled={acceptBidMutation.isPending}
                          className="bg-indigo-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                        >
                          Accept Proposal
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
