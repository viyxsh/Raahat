import React from 'react';
import { ShieldAlert, RefreshCw, Smartphone, Radio, Wifi, WifiOff, Sun, Moon } from 'lucide-react';

export function Header({
  isBackendLive,
  isLoading,
  onRefresh,
  onOpenSmsSimulator,
  autoRefresh,
  setAutoRefresh,
  theme,
  toggleTheme
}) {
  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 shadow-sm dark:shadow-md backdrop-blur transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-500 rounded-lg border border-red-500/30 dark:border-red-500/40 shadow-sm">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-black text-xl tracking-wider text-slate-900 dark:text-white">RAAHAT</span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">
                  DISASTER OPS
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Coordinator Dashboard • Central Emergency Hub</p>
            </div>
          </div>

          {/* Backend Status & Action Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Prominent Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              type="button"
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 font-medium text-xs transition cursor-pointer shadow-sm"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" />
                  <span className="hidden sm:inline">Dark Mode</span>
                </>
              )}
            </button>

            {/* Backend Connection Indicator */}
            <div className={`hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
              isBackendLive 
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' 
                : 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30'
            }`}>
              {isBackendLive ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              <span>{isBackendLive ? 'FastAPI Connected' : 'Mock Mode (Offline)'}</span>
            </div>

            {/* Auto Refresh Toggle */}
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`p-2 rounded-lg text-xs font-medium flex items-center space-x-1.5 transition border ${
                autoRefresh 
                  ? 'bg-blue-500/10 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400 border-blue-400/30 dark:border-blue-500/30' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
              title="Toggle 10-second auto refresh"
            >
              <Radio className={`w-3.5 h-3.5 ${autoRefresh ? 'text-blue-500 dark:text-blue-400 animate-pulse' : ''}`} />
              <span className="hidden xl:inline">{autoRefresh ? 'Live Polling: On' : 'Live Polling: Off'}</span>
            </button>

            {/* Manual Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition border border-slate-300 dark:border-slate-700 disabled:opacity-50 cursor-pointer"
              title="Manual Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-500' : ''}`} />
            </button>

            {/* Simulate SMS Action */}
            <button
              onClick={onOpenSmsSimulator}
              className="flex items-center space-x-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white px-3.5 py-1.5 rounded-lg text-sm font-semibold shadow-md shadow-red-500/20 dark:shadow-red-950 transition active:scale-95 cursor-pointer"
            >
              <Smartphone className="w-4 h-4" />
              <span className="hidden sm:inline">Simulate SMS</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
