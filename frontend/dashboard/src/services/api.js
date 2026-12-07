import { INITIAL_MOCK_TICKETS } from '../data/mockTickets';

// Base URL for Task 3 FastAPI backend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// In-memory fallback store when backend is offline
let localTicketsStore = [...INITIAL_MOCK_TICKETS];
let isBackendLive = false;

/**
 * Check if the FastAPI backend is running
 */
export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);
    const res = await fetch(`${API_BASE_URL}/requests`, { signal: controller.signal });
    clearTimeout(timeoutId);
    isBackendLive = res.ok;
    return isBackendLive;
  } catch {
    isBackendLive = false;
    return false;
  }
}

/**
 * Fetch all tickets matching Task 3 contract: GET /requests -> { tickets: [...] }
 */
export async function getRequests() {
  try {
    const res = await fetch(`${API_BASE_URL}/requests`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const data = await res.json();
    isBackendLive = true;
    return { tickets: data.tickets || data, source: 'backend' };
  } catch {
    // Graceful fallback to mock data
    isBackendLive = false;
    return { tickets: localTicketsStore, source: 'mock' };
  }
}

/**
 * Simulate incoming SMS matching Task 3 contract:
 * POST /simulate/sms -> { message, phone, lat, lng }
 */
export async function simulateIncomingSms({ message, phone, lat, lng }) {
  const payload = {
    message,
    phone: phone || "+919876500000",
    lat: parseFloat(lat) || 23.2300,
    lng: parseFloat(lng) || 77.4100
  };

  try {
    const res = await fetch(`${API_BASE_URL}/simulate/sms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (res.ok) {
      const data = await res.json();
      isBackendLive = true;
      return { success: true, ticket: data.ticket || data, source: 'backend' };
    }
  } catch {
    // Offline local simulation
  }

  // Fallback: create mock ticket locally with rule-based estimation
  const lowerMsg = message.toLowerCase();
  let category = 'other';
  let urgency = 'medium';

  if (lowerMsg.includes('medical') || lowerMsg.includes('oxygen') || lowerMsg.includes('heart') || lowerMsg.includes('patient') || lowerMsg.includes('doctor')) {
    category = 'medical';
    urgency = 'critical';
  } else if (lowerMsg.includes('water') || lowerMsg.includes('drinking') || lowerMsg.includes('paani') || lowerMsg.includes('food') || lowerMsg.includes('ration')) {
    category = 'water';
    urgency = lowerMsg.includes('urgent') || lowerMsg.includes('need') ? 'high' : 'medium';
  } else if (lowerMsg.includes('stuck') || lowerMsg.includes('trapped') || lowerMsg.includes('phas') || lowerMsg.includes('shelter') || lowerMsg.includes('flood')) {
    category = 'shelter';
    urgency = lowerMsg.includes('urgent') || lowerMsg.includes('jaldi') ? 'critical' : 'high';
  }

  const newMockTicket = {
    id: `TCK-${Math.floor(1000 + Math.random() * 9000)}`,
    text: message,
    phone: payload.phone,
    lat: payload.lat,
    lng: payload.lng,
    category,
    urgency,
    status: 'new',
    channel: 'sms',
    ai_confidence: 0.89,
    ai_summary: `AI classified as ${category.toUpperCase()} (${urgency} urgency)`,
    created_at: new Date().toISOString()
  };

  localTicketsStore = [newMockTicket, ...localTicketsStore];
  return { success: true, ticket: newMockTicket, source: 'mock' };
}

/**
 * Update ticket status (verify, dismiss, assign)
 */
export async function updateTicketStatus(ticketId, newStatus, extraData = {}) {
  try {
    const res = await fetch(`${API_BASE_URL}/requests/${ticketId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, ...extraData })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Backend offline fallback
  }

  // Local state update
  localTicketsStore = localTicketsStore.map(t => {
    if (t.id === ticketId) {
      return {
        ...t,
        status: newStatus,
        ...(extraData.assigned_to ? { assigned_to: extraData.assigned_to } : {}),
        ...(extraData.verified_by ? { verified_by: extraData.verified_by } : {}),
        ...(extraData.category ? { category: extraData.category } : {}),
        ...(extraData.urgency ? { urgency: extraData.urgency } : {})
      };
    }
    return t;
  });

  return { success: true, status: newStatus };
}
