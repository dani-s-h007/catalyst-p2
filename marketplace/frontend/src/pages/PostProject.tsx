import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';

const projectSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  budget: z.number({ invalid_type_error: 'Budget must be a number' }).min(1, 'Budget must be greater than 0'),
  category: z.string().min(1, 'Please select a category'),
  skills: z.string().min(2, 'Please enter at least one skill'),
  deadline: z.string().min(1, 'Please select a deadline'),
});

type ProjectForm = z.infer<typeof projectSchema>;

const PostProject = () => {
  const [serverError, setServerError] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useSelector((state: RootState) => state.auth);

  const { register, handleSubmit, formState: { errors } } = useForm<ProjectForm>({
    resolver: zodResolver(projectSchema),
  });

  const mutation = useMutation({
    mutationFn: async (data: ProjectForm) => {
      // API expects skills to be a string or array, we'll send it as array of trimmed strings
      const payload = {
        ...data,
        skills: data.skills.split(',').map(s => s.trim()).filter(Boolean)
      };
      const response = await apiClient.post('/projects', payload);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate(`/projects/${data.project.id}`);
    },
    onError: (error: any) => {
      setServerError(error.response?.data?.error || 'Failed to post project');
    }
  });

  const onSubmit = (data: ProjectForm) => {
    setServerError('');
    mutation.mutate(data);
  };

  if (user?.role !== 'CLIENT') {
    return (
      <div className="p-8 text-center text-red-600 bg-red-50 rounded-lg">
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p>Only Clients can post projects.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-6">Post a New Project</h1>
      
      {serverError && (
        <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-md">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Project Title</label>
          <input
            {...register('title')}
            type="text"
            className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g. Build a React Ecommerce Website"
          />
          {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
          <textarea
            {...register('description')}
            rows={5}
            className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Describe the project requirements in detail..."
          />
          {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Budget ($)</label>
            <input
              {...register('budget', { valueAsNumber: true })}
              type="number"
              className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="1000"
            />
            {errors.budget && <p className="mt-1 text-xs text-red-600">{errors.budget.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select
              {...register('category')}
              className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select a Category</option>
              <option value="Web Development">Web Development</option>
              <option value="Mobile Development">Mobile Development</option>
              <option value="Design">Design</option>
              <option value="Writing">Writing</option>
            </select>
            {errors.category && <p className="mt-1 text-xs text-red-600">{errors.category.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Required Skills (Comma separated)</label>
          <input
            {...register('skills')}
            type="text"
            className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g. React, Node.js, Tailwind CSS"
          />
          {errors.skills && <p className="mt-1 text-xs text-red-600">{errors.skills.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Deadline</label>
          <input
            {...register('deadline')}
            type="date"
            className="w-full border border-slate-300 rounded-md px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          {errors.deadline && <p className="mt-1 text-xs text-red-600">{errors.deadline.message}</p>}
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-md hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {mutation.isPending ? 'Posting...' : 'Post Project'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostProject;
