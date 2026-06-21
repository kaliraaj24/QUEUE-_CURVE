import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);

// Configure Socket.IO with CORS
const io = new Server(httpServer, {
  cors: {
    origin: '*', // Allow connections from frontend dev server
    methods: ['GET', 'POST']
  }
});

// In-memory application state
const state = {
  queue: [
    {
      id: 'T001',
      name: 'Ravi Kumar',
      age: 35,
      phone: '9876543201',
      registeredAt: new Date(Date.now() - 120 * 60000).toISOString(), // 2 hours ago
      status: 'Served'
    },
    {
      id: 'T002',
      name: 'Priya N',
      age: 24,
      phone: '9876543202',
      registeredAt: new Date(Date.now() - 90 * 60000).toISOString(), // 1.5 hours ago
      status: 'Served'
    },
    {
      id: 'T003',
      name: 'Arjun M',
      age: 41,
      phone: '9876543203',
      registeredAt: new Date(Date.now() - 30 * 60000).toISOString(), // 30 mins ago
      status: 'Serving'
    },
    {
      id: 'T004',
      name: 'Meena S',
      age: 29,
      phone: '9876543204',
      registeredAt: new Date(Date.now() - 15 * 60000).toISOString(), // 15 mins ago
      status: 'Waiting'
    },
    {
      id: 'T005',
      name: 'Karthik R',
      age: 31,
      phone: '9876543205',
      registeredAt: new Date(Date.now() - 5 * 60000).toISOString(), // 5 mins ago
      status: 'Waiting'
    }
  ],
  stats: {
    totalTokensIssuedToday: 5,
    patientsServedToday: 2,
    avgConsultationTime: 12 // in minutes
  },
  doctorStatus: {
    name: 'Dr. Priya Sharma',
    qualification: 'MBBS, MD',
    specialization: 'General Medicine',
    experience: '12 Years',
    consultationHours: '09:00 AM - 01:00 PM, 04:00 PM - 08:00 PM',
    status: 'Consulting Patients', // 'Available' | 'Consulting Patients' | 'On Break' | 'Offline'
    clinicName: 'HealthCare Clinic',
    nextBreak: '1:00 PM',
    currentShift: 'Morning Session'
  },
  clinicInfo: {
    name: 'HealthCare Clinic',
    address: '123 Medical Street, City Center',
    phone: '9876543210',
    emergency: '108',
    workingHours: '9 AM - 8 PM'
  },
  announcement: 'Welcome to HealthCare Clinic. Please maintain social distancing.'
};

// Helper function to get broadcast state
const getBroadcastState = () => {
  const waitingPatients = state.queue.filter(p => p.status === 'Waiting');
  const currentServing = state.queue.find(p => p.status === 'Serving') || null;
  const servedCount = state.queue.filter(p => p.status === 'Served').length;

  return {
    queue: state.queue,
    stats: {
      ...state.stats,
      patientsServedToday: servedCount,
      patientsWaitingCount: waitingPatients.length,
      currentServingToken: currentServing ? currentServing.id : 'None',
      currentServingName: currentServing ? currentServing.name : 'No patient',
      currentServingPatient: currentServing
    },
    doctorStatus: state.doctorStatus,
    clinicInfo: state.clinicInfo,
    announcement: state.announcement
  };
};

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  
  // Send current state upon connection
  socket.emit('initialState', getBroadcastState());

  // Allow client to request state on-demand (prevents connection race conditions)
  socket.on('requestState', () => {
    socket.emit('initialState', getBroadcastState());
  });

  // Register a new patient
  socket.on('addPatient', (patientData) => {
    state.stats.totalTokensIssuedToday += 1;
    const tokenStr = `T${String(state.stats.totalTokensIssuedToday).padStart(3, '0')}`;
    
    const newPatient = {
      id: tokenStr,
      name: patientData.name,
      age: patientData.age ? parseInt(patientData.age, 10) : '',
      phone: patientData.phone || '',
      registeredAt: new Date().toISOString(),
      status: 'Waiting'
    };

    state.queue.push(newPatient);
    
    // Broadcast updated state to all connected clients
    io.emit('queueUpdated', getBroadcastState());
    
    // Notify the sending client specifically with a success and the token
    socket.emit('patientAddedSuccess', { token: tokenStr, name: newPatient.name });
  });

  // Call the next patient in queue
  socket.on('callNext', () => {
    // 1. Mark current serving patient as Served
    const activeIndex = state.queue.findIndex(p => p.status === 'Serving');
    if (activeIndex !== -1) {
      state.queue[activeIndex].status = 'Served';
      state.stats.patientsServedToday += 1;
    }

    // 2. Find next waiting patient
    const nextIndex = state.queue.findIndex(p => p.status === 'Waiting');
    if (nextIndex !== -1) {
      state.queue[nextIndex].status = 'Serving';
    }

    io.emit('queueUpdated', getBroadcastState());
  });

  // Update live announcements
  socket.on('updateAnnouncement', (message) => {
    state.announcement = message;
    io.emit('announcementUpdated', state.announcement);
  });

  // Update doctor status / details
  socket.on('updateDoctorStatus', (doctorData) => {
    state.doctorStatus = {
      ...state.doctorStatus,
      ...doctorData
    };
    io.emit('doctorStatusUpdated', state.doctorStatus);
  });

  // Update average consultation time
  socket.on('updateAvgConsultationTime', (time) => {
    state.stats.avgConsultationTime = parseInt(time, 10) || 15;
    io.emit('queueUpdated', getBroadcastState());
  });

  // Update clinic details
  socket.on('updateClinicInfo', (clinicData) => {
    state.clinicInfo = {
      ...state.clinicInfo,
      ...clinicData
    };
    io.emit('queueUpdated', getBroadcastState());
  });

  // Reset queue data for the day
  socket.on('resetQueue', () => {
    state.queue = [];
    state.stats.totalTokensIssuedToday = 0;
    state.stats.patientsServedToday = 0;
    io.emit('queueUpdated', getBroadcastState());
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// Basic diagnostic endpoints
app.get('/api/status', (req, res) => {
  res.json({ status: 'Online', ...getBroadcastState() });
});

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Queue Cure Backend Service</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; background-color: #f8fafc; color: #0f172a; text-align: center; padding: 4rem 2rem; }
        .container { max-width: 600px; margin: 0 auto; background: white; padding: 2.5rem; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
        h1 { color: #0f766e; margin-bottom: 0.5rem; }
        p { color: #475569; line-height: 1.6; margin-bottom: 1.5rem; }
        .badge { display: inline-flex; align-items: center; gap: 0.4rem; font-weight: 700; color: #059669; background-color: #ecfdf5; border: 1px solid #a7f3d0; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.85rem; }
        .links { display: flex; justify-content: center; gap: 1rem; margin-top: 2rem; }
        .btn { display: inline-block; padding: 0.75rem 1.5rem; border-radius: 8px; font-weight: 600; text-decoration: none; transition: all 0.2s; }
        .btn-primary { background-color: #0f766e; color: white; }
        .btn-primary:hover { background-color: #115e59; }
        .btn-outline { border: 1px solid #cbd5e1; color: #475569; }
        .btn-outline:hover { background-color: #f8fafc; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Queue Cure Backend API</h1>
        <div class="badge">🟢 API Server Online</div>
        <p style="margin-top: 1.5rem;">The Express API and Socket.IO service is active and listening for live queue operations. Please open the React client application to access the user interfaces.</p>
        <div class="links">
          <a href="http://localhost:5173" class="btn btn-primary">Open Client Dashboard (Port 5173)</a>
          <a href="/api/status" class="btn btn-outline" target="_blank">View Raw State JSON</a>
        </div>
      </div>
    </body>
    </html>
  `);
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
