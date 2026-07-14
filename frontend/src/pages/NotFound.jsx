import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center dark:bg-slate-950">
      <div className="text-primary-500 mb-6 animate-pulse">
        <HeartPulse size={64} />
      </div>
      <h1 className="text-6xl font-extrabold text-slate-800 dark:text-white">404</h1>
      <p className="mt-4 text-xl font-bold text-slate-700 dark:text-slate-350">Page Not Found</p>
      <p className="mt-2 text-sm text-slate-500 max-w-sm">
        We regret to inform you that the requested medical file or directory could not be recovered.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center space-x-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-primary-500"
      >
        <ArrowLeft size={16} />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
};

export default NotFound;
