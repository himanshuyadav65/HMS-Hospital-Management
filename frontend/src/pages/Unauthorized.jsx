import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

const Unauthorized = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center dark:bg-slate-950">
      <div className="text-rose-500 mb-6">
        <ShieldAlert size={64} />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white">Access Denied</h1>
      <p className="mt-2 text-sm text-slate-500 max-w-sm">
        You do not have administrative privileges or the required medical role clearance to access this department.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center space-x-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-primary-500"
      >
        <ArrowLeft size={16} />
        <span>Back to Portal</span>
      </Link>
    </div>
  );
};

export default Unauthorized;
