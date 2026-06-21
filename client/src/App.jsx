import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { socket } from './services/socket';
import Navbar from './components/Navbar';
import Receptionist from './pages/Receptionist';
import WaitingRoom from './pages/WaitingRoom';
import { Stethoscope } from 'lucide-react';

export default function App() {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [isLoaded, setIsLoaded] = useState(false);
  const [state, setState] = useState({
    queue: [],
    stats: {
      totalTokensIssuedToday: 0,
      patientsServedToday: 0,
      avgConsultationTime: 12,
      patientsWaitingCount: 0,
      currentServingToken: 'None',
      currentServingName: 'No patient',
      currentServingPatient: null
    },
    doctorStatus: {
      name: 'Dr. Priya Sharma',
      qualification: 'MBBS, MD',
      specialization: 'General Medicine',
      experience: '12 Years',
      consultationHours: '09:00 AM - 01:00 PM, 04:00 PM - 08:00 PM',
      status: 'Consulting Patients',
      clinicName: 'HealthCare Clinic',
      nextBreak: '1:00 PM',
      currentShift: 'Morning Session'
    },
    clinicInfo: {
      name: 'HealthCare Clinic',
      address: '123 Medical Street',
      phone: '9876543210',
      emergency: '108',
      workingHours: '9 AM - 8 PM'
    },
    announcement: 'Welcome to HealthCare Clinic.'
  });

  useEffect(() => {
    function onConnect() {
      setIsConnected(true);
    }

    function onDisconnect() {
      setIsConnected(false);
    }

    function onInitialState(initialData) {
      setState(initialData);
      setIsLoaded(true);
    }

    function onQueueUpdated(updatedState) {
      setState(updatedState);
      setIsLoaded(true);
    }

    function onAnnouncementUpdated(message) {
      setState((prev) => ({
        ...prev,
        announcement: message
      }));
    }

    function onDoctorStatusUpdated(docStatus) {
      setState((prev) => ({
        ...prev,
        doctorStatus: docStatus
      }));
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('initialState', onInitialState);
    socket.on('queueUpdated', onQueueUpdated);
    socket.on('announcementUpdated', onAnnouncementUpdated);
    socket.on('doctorStatusUpdated', onDoctorStatusUpdated);

    // Connect socket after registering all listeners to prevent race conditions
    socket.connect();
    
    // Request initial state on startup / reconnection / page mount
    socket.emit('requestState');

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('initialState', onInitialState);
      socket.off('queueUpdated', onQueueUpdated);
      socket.off('announcementUpdated', onAnnouncementUpdated);
      socket.off('doctorStatusUpdated', onDoctorStatusUpdated);
    };
  }, []);

  if (!isLoaded) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '1rem', backgroundColor: 'var(--neutral-bg)' }}>
        <div aria-hidden="true" style={{ width: '50px', height: '50px', border: '5px solid var(--neutral-border)', borderTop: '5px solid var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700, fontSize: '1.25rem' }}>
          <Stethoscope aria-hidden="true" />
          <span>Queue Cure is connecting...</span>
        </div>
        <p style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>Establishing secure connection to healthcare desk services.</p>
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}} />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Navbar isConnected={isConnected} />
      <Routes>
        <Route path="/" element={<WaitingRoom state={state} />} />
        <Route path="/receptionist" element={<Receptionist state={state} isConnected={isConnected} />} />
      </Routes>
    </BrowserRouter>
  );
}
