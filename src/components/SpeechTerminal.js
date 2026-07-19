import React, { useState, useEffect, useRef } from 'react';

export default function SpeechTerminal({ systemLogs }) {
  const [activeTab, setActiveTab] = useState('system'); // 'system' or 'speech'
  const [transcripts, setTranscripts] = useState([]);
  const [interimText, setInterimText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [recognitionError, setRecognitionError] = useState(null);
  
  const recognitionRef = useRef(null);
  const recRefActive = useRef(false);
  const consoleEndRef = useRef(null);

  // Initialize Speech Recognition once
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setRecognitionError("Speech Recognition not supported in this browser.");
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setIsListening(true);
      setRecognitionError(null);
    };

    rec.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      if (final) {
        const time = new Date().toLocaleTimeString().split(' ')[0];
        setTranscripts((prev) => [...prev, `[${time}] ${final.trim()}`]);
        setInterimText('');
      } else {
        setInterimText(interim);
      }
    };

    rec.onerror = (event) => {
      console.warn("Speech recognition error:", event.error);
      if (event.error === 'not-allowed') {
        setRecognitionError("Microphone access denied.");
        setIsListening(false);
      }
    };

    rec.onend = () => {
      if (recRefActive.current) {
        try {
          rec.start();
        } catch (e) {
          console.error("Failed to auto-restart recognition:", e);
        }
      } else {
        setIsListening(false);
      }
    };

    recognitionRef.current = rec;
    recRefActive.current = true;

    // Start recognition automatically
    try {
      rec.start();
    } catch (e) {
      console.error("Failed to start speech recognition initially:", e);
    }

    return () => {
      recRefActive.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Scroll to bottom on new log line or transcript line
  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [systemLogs, transcripts, interimText, activeTab]);

  return (
    <div className="glass-card terminal-card flex-terminal">
      {/* Terminal Header */}
      <div className="terminal-header">
        <div className="terminal-tabs">
          <button 
            className={`terminal-tab-btn ${activeTab === 'system' ? 'active' : ''}`}
            onClick={() => setActiveTab('system')}
          >
            SYSTEM LOGS
          </button>
          <button 
            className={`terminal-tab-btn ${activeTab === 'speech' ? 'active' : ''}`}
            onClick={() => setActiveTab('speech')}
          >
            SPEECH TO TEXT
          </button>
        </div>
        <div className="status-indicator">
          <span className={`pulse-indicator ${isListening ? 'green' : 'orange'}`}></span>
          <span className="status-text-label font-mono">
            {isListening ? 'LIVE' : 'OFFLINE'}
          </span>
        </div>
      </div>

      {/* Console Display */}
      <div className="log-console-scrollable">
        {activeTab === 'system' ? (
          <div className="log-console font-mono">
            {systemLogs && systemLogs.length > 0 ? (
              systemLogs.slice().reverse().map((log, idx) => (
                <div key={idx} className="log-line">
                  <span className="log-arrow">&gt;</span> {log}
                </div>
              ))
            ) : (
              <div className="log-line placeholder-log">Initializing stream logging...</div>
            )}
            <div ref={consoleEndRef} />
          </div>
        ) : (
          <div className="log-console font-mono speech-console">
            {recognitionError && (
              <div className="log-line error-line">
                <span className="log-arrow">!</span> {recognitionError}
              </div>
            )}
            {transcripts.length === 0 && !interimText && !recognitionError && (
              <div className="log-line placeholder-log">
                {isListening ? "Listening... Speak to transcribe to text." : "Microphone disabled."}
              </div>
            )}
            {transcripts.map((line, idx) => (
              <div key={idx} className="log-line speech-line">
                <span className="log-arrow">&gt;</span> {line}
              </div>
            ))}
            {interimText && (
              <div className="log-line interim-line">
                <span className="log-arrow">&gt;</span> <span className="interim-text">{interimText}...</span>
              </div>
            )}
            <div ref={consoleEndRef} />
          </div>
        )}
      </div>
    </div>
  );
}
