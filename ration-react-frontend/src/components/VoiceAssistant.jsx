import React, { useState, useEffect } from 'react';

export default function VoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  // Fallback for browsers that don't support speech recognition natively
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return null; // Don't show button if unsupported
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  // Note: We can expand this to read user lang preference ('ta-IN', 'en-US')
  recognition.lang = 'en-US'; 

  recognition.onresult = (event) => {
    const current = event.resultIndex;
    const text = event.results[current][0].transcript.toLowerCase();
    setTranscript(text);
    handleVoiceCommand(text);
  };

  recognition.onend = () => {
    setIsListening(false);
  };

  const toggleListening = () => {
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
    }
  };

  const handleVoiceCommand = (command) => {
    console.log("Command received:", command);
    // Routing logic based on words
    if (command.includes('stock') || command.includes('show stock')) {
      alert("Navigating to Stock Page...");
      // window.location.href = '/dashboard/stock' 
    } else if (command.includes('book') || command.includes('rice')) {
      alert("Navigating to Booking Page...");
    } else {
      alert(`Command not recognized: ${command}`);
    }
  };

  return (
    <>
      <button 
        className={`voice-btn ${isListening ? 'recording' : ''}`}
        onClick={toggleListening}
        title="Voice Commands"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
          <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
          <line x1="12" x2="12" y1="19" y2="22"></line>
        </svg>
      </button>

      {/* Debug view to see what it heard */}
      {isListening && (
        <div style={{
          position: 'fixed', bottom: '6rem', right: '2rem', 
          background: 'var(--glass-bg)', padding: '1rem',
          borderRadius: '8px', border: '1px solid var(--border-color)',
          color: 'white', zIndex: 1000
        }}>
          Listening...
        </div>
      )}
    </>
  );
}
