import React from 'react';
import { NavLink } from 'react-router-dom';
import { Stethoscope, Monitor, UserCheck } from 'lucide-react';

export default function Navbar({ isConnected }) {
  return (
    <nav className="navbar" aria-label="Main Navigation">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Stethoscope aria-hidden="true" />
          <span>Queue Cure</span>
        </div>
        
        <div className="navbar-links">
          <NavLink 
            to="/" 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            end
          >
            <Monitor aria-hidden="true" size={18} />
            <span>Waiting Room</span>
          </NavLink>
          
          <NavLink 
            to="/receptionist" 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <UserCheck aria-hidden="true" size={18} />
            <span>Receptionist Desk</span>
          </NavLink>
          
          <div 
            className={`status-badge ${isConnected ? 'connected' : 'disconnected'}`}
            aria-live="polite"
          >
            <span className="dot" aria-hidden="true"></span>
            <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
