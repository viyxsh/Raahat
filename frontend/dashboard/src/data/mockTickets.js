/**
 * Shared Mock Dataset matching Task 3 (FastAPI schema) & Task 4 (AI Classifier outputs).
 * Used for development, testing, and offline demos.
 */
export const INITIAL_MOCK_TICKETS = [
  {
    id: "TCK-1001",
    text: "URGENT: Water entered ground floor, elderly asthma patient needs immediate oxygen & evacuation at Sector 4 Plot 12",
    phone: "+919876543210",
    lat: 23.2324,
    lng: 77.4126,
    category: "medical",
    urgency: "critical",
    status: "new",
    channel: "sms",
    ai_confidence: 0.96,
    ai_summary: "Elderly medical emergency; oxygen & evacuation required.",
    created_at: new Date(Date.now() - 1000 * 60 * 6).toISOString(), // 6 mins ago
  },
  {
    id: "TCK-1002",
    text: "Water level rising rapidly in Sector 4 near Plot 14, two people stuck on terrace",
    phone: "+919811223344",
    lat: 23.2330,
    lng: 77.4131,
    category: "shelter",
    urgency: "high",
    status: "flagged", // AI flagged duplicate of TCK-1001 or needs verification
    channel: "sms",
    ai_confidence: 0.74,
    flag_reason: "High spatial & text proximity with TCK-1001 (Potential Duplicate / Corroborating Report)",
    created_at: new Date(Date.now() - 1000 * 60 * 12).toISOString(), // 12 mins ago
  },
  {
    id: "TCK-1003",
    text: "NEED DRINKING WATER AND FOOD PACKETS FOR 15 CHILDREN AT COMMUNITY HALL SECTOR 3",
    phone: "+919988776655",
    lat: 23.2185,
    lng: 77.4021,
    category: "water",
    urgency: "high",
    status: "verified",
    channel: "sms",
    ai_confidence: 0.92,
    ai_summary: "Bulk potable water & ration required for 15 children.",
    created_at: new Date(Date.now() - 1000 * 60 * 25).toISOString(), // 25 mins ago
  },
  {
    id: "TCK-1004",
    text: "Tree fallen on main road blocking ambulance route towards City Hospital",
    phone: "+919123456789",
    lat: 23.2450,
    lng: 77.4280,
    category: "other",
    urgency: "medium",
    status: "assigned",
    assigned_to: "NSS Rescue Unit 3 (Ramesh K.)",
    channel: "web",
    ai_confidence: 0.88,
    ai_summary: "Route blockage obstructing hospital corridor.",
    created_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
  },
  {
    id: "TCK-1005",
    text: "Ghar me paani ghus gaya hai 4 log phas gaye hain please help jaldi bhejo",
    phone: "+919765432100",
    lat: 23.2210,
    lng: 77.3980,
    category: "shelter",
    urgency: "critical",
    status: "new",
    channel: "sms",
    ai_confidence: 0.95,
    ai_summary: "Hinglish distress report: 4 persons trapped inside flooded residence.",
    created_at: new Date(Date.now() - 1000 * 60 * 3).toISOString(), // 3 mins ago
  },
  {
    id: "TCK-1006",
    text: "Need blankets and dry clothes at relief camp 2",
    phone: "+919456123789",
    lat: 23.2505,
    lng: 77.4350,
    category: "shelter",
    urgency: "low",
    status: "verified",
    channel: "web",
    ai_confidence: 0.91,
    ai_summary: "Non-critical supply requisition for relief center.",
    created_at: new Date(Date.now() - 1000 * 60 * 90).toISOString(), // 90 mins ago
  }
];

export const MOCK_VOLUNTEERS = [
  { id: "VOL-1", name: "Ramesh Kumar", team: "NSS Unit 3", contact: "+919811002233", status: "busy", activeTask: "TCK-1004" },
  { id: "VOL-2", name: "Priya Sharma", team: "Red Cross Volunteer Team A", contact: "+919822003344", status: "available", location: "Sector 3 Relief Hub" },
  { id: "VOL-3", name: "Ankit Verma", team: "Civil Defense Corps", contact: "+919833004455", status: "available", location: "Bhopal Central Hub" },
  { id: "VOL-4", name: "Sneha Patel", team: "Community Quick Response", contact: "+919844005566", status: "available", location: "Sector 4 Emergency Point" }
];
