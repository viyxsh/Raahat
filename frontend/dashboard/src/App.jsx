import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { FilterBar } from './components/FilterBar';
import { PriorityList } from './components/PriorityList';
import { VerificationModal } from './components/VerificationModal';
import { AssignVolunteerModal } from './components/AssignVolunteerModal';
import { SmsSimulatorModal } from './components/SmsSimulatorModal';
import { MapPlaceholder } from './components/MapPlaceholder';
import { getRequests, simulateIncomingSms, updateTicketStatus, checkBackendHealth } from './services/api';
import { Check } from 'lucide-react';

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBackendLive, setIsBackendLive] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  // Dark / Light Theme state with local storage persistence
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('raahat_theme') || 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('raahat_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Filters & Sorting state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUrgency, setSelectedUrgency] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [sortBy, setSortBy] = useState('priority');

  // Active selection & Modals state
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [verifyingTicket, setVerifyingTicket] = useState(null);
  const [assigningTicket, setAssigningTicket] = useState(null);
  const [isSmsSimulatorOpen, setIsSmsSimulatorOpen] = useState(false);

  // Toast notification helper
  const showToast = (msg, type = 'info') => {
    setToastMessage({ msg, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch tickets from API or fallback store
  const fetchTickets = useCallback(async () => {
    setIsLoading(true);
    try {
      const live = await checkBackendHealth();
      setIsBackendLive(live);

      const res = await getRequests();
      setTickets(res.tickets || []);
    } catch (err) {
      console.error('Failed to load tickets:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Periodic live polling
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchTickets();
    }, 10000); // Poll every 10 seconds
    return () => clearInterval(interval);
  }, [autoRefresh, fetchTickets]);

  // Handle SMS simulation
  const handleSendSimulatedSms = async (smsData) => {
    try {
      const res = await simulateIncomingSms(smsData);
      if (res.success) {
        showToast(`New SMS request received: ${res.ticket?.id || 'Ticket created'}`, 'success');
        fetchTickets();
      }
    } catch (err) {
      showToast('Error sending simulated SMS', 'error');
    }
  };

  // Handle Human-in-the-Loop verification
  const handleConfirmVerify = async (ticketId, updateData) => {
    try {
      await updateTicketStatus(ticketId, 'verified', updateData);
      showToast(`Ticket ${ticketId} verified & added to dispatch queue!`, 'success');
      fetchTickets();
    } catch (err) {
      showToast('Failed to update ticket verification', 'error');
    }
  };

  // Handle Ticket dismissal (Spam / Duplicate)
  const handleDismissTicket = async (ticketId, reason) => {
    try {
      await updateTicketStatus(ticketId, 'dismissed', { dismissal_reason: reason });
      showToast(`Ticket ${ticketId} dismissed (${reason})`, 'info');
      fetchTickets();
    } catch (err) {
      showToast('Failed to dismiss ticket', 'error');
    }
  };

  // Handle Volunteer Assignment
  const handleConfirmAssign = async (ticketId, volunteerName) => {
    try {
      await updateTicketStatus(ticketId, 'assigned', { assigned_to: volunteerName });
      showToast(`Assigned ${volunteerName} to Ticket ${ticketId}`, 'success');
      fetchTickets();
    } catch (err) {
      showToast('Failed to assign volunteer', 'error');
    }
  };

  // Urgency weight map for priority sorting
  const urgencyWeight = {
    critical: 4,
    high: 3,
    medium: 2,
    low: 1
  };

  // Filter and sort tickets dynamically
  const filteredAndSortedTickets = useMemo(() => {
    return tickets
      .filter(t => t.status !== 'dismissed')
      .filter(t => {
        // Search query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchText = t.text?.toLowerCase().includes(q);
          const matchPhone = t.phone?.includes(q);
          const matchId = t.id?.toLowerCase().includes(q);
          if (!matchText && !matchPhone && !matchId) return false;
        }

        // Urgency filter
        if (selectedUrgency !== 'all' && t.urgency?.toLowerCase() !== selectedUrgency) {
          return false;
        }

        // Category filter
        if (selectedCategory !== 'all' && t.category?.toLowerCase() !== selectedCategory) {
          return false;
        }

        // Status filter
        if (selectedStatus !== 'all' && t.status?.toLowerCase() !== selectedStatus) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') {
          const weightA = urgencyWeight[a.urgency?.toLowerCase()] || 0;
          const weightB = urgencyWeight[b.urgency?.toLowerCase()] || 0;
          if (weightB !== weightA) return weightB - weightA;
          return new Date(a.created_at || 0) - new Date(b.created_at || 0);
        } else if (sortBy === 'newest') {
          return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        } else {
          return new Date(a.created_at || 0) - new Date(b.created_at || 0);
        }
      });
  }, [tickets, searchQuery, selectedUrgency, selectedCategory, selectedStatus, sortBy]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200 selection:bg-red-500 selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className={`px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 text-sm font-semibold border ${
            toastMessage.type === 'error' 
              ? 'bg-red-950 text-red-200 border-red-500' 
              : 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-300 border-emerald-500/50 shadow-lg'
          }`}>
            <Check className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
            <span>{toastMessage.msg}</span>
          </div>
        </div>
      )}

      {/* Main Header */}
      <Header
        isBackendLive={isBackendLive}
        isLoading={isLoading}
        onRefresh={fetchTickets}
        onOpenSmsSimulator={() => setIsSmsSimulatorOpen(true)}
        autoRefresh={autoRefresh}
        setAutoRefresh={setAutoRefresh}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Main Dashboard Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* KPI Stats Overview */}
        <StatsOverview tickets={tickets} />

        {/* Filters & Search Toolbar */}
        <FilterBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedUrgency={selectedUrgency}
          setSelectedUrgency={setSelectedUrgency}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          sortBy={sortBy}
          setSortBy={setSortBy}
          totalResults={filteredAndSortedTickets.length}
        />

        {/* 2-Column Responsive Layout: Left = Priority Queue, Right = Live Map (Task 2) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Priority Request Feed (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center space-x-2">
                <span>Incoming Emergency Requests</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 font-mono">
                  {filteredAndSortedTickets.length}
                </span>
              </h2>
              <span className="text-xs text-slate-500">Auto-prioritized by AI Urgency Score</span>
            </div>

            <PriorityList
              tickets={filteredAndSortedTickets}
              onOpenVerifyModal={(ticket) => setVerifyingTicket(ticket)}
              onOpenAssignModal={(ticket) => setAssigningTicket(ticket)}
              onSelectTicket={(ticket) => setSelectedTicketId(ticket.id)}
              selectedTicketId={selectedTicketId}
            />
          </div>

          {/* Right Column: Live Map Plotter Slot (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <MapPlaceholder
              tickets={filteredAndSortedTickets}
              onSelectTicket={(ticket) => setSelectedTicketId(ticket.id)}
              selectedTicketId={selectedTicketId}
            />
          </div>
        </div>
      </main>

      {/* Human-in-the-Loop Verification Modal */}
      <VerificationModal
        ticket={verifyingTicket}
        isOpen={Boolean(verifyingTicket)}
        onClose={() => setVerifyingTicket(null)}
        onConfirmVerify={handleConfirmVerify}
        onDismissTicket={handleDismissTicket}
      />

      {/* Volunteer Assignment Modal */}
      <AssignVolunteerModal
        ticket={assigningTicket}
        isOpen={Boolean(assigningTicket)}
        onClose={() => setAssigningTicket(null)}
        onConfirmAssign={handleConfirmAssign}
      />

      {/* SMS Simulator Modal */}
      <SmsSimulatorModal
        isOpen={isSmsSimulatorOpen}
        onClose={() => setIsSmsSimulatorOpen(false)}
        onSendSms={handleSendSimulatedSms}
      />
    </div>
  );
}
