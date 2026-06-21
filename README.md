# Queue Cure 🏥

**Queue Cure** is a modern, professional, real-time clinic queue management and patient waiting room display system. It is designed to optimize clinic wait times by providing receptionists and patients with synchronized, live visibility of the queue.

This project features a dual-dashboard layout built on **React (Vite)**, **Node.js (Express)**, and **Socket.IO** for instantaneous communications, styled using a high-quality, custom **Vanilla CSS** design system.

---

## 🏗️ Architecture & Real-Time Data Flow

Below is the layout showing how the Patient Waiting Room display and the Receptionist Dashboard communicate in real-time through the Express in-memory state server:

```mermaid
graph TD
    Client1[Receptionist Dashboard] -- "1. addPatient / callNext (Emit)" --> Server[Node.js + Express + Socket.IO Server]
    Client1 -- "2. updateAnnouncement (Emit)" --> Server
    Server -- "3. In-Memory State Updates" --> ServerState[State: Queue, Stats, DoctorStatus]
    ServerState -- "4. queueUpdated / announcementUpdated (Broadcast)" --> Client1
    ServerState -- "4. queueUpdated / announcementUpdated (Broadcast)" --> Client2[Patient Waiting Room Display]
```

---

## ⚡ Socket.IO Event Flow Diagram

This flow diagram illustrates a typical scenario where a patient is registered, called, and an announcement is broadcasted:

```mermaid
sequenceDiagram
    participant R as Receptionist Dashboard
    participant S as Socket.IO Server
    participant W as Patient Waiting Room
    
    Note over R, W: Initial Load
    S->>R: Emit: initialState (In-Memory Queue & Stats)
    S->>W: Emit: initialState (In-Memory Queue & Stats)
    
    Note over R, W: Patient Registration
    R->>S: Emit: addPatient { name: "Brundha Sri", age: 20 }
    Note over S: Generates Token T006, pushes to array, increments stats
    S-->>R: Emit: patientAddedSuccess { token: "T006" } (Triggers toast notification)
    S->>R: Broadcast: queueUpdated { queue, stats }
    S->>W: Broadcast: queueUpdated { queue, stats }
    
    Note over R, W: Receptionist Calls Next Patient
    R->>S: Emit: callNext
    Note over S: Marks T005 Served, sets T006 status to "Serving"
    S->>R: Broadcast: queueUpdated { queue, stats }
    S->>W: Broadcast: queueUpdated { queue, stats }
    
    Note over R, W: Live Announcement Broadcast
    R->>S: Emit: updateAnnouncement "Doctor will return at 2:00 PM"
    S->>R: Broadcast: announcementUpdated "Doctor will return at 2:00 PM"
    S->>W: Broadcast: announcementUpdated "Doctor will return at 2:00 PM"
```

---

## 🌟 Key Features

### 📋 Receptionist Desk
- **Patient Registration**: Capture name, age, and phone number with field validations. Automatically issues a sequential token (e.g. `T001`).
- **One-click Operations**: Instantly call the next patient in line.
- **Doctor Status Panel**: Update status (e.g., Available, Consulting, On Break, Offline), current shift, and next break time.
- **Wait Time Configurations**: Dynamically modify average consultation speed to adjust estimated waiting times.
- **Announcement Broadcaster**: Send scroll-marquee messages to all screens.
- **Reset Daily Queue**: Clear the token records to start a new day.
- **System Metrics Card**: View total registered, total waiting, current serving, and elapsed queue logs.

### 📺 Patient Waiting Room Display
- **Now Serving Hero Widget**: Prominently highlights the currently called token & name with clean typography and animations.
- **Upcoming Patients Ticker**: List of the next 5 patients waiting in line.
- **Throughput Progress Bar**: Visualizes served vs. total registered percentage.
- **Adaptive Wait Status Indicator**: Automatically displays `🟢 Comfortable Wait`, `🟡 Moderate Wait`, or `🔴 Busy Hour` based on estimated wait calculations.
- **Live Info Widgets**: Displays active doctor shift, shift break alerts, and desk contact information.
- **Clock Widget**: Real-time updating clock with weekday formatting.
- **Live Alert Banner**: Ticker displaying active messages published by receptionists.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite, custom component modules), React Router DOM (v6)
- **Backend**: Node.js, Express.js (HTTP and Cors configuration)
- **Real-Time Synchronizer**: Socket.IO & Socket.IO Client (WebSockets)
- **Styling**: Vanilla CSS (Custom custom properties, grid layouts, fluid typography, focus accessibility rings, pulse animations)
- **Icons**: Lucide React
- **Diagnostics**: Concurrently (multi-server orchestration)

---

## 🚀 Installation & Local Development

Follow these steps to run Queue Cure on your local machine:

### Prerequisites
- Node.js (v18 or higher recommended)
- npm

### Setup Instructions

1. **Install Dependencies**:
   From the root folder of the project, run the installation script:
   ```bash
   npm run install:all
   ```
   This will install package dependencies in both the `client/` and `server/` folders, along with workspace dependencies.

2. **Start Dev Servers**:
   Run both frontend client and backend server concurrently:
   ```bash
   npm run dev
   ```
   
   This script triggers:
   - **Vite Frontend Dev Server**: running at `http://localhost:5173`
   - **Express + Socket.IO Server**: running at `http://localhost:5000`

3. **Access the Screens**:
   - Open a browser window to `http://localhost:5173/` for the **Patient Waiting Room Display**.
   - Open another browser window to `http://localhost:5173/receptionist` for the **Receptionist Dashboard**.

---

## ♿ Accessibility (A11y) & UX Compliance

- **Semantic Elements**: Built using standard `<header>`, `<main>`, `<aside>`, `<nav>`, and `<section>` components.
- **Form Controls**: Explicit labels linked to inputs via matching `id` and `htmlFor` properties.
- **Keyboard Navigation**: Form inputs, select tags, and buttons are fully navigable via `Tab` key with high-contrast active outlines (`:focus-visible`).
- **Screen Readers**: Aria labels (`aria-label`, `aria-live`, `aria-describedby`, `aria-hidden`) implemented where necessary to ensure screen reader software parses queue updates properly.
