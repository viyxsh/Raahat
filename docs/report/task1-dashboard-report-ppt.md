# Task 1: Coordinator Dashboard UI — Report & Presentation Content
**Project**: RAAHAT — Disaster Relief & Emergency Response Platform  
**Owner**: Task 1 (Coordinator Dashboard UI)  
**Format Guidelines**: Times New Roman 12/14pt, single-spaced  

---

## 📄 Academic Report Sections

### Chapter 3: Front-End Architecture & Dashboard Specification

#### 3.1 Overview of the Coordinator Dashboard
The Coordinator Dashboard serves as the central operational hub for the RAAHAT disaster response platform. Designed as a high-density, low-latency Single Page Application (SPA), the dashboard aggregates emergency reports originating from both low-bandwidth SMS channels and high-bandwidth Web portals into a unified triaged stream. 

The primary design objectives of the front-end subsystem are:
1. **Minimizing Cognitive Fatigue**: In high-stress emergency operations, visual clutter leads to dispatch delays. The interface employs a strict 4-tier urgency color system (Red: Critical, Amber: High, Blue: Medium, Green: Low).
2. **Deterministic Information Hierarchy**: Requests are automatically ranked based on urgency weighting and request aging to prevent starvation of non-critical but time-sensitive requests.
3. **Decoupled Architecture for Team Integration**: The dashboard provides explicit interface boundaries for Task 2 (Geospatial Map integration) and Task 3 (FastAPI REST service layer).

#### 3.2 Component Hierarchy & Technology Stack
- **Framework**: React 18 with Vite for optimized bundle size and fast hot-module replacement.
- **Styling**: Tailwind CSS configured with a specialized high-contrast dark emergency color palette (`#0f172a` base).
- **Icons & Visual Semantics**: Lucide React providing SVG iconography for emergency classifications (Medical 🩺, Water 💧, Shelter 🏕️, Infrastructure ⚠️).
- **Core Components**:
  - `Header`: Displays system operational mode, FastAPI connection heartbeat, auto-refresh toggles, and direct trigger for the SMS simulator.
  - `StatsOverview`: Aggregates active incident metrics, critical incident counters, pending AI reviews, and active rescue dispatches.
  - `FilterBar`: Multi-dimensional search and filtering by urgency level, category, and review status.
  - `PriorityList` & `RequestCard`: Priority-sorted incident list featuring timestamp aging, AI confidence indicators, and actionable status badges.
  - `VerificationModal`: Human-in-the-Loop interface for confirming, editing, or dismissing AI-flagged duplicate or ambiguous reports.
  - `AssignVolunteerModal`: Modal drawer for selecting and dispatching available NSS/volunteer units to verified incidents.
  - `SmsSimulatorModal`: Interactive test interface invoking `POST /simulate/sms` to demonstrate end-to-end ingestion during evaluations.

---

### Chapter 4: Dashboard Working Principle & Operational Logic

#### 4.1 Priority Sorting & Triage Lifecycle
The dashboard implements an active triage lifecycle ensuring human oversight over AI decisions:

$$\text{Triage State Machine: } \text{New / Flagged} \xrightarrow{\text{Coordinator Review}} \text{Verified} \xrightarrow{\text{Dispatch}} \text{Assigned} \xrightarrow{\text{Field Completion}} \text{Resolved}$$

1. **Intake & AI Pre-Processing**: Requests entering the system are assigned an AI urgency score and category. If the AI detects high spatial/semantic similarity to an existing ticket, the ticket is assigned `status: "flagged"`.
2. **Priority Ordering**: Tickets are sorted dynamically using an urgency weighting function:
   $$\text{Weight}(\text{Critical}) = 4 > \text{Weight}(\text{High}) = 3 > \text{Weight}(\text{Medium}) = 2 > \text{Weight}(\text{Low}) = 1$$
   Ties are broken chronologically so that older unassigned requests rise in priority.
3. **Human-in-the-Loop (HITL) Verification**: When an operator inspects a flagged report, they can validate the AI tags, alter the classification, or dismiss the ticket as spam/duplicate with a single click.
4. **Volunteer Assignment**: Once verified, the coordinator selects an available volunteer team (from the NSS/Civil Defense directory) and assigns the ticket, updating the status in real time.

#### 4.2 Individual Contribution
> **Individual Contribution (Task 1 Owner):**  
> *"As the owner of Task 1 (Dashboard UI), I engineered the complete React-based coordinator front-end architecture. I developed the responsive layout, the priority-sorted request feed, the interactive Human-in-the-Loop verification/dismissal modal, and the volunteer dispatch drawer. I also authored the client-side API abstraction layer (`api.js`) that supports transparent offline mock data fallback, ensuring that our front-end and live map (Task 2) remained unblocked and testable prior to the finalization of the backend API (Task 3)."*

---

### Chapter 5: Verification, Screenshots & Evaluation

#### 5.1 Test Scenarios & Results
1. **Scenario 1 — Live Ingestion & Instant Prioritization**: Simulated an incoming SMS (*"URGENT: Water entered ground floor, elderly asthma patient needs oxygen"*). The ticket immediately populated at the top of the Critical queue with red priority badges.
2. **Scenario 2 — Duplicate Report Dismissal**: Injected a corroborating report from the same area. The system flagged the ticket (`⚠️ Flagged Duplicate`), allowing the coordinator to inspect and dismiss it without cluttering the active dispatch queue.
3. **Scenario 3 — Dispatch Workflow**: Successfully transitioned verified tickets to `Assigned` status with named NSS units, verifying real-time KPI card updates.

---

## 📽️ Presentation (PPT) Slides Content

### Slide 1: Coordinator Dashboard Module
- **Title**: Module 1 — Intelligent Coordinator Dashboard
- **Subtitle**: Unified Multi-Channel Triage & Dispatch Center
- **Key Talking Points**:
  - **Single Pane of Glass**: Merges raw SMS text streams and web requests into a structured, priority-ranked emergency feed.
  - **AI Triage with Human-in-the-Loop**: Empowers coordinators to verify, adjust, or dismiss AI-flagged duplicates before dispatching field personnel.
  - **Real-Time Operational KPIs**: Live tracking of critical incidents, pending reviews, and active volunteer teams.
  - **Resilient Decoupled Architecture**: Built-in mock fallback allowing zero-downtime offline demonstrations.

### Slide 2: Live Demo Walkthrough
- **Title**: Step-by-Step Demo Flow
- **Demonstration Sequence**:
  1. **Simulate SMS Intake**: Open SMS Simulator $\to$ Submit *"NEED WATER SECTOR 3"*.
  2. **Priority Queueing**: Observe new high-priority ticket appear with category badge and timestamp.
  3. **Review AI Flag**: Open `VerificationModal` for an ambiguous report $\to$ Adjust category to *Medical* $\to$ Click *Verify & Approve*.
  4. **Dispatch Personnel**: Open `AssignVolunteerModal` $\to$ Assign *NSS Unit 3* $\to$ Status transitions to *Assigned*.
