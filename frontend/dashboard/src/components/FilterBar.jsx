import React from 'react';
import { Search, Filter, Layers, Zap, X } from 'lucide-react';

export function FilterBar({
  searchQuery,
  setSearchQuery,
  selectedUrgency,
  setSelectedUrgency,
  selectedCategory,
  setSelectedCategory,
  selectedStatus,
  setSelectedStatus,
  sortBy,
  setSortBy,
  totalResults
}) {
  const urgencyOptions = ['all', 'critical', 'high', 'medium', 'low'];
  const categoryOptions = ['all', 'medical', 'water', 'shelter', 'other'];
  const statusOptions = ['all', 'new', 'flagged', 'verified', 'assigned'];

  const hasActiveFilters = searchQuery || selectedUrgency !== 'all' || selectedCategory !== 'all' || selectedStatus !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedUrgency('all');
    setSelectedCategory('all');
    setSelectedStatus('all');
  };

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl p-4 mb-6 shadow-sm dark:shadow-md transition-colors duration-200">
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by text, location (e.g. Sector 3), or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 pl-9 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:border-blue-500 transition placeholder-slate-400 dark:placeholder-slate-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort selector */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs px-3 py-2 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="priority">Priority First (Critical & Urgent)</option>
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First (Aging Watch)</option>
          </select>
        </div>
      </div>

      {/* Filter Row */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-4 text-xs">
        {/* Urgency Filter */}
        <div className="flex items-center space-x-1.5">
          <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center">
            <Zap className="w-3.5 h-3.5 mr-1 text-red-500" /> Urgency:
          </span>
          <div className="flex bg-slate-100 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
            {urgencyOptions.map(u => (
              <button
                key={u}
                onClick={() => setSelectedUrgency(u)}
                className={`px-2.5 py-1 rounded capitalize transition font-medium ${
                  selectedUrgency === u
                    ? u === 'critical' ? 'bg-red-500 text-white shadow-sm'
                    : u === 'high' ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : u === 'medium' ? 'bg-blue-600 text-white shadow-sm'
                    : u === 'low' ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-700 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex items-center space-x-1.5">
          <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center">
            <Layers className="w-3.5 h-3.5 mr-1 text-blue-500" /> Category:
          </span>
          <div className="flex bg-slate-100 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
            {categoryOptions.map(c => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-2.5 py-1 rounded capitalize transition font-medium ${
                  selectedCategory === c
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex items-center space-x-1.5">
          <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center">
            <Filter className="w-3.5 h-3.5 mr-1 text-slate-500" /> Status:
          </span>
          <div className="flex bg-slate-100 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-200 dark:border-slate-800">
            {statusOptions.map(s => (
              <button
                key={s}
                onClick={() => setSelectedStatus(s)}
                className={`px-2.5 py-1 rounded capitalize transition font-medium ${
                  selectedStatus === s
                    ? 'bg-slate-800 dark:bg-slate-700 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {s === 'flagged' ? '⚠️ Flagged' : s}
              </button>
            ))}
          </div>
        </div>

        {/* Clear Filters indicator */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-xs text-red-500 dark:text-red-400 hover:underline font-semibold ml-auto flex items-center"
          >
            Reset Filters ({totalResults} matches)
          </button>
        )}
      </div>
    </div>
  );
}
