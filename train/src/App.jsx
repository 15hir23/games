import React, { useState, useEffect, useCallback } from 'react';
import Train from './Train';
import { createNewRound, validateInput, isValidLetter, resetSequentialIndex } from './gameLogic';
import './App.css';
import './Scenery.css';

function App() {
  const [level, setLevel] = useState(1); // Level 1: Sequential, Level 2: Random
  const [gameState, setGameState] = useState(() => createNewRound(3, level));
  const [trainState, setTrainState] = useState('entering'); // 'entering', 'stopped', 'exiting'
  const [isShaking, setIsShaking] = useState(false);
  const [showSteam, setShowSteam] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  
  // Initialize revealed sequence with missing letter hidden
  const getInitialSequence = (state) => {
    const seq = [...state.fullSequence];
    seq[state.missingIndex] = null; // null means hidden
    return seq;
  };
  
  const [revealedSequence, setRevealedSequence] = useState(() => getInitialSequence(gameState));
  const [showHint, setShowHint] = useState(false);
  const [unlockedButtons, setUnlockedButtons] = useState([]); // Array to track which buttons are unlocked: ['A'], ['A', 'B'], ['A', 'B', 'ASL']

  // Initial train entry on mount
  useEffect(() => {
    setTrainState('entering');
    const timer = setTimeout(() => {
      setTrainState('stopped');
    }, 2000);
    return () => clearTimeout(timer);
  }, []); // Only on mount

  // Handle keyboard input
  const handleKeyPress = useCallback((event) => {
    const key = event.key.toUpperCase();
    
    // Only process A-Z keys
    if (!isValidLetter(key)) {
      return;
    }

    // Prevent default behavior
    event.preventDefault();

    // If game is already complete, ignore input
    if (gameState.isComplete) {
      return;
    }

    // Check if answer is correct
    if (validateInput(key, gameState.answer)) {
      // Correct answer - trigger confetti
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
      
      setRevealedSequence(prev => {
        const newSeq = [...prev];
        newSeq[gameState.missingIndex] = key;
        return newSeq;
      });
      
      setShowSteam(true);
      
      // Mark as complete
      setGameState(prev => ({ ...prev, isComplete: true }));
      
      // Start train exiting to the right
      setTrainState('exiting');
      
      // After train exits, start new round with new train entering
      setTimeout(() => {
        const newRound = createNewRound(3, level);
        setGameState(newRound);
        setRevealedSequence(getInitialSequence(newRound));
        setShowSteam(false);
        setUnlockedButtons([]); // Lock all buttons again for new round
        // Start new train entering
        setTrainState('entering');
        setTimeout(() => {
          setTrainState('stopped');
        }, 2000);
      }, 3000);
    } else {
      // Wrong answer - shake (only if train is stopped)
      if (trainState === 'stopped') {
        setIsShaking(true);
        setTimeout(() => {
          setIsShaking(false);
        }, 500);
      }
    }
  }, [gameState]);

  // Set up keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [handleKeyPress]);

  // Generate track sleepers
  useEffect(() => {
    const sleepersContainer = document.getElementById('sleepers');
    if (sleepersContainer) {
      const numSleepers = 15;
      sleepersContainer.innerHTML = '';
      for (let i = 0; i < numSleepers; i++) {
        const sleeper = document.createElement('div');
        sleeper.className = 'sleeper';
        sleeper.style.left = `${(i * 100 / numSleepers)}%`;
        sleepersContainer.appendChild(sleeper);
      }
    }
  }, []);

  const handleHintClick = () => {
    // Unlock buttons one at a time (only when opening, not when closing)
    if (!showHint) {
      if (unlockedButtons.length === 0) {
        setUnlockedButtons(['A']);
      } else if (unlockedButtons.length === 1) {
        setUnlockedButtons(['A', 'B']);
      } else if (unlockedButtons.length === 2) {
        setUnlockedButtons(['A', 'B', 'ASL']);
      }
    }
    setShowHint(!showHint);
  };

  const handleCloseHint = () => {
    setShowHint(false); // Only close popup, don't unlock buttons
  };

  return (
    <div className="app">
      {showConfetti && (
        <div className="confetti-container">
          {Array.from({ length: 60 }).map((_, i) => (
            <div key={i} className={`confetti confetti-${i}`}></div>
          ))}
        </div>
      )}
      <div className="sun"></div>
      <div className="ground-pattern"></div>
      <div className="tracks-container">
        <div className="tracks">
          <div className="rail rail-top"></div>
          <div className="rail rail-bottom"></div>
          <div id="sleepers"></div>
        </div>
      </div>
      <div className="game-container">
        <h1 className="title">Train to Totpur: The Alphabet Express</h1>
        <p className="instructions">
          Press the missing letter on your keyboard!
        </p>
        
        <Train
          sequence={revealedSequence}
          missingIndex={gameState.missingIndex}
          trainState={trainState}
          isShaking={isShaking}
          showSteam={showSteam}
        />
        
        <div className="hint">
          Find the missing letter in the sequence
        </div>
      </div>
      
      {/* Hint Button */}
      <button 
        className="hint-button"
        onClick={handleHintClick}
        style={{ cursor: 'pointer' }}
      >
        <svg className="hint-button-svg" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet">
          <circle cx="60" cy="60" r="55" fill="#fff" stroke="#8B4513" strokeWidth="5"/>
          <text x="60" y="70" fontFamily="Fredoka" fontSize="24" fill="#8B4513" textAnchor="middle" fontWeight="bold">HINT</text>
        </svg>
      </button>
       
      {/* A Button */}
      <button 
        className="sign-button sign-button-a"
        style={{ cursor: unlockedButtons.includes('A') ? 'pointer' : 'not-allowed', opacity: unlockedButtons.includes('A') ? 1 : 0.4 }}
        disabled={!unlockedButtons.includes('A')}
      >
        <svg className="sign-button-svg" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet">
          <circle cx="60" cy="60" r="55" fill={unlockedButtons.includes('A') ? "#fff" : "#e0e0e0"} stroke={unlockedButtons.includes('A') ? "#FF6B6B" : "#999"} strokeWidth="5"/>
          {unlockedButtons.includes('A') ? (
            <image href="/assets/A.png" x="10" y="10" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>
          ) : (
            <>
              <image href="/assets/A.png" x="10" y="10" width="100" height="100" preserveAspectRatio="xMidYMid meet" opacity="0.3"/>
              {/* Lock icon */}
              <g transform="translate(60, 60)">
                <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
              </g>
            </>
          )}
        </svg>
      </button>
      
      {/* B Button */}
      <button 
        className="sign-button sign-button-b"
        style={{ cursor: unlockedButtons.includes('B') ? 'pointer' : 'not-allowed', opacity: unlockedButtons.includes('B') ? 1 : 0.4 }}
        disabled={!unlockedButtons.includes('B')}
      >
        <svg className="sign-button-svg" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet">
          <circle cx="60" cy="60" r="55" fill={unlockedButtons.includes('B') ? "#fff" : "#e0e0e0"} stroke={unlockedButtons.includes('B') ? "#4ECDC4" : "#999"} strokeWidth="5"/>
          {unlockedButtons.includes('B') ? (
            <image href="/assets/B.png" x="10" y="10" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>
          ) : (
            <>
              <image href="/assets/B.png" x="10" y="10" width="100" height="100" preserveAspectRatio="xMidYMid meet" opacity="0.3"/>
              {/* Lock icon */}
              <g transform="translate(60, 60)">
                <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
              </g>
            </>
          )}
        </svg>
      </button>
      
      {/* ASL Button */}
      <button 
        className="sign-button sign-button-asl"
        style={{ cursor: unlockedButtons.includes('ASL') ? 'pointer' : 'not-allowed', opacity: unlockedButtons.includes('ASL') ? 1 : 0.4 }}
        disabled={!unlockedButtons.includes('ASL')}
      >
        <svg className="sign-button-svg" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid meet">
          <circle cx="60" cy="60" r="55" fill={unlockedButtons.includes('ASL') ? "#fff" : "#e0e0e0"} stroke={unlockedButtons.includes('ASL') ? "#FFD93D" : "#999"} strokeWidth="5"/>
          {unlockedButtons.includes('ASL') ? (
            <image href="/assets/Asl.png" x="10" y="10" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>
          ) : (
            <>
              <image href="/assets/Asl.png" x="10" y="10" width="100" height="100" preserveAspectRatio="xMidYMid meet" opacity="0.3"/>
              {/* Lock icon */}
              <g transform="translate(60, 60)">
                <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
              </g>
            </>
          )}
        </svg>
      </button>
      
      {showHint && (
        <div className="hint-popup">
          <div className="hint-popup-content">
            <button className="hint-close" onClick={handleCloseHint}>×</button>
            <h3>The missing letter is: <strong>{gameState.answer}</strong></h3>
            <p>Look at the sequence: {gameState.fullSequence.join(' - ')}</p>
          </div>
        </div>
      )}
      
      {/* Camera Preview - Bottom Right Corner (Compartment Style) */}
      <div className="camera-preview">
        <div className="camera-compartment">
          <div className="camera-compartment-top-cap"></div>
          <div className="camera-compartment-card">
            <div className="camera-icon">
              <div className="camera-lens"></div>
              <div className="camera-flash"></div>
            </div>
            <div className="camera-label">Your Sign</div>
            <div className="camera-live-indicator">
              <span className="live-dot"></span>
              <span className="live-text">LIVE</span>
            </div>
          </div>
          <div className="camera-compartment-wheel wheel-left"></div>
          <div className="camera-compartment-wheel wheel-right"></div>
        </div>
      </div>
    </div>
  );
}

export default App;

