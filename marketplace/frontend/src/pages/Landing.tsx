import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <h1 className="text-5xl font-extrabold text-slate-900 mb-6">
          Hire the Best Freelancers for Any Job, Online.
        </h1>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
          Innovexa Catalyst connects top companies with expert freelancers. Post a project in minutes or browse opportunities to grow your career.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/register" className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
            Get Started
          </Link>
          <Link to="/projects" className="bg-slate-100 text-slate-900 px-8 py-3 rounded-lg font-semibold hover:bg-slate-200 transition">
            Browse Projects
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Landing;
