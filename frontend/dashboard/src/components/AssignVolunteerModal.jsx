import React, { useState } from 'react';
import { X, UserCheck, ShieldCheck, Phone, MapPin, CheckCircle } from 'lucide-react';
import { MOCK_VOLUNTEERS } from '../data/mockTickets';

export function AssignVolunteerModal({ ticket, isOpen, onClose, onConfirmAssign }) {
  if (!isOpen || !ticket) return null;

  const [selectedVolId, setSelectedVolId] = useState(MOCK_VOLUNTEERS[1]?.id || '');
  const [customVolunteerName, setCustomVolunteerName] = useState('');

  const handleAssign = () => {
    let volunteerName = customVolunteerName;
    if (!volunteerName) {
      const vol = MOCK_VOLUNTEERS.find(v => v.id === selectedVolId);
      volunteerName = vol ? `${vol.name} (${vol.team})` : 'Emergency Response Unit';
    }

    onConfirmAssign(ticket.id, volunteerName);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl transition-colors duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl border border-blue-500/30">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                Dispatch Volunteer to Incident
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-mono font-medium">
                Ticket: {ticket.id} • {ticket.category?.toUpperCase()}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 bg-white dark:bg-slate-900">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-inner">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-bold uppercase block mb-1">
              Target Emergency Request
            </span>
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">"{ticket.text}"</p>
            {ticket.phone && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">Requester: {ticket.phone}</p>}
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-2">
              Select Available Volunteer / NSS Team
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {MOCK_VOLUNTEERS.map(vol => (
                <div
                  key={vol.id}
                  onClick={() => { setSelectedVolId(vol.id); setCustomVolunteerName(''); }}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between ${
                    selectedVolId === vol.id && !customVolunteerName
                      ? 'bg-blue-50 dark:bg-blue-600/15 border-blue-500 text-slate-900 dark:text-white font-medium shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{vol.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-300 font-semibold">
                        {vol.team}
                      </span>
                    </div>
                    <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-400 mt-1">
                      <span className="flex items-center space-x-1"><Phone className="w-3 h-3" /> <span className="font-mono">{vol.contact}</span></span>
                      {vol.location && <span className="flex items-center space-x-1"><MapPin className="w-3 h-3" /> <span>{vol.location}</span></span>}
                    </div>
                  </div>
                  {selectedVolId === vol.id && !customVolunteerName && (
                    <CheckCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
              Or Enter Custom Dispatch Unit Name
            </label>
            <input
              type="text"
              placeholder="e.g. NDRF Team Alpha / Local Camp Doctor"
              value={customVolunteerName}
              onChange={(e) => setCustomVolunteerName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-100 dark:bg-slate-800/90 border-t border-slate-200 dark:border-slate-700/80 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            className="flex items-center space-x-2 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition shadow-md shadow-blue-700/20 active:scale-95"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Confirm Dispatch</span>
          </button>
        </div>
      </div>
    </div>
  );
}
