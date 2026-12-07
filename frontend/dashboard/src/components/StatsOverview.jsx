import React from 'react';
import { Flame, AlertTriangle, Clock, ShieldCheck } from 'lucide-react';

export function StatsOverview({ tickets }) {
  const total = tickets.length;
  const criticalCount = tickets.filter(t => t.urgency === 'critical').length;
  const flaggedCount = tickets.filter(t => t.status === 'flagged').length;
  const pendingAssignCount = tickets.filter(t => t.status === 'verified' || t.status === 'new').length;
  const assignedCount = tickets.filter(t => t.status === 'assigned').length;

  const stats = [
    {
      title: 'Critical Incidents',
      count: criticalCount,
      subtext: 'Immediate Action Needed',
      icon: Flame,
      color: 'text-red-600 dark:text-red-400',
      bg: 'bg-red-500/10 dark:bg-red-500/10',
      border: 'border-red-300 dark:border-red-500/30',
      pulse: criticalCount > 0
    },
    {
      title: 'Flagged by AI',
      count: flaggedCount,
      subtext: 'Requires Human Verification',
      icon: AlertTriangle,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-500/10 dark:bg-amber-500/10',
      border: 'border-amber-300 dark:border-amber-500/30',
      pulse: false
    },
    {
      title: 'Pending Dispatch',
      count: pendingAssignCount,
      subtext: 'Ready for Volunteer Assign',
      icon: Clock,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-500/10 dark:bg-blue-500/10',
      border: 'border-blue-300 dark:border-blue-500/30',
      pulse: false
    },
    {
      title: 'Active Dispatches',
      count: assignedCount,
      subtext: 'Volunteers on Ground',
      icon: ShieldCheck,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10 dark:bg-emerald-500/10',
      border: 'border-emerald-300 dark:border-emerald-500/30',
      pulse: false
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <div
            key={idx}
            className={`p-4 rounded-xl bg-white dark:bg-slate-900/80 border ${stat.border} shadow-sm dark:shadow-none backdrop-blur transition-colors duration-200`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{stat.title}</p>
                <div className="flex items-baseline space-x-2 mt-1">
                  <h3 className={`text-2xl font-bold ${stat.color} ${stat.pulse ? 'animate-pulse' : ''}`}>
                    {stat.count}
                  </h3>
                  <span className="text-xs text-slate-400 dark:text-slate-500">/ {total} total</span>
                </div>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 truncate">{stat.subtext}</p>
          </div>
        );
      })}
    </div>
  );
}
