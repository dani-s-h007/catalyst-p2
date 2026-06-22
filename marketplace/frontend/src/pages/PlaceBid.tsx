import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

const bidSchema = z.object({
  amount: z.number({ invalid_type_error: 'Amount must be a number' }).min(1, 'Amount must be greater than 0'),
  deliveryDays: z.number({ invalid_type_error: 'Days must be a number' }).min(1, 'Days must be greater than 0'),
  coverLetter: z.string().min(20, 'Cover letter must be at least 20 characters'),
});

type BidForm = z.infer<typeof bidSchema>;

const PlaceBid = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSelector((state: RootState) => state.auth);
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<BidForm>({
    resolver: zodResolver(bidSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: BidForm) => {
      const response = await apiClient.post(`/projects/${id}/bids`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projectBids', id] });
      navigate(`/projects/${id}`);
    },
    onError: (error: any) => {
      setServerError(error.response?.data?.error || 'Failed to place bid. You may have already bid on this project.');
    }
  });

  const onSubmit = (data: BidForm) => {
    setServerError('');
    mutation.mutate(data);
  };

  if (user?.role !== 'FREELANCER') {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-lg">
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p>Only Freelancers can place bids.</p>
        <Link to={`/projects/${id}`} className="text-indigo-600 underline mt-4 inline-block">Back to Project</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8 mt-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Submit a Proposal</h1>
      <p className="text-slate-600 mb-8">Place your best bid for this project.</p>

      {serverError && (
        <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-md">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Bid Amount ($)</label>
            <input
              {...register('amount', { valueAsNumber: true })}
              type="number"
              className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g. 500"
            />
            {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Delivery Time (Days)</label>
            <input
              {...register('deliveryDays', { valueAsNumber: true })}
              type="number"
              className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="e.g. 7"
            />
            {errors.deliveryDays && <p className="mt-1 text-xs text-red-600">{errors.deliveryDays.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Cover Letter</label>
          <textarea
            {...register('coverLetter')}
            rows={8}
            className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Introduce yourself and explain why you are the best fit for this project..."
          />
          {errors.coverLetter && <p className="mt-1 text-xs text-red-600">{errors.coverLetter.message}</p>}
        </div>

        <div className="pt-4 flex justify-end space-x-4">
          <Link 
            to={`/projects/${id}`}
            className="px-6 py-2 border border-slate-300 rounded-md text-slate-700 font-medium hover:bg-slate-50 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="bg-indigo-600 text-white font-bold py-2 px-6 rounded-md hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {mutation.isPending ? 'Submitting...' : 'Submit Proposal'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PlaceBid;
