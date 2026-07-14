import React from 'react';
import { Search, Activity } from 'lucide-react';

const SearchFilters = ({
  nameFilter,
  setNameFilter,
  deptFilter,
  setDeptFilter,
  availFilter,
  setAvailFilter,
  departments,
  weekdays,
  handleApplyFilters,
  handleResetFilters,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5 h-fit shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-800 dark:text-white flex items-center space-x-1.5">
          <Activity size={18} className="text-primary-500" />
          <span>Search Filters</span>
        </h3>
        <button 
          onClick={handleResetFilters} 
          className="text-xs text-slate-400 hover:text-primary-500 font-medium"
        >
          Reset
        </button>
      </div>

      {/* Search Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          Doctor Name
        </label>
        <div className="relative">
          <Search className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400" size={14} />
          <input
            type="text"
            placeholder="e.g. Alexander"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
        </div>
      </div>

      {/* Department Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          Department
        </label>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="w-full bg-slate-100 text-slate-800 dark:bg-gray-800 dark:text-white border border-slate-200 dark:border-gray-700 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
        >
          <option value="All" className="bg-white text-slate-800 dark:bg-gray-800 dark:text-white">
            All Specialties
          </option>
          {departments.map((dept) => (
            <option 
              key={dept._id} 
              value={dept.name} 
              className="bg-white text-slate-850 dark:bg-gray-800 dark:text-white"
            >
              {dept.name}
            </option>
          ))}
        </select>
      </div>

      {/* Availability Filter */}
      <div>
        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
          Availability Day
        </label>
        <select
          value={availFilter}
          onChange={(e) => setAvailFilter(e.target.value)}
          className="w-full bg-slate-100 text-slate-850 dark:bg-gray-800 dark:text-white border border-slate-200 dark:border-gray-700 rounded-lg px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
        >
          <option value="" className="bg-white text-slate-800 dark:bg-gray-800 dark:text-white">
            Any Day
          </option>
          {weekdays.map((day) => (
            <option 
              key={day} 
              value={day} 
              className="bg-white text-slate-850 dark:bg-gray-800 dark:text-white"
            >
              {day}
            </option>
          ))}
        </select>
      </div>

      <button
        onClick={handleApplyFilters}
        className="w-full py-2.5 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-semibold text-xs shadow-md shadow-primary-600/10 transition-all focus:ring-2 focus:ring-green-500"
      >
        Apply Filters
      </button>
    </div>
  );
};

export default SearchFilters;
