import React, { useState, useEffect } from 'react';
import { X, Ban, AlertTriangle, ShieldCheck, Tag, Zap } from 'lucide-react';

export function VerificationModal({ ticket, isOpen, onClose, onConfirmVerify, onDismissTicket }) {
  if (!isOpen || !ticket) return null;

  const [category, setCategory] = useState(ticket.category || 'other');
  const [urgency, setUrgency] = useState(ticket.urgency || 'medium');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (ticket) {
      setCategory(ticket.category || 'other');
      setUrgency(ticket.urgency || 'medium');
      setNote('');
    }
  }, [ticket]);

  const handleVerify = () => {
    onConfirmVerify(ticket.id, {
      category,
      urgency,
      verified_by: 'Coordinator (Human-in-the-Loop)',
      verification_note: note
    });
    onClose();
  };

  const handleDismiss = (reason) => {
    onDismissTicket(ticket.id, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl transition-colors duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl border border-amber-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                Human-in-the-Loop Verification
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-mono font-medium">
                Ticket ID: {ticket.id}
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

        {/* Modal Body */}
        <div className="p-6 space-y-4 bg-white dark:bg-slate-900">
          {/* Original Distress Message */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-1.5">
              Incoming Distress Message
            </label>
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed shadow-inner">
              "{ticket.text}"
            </div>
          </div>

          {/* AI Reason / Flag Notice if present */}
          {ticket.flag_reason && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
              <div>
                <span className="font-bold block mb-0.5">AI Flag Notice:</span>
                {ticket.flag_reason}
              </div>
            </div>
          )}

          {/* Verification / Override Controls */}
          <div className="grid grid-cols-2 gap-4 pt-1">
            {/* Category selection */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5 mb-1.5">
                <Tag className="w-3.5 h-3.5 text-blue-500" />
                <span>Confirm Category</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium capitalize shadow-sm"
              >
                <option value="medical">Medical 🩺</option>
                <option value="water">Water & Food 💧</option>
                <option value="shelter">Shelter & Rescue 🏕️</option>
                <option value="other">Other / Infrastructure ⚠️</option>
              </select>
            </div>

            {/* Urgency selection */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5 mb-1.5">
                <Zap className="w-3.5 h-3.5 text-red-500" />
                <span>Confirm Urgency</span>
              </label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 font-medium capitalize shadow-sm"
              >
                <option value="critical">Critical (Life Threatening)</option>
                <option value="high">High (Urgent Need)</option>
                <option value="medium">Medium (Moderate Need)</option>
                <option value="low">Low (Non-Emergency)</option>
              </select>
            </div>
          </div>

          {/* Optional Coordinator Note */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
              Coordinator Review Note (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Verified via phone call with requester"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-6 py-4 bg-slate-100 dark:bg-slate-800/90 border-t border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
          {/* Dismiss Options */}
          <button
            type="button"
            onClick={() => handleDismiss('Marked as Spam / Duplicate')}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition border border-red-200 dark:border-red-500/30"
          >
            <Ban className="w-4 h-4" />
            <span>Dismiss (Spam / Duplicate)</span>
          </button>

          {/* Verify & Approve */}
          <button
            type="button"
            onClick={handleVerify}
            className="flex items-center space-x-2 px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition shadow-md shadow-emerald-700/20 active:scale-95"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Verify & Approve Ticket</span>
          </button>
        </div>
      </div>
    </div>
  );
}
