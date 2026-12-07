import React from 'react';
import { RequestCard } from './RequestCard';
import { Inbox, AlertCircle, ShieldAlert } from 'lucide-react';

export function PriorityList({
  tickets,
  onOpenVerifyModal,
  onOpenAssignModal,
  onSelectTicket,
  selectedTicketId
}) {
  if (!tickets || tickets.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center justify-center">
        <div className="p-4 bg-slate-800/80 rounded-full text-slate-500 mb-3">
          <Inbox className="w-8 h-8" />
        </div>
        <h3 className="text-base font-semibold text-slate-300">No matching emergency requests</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          No tickets found matching the selected filters or search criteria. Try resetting your filter settings.
        </p>
      </div>
    );
  }

  // Group into Critical vs Other for high-visibility triage
  const criticalTickets = tickets.filter(t => t.urgency === 'critical');
  const otherTickets = tickets.filter(t => t.urgency !== 'critical');

  return (
    <div className="space-y-4">
      {/* Critical Attention Banner if any exist */}
      {criticalTickets.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-red-400 px-1">
            <ShieldAlert className="w-4 h-4 animate-pulse text-red-500" />
            <span>Critical Emergency Queue ({criticalTickets.length})</span>
          </div>
          <div className="space-y-3">
            {criticalTickets.map(ticket => (
              <RequestCard
                key={ticket.id}
                ticket={ticket}
                onOpenVerifyModal={onOpenVerifyModal}
                onOpenAssignModal={onOpenAssignModal}
                onSelectTicket={onSelectTicket}
                isSelected={selectedTicketId === ticket.id}
              />
            ))}
          </div>
        </div>
      )}

      {/* Standard / High / Medium / Low Queue */}
      {otherTickets.length > 0 && (
        <div className="space-y-3 pt-2">
          {criticalTickets.length > 0 && (
            <div className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-slate-400 px-1 pt-2 border-t border-slate-800">
              <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>Standard & Moderate Priority Queue ({otherTickets.length})</span>
            </div>
          )}
          <div className="space-y-3">
            {otherTickets.map(ticket => (
              <RequestCard
                key={ticket.id}
                ticket={ticket}
                onOpenVerifyModal={onOpenVerifyModal}
                onOpenAssignModal={onOpenAssignModal}
                onSelectTicket={onSelectTicket}
                isSelected={selectedTicketId === ticket.id}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
