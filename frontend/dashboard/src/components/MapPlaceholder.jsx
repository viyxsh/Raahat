import React from 'react';
import { Map, Layers, Navigation } from 'lucide-react';

export function MapPlaceholder({ tickets, onSelectTicket, selectedTicketId }) {
  const getMarkerColor = (urgency) => {
    switch (urgency) {
      case 'critical': return 'bg-red-500 ring-4 ring-red-500/30';
      case 'high': return 'bg-amber-500 ring-4 ring-amber-500/30';
      case 'medium': return 'bg-blue-500 ring-4 ring-blue-500/30';
      default: return 'bg-emerald-500 ring-4 ring-emerald-500/30';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm dark:shadow-lg sticky top-20 transition-colors duration-200">
      {/* Map Control Bar */}
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Map className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Live Geospatial Map (Task 2 Slot)
          </span>
        </div>
        <div className="flex items-center space-x-2 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
          <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span> Critical</span>
          <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-amber-500 mr-1"></span> High</span>
          <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-blue-500 mr-1"></span> Med</span>
        </div>
      </div>

      {/* Simulated Map Visual Grid */}
      <div className="relative h-[380px] bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center p-6 border-b border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Abstract GIS Grid lines */}
        <div className="absolute inset-0 opacity-15 dark:opacity-10 bg-[radial-gradient(#0284c7_1px,transparent_1px)] dark:bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-200/50 dark:from-slate-950 via-transparent to-transparent"></div>

        {/* Dynamic Incident Markers plotted from tickets */}
        <div className="absolute inset-4 pointer-events-none">
          {tickets.slice(0, 8).map((t, idx) => {
            const topPercent = 20 + ((idx * 27) % 65);
            const leftPercent = 15 + ((idx * 39) % 70);
            const isSelected = selectedTicketId === t.id;

            return (
              <div
                key={t.id}
                onClick={() => onSelectTicket(t)}
                style={{ top: `${topPercent}%`, left: `${leftPercent}%` }}
                className={`absolute pointer-events-auto cursor-pointer -translate-x-1/2 -translate-y-1/2 transition-transform duration-200 hover:scale-125 ${
                  isSelected ? 'scale-150 z-20' : 'z-10'
                }`}
                title={`${t.id} - ${t.category?.toUpperCase()}: ${t.text}`}
              >
                <div className={`w-3.5 h-3.5 rounded-full ${getMarkerColor(t.urgency)} flex items-center justify-center shadow-md`}>
                  <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Map Center Overlay Box */}
        <div className="relative z-10 bg-white/95 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700/80 rounded-xl p-4 text-center max-w-xs backdrop-blur shadow-md">
          <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg w-fit mx-auto mb-2">
            <Navigation className="w-5 h-5 animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">Live Incident Plotter Ready</h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Plotted <strong>{tickets.length} emergency locations</strong> from current triage queue.
          </p>
          <div className="mt-2 text-[10px] text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 py-1 px-2 rounded border border-blue-200 dark:border-blue-500/20 font-mono">
            Drop Leaflet Map directly into this component
          </div>
        </div>
      </div>

      {/* Map Footer Information */}
      <div className="p-3 bg-slate-50 dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
        <span className="flex items-center space-x-1">
          <Layers className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          <span>Active Layer: Satellite / Flood Inundation</span>
        </span>
        <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">Center: 23.23°N, 77.41°E</span>
      </div>
    </div>
  );
}
