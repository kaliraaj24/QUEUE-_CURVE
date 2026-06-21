import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  Calendar, 
  Play, 
  AlertCircle, 
  Volume2, 
  Sparkles,
  PhoneCall,
  Activity,
  Heart
} from 'lucide-react';

export default function WaitingRoom({ state }) {
  const [time, setTime] = useState(new Date());

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format time (e.g. 10:45:12 AM)
  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  // Format date (e.g. Saturday, June 20)
  const formatDate = (date) => {
    return date.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  };

  const { queue, stats, doctorStatus, clinicInfo, announcement } = state;

  // Filter next 5 waiting patients
  const upcomingPatients = queue
    .filter(p => p.status === 'Waiting')
    .slice(0, 5);

  // Calculate wait time parameters
  const totalWaitTime = stats.patientsWaitingCount * stats.avgConsultationTime;
  
  // Decide wait indicator classes
  let waitStatusClass = 'short';
  let waitStatusTitle = 'Comfortable Wait';
  let waitStatusSub = 'Estimated wait is under 15 minutes.';
  
  if (totalWaitTime > 15 && totalWaitTime <= 45) {
    waitStatusClass = 'moderate';
    waitStatusTitle = 'Moderate Wait';
    waitStatusSub = `Estimated wait is around ${totalWaitTime} minutes.`;
  } else if (totalWaitTime > 45) {
    waitStatusClass = 'long';
    waitStatusTitle = 'Busy Hour';
    waitStatusSub = `Estimated wait is around ${totalWaitTime} minutes.`;
  }

  // Get doctor name initials for avatar
  const getDoctorInitials = (name) => {
    if (!name) return 'DR';
    const cleanName = name.replace(/Dr\.\s+/i, '');
    const parts = cleanName.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  };

  // Calculate progress fill percentage
  const totalTokens = stats.totalTokensIssuedToday || 0;
  const servedCount = stats.patientsServedToday || 0;
  const progressPercent = totalTokens > 0 ? Math.round((servedCount / totalTokens) * 100) : 0;

  // Doctor status CSS mapping
  const docStatusClassMap = {
    'Available': 'available',
    'Consulting Patients': 'consulting',
    'On Break': 'break',
    'Offline': 'offline'
  };
  const docStatusClass = docStatusClassMap[doctorStatus.status] || 'offline';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
      {/* Live Alert Announcement Banner */}
      {announcement && (
        <div className="announcement-banner" role="alert">
          <div className="announcement-badge">
            <Volume2 aria-hidden="true" size={14} />
            <span>Alert</span>
          </div>
          <div className="announcement-ticker">
            <span className="announcement-text">{announcement}</span>
          </div>
        </div>
      )}

      <main className="main-content">
        <div className="dashboard-grid three-col">
          
          {/* Column 1: Doctor Status & Clinic Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Doctor Info Card */}
            <div className="card">
              <h2 className="card-title">
                <Activity aria-hidden="true" size={18} />
                <span>Duty Doctor</span>
              </h2>
              
              <div className="doctor-avatar-container">
                <div className="doctor-avatar">
                  {getDoctorInitials(doctorStatus.name)}
                </div>
                <div className="doctor-main-info">
                  <span className="doctor-name">{doctorStatus.name}</span>
                  <span className="doctor-qualification">{doctorStatus.qualification}</span>
                </div>
              </div>

              <div className="doctor-widget-grid" style={{ marginTop: '0.5rem' }}>
                <div className="doctor-field">
                  <span className="doctor-field-label">Specialty</span>
                  <span className="doctor-field-val" style={{ color: 'var(--primary)' }}>
                    {doctorStatus.specialization}
                  </span>
                </div>
                <div className="doctor-field">
                  <span className="doctor-field-label">Experience</span>
                  <span className="doctor-field-val">{doctorStatus.experience}</span>
                </div>
                <div className="doctor-field">
                  <span className="doctor-field-label">Status</span>
                  <span className={`doctor-field-val status-indicator ${docStatusClass}`}>
                    {doctorStatus.status}
                  </span>
                </div>
                <div className="doctor-field">
                  <span className="doctor-field-label">Hours</span>
                  <span className="doctor-field-val" style={{ fontSize: '0.8rem', textAlign: 'right' }}>
                    {doctorStatus.consultationHours}
                  </span>
                </div>
                {doctorStatus.status === 'On Break' && doctorStatus.nextBreak && (
                  <div className="doctor-field" style={{ backgroundColor: 'var(--warning-bg)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                    <span className="doctor-field-label" style={{ color: 'var(--warning)' }}>Returns At</span>
                    <span className="doctor-field-val" style={{ color: 'var(--warning)' }}>{doctorStatus.nextBreak}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Clinic Contact & Info Card */}
            <div className="card">
              <h2 className="card-title">
                <Heart aria-hidden="true" size={18} />
                <span>Clinic Desk</span>
              </h2>
              <div className="doctor-widget-grid">
                <div className="doctor-field">
                  <span className="doctor-field-label">Clinic Name</span>
                  <span className="doctor-field-val">{clinicInfo.name}</span>
                </div>
                <div className="doctor-field">
                  <span className="doctor-field-label">Working Hours</span>
                  <span className="doctor-field-val">{clinicInfo.workingHours}</span>
                </div>
                <div className="doctor-field">
                  <span className="doctor-field-label">Contact Phone</span>
                  <span className="doctor-field-val" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <PhoneCall size={12} /> {clinicInfo.phone}
                  </span>
                </div>
                <div className="doctor-field" style={{ backgroundColor: 'var(--danger-bg)', padding: '0.4rem 0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(225,29,72,0.15)' }}>
                  <span className="doctor-field-label" style={{ color: 'var(--danger)', fontWeight: 700 }}>Emergency Helpline</span>
                  <span className="doctor-field-val" style={{ color: 'var(--danger)', fontWeight: 700 }}>
                    {clinicInfo.emergency}
                  </span>
                </div>
              </div>
            </div>
            
          </div>

          {/* Column 2: Now Serving Hero & Wait Estimator */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Now Serving Big Display */}
            <div className="waiting-room-hero">
              <span className="now-serving-badge">Now Serving</span>
              <div className="now-serving-token" aria-live="assertive">
                {stats.currentServingToken}
              </div>
              <div className="now-serving-name">
                {stats.currentServingName}
              </div>
              
              <div className="now-serving-status">
                <span className="now-serving-pulse" aria-hidden="true"></span>
                <span>Active Consultation in Progress</span>
              </div>
            </div>

            {/* Waiting Room Throughput and Progress */}
            <div className="card">
              <div className="progress-bar-container">
                <div className="progress-header">
                  <span>Daily Queue Progress</span>
                  <span>{progressPercent}% Served ({servedCount}/{totalTokens})</span>
                </div>
                <div className="progress-track" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progressPercent}>
                  <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
                </div>
              </div>
            </div>

            {/* Adaptive Wait Status Indicator */}
            <div className={`indicator-widget ${waitStatusClass}`}>
              <span className="indicator-pulse" aria-hidden="true"></span>
              <div className="indicator-text">
                <span className="indicator-title">{waitStatusTitle}</span>
                <span className="indicator-sub">{waitStatusSub}</span>
              </div>
            </div>
            
          </div>

          {/* Column 3: Clock & Upcoming Patient List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Clock Card */}
            <div className="card" style={{ padding: '1.25rem', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.02em', fontFamily: 'monospace' }}>
                  {formatTime(time)}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-light)', fontSize: '0.85rem', fontWeight: 600 }}>
                  <Calendar size={14} />
                  <span>{formatDate(time)}</span>
                </div>
              </div>
            </div>

            {/* Upcoming Patient Queue */}
            <div className="card" style={{ flex: 1 }}>
              <h2 className="card-title">
                <Users aria-hidden="true" size={18} />
                <span>Upcoming Queue</span>
              </h2>
              
              {upcomingPatients.length > 0 ? (
                <div className="coming-up-list">
                  {upcomingPatients.map((patient, index) => (
                    <div className="coming-up-item" key={patient.id}>
                      <span className="coming-up-token">{patient.id}</span>
                      <span className="coming-up-name">{patient.name}</span>
                      <span className="coming-up-age">Age: {patient.age}</span>
                    </div>
                  ))}
                  
                  {stats.patientsWaitingCount > 5 && (
                    <div style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: 600, padding: '0.25rem 0' }}>
                      + {stats.patientsWaitingCount - 5} more patients waiting
                    </div>
                  )}
                </div>
              ) : (
                <div className="empty-state">
                  <Sparkles className="empty-state-icon" aria-hidden="true" />
                  <p className="empty-state-title">No Waiting Patients</p>
                  <p style={{ fontSize: '0.8rem' }}>The queue is currently clear.</p>
                </div>
              )}
            </div>
            
          </div>

        </div>
      </main>
    </div>
  );
}
