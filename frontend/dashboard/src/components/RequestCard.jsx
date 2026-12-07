import React from 'react';
import { 
  Phone, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  UserCheck, 
  ShieldAlert, 
  Droplet, 
  Home, 
  HelpCircle, 
  MessageSquare, 
  Globe,
  ArrowUpRight
} from 'lucide-react';

export function RequestCard({
  ticket,
  onOpenVerifyModal,
  onOpenAssignModal,
  onSelectTicket,
  isSelected
}) {
  const getUrgencyBadge = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'critical':
        return {
          bg: 'bg-red-500/10 dark:bg-red-500/15 text-red-600 dark:text-red-400 border-red-300 dark:border-red-500/40',
          dot: 'bg-red-500 animate-ping',
          borderLeft: 'border-l-4 border-l-red-500'
        };
      case 'high':
        return {
          bg: 'bg-amber-500/10 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-500/40',
          dot: 'bg-amber-500',
          borderLeft: 'border-l-4 border-l-amber-500'
        };
      case 'medium':
        return {
          bg: 'bg-blue-500/10 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-500/40',
          dot: 'bg-blue-500',
          borderLeft: 'border-l-4 border-l-blue-500'
        };
      default:
        return {
          bg: 'bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-300 dark:border-emerald-500/40',
          dot: 'bg-emerald-500',
          borderLeft: 'border-l-4 border-l-emerald-500'
        };
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'medical':
        return <ShieldAlert className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />;
      case 'water':
        return <Droplet className="w-3.5 h-3.5 text-blue-500 dark:text-cyan-400" />;
      case 'shelter':
        return <Home className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />;
      default:
        return <HelpCircle className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />;
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'flagged':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-400 dark:border-amber-500/40 animate-pulse">
            <AlertTriangle className="w-3 h-3 mr-1 text-amber-600 dark:text-amber-400" /> Flagged / Review
          </span>
        );
      case 'verified':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-400 dark:border-emerald-500/40">
            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600 dark:text-emerald-400" /> Verified
          </span>
        );
      case 'assigned':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-800 dark:text-blue-300 border border-blue-400 dark:border-blue-500/40">
            <UserCheck className="w-3 h-3 mr-1 text-blue-600 dark:text-blue-400" /> Assigned
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600">
            New
          </span>
        );
    }
  };

  const formatRelativeTime = (isoString) => {
    if (!isoString) return 'Just now';
    const seconds = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
    if (seconds < 60) return `${Math.max(1, seconds)}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const urgencyStyles = getUrgencyBadge(ticket.urgency);

  return (
    <div
      onClick={() => onSelectTicket(ticket)}
      className={`p-4 rounded-xl bg-white dark:bg-slate-900/90 border transition-all duration-200 cursor-pointer relative shadow-sm dark:shadow-sm ${
        urgencyStyles.borderLeft
      } ${
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-500/30 bg-blue-50/50 dark:bg-slate-800/80'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/70 dark:hover:bg-slate-850/80'
      }`}
    >
      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center space-x-2">
          {/* Ticket ID */}
          <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
            {ticket.id}
          </span>

          {/* Urgency Badge */}
          <span className={`inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${urgencyStyles.bg}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${urgencyStyles.dot}`}></span>
            <span>{ticket.urgency}</span>
          </span>

          {/* Category Chip */}
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium border border-slate-200 dark:border-slate-700">
            {getCategoryIcon(ticket.category)}
            <span className="capitalize">{ticket.category}</span>
          </span>

          {/* Channel Icon */}
          <span className="text-slate-400 text-xs flex items-center" title={`Channel: ${ticket.channel || 'SMS'}`}>
            {ticket.channel === 'web' ? <Globe className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
          </span>
        </div>

        {/* Status Badge & Timestamp */}
        <div className="flex items-center space-x-2">
          {getStatusBadge(ticket.status)}
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
            <Clock className="w-3 h-3 mr-1" />
            {formatRelativeTime(ticket.created_at)}
          </span>
        </div>
      </div>

      {/* Main Request Message Content */}
      <div className="my-2.5">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-snug">
          "{ticket.text}"
        </p>
        {ticket.ai_summary && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic flex items-center">
            <span className="font-semibold text-slate-700 dark:text-slate-300 not-italic mr-1.5">AI Triage:</span>
            {ticket.ai_summary}
          </p>
        )}
      </div>

      {/* AI Flag warning banner if applicable */}
      {ticket.status === 'flagged' && ticket.flag_reason && (
        <div className="my-2 p-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div>
            <span className="font-semibold">AI Flag Notice: </span>
            {ticket.flag_reason}
          </div>
        </div>
      )}

      {/* Assigned Volunteer Banner if applicable */}
      {ticket.status === 'assigned' && ticket.assigned_to && (
        <div className="my-2 p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 text-blue-800 dark:text-blue-300 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-1.5">
            <UserCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Assigned to: <strong className="text-slate-900 dark:text-white">{ticket.assigned_to}</strong></span>
          </div>
        </div>
      )}

      {/* Bottom Metadata & Action Buttons */}
      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Requester Contact & Location */}
        <div className="flex items-center space-x-4 text-slate-500 dark:text-slate-400">
          {ticket.phone && (
            <a
              href={`tel:${ticket.phone}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center space-x-1 hover:text-blue-600 dark:hover:text-blue-400 transition"
            >
              <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span className="font-mono">{ticket.phone}</span>
            </a>
          )}
          {ticket.lat && ticket.lng && (
            <div className="flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span>{ticket.lat.toFixed(4)}, {ticket.lng.toFixed(4)}</span>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
          {ticket.status === 'flagged' ? (
            <button
              onClick={() => onOpenVerifyModal(ticket)}
              className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition shadow-sm flex items-center space-x-1"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Review AI Flag</span>
            </button>
          ) : ticket.status === 'verified' ? (
            <button
              onClick={() => onOpenAssignModal(ticket)}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition shadow-sm flex items-center space-x-1"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Assign Volunteer</span>
            </button>
          ) : ticket.status === 'new' ? (
            <button
              onClick={() => onOpenVerifyModal(ticket)}
              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-medium rounded-lg transition flex items-center space-x-1"
            >
              <span>Verify / Triage</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
