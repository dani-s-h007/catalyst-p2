import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

const fetchContracts = async () => {
  const { data } = await apiClient.get('/contracts');
  return data;
};

const Contracts = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  
  const { data: contracts, isLoading, error } = useQuery({
    queryKey: ['contracts'],
    queryFn: fetchContracts,
  });

  if (isLoading) return <div className="p-8 text-center text-slate-500">Loading contracts...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Error loading contracts.</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">My Contracts</h1>
      <p className="text-slate-600 mb-8">Manage your active and completed contracts.</p>

      {contracts?.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <p className="text-slate-500 mb-4">You don't have any contracts yet.</p>
          <Link to="/projects" className="text-indigo-600 font-medium hover:underline">
            Browse Projects
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {contracts?.map((contract: any) => {
            const isClient = user?.role === 'CLIENT';
            const counterparty = isClient ? contract.bid.freelancer.name : contract.project.client.name;
            const counterpartyRole = isClient ? 'Freelancer' : 'Client';

            return (
              <div key={contract.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-1">
                    {contract.project.title}
                  </h3>
                  <div className="text-sm text-slate-500 flex items-center space-x-4">
                    <span>{counterpartyRole}: <strong className="text-slate-700">{counterparty}</strong></span>
                    <span>Created: {new Date(contract.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                  <div className="text-left md:text-right">
                    <div className="text-sm text-slate-500">Contract Amount</div>
                    <div className="text-xl font-bold text-emerald-600">${contract.bid.amount}</div>
                  </div>
                  
                  <div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                      contract.status === 'ACTIVE' ? 'bg-indigo-100 text-indigo-700' :
                      contract.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                    }`}>
                      {contract.status}
                    </span>
                  </div>

                  <Link 
                    to={`/dashboard/contracts/${contract.id}`} 
                    className="bg-slate-100 text-slate-700 px-4 py-2 rounded-md font-medium hover:bg-slate-200 transition whitespace-nowrap text-center"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Contracts;
