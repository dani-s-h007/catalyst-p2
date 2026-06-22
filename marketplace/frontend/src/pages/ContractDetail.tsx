import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

const fetchContract = async (id: string) => {
  const { data } = await apiClient.get(`/contracts/${id}`);
  return data;
};

const ContractDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useSelector((state: RootState) => state.auth);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: contract, isLoading, error } = useQuery({
    queryKey: ['contract', id],
    queryFn: () => fetchContract(id!),
    enabled: !!id,
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: async ({ milestoneId, status }: { milestoneId: string, status: string }) => {
      const { data } = await apiClient.put(`/milestones/${milestoneId}/status`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract', id] });
    }
  });

  const payMilestoneMutation = useMutation({
    mutationFn: async (milestoneId: string) => {
      const { data } = await apiClient.post(`/milestones/${milestoneId}/pay`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract', id] });
    }
  });

  if (isLoading) return <div className="p-8 text-center text-slate-500">Loading contract...</div>;
  if (error || !contract) return <div className="p-8 text-center text-red-500">Error loading contract.</div>;

  const isClient = user?.role === 'CLIENT';
  const counterpartyId = isClient ? contract.bid.freelancerId : contract.project.clientId;

  const handleMessageClick = async () => {
    try {
      await apiClient.post('/messages/conversations', { targetUserId: counterpartyId });
      navigate('/dashboard/messages');
    } catch (err) {
      console.error('Failed to start conversation', err);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Contract Header */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Contract Details</h1>
            <p className="text-slate-500">
              Project: <Link to={`/projects/${contract.project.id}`} className="text-indigo-600 hover:underline">{contract.project.title}</Link>
            </p>
          </div>
          <div className="text-right">
            <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
              contract.status === 'ACTIVE' ? 'bg-indigo-100 text-indigo-700' :
              contract.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
            }`}>
              {contract.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-100 pt-6">
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Terms</h3>
            <div className="bg-slate-50 p-4 rounded-md text-slate-700 whitespace-pre-wrap border border-slate-200">
              {contract.terms}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Parties</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                  C
                </div>
                <div>
                  <div className="font-medium text-slate-900">{contract.project.client.name}</div>
                  <div className="text-xs text-slate-500">Client</div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                  F
                </div>
                <div>
                  <div className="font-medium text-slate-900">{contract.bid.freelancer.name}</div>
                  <div className="text-xs text-slate-500">Freelancer</div>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <button 
                onClick={handleMessageClick}
                className="text-sm font-medium text-indigo-600 hover:underline flex items-center gap-1"
              >
                💬 Message {isClient ? 'Freelancer' : 'Client'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Milestones & Payments</h2>
        
        <div className="space-y-6">
          {contract.milestones.map((milestone: any) => {
            // Determine if paid based on payments table
            const isPaid = contract.payments?.some((p: any) => p.amount === milestone.amount && p.status === 'RELEASED');

            return (
              <div key={milestone.id} className="border border-slate-200 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{milestone.title}</h3>
                    <p className="text-sm text-slate-500">{milestone.description}</p>
                  </div>
                  <div className="text-xl font-bold text-emerald-600">${milestone.amount}</div>
                </div>
                
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-100">
                  <div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      isPaid ? 'bg-emerald-100 text-emerald-700' :
                      milestone.status === 'APPROVED' ? 'bg-blue-100 text-blue-700' :
                      milestone.status === 'SUBMITTED' ? 'bg-amber-100 text-amber-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {isPaid ? 'PAID' : milestone.status}
                    </span>
                  </div>

                  <div className="space-x-3">
                    {/* Freelancer Actions */}
                    {!isClient && !isPaid && (milestone.status === 'PENDING' || milestone.status === 'IN_PROGRESS') && (
                      <button 
                        onClick={() => updateMilestoneMutation.mutate({ milestoneId: milestone.id, status: 'SUBMITTED' })}
                        disabled={updateMilestoneMutation.isPending}
                        className="bg-indigo-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                      >
                        Submit Work
                      </button>
                    )}

                    {/* Client Actions */}
                    {isClient && !isPaid && milestone.status === 'SUBMITTED' && (
                      <>
                        <button 
                          onClick={() => updateMilestoneMutation.mutate({ milestoneId: milestone.id, status: 'APPROVED' })}
                          disabled={updateMilestoneMutation.isPending}
                          className="bg-emerald-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Approve Work
                        </button>
                        <button 
                          onClick={() => updateMilestoneMutation.mutate({ milestoneId: milestone.id, status: 'IN_PROGRESS' })}
                          disabled={updateMilestoneMutation.isPending}
                          className="bg-red-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                        >
                          Reject Request
                        </button>
                      </>
                    )}
                    
                    {isClient && !isPaid && milestone.status === 'APPROVED' && (
                      <button 
                        onClick={() => payMilestoneMutation.mutate(milestone.id)}
                        disabled={payMilestoneMutation.isPending}
                        className="bg-indigo-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                      >
                        Release Payment
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ContractDetail;
