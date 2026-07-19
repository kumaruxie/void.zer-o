import React, { useState, useEffect } from 'react';
import './App.css';
import MicReactiveBlob from './components/MicReactiveBlob';
import SpeechTerminal from './components/SpeechTerminal';

function App() {
  const [activeTab, setActiveTab] = useState('visualizer');
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState('STABLE');

  // Generate mock cyberpunk logs in the right panel for high-fidelity aesthetics
  useEffect(() => {
    const events = [
      'Initializing Void Audio Engine...',
      'Connected to audio stream input.',
      'Calibrating frequency mapping matrix...',
      'Glow threshold configured to dynamic.',
      'Node status: OK.',
      'Fluid dynamics render active.',
      'Synapse link: ONLINE.',
      'Acoustic resonance stabilized.',
      'Spectral filter: STANDBY.'
    ];

    let count = 0;
    const interval = setInterval(() => {
      const time = new Date().toLocaleTimeString().split(' ')[0];
      const newLog = `[${time}] ${events[count % events.length]}`;
      setLogs((prev) => [newLog, ...prev.slice(0, 10)]);
      count++;
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="App">
      {/* Sci-fi Overlay Scanlines */}
      <div className="scanlines"></div>
      <div className="scanline-sweep"></div>

      {/* Floating Liquid Glass Navbar */}
      <nav className="glass-navbar">
        <div className="navbar-logo">
          <span className="logo-glow">VOID</span> ZER-O
        </div>
        <div className="navbar-links">
          <button
            className={`nav-btn ${activeTab === 'visualizer' ? 'active' : ''}`}
            onClick={() => { setActiveTab('visualizer'); setStatus('STABLE'); }}
          >
            Visualizer
          </button>
          <button
            className={`nav-btn ${activeTab === 'diagnostics' ? 'active' : ''}`}
            onClick={() => { setActiveTab('diagnostics'); setStatus('DEVIATING'); }}
          >
            Telemetry
          </button>
          <button
            className={`nav-btn ${activeTab === 'network' ? 'active' : ''}`}
            onClick={() => { setActiveTab('network'); setStatus('SYNCING'); }}
          >
            Network
          </button>
        </div>
        <div className="navbar-status">
          <div className={`status-dot ${status.toLowerCase()}`}></div>
          <span className="status-text">{status}</span>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="app-container">
        {/* Left Side: React Blob + VOID ZER-O Branding */}
        <section className="left-panel">
          <div className="blob-wrapper">
            <MicReactiveBlob />
          </div>
          <div className="branding-title">
            <h1 className="title-text">VOID ZER-O</h1>
            <p className="subtitle-text">SOUND REACTIVE FLUID DYNAMICS</p>
          </div>
        </section>

        {/* Right Side: Cyberpunk Interface Panels */}
        <section className="right-panel">
          <div className="glass-card telemetry-card">
            <h2 className="card-header">CORE TELEMETRY</h2>
            <div className="telemetry-grid">
              <div className="telemetry-item full-width">
                <div className="telemetry-label-row">
                  <span className="label">SYNAPSE RESONANCE</span>
                  <span className="value accent-pink">88%</span>
                </div>
                <div className="hud-bar">
                  <div className="hud-bar-fill resonance-fill"></div>
                </div>
              </div>
              <div className="telemetry-item full-width">
                <div className="telemetry-label-row">
                  <span className="label">CORE FLUX LOAD</span>
                  <span className="value accent-blue">64%</span>
                </div>
                <div className="hud-bar">
                  <div className="hud-bar-fill load-fill"></div>
                </div>
              </div>
              <div className="telemetry-item">
                <span className="label">FREQUENCY GATE</span>
                <span className="value">512 HZ</span>
              </div>
              <div className="telemetry-item">
                <span className="label">DEVIATION INDEX</span>
                <span className="value">0.034ms</span>
              </div>
            </div>
          </div>

          <SpeechTerminal systemLogs={logs} />
        </section>
      </main>
    </div>
  );
}

export default App;
