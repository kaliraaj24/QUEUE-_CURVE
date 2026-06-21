import React, { useState, useEffect } from 'react';
import { socket } from '../services/socket';
import { 
  UserPlus, 
  Play, 
  RotateCcw, 
  Megaphone, 
  Settings, 
  Users, 
  Search,
  CheckCircle,
  Clock,
  Briefcase,
  AlertTriangle,
  Info
} from 'lucide-react';

export default function Receptionist({ state, isConnected }) {
  // Patient Form State
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [formErrors, setFormErrors] = useState({});

  // Announcement Broadcaster State
  const [announcementText, setAnnouncementText] = useState(state.announcement || '');

  // Doctor Settings State
  const [docStatus, setDocStatus] = useState(state.doctorStatus.status || 'Available');
  const [docShift, setDocShift] = useState(state.doctorStatus.currentShift || 'Morning Session');
  const [docBreak, setDocBreak] = useState(state.doctorStatus.nextBreak || '1:00 PM');
  const [avgTime, setAvgTime] = useState(state.stats.avgConsultationTime || 12);

  // Search Filter State
  const [searchQuery, setSearchQuery] = useState('');

  // Toast Notifications State
  const [toasts, setToasts] = useState([]);

  // Sync internal state when prop changes
  useEffect(() => {
    setAnnouncementText(state.announcement || '');
    setDocStatus(state.doctorStatus.status || 'Available');
    setDocShift(state.doctorStatus.currentShift || 'Morning Session');
    setDocBreak(state.doctorStatus.nextBreak || '1:00 PM');
    setAvgTime(state.stats.avgConsultationTime || 12);
  }, [state]);

  // Listen for socket toast feedback
  useEffect(() => {
    function handleSuccess(data) {
      addToast('success', `Success: Token ${data.token} issued to ${data.name}!`);
    }

    socket.on('patientAddedSuccess', handleSuccess);
    return () => {
      socket.off('patientAddedSuccess', handleSuccess);
    };
  }, []);

  const addToast = (type, message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleRegisterPatient = (e) => {
    e.preventDefault();
    const errors = {};
    if (!patientName.trim()) {
      errors.name = 'Patient name is required';
    }
    if (patientAge && (isNaN(patientAge) || parseInt(patientAge) <= 0 || parseInt(patientAge) > 120)) {
      errors.age = 'Please enter a valid age (1-120)';
    }
    if (patientPhone && !/^\d{10}$/.test(patientPhone.trim())) {
      errors.phone = 'Phone number must be a 10-digit number';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    
    // Emit addPatient event to socket server
    socket.emit('addPatient', {
      name: patientName.trim(),
      age: patientAge.trim(),
      phone: patientPhone.trim()
    });

    // Clear form inputs
    setPatientName('');
    setPatientAge('');
    setPatientPhone('');
  };

  const handleCallNext = () => {
    socket.emit('callNext');
    addToast('info', 'Calling next patient in queue...');
  };

  const handleUpdateAnnouncement = (e) => {
    e.preventDefault();
    socket.emit('updateAnnouncement', announcementText.trim());
    addToast('success', 'Announcement updated successfully!');
  };

  const handleSaveDoctorSettings = (e) => {
    e.preventDefault();
    
    // Update Doctor status details
    socket.emit('updateDoctorStatus', {
      status: docStatus,
      currentShift: docShift,
      nextBreak: docBreak
    });

    // Update Average consultation time
    socket.emit('updateAvgConsultationTime', avgTime);

    addToast('success', 'Doctor settings & consultation speed updated!');
  };

  const handleResetQueue = () => {
    if (window.confirm('Are you sure you want to reset the daily queue? All tokens will be cleared.')) {
      socket.emit('resetQueue');
      addToast('warning', 'Daily queue database has been reset.');
    }
  };

  // Filter queue by search query
  const filteredQueue = state.queue.filter(
    (p) =>
      p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="main-content">
      {/* Toast Alert Portal */}
      <div className="toast-container" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div className={`toast ${toast.type}`} key={toast.id}>
            {toast.type === 'success' && <CheckCircle size={16} style={{ color: 'var(--success)' }} />}
            {toast.type === 'info' && <Info size={16} style={{ color: 'var(--secondary)' }} />}
            {toast.type === 'warning' && <AlertTriangle size={16} style={{ color: 'var(--warning)' }} />}
            <div>{toast.message}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        
        {/* LEFT COLUMN: Receptionist Desk Inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Quick Controls Card */}
          <div className="card" style={{ borderLeft: '5px solid var(--secondary)' }}>
            <h2 className="card-title">
              <Settings aria-hidden="true" size={18} />
              <span>Queue Controls</span>
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.25rem' }}>
              <button 
                onClick={handleCallNext} 
                className="btn btn-secondary" 
                style={{ width: '100%', padding: '0.85rem' }}
                disabled={!isConnected || state.stats.patientsWaitingCount === 0}
              >
                <Play aria-hidden="true" size={18} />
                <span>Call Next Patient ({state.stats.patientsWaitingCount} waiting)</span>
              </button>

              <button 
                onClick={handleResetQueue} 
                className="btn btn-outline" 
                style={{ width: '100%', color: 'var(--danger)', borderColor: 'rgba(225,29,72,0.2)' }}
                disabled={!isConnected}
              >
                <RotateCcw aria-hidden="true" size={16} />
                <span>Reset Daily Queue</span>
              </button>
            </div>
          </div>

          {/* Patient Registration Card */}
          <div className="card">
            <h2 className="card-title">
              <UserPlus aria-hidden="true" size={18} />
              <span>Register Patient</span>
            </h2>
            
            <form onSubmit={handleRegisterPatient} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="patient-name">Patient Name *</label>
                <input 
                  id="patient-name" 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. John Doe"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                />
                {formErrors.name && <span className="error-text">{formErrors.name}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="patient-age">Age (Optional)</label>
                <input 
                  id="patient-age" 
                  type="number" 
                  className="form-control" 
                  placeholder="e.g. 35"
                  value={patientAge}
                  onChange={(e) => setPatientAge(e.target.value)}
                />
                {formErrors.age && <span className="error-text">{formErrors.age}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="patient-phone">Phone Number (Optional)</label>
                <input 
                  id="patient-phone" 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. 9876543210 (10 digits)"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                />
                {formErrors.phone && <span className="error-text">{formErrors.phone}</span>}
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={!isConnected}
              >
                <span>Register & Issue Token</span>
              </button>
            </form>
          </div>

          {/* Announcement Broadcaster Card */}
          <div className="card">
            <h2 className="card-title">
              <Megaphone aria-hidden="true" size={18} />
              <span>Live Announcement Broadcaster</span>
            </h2>
            
            <form onSubmit={handleUpdateAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="announcement-input">Marquee Broadcast Text</label>
                <textarea 
                  id="announcement-input" 
                  className="form-control" 
                  rows="3" 
                  placeholder="Enter message to scroll across all waiting room displays..."
                  value={announcementText}
                  onChange={(e) => setAnnouncementText(e.target.value)}
                  style={{ resize: 'none', fontFamily: 'inherit' }}
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="btn btn-outline" 
                style={{ width: '100%' }}
                disabled={!isConnected}
              >
                <span>Publish Announcement</span>
              </button>
            </form>
          </div>

          {/* Doctor Status / Clinic Settings Card */}
          <div className="card">
            <h2 className="card-title">
              <Briefcase aria-hidden="true" size={18} />
              <span>Duty Doctor Settings</span>
            </h2>
            
            <form onSubmit={handleSaveDoctorSettings} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="doctor-status-select">Doctor Status</label>
                <select 
                  id="doctor-status-select" 
                  className="form-control"
                  value={docStatus}
                  onChange={(e) => setDocStatus(e.target.value)}
                >
                  <option value="Available">🟢 Available</option>
                  <option value="Consulting Patients">🔵 Consulting Patients</option>
                  <option value="On Break">🟡 On Break</option>
                  <option value="Offline">🔴 Offline</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="doctor-shift-input">Current Shift</label>
                <input 
                  id="doctor-shift-input" 
                  type="text" 
                  className="form-control"
                  value={docShift}
                  onChange={(e) => setDocShift(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="doctor-break-input">Break Info / Return Time</label>
                <input 
                  id="doctor-break-input" 
                  type="text" 
                  className="form-control"
                  placeholder="e.g. 1:00 PM"
                  value={docBreak}
                  onChange={(e) => setDocBreak(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="consult-time-input">Avg. Consultation Time (Mins)</label>
                <input 
                  id="consult-time-input" 
                  type="number" 
                  className="form-control"
                  value={avgTime}
                  onChange={(e) => setAvgTime(e.target.value)}
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-outline" 
                style={{ width: '100%', marginTop: '0.25rem' }}
                disabled={!isConnected}
              >
                <span>Save Settings</span>
              </button>
            </form>
          </div>

        </div>

        {/* RIGHT COLUMN: Live Queue Grid & Table */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Desk Stats Summary */}
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-icon primary">
                <Users size={20} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Total Issued</span>
                <span className="stat-value">{state.stats.totalTokensIssuedToday}</span>
              </div>
            </div>
            
            <div className="stat-card">
              <div className="stat-icon warning">
                <Clock size={20} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Waiting</span>
                <span className="stat-value">{state.stats.patientsWaitingCount}</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon success">
                <CheckCircle size={20} />
              </div>
              <div className="stat-details">
                <span className="stat-label">Served</span>
                <span className="stat-value">{state.stats.patientsServedToday}</span>
              </div>
            </div>
          </div>

          {/* Patient Registry list */}
          <div className="card" style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--neutral-border)', paddingBottom: '0.75rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: 'none', paddingBottom: 0 }} className="card-title">
                <Users aria-hidden="true" size={18} />
                <span>Patient Queue Registry</span>
              </h2>
              
              {/* Search filter input */}
              <div style={{ position: 'relative', width: '220px' }}>
                <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="Search name or token..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: '2rem', paddingRight: '0.5rem', width: '100%', fontSize: '0.8rem', borderRadius: 'var(--radius-sm)' }}
                />
              </div>
            </div>

            <div className="table-container">
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Token</th>
                      <th>Patient Name</th>
                      <th>Age</th>
                      <th>Phone</th>
                      <th>Registered</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredQueue.length > 0 ? (
                      [...filteredQueue].reverse().map((patient) => (
                        <tr 
                          key={patient.id} 
                          className={patient.status === 'Serving' ? 'flash-highlight' : ''}
                          style={patient.status === 'Serving' ? { backgroundColor: 'var(--primary-glow)' } : {}}
                        >
                          <td style={{ fontWeight: 800, color: 'var(--secondary)' }}>{patient.id}</td>
                          <td style={{ fontWeight: 600 }}>{patient.name}</td>
                          <td>{patient.age || '-'}</td>
                          <td>{patient.phone || '-'}</td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                            {new Date(patient.registeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td>
                            <span className={`badge badge-${patient.status.toLowerCase()}`}>
                              <span className="dot" aria-hidden="true" style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'currentColor', display: 'inline-block', marginRight: '3px' }}></span>
                              {patient.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-light)' }}>
                          <Users size={24} style={{ display: 'block', margin: '0 auto 0.5rem', color: 'var(--neutral-border-hover)' }} />
                          {searchQuery ? 'No matching patients found.' : 'No patients registered in the queue today.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
