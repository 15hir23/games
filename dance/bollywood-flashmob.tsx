import React, { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas } from '@react-three/fiber';
import { Dancer3D } from './Dancer3D';
import FuturisticStage from './FuturisticStage';

// Types
type DanceMove = 'HAPPY_JUMP' | 'SIDE_SWAY' | 'BOLLYWOOD_POSE' | 'IDLE' | 'FULL_DANCE';
type ButtonType = 'A' | 'B' | 'C' | 'V' | 'DRUM';

// Constants
const LONG_PRESS_DURATION = 600;
const DOUBLE_CLICK_THRESHOLD = 300;
const EXPECTED_SEQUENCE = ['A', 'B', 'C'];
const DANCE_DURATION = 3000; // 3 seconds for each dance
const FULL_DANCE_DURATION = 5000; // 5 seconds for full dance

// Colors
const COLORS = {
  skin: '#E8B796',
  skinShadow: '#D4A07A',
  hair: '#2C1810',
  white: '#FFFFFF',
  pink: '#FF6B9D',
  pinkLight: '#FFB8D9',
  purple: '#8B5CF6',
  gold: '#FFD700',
  goldLight: '#FFE55C',
  orange: '#FF8C42',
  orangeLight: '#FFAB70',
  yellow: '#FFD93D',
};

// CSS Keyframe animations - Smooth whole-body movement like try.html
const DANCE_STYLES = `
  /* Smooth spring-like transitions */
  .left-arm-group, .right-arm-group, .torso, .lower-body, .head {
    transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  
  .dancer-idle { }
  
  /* ============================================ */
  /* MOVE A: TWIRL - Hip sway + arms opposite    */
  /* ============================================ */
  @keyframes twirl-lower-body {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(8px, 0) rotate(8deg); }
  }
  @keyframes twirl-torso {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(-3px, 0) rotate(-12deg); }
  }
  @keyframes twirl-head {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(8deg); }
  }
  @keyframes twirl-left-arm {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-120deg); }
  }
  @keyframes twirl-right-arm {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(80deg); }
  }
  
  .dance-happy-jump .lower-body { animation: twirl-lower-body 0.5s ease-out 4; transform-origin: 0 50px; }
  .dance-happy-jump .torso { animation: twirl-torso 0.5s ease-out 4; transform-origin: 0 30px; }
  .dance-happy-jump .head { animation: twirl-head 0.5s ease-out 4; transform-origin: 0 40px; }
  .dance-happy-jump .left-arm-group { animation: twirl-left-arm 0.5s ease-out 4; transform-origin: -26px -6px; }
  .dance-happy-jump .right-arm-group { animation: twirl-right-arm 0.5s ease-out 4; transform-origin: 26px -6px; }
  
  /* ============================================ */
  /* MOVE B: WAVE - Graceful wave gesture        */
  /* ============================================ */
  @keyframes wave-lower-body {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(-5px, 0) rotate(-6deg); }
  }
  @keyframes wave-torso {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(2px, -3px) rotate(8deg); }
  }
  @keyframes wave-head {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-5deg); }
  }
  @keyframes wave-left-arm {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-45deg); }
  }
  @keyframes wave-right-arm {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(120deg); }
  }
  
  .dance-side-sway .lower-body { animation: wave-lower-body 0.5s ease-out 4; transform-origin: 0 50px; }
  .dance-side-sway .torso { animation: wave-torso 0.5s ease-out 4; transform-origin: 0 30px; }
  .dance-side-sway .head { animation: wave-head 0.5s ease-out 4; transform-origin: 0 40px; }
  .dance-side-sway .left-arm-group { animation: wave-left-arm 0.5s ease-out 4; transform-origin: -26px -6px; }
  .dance-side-sway .right-arm-group { animation: wave-right-arm 0.5s ease-out 4; transform-origin: 26px -6px; }
  
  /* ============================================ */
  /* MOVE C: NAMASTE - Both arms together        */
  /* ============================================ */
  @keyframes namaste-lower-body {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(6px, 0) rotate(5deg); }
  }
  @keyframes namaste-torso {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(-2px, 0) rotate(-3deg); }
  }
  @keyframes namaste-head {
    0%, 100% { transform: translate(0, 0) rotate(0deg); }
    50% { transform: translate(0, 5px) rotate(10deg); }
  }
  @keyframes namaste-left-arm {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-70deg); }
  }
  @keyframes namaste-right-arm {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(70deg); }
  }
  
  .dance-bollywood-pose .lower-body { animation: namaste-lower-body 0.5s ease-out 4; transform-origin: 0 50px; }
  .dance-bollywood-pose .torso { animation: namaste-torso 0.5s ease-out 4; transform-origin: 0 30px; }
  .dance-bollywood-pose .head { animation: namaste-head 0.5s ease-out 4; transform-origin: 0 40px; }
  .dance-bollywood-pose .left-arm-group { animation: namaste-left-arm 0.5s ease-out 4; transform-origin: -26px -6px; }
  .dance-bollywood-pose .right-arm-group { animation: namaste-right-arm 0.5s ease-out 4; transform-origin: 26px -6px; }
  
  /* ============================================ */
  /* FULL DANCE - Epic jump pose!                */
  /* ============================================ */
  @keyframes jump-character {
    0%, 100% { transform: translate(0, 0); }
    50% { transform: translate(0, -15px); }
  }
  @keyframes jump-lower-body {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-2deg); }
  }
  @keyframes jump-torso {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(3deg); }
  }
  @keyframes jump-head {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-4deg); }
  }
  @keyframes jump-left-arm {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(-110deg); }
  }
  @keyframes jump-right-arm {
    0%, 100% { transform: rotate(0deg); }
    50% { transform: rotate(110deg); }
  }
  
  .dance-full { animation: jump-character 0.5s ease-out 8; }
  .dance-full .lower-body { animation: jump-lower-body 0.5s ease-out 8; transform-origin: 0 50px; }
  .dance-full .torso { animation: jump-torso 0.5s ease-out 8; transform-origin: 0 30px; }
  .dance-full .head { animation: jump-head 0.5s ease-out 8; transform-origin: 0 40px; }
  .dance-full .left-arm-group { animation: jump-left-arm 0.5s ease-out 8; transform-origin: -26px -6px; }
  .dance-full .right-arm-group { animation: jump-right-arm 0.5s ease-out 8; transform-origin: 26px -6px; }

  /* Tiny timing offsets for dancers */
  #dancer-left { animation-delay: 0s; }
  #dancer-center { animation-delay: 0.05s; }
  #dancer-right { animation-delay: 0.1s; }
`;

export default function BollywoodFlashmob() {
  const [sequenceMode, setSequenceMode] = useState(false);
  const [sequenceProgress, setSequenceProgress] = useState<string[]>([]);
  const [isDetecting, setIsDetecting] = useState(false);
  const [detectingSign, setDetectingSign] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [currentMove, setCurrentMove] = useState<DanceMove>('IDLE');
  const [isLongPressing, setIsLongPressing] = useState<string | null>(null);
  const [expectedSign, setExpectedSign] = useState<string>('A'); // Start with A
  const [danceClass, setDanceClass] = useState('dancer-idle');
  const [showSignTutorial, setShowSignTutorial] = useState<string | null>(null); // Which sign tutorial to show
  const [unlockedHints, setUnlockedHints] = useState<string[]>(['A']); // A starts unlocked, B and C unlock as you progress
  const [showTestPopup, setShowTestPopup] = useState(false); // Test popup for 3D dancers

  // Map dance move to FBX file path
  const getFBXPathForMove = (move: DanceMove): string => {
    switch (move) {
      case 'HAPPY_JUMP': // A
        return '/assets/Rumba Dancing.fbx';
      case 'SIDE_SWAY': // B
        return '/assets/Hip Hop Dancing.fbx';
      case 'BOLLYWOOD_POSE': // C
        return '/assets/Breakdance.fbx';
      case 'FULL_DANCE':
        return '/assets/Rumba Dancing.fbx'; // Default for full dance
      case 'IDLE':
      default:
        return '/assets/Rumba Dancing.fbx'; // Default for idle
    }
  };
  
  const longPressTimer = useRef<number | null>(null);
  const lastClickTime = useRef<{ [key: string]: number }>({});
  const svgRef = useRef<SVGSVGElement>(null);
  const danceTimeout = useRef<number | null>(null);

  // Inject dance styles on mount
  useEffect(() => {
    const styleId = 'dance-animations-style';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = DANCE_STYLES;
      document.head.appendChild(style);
    }
  }, []);

  // Update expected sign based on sequence progress (A → B → C)
  useEffect(() => {
    if (sequenceProgress.length >= EXPECTED_SEQUENCE.length) {
      setExpectedSign('🎉'); // All done!
    } else {
      setExpectedSign(EXPECTED_SEQUENCE[sequenceProgress.length]);
    }
  }, [sequenceProgress]);

  // Animation function - using CSS classes for reliable SVG animation
  const animateDancers = useCallback((move: DanceMove) => {
    // Clear any existing dance timeout
    if (danceTimeout.current) {
      clearTimeout(danceTimeout.current);
    }
    
    const duration = move === 'FULL_DANCE' ? FULL_DANCE_DURATION : DANCE_DURATION;
    
    // Map moves to CSS classes
    const moveClassMap: Record<DanceMove, string> = {
      'HAPPY_JUMP': 'dance-happy-jump',
      'SIDE_SWAY': 'dance-side-sway', 
      'BOLLYWOOD_POSE': 'dance-bollywood-pose',
      'FULL_DANCE': 'dance-full',
      'IDLE': 'dancer-idle'
    };
    
    const newClass = moveClassMap[move];
    setDanceClass(newClass);
    
    // Return to idle after animation completes
    if (move !== 'IDLE') {
      danceTimeout.current = window.setTimeout(() => {
        setDanceClass('dancer-idle');
        setCurrentMove('IDLE');
      }, duration) as unknown as number;
    }
  }, []);

  useEffect(() => {
    animateDancers('IDLE');
  }, [animateDancers]);

  // Keyboard support - moved after function definitions

  const handleButtonDown = (button: ButtonType) => {
    // All buttons are clickable - lock is only for tutorial viewing
    
    // Check for double-click
    const now = Date.now();
    const lastClick = lastClickTime.current[button] || 0;
    
    if (now - lastClick < DOUBLE_CLICK_THRESHOLD) {
      // Double-click detected! Immediately trigger sign detection
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
        longPressTimer.current = null;
      }
      setIsLongPressing(null);
      setIsDetecting(false);
      setDetectingSign(null);
      handleSignDetected(button);
      lastClickTime.current[button] = 0; // Reset to prevent triple-click
      return;
    }
    
    // Store click time for double-click detection
    lastClickTime.current[button] = now;
    
    // Start long-press detection
    setIsLongPressing(button);
    setIsDetecting(true);
    setDetectingSign(button);
    longPressTimer.current = window.setTimeout(() => {
      handleSignDetected(button);
    }, LONG_PRESS_DURATION);
  };

  const handleButtonUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setIsLongPressing(null);
    setIsDetecting(false);
    setDetectingSign(null);
  };

  // Show tutorial popup on click (quick click, not long-press)
  const handleSignClick = (button: string) => {
    // Only show tutorial if not currently detecting (long-press in progress)
    // Use a small delay to distinguish from long-press
    setTimeout(() => {
      if (!isDetecting && !isLongPressing) {
        setShowSignTutorial(button);
      }
    }, 100);
  };

  // Handle hint button - shows tutorial for next expected sign
  const handleHintClick = useCallback(() => {
    // Unlock the next sign in sequence for tutorial viewing
    const nextExpectedSign = EXPECTED_SEQUENCE[sequenceProgress.length];
    if (nextExpectedSign && !unlockedHints.includes(nextExpectedSign)) {
      setUnlockedHints([...unlockedHints, nextExpectedSign]);
    }
    // Show tutorial for the next sign
    setShowSignTutorial(nextExpectedSign);
  }, [sequenceProgress, unlockedHints]);

  const triggerSingleDance = useCallback((button: string) => {
    setShowSuccess(true);
    let move: DanceMove = 'HAPPY_JUMP';
    if (button === 'A') move = 'HAPPY_JUMP';      // Arms UP, big jump!
    else if (button === 'B') move = 'SIDE_SWAY';  // Smooth swaying
    else if (button === 'C') move = 'BOLLYWOOD_POSE'; // Classic Bollywood pose
    // else if (button === 'V') move = 'HAPPY_JUMP'; // V also triggers happy jump
    setCurrentMove(move);
    animateDancers(move);
    setTimeout(() => setShowSuccess(false), DANCE_DURATION);
  }, [animateDancers]);

  const triggerFullDance = useCallback(() => {
    setShowSuccess(true);
    setCurrentMove('FULL_DANCE');
    animateDancers('FULL_DANCE');
    setTimeout(() => setShowSuccess(false), FULL_DANCE_DURATION);
  }, [animateDancers]);

  const handleSignDetected = useCallback((button: string) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setIsDetecting(false);
    setDetectingSign(null);
    setIsLongPressing(null);

    // Always in sequence mode: A → B → C
    const expectedNext = EXPECTED_SEQUENCE[sequenceProgress.length];
    
    if (button === expectedNext) {
      // Correct sign! Add to progress
      const newProgress = [...sequenceProgress, button];
      setSequenceProgress(newProgress);
      
      if (newProgress.length === EXPECTED_SEQUENCE.length) {
        // All done! First do the single dance for C, then full dance
        triggerSingleDance(button);
        // Then trigger full dance after single dance completes
        setTimeout(() => {
          triggerFullDance();
          // Reset after full dance completes
          setTimeout(() => {
            setSequenceProgress([]);
            setUnlockedHints(['A']); // Reset to just A unlocked
          }, FULL_DANCE_DURATION);
        }, DANCE_DURATION);
      } else {
        // Good job! Do single dance, then show next sign
        triggerSingleDance(button);
      }
    } else {
      // Wrong sign! Reset and show A again
      setSequenceProgress([]);
      setUnlockedHints(['A']); // Reset to just A unlocked
      triggerSingleDance(button);
    }
  }, [sequenceProgress, unlockedHints, triggerFullDance, triggerSingleDance]);

  // Keyboard support
  const unlockedHintsRef = useRef(unlockedHints);
  const handleSignDetectedRef = useRef(handleSignDetected);
  const handleHintClickRef = useRef(handleHintClick);
  
  useEffect(() => {
    unlockedHintsRef.current = unlockedHints;
  }, [unlockedHints]);
  
  useEffect(() => {
    handleSignDetectedRef.current = handleSignDetected;
  }, [handleSignDetected]);
  
  useEffect(() => {
    handleHintClickRef.current = handleHintClick;
  }, [handleHintClick]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      
      // H for Hint button
      if (key === 'H') {
        e.preventDefault();
        handleHintClickRef.current();
        return;
      }
      
      // All sign buttons are clickable - lock is only for tutorial viewing
      if (['A', 'B', 'C'].includes(key)) {
        e.preventDefault();
        // Simulate long-press by directly triggering sign detection
        setIsDetecting(true);
        setDetectingSign(key);
        setTimeout(() => {
          handleSignDetectedRef.current(key);
        }, LONG_PRESS_DURATION);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Girl Dancer - try.html style with grouped arms
  const GirlDancer = ({ id, colors }: { 
    id: string;
    colors: { 
      skirt1: string; skirt2: string; blouse: string; 
      dupatta: string; bindi: string; skirtBorder: string;
    }
  }) => (
    <g id={`dancer-${id}`} className={danceClass}>
      {/* ===== LOWER BODY (legs + skirt move together) ===== */}
      <g className="lower-body">
        {/* Left Leg */}
        <g className="left-leg">
          <rect x="-24" y="95" width="18" height="38" rx="9" fill={COLORS.skin}/>
          <rect x="-21" y="131" width="14" height="42" rx="7" fill={COLORS.skin}/>
          <ellipse cx="-14" cy="177" rx="14" ry="8" fill="#C4956A"/>
          <ellipse cx="-16" cy="179" rx="10" ry="5" fill="#8B5A2B"/>
        </g>
        {/* Right Leg */}
        <g className="right-leg">
          <rect x="6" y="95" width="18" height="38" rx="9" fill={COLORS.skin}/>
          <rect x="7" y="131" width="14" height="42" rx="7" fill={COLORS.skin}/>
          <ellipse cx="14" cy="177" rx="14" ry="8" fill="#C4956A"/>
          <ellipse cx="16" cy="179" rx="10" ry="5" fill="#8B5A2B"/>
        </g>
        {/* Skirt */}
        <g className="skirt">
          <path d="M -42 50 Q -52 82 -42 112 L 42 112 Q 52 82 42 50 Q 22 44 0 44 Q -22 44 -42 50 Z" fill={colors.skirt1}/>
          <path d="M -36 55 Q -44 78 -36 108 L 36 108 Q 44 78 36 55 Q 18 50 0 50 Q -18 50 -36 55 Z" fill={colors.skirt2}/>
          <path d="M -36 108 Q 0 116 36 108" stroke={colors.skirtBorder} strokeWidth="4" fill="none"/>
          {/* Skirt decorations */}
          <circle cx="-20" cy="75" r="3" fill={COLORS.gold} opacity="0.8"/>
          <circle cx="0" cy="80" r="3" fill={COLORS.gold} opacity="0.8"/>
          <circle cx="20" cy="75" r="3" fill={COLORS.gold} opacity="0.8"/>
        </g>
      </g>

      {/* ===== TORSO ===== */}
      <g className="torso">
        <rect x="-26" y="-12" width="52" height="56" rx="18" fill={colors.blouse}/>
        <path d="M -16 -8 Q 0 -16 16 -8" stroke={COLORS.gold} strokeWidth="3" fill="none"/>
        <circle cx="0" cy="6" r="4" fill={COLORS.gold}/>
        <circle cx="0" cy="20" r="3" fill={COLORS.gold}/>
        {/* Dupatta */}
        <path d="M -22 0 Q -35 25 -40 48" stroke={colors.dupatta} strokeWidth="10" fill="none" opacity="0.85" strokeLinecap="round"/>
        <path d="M 22 0 Q 35 25 40 48" stroke={colors.dupatta} strokeWidth="10" fill="none" opacity="0.85" strokeLinecap="round"/>
      </g>

      {/* ===== LEFT ARM GROUP (whole arm moves together) ===== */}
      <g className="left-arm-group">
        <ellipse cx="-26" cy="-6" rx="10" ry="8" fill={colors.blouse}/> {/* Shoulder */}
        <rect x="-33" y="0" width="14" height="34" rx="7" fill={COLORS.skin}/> {/* Upper arm */}
        <rect x="-32" y="32" width="12" height="32" rx="6" fill={COLORS.skin}/> {/* Forearm */}
        <ellipse cx="-26" cy="56" rx="8" ry="3" fill={COLORS.gold}/> {/* Bangle */}
        {/* Hand with fingers */}
        <ellipse cx="-26" cy="78" rx="12" ry="15" fill={COLORS.skin}/>
        <ellipse cx="-35" cy="68" rx="4" ry="10" fill={COLORS.skin}/>
        <ellipse cx="-30" cy="64" rx="3.5" ry="11" fill={COLORS.skin}/>
        <ellipse cx="-24" cy="64" rx="3.5" ry="11" fill={COLORS.skin}/>
        <ellipse cx="-18" cy="68" rx="4" ry="10" fill={COLORS.skin}/>
      </g>

      {/* ===== RIGHT ARM GROUP (whole arm moves together) ===== */}
      <g className="right-arm-group">
        <ellipse cx="26" cy="-6" rx="10" ry="8" fill={colors.blouse}/> {/* Shoulder */}
        <rect x="19" y="0" width="14" height="34" rx="7" fill={COLORS.skin}/> {/* Upper arm */}
        <rect x="20" y="32" width="12" height="32" rx="6" fill={COLORS.skin}/> {/* Forearm */}
        <ellipse cx="26" cy="56" rx="8" ry="3" fill={COLORS.gold}/> {/* Bangle */}
        {/* Hand with fingers */}
        <ellipse cx="26" cy="78" rx="12" ry="15" fill={COLORS.skin}/>
        <ellipse cx="18" cy="68" rx="4" ry="10" fill={COLORS.skin}/>
        <ellipse cx="24" cy="64" rx="3.5" ry="11" fill={COLORS.skin}/>
        <ellipse cx="30" cy="64" rx="3.5" ry="11" fill={COLORS.skin}/>
        <ellipse cx="35" cy="68" rx="4" ry="10" fill={COLORS.skin}/>
      </g>

      {/* ===== NECK ===== */}
      <ellipse cx="0" cy="-20" rx="9" ry="8" fill={COLORS.skin}/>

      {/* ===== HEAD ===== */}
      <g className="head">
        {/* Hair back */}
        <ellipse cx="0" cy="-66" rx="40" ry="36" fill={COLORS.hair}/>
        {/* Face */}
        <ellipse cx="0" cy="-60" rx="34" ry="30" fill={COLORS.skin}/>
        {/* Hair front */}
        <path d="M -32 -70 Q -18 -88 0 -82 Q 18 -88 32 -70 L 32 -62 Q 18 -72 0 -66 Q -18 -72 -32 -62 Z" fill={COLORS.hair}/>
        {/* Hair ornament */}
        <circle cx="0" cy="-72" r="5" fill={COLORS.gold}/>
        <circle cx="0" cy="-72" r="3" fill={colors.bindi}/>
        {/* Eyes */}
        <ellipse cx="-11" cy="-62" rx="9" ry="11" fill={COLORS.white}/>
        <ellipse cx="-9" cy="-60" rx="5" ry="7" fill="#2C1810"/>
        <circle cx="-7" cy="-62" r="2.5" fill={COLORS.white}/>
        <ellipse cx="11" cy="-62" rx="9" ry="11" fill={COLORS.white}/>
        <ellipse cx="13" cy="-60" rx="5" ry="7" fill="#2C1810"/>
        <circle cx="15" cy="-62" r="2.5" fill={COLORS.white}/>
        {/* Bindi */}
        <circle cx="0" cy="-64" r="3" fill={colors.bindi}/>
        {/* Smile */}
        <path d="M -9 -44 Q 0 -34 9 -44" stroke="#2C1810" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        {/* Blush */}
        <ellipse cx="-20" cy="-52" rx="5" ry="3" fill="#FFB8B8" opacity="0.6"/>
        <ellipse cx="20" cy="-52" rx="5" ry="3" fill="#FFB8B8" opacity="0.6"/>
        {/* Earrings */}
        <circle cx="-32" cy="-56" r="4" fill={COLORS.gold}/>
        <circle cx="-32" cy="-48" r="3" fill={colors.bindi}/>
        <circle cx="32" cy="-56" r="4" fill={COLORS.gold}/>
        <circle cx="32" cy="-48" r="3" fill={colors.bindi}/>
      </g>
    </g>
  );

  // Boy Dancer - try.html style with grouped arms
  const BoyDancer = ({ id }: { id: string }) => (
    <g id={`dancer-${id}`} className={danceClass}>
      {/* ===== LOWER BODY (legs + dhoti move together) ===== */}
      <g className="lower-body">
        {/* Left Leg */}
        <g className="left-leg">
          <rect x="-24" y="95" width="18" height="38" rx="9" fill={COLORS.skin}/>
          <rect x="-21" y="131" width="14" height="42" rx="7" fill={COLORS.skin}/>
          <ellipse cx="-14" cy="177" rx="14" ry="8" fill="#C4956A"/>
          <ellipse cx="-16" cy="179" rx="10" ry="5" fill="#8B5A2B"/>
        </g>
        {/* Right Leg */}
        <g className="right-leg">
          <rect x="6" y="95" width="18" height="38" rx="9" fill={COLORS.skin}/>
          <rect x="7" y="131" width="14" height="42" rx="7" fill={COLORS.skin}/>
          <ellipse cx="14" cy="177" rx="14" ry="8" fill="#C4956A"/>
          <ellipse cx="16" cy="179" rx="10" ry="5" fill="#8B5A2B"/>
        </g>
        {/* Dhoti */}
        <g className="dhoti">
          <path d="M -40 50 L -42 115 L -8 115 L -6 52 Z" fill={COLORS.purple}/>
          <path d="M -36 55 L -38 110 L -12 110 L -10 57 Z" fill="#A78BFA"/>
          <path d="M 6 52 L 8 115 L 42 115 L 40 50 Z" fill={COLORS.purple}/>
          <path d="M 10 57 L 12 110 L 38 110 L 36 55 Z" fill="#A78BFA"/>
          <path d="M -10 52 Q 0 62 10 52 L 8 115 L -8 115 Z" fill={COLORS.purple}/>
        </g>
      </g>

      {/* ===== TORSO ===== */}
      <g className="torso">
        <rect x="-30" y="-18" width="60" height="64" rx="20" fill={COLORS.gold}/>
        <rect x="-24" y="-12" width="48" height="54" rx="16" fill={COLORS.goldLight}/>
        <path d="M -12 -10 L 0 6 L 12 -10" stroke="#E6B800" strokeWidth="3" fill="none"/>
        <circle cx="0" cy="14" r="4" fill="#E6B800"/>
        <circle cx="0" cy="28" r="3" fill="#E6B800"/>
        {/* Scarf */}
        <path d="M -26 -4 Q -40 24 -45 50" stroke={COLORS.pink} strokeWidth="12" fill="none" opacity="0.85" strokeLinecap="round"/>
        <path d="M 26 -4 Q 40 24 45 50" stroke={COLORS.pink} strokeWidth="12" fill="none" opacity="0.85" strokeLinecap="round"/>
      </g>

      {/* ===== LEFT ARM GROUP (whole arm moves together) ===== */}
      <g className="left-arm-group">
        <ellipse cx="-30" cy="-8" rx="12" ry="10" fill={COLORS.gold}/> {/* Shoulder */}
        <rect x="-38" y="-2" width="16" height="38" rx="8" fill={COLORS.skin}/> {/* Upper arm */}
        <rect x="-37" y="34" width="14" height="36" rx="7" fill={COLORS.skin}/> {/* Forearm */}
        {/* Hand with fingers */}
        <ellipse cx="-30" cy="84" rx="14" ry="17" fill={COLORS.skin}/>
        <ellipse cx="-40" cy="72" rx="5" ry="12" fill={COLORS.skin}/>
        <ellipse cx="-34" cy="68" rx="4.5" ry="13" fill={COLORS.skin}/>
        <ellipse cx="-27" cy="68" rx="4.5" ry="13" fill={COLORS.skin}/>
        <ellipse cx="-20" cy="72" rx="5" ry="12" fill={COLORS.skin}/>
      </g>

      {/* ===== RIGHT ARM GROUP (whole arm moves together) ===== */}
      <g className="right-arm-group">
        <ellipse cx="30" cy="-8" rx="12" ry="10" fill={COLORS.gold}/> {/* Shoulder */}
        <rect x="22" y="-2" width="16" height="38" rx="8" fill={COLORS.skin}/> {/* Upper arm */}
        <rect x="23" y="34" width="14" height="36" rx="7" fill={COLORS.skin}/> {/* Forearm */}
        {/* Hand with fingers */}
        <ellipse cx="30" cy="84" rx="14" ry="17" fill={COLORS.skin}/>
        <ellipse cx="20" cy="72" rx="5" ry="12" fill={COLORS.skin}/>
        <ellipse cx="26" cy="68" rx="4.5" ry="13" fill={COLORS.skin}/>
        <ellipse cx="33" cy="68" rx="4.5" ry="13" fill={COLORS.skin}/>
        <ellipse cx="40" cy="72" rx="5" ry="12" fill={COLORS.skin}/>
      </g>

      {/* ===== NECK ===== */}
      <ellipse cx="0" cy="-26" rx="11" ry="9" fill={COLORS.skin}/>

      {/* ===== HEAD ===== */}
      <g className="head">
        {/* Hair back */}
        <ellipse cx="0" cy="-72" rx="42" ry="40" fill={COLORS.hair}/>
        {/* Face */}
        <ellipse cx="0" cy="-66" rx="38" ry="34" fill={COLORS.skin}/>
        {/* Hair - boy style spiky */}
        <path d="M -35 -78 Q -22 -100 -8 -92 Q 0 -105 8 -92 Q 22 -100 35 -78 L 32 -70 Q 20 -82 0 -78 Q -20 -82 -32 -70 Z" fill={COLORS.hair}/>
        {/* Head ornament */}
        <circle cx="0" cy="-94" r="6" fill={COLORS.gold}/>
        <circle cx="0" cy="-94" r="4" fill="#E6B800"/>
        {/* Eyes */}
        <ellipse cx="-12" cy="-68" rx="10" ry="12" fill={COLORS.white}/>
        <ellipse cx="-10" cy="-66" rx="6" ry="8" fill="#2C1810"/>
        <circle cx="-8" cy="-68" r="2.5" fill={COLORS.white}/>
        <ellipse cx="12" cy="-68" rx="10" ry="12" fill={COLORS.white}/>
        <ellipse cx="14" cy="-66" rx="6" ry="8" fill="#2C1810"/>
        <circle cx="16" cy="-68" r="2.5" fill={COLORS.white}/>
        {/* Eyebrows */}
        <path d="M -24 -80 Q -12 -88 -2 -80" stroke="#2C1810" strokeWidth="3" fill="none"/>
        <path d="M 24 -80 Q 12 -88 2 -80" stroke="#2C1810" strokeWidth="3" fill="none"/>
        {/* Smile */}
        <path d="M -10 -48 Q 0 -38 10 -48" stroke="#2C1810" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        {/* Blush */}
        <ellipse cx="-22" cy="-56" rx="6" ry="4" fill="#FFB8B8" opacity="0.5"/>
        <ellipse cx="22" cy="-56" rx="6" ry="4" fill="#FFB8B8" opacity="0.5"/>
      </g>
    </g>
  );

  // Hand icons
  const OpenPalmIcon = () => (
    <g><ellipse cx="0" cy="10" rx="16" ry="20" fill={COLORS.skin}/><ellipse cx="-12" cy="-8" rx="5" ry="12" fill={COLORS.skin}/><ellipse cx="-4" cy="-14" rx="5" ry="14" fill={COLORS.skin}/><ellipse cx="5" cy="-14" rx="5" ry="14" fill={COLORS.skin}/><ellipse cx="13" cy="-8" rx="5" ry="12" fill={COLORS.skin}/><ellipse cx="18" cy="2" rx="5" ry="10" fill={COLORS.skin}/></g>
  );
  const ThreeFingerIcon = () => (
    <g><ellipse cx="0" cy="12" rx="14" ry="18" fill={COLORS.skin}/><ellipse cx="-10" cy="-8" rx="5" ry="14" fill={COLORS.skin}/><ellipse cx="0" cy="-14" rx="5" ry="16" fill={COLORS.skin}/><ellipse cx="10" cy="-8" rx="5" ry="14" fill={COLORS.skin}/></g>
  );
  const ColorFingerIcon = () => (
    <g><ellipse cx="0" cy="12" rx="14" ry="16" fill={COLORS.skin}/><circle cx="-10" cy="-5" r="8" fill="#FF6B6B"/><circle cx="0" cy="-12" r="8" fill="#4ECDC4"/><circle cx="10" cy="-5" r="8" fill={COLORS.yellow}/><circle cx="-5" cy="-18" r="6" fill={COLORS.purple}/><circle cx="6" cy="-18" r="6" fill={COLORS.orange}/></g>
  );

  const Confetti = () => (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
      {Array.from({ length: 60 }).map((_, i) => (
        <motion.div key={i} className="absolute" style={{ width: Math.random() * 12 + 6, height: Math.random() * 12 + 6, background: [COLORS.gold, COLORS.pink, '#4ECDC4', COLORS.yellow, COLORS.orange, COLORS.purple][i % 6], borderRadius: i % 3 === 0 ? '50%' : '0', left: `${Math.random() * 100}%`, top: '-20px' }}
          animate={{ y: [0, window.innerHeight + 100], x: [0, (Math.random() - 0.5) * 400], rotate: [0, 720], opacity: [1, 0] }}
          transition={{ duration: 3 + Math.random(), delay: Math.random(), ease: 'easeOut' }}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-[#1a0a2e]">
      {/* Test Button - Top Right Corner */}
      <button
        onClick={() => setShowTestPopup(true)}
        className="fixed top-4 right-4 z-50 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-300 hover:scale-105"
        style={{ zIndex: 1000 }}
      >
        Test
      </button>

      <svg ref={svgRef} viewBox="0 0 1920 1080" className="w-full h-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="light1" cx="50%" cy="0%"><stop offset="0%" style={{ stopColor: '#ff66ff', stopOpacity: 0.8 }}/><stop offset="100%" style={{ stopColor: '#ff66ff', stopOpacity: 0 }}/></radialGradient>
          <radialGradient id="light2" cx="50%" cy="0%"><stop offset="0%" style={{ stopColor: '#66ffff', stopOpacity: 0.8 }}/><stop offset="100%" style={{ stopColor: '#66ffff', stopOpacity: 0 }}/></radialGradient>
          <radialGradient id="light3" cx="50%" cy="0%"><stop offset="0%" style={{ stopColor: '#ffff66', stopOpacity: 0.8 }}/><stop offset="100%" style={{ stopColor: '#ffff66', stopOpacity: 0 }}/></radialGradient>
          <radialGradient id="light4" cx="50%" cy="0%"><stop offset="0%" style={{ stopColor: '#66ff99', stopOpacity: 0.8 }}/><stop offset="100%" style={{ stopColor: '#66ff99', stopOpacity: 0 }}/></radialGradient>
          <linearGradient id="floor" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" style={{ stopColor: '#2d1b4e', stopOpacity: 0.5 }}/><stop offset="100%" style={{ stopColor: '#000000', stopOpacity: 1 }}/></linearGradient>
          <filter id="glow"><feGaussianBlur stdDeviation="6" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        
        <style>{`
          @keyframes idleBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
          .idle-bounce { animation: idleBounce 1.1s ease-in-out infinite; }
        `}</style>

        {/* ========== BACKGROUND ========== */}
        {/* Dark base */}
        <rect width="1920" height="1080" fill="#1a0a2e"/>
        
        {/* Light beams from top - scaled to 1920x1080 */}
        <polygon points="80,0 0,460 160,460" fill="url(#light1)" opacity="0.55"/>
        <polygon points="320,0 240,460 400,460" fill="url(#light2)" opacity="0.55"/>
        <polygon points="560,0 480,460 640,460" fill="url(#light3)" opacity="0.55"/>
        <polygon points="800,0 720,460 880,460" fill="url(#light1)" opacity="0.55"/>
        <polygon points="1040,0 960,460 1120,460" fill="url(#light2)" opacity="0.55"/>
        <polygon points="1280,0 1200,460 1360,460" fill="url(#light3)" opacity="0.55"/>
        <polygon points="1520,0 1440,460 1600,460" fill="url(#light1)" opacity="0.55"/>
        <polygon points="1760,0 1680,460 1840,460" fill="url(#light4)" opacity="0.55"/>

        {/* Diamond pattern backdrop - scaled */}
        <g transform="translate(160, 230)">
          {/* Row 1 */}
          {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(i => (
            <polygon key={`r1-${i}`} points={`${i*110},80 ${55+i*110},0 ${110+i*110},80 ${55+i*110},160`} 
              fill={['#6b4ce8','#ff1493','#ffd700','#00d4ff'][i%4]}/>
          ))}
          {/* Row 2 */}
          {[0,1,2,3,4,5,6,7,8,9,10,11,12,13].map(i => (
            <polygon key={`r2-${i}`} points={`${55+i*110},240 ${110+i*110},160 ${165+i*110},240 ${110+i*110},320`} 
              fill={['#ff1493','#ffd700','#00d4ff','#6b4ce8'][i%4]}/>
          ))}
          {/* Row 3 */}
          {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(i => (
            <polygon key={`r3-${i}`} points={`${i*110},400 ${55+i*110},320 ${110+i*110},400 ${55+i*110},480`} 
              fill={['#ffd700','#00d4ff','#6b4ce8','#ff1493'][i%4]}/>
          ))}
        </g>

        {/* Stage floor */}
        <ellipse cx="960" cy="1000" rx="800" ry="80" fill="#000" opacity="0.5"/>
        <rect x="0" y="920" width="1920" height="160" fill="url(#floor)"/>
        
        {/* Stage lights fixtures */}
        {[80,320,560,800,1040,1280,1520,1760].map((x, i) => (
          <circle key={`fix-${i}`} cx={x} cy="32" r="24" fill={['#ff66ff','#66ffff','#ffff66','#ff66ff','#66ffff','#ffff66','#ff66ff','#66ff99'][i]} opacity="0.9"/>
        ))}

        {/* Sparkle effects */}
        <circle cx="480" cy="320" r="5" fill="white" opacity="0.8"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="2s" repeatCount="indefinite"/></circle>
        <circle cx="1120" cy="400" r="5" fill="white" opacity="0.8"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="2.5s" repeatCount="indefinite"/></circle>
        <circle cx="800" cy="290" r="5" fill="white" opacity="0.8"><animate attributeName="opacity" values="0.5;1;0.5" dur="1.5s" repeatCount="indefinite"/></circle>
        <circle cx="1440" cy="350" r="5" fill="white" opacity="0.8"><animate attributeName="opacity" values="0.8;0.2;0.8" dur="3s" repeatCount="indefinite"/></circle>

        {/* Glow circles under dancers */}
        <ellipse cx="650" cy="880" rx="120" ry="35" fill="#ff66ff" opacity="0.4" filter="url(#glow)"/>
        <ellipse cx="960" cy="880" rx="130" ry="40" fill="#ffff66" opacity="0.5" filter="url(#glow)"/>
        <ellipse cx="1270" cy="880" rx="120" ry="35" fill="#66ffff" opacity="0.4" filter="url(#glow)"/>

        {/* ========== DANCERS ========== */}
        
        {/* Left Dancer - Pink Girl */}
        <g transform="translate(650, 760) scale(1.25)">
          <GirlDancer 
            id="left"
            colors={{
              skirt1: '#E056FD',
              skirt2: '#FF6B9D',
              blouse: '#FF6B9D',
              dupatta: '#FFB8D9',
              bindi: '#E056FD',
              skirtBorder: COLORS.gold,
            }}
          />
        </g>

        {/* Center Dancer - Boy */}
        <g transform="translate(960, 760) scale(1.3)">
          <BoyDancer id="center"/>
        </g>

        {/* Right Dancer - Orange Girl */}
        <g transform="translate(1270, 760) scale(1.25)">
          <GirlDancer 
            id="right"
            colors={{
              skirt1: '#FF8C42',
              skirt2: '#FFAB70',
              blouse: '#FF8C42',
              dupatta: '#FFAB70',
              bindi: '#FF6B35',
              skirtBorder: COLORS.gold,
            }}
          />
        </g>

        {/* ========== UI ELEMENTS ========== */}
        
        {/* Left Panel */}
        <g transform="translate(80, 300)">
          {/* Hint Button */}
          <g 
            onClick={unlockedHints.length < EXPECTED_SEQUENCE.length ? handleHintClick : undefined} 
            style={{ cursor: unlockedHints.length < EXPECTED_SEQUENCE.length ? 'pointer' : 'not-allowed', opacity: unlockedHints.length < EXPECTED_SEQUENCE.length ? 1 : 0.6 }}
          >
            <circle cx="0" cy="0" r="60" fill="#FFD700" stroke="#FF6B9D" strokeWidth="6"/>
            <circle cx="0" cy="0" r="50" fill="#FFE55C" opacity="0.9"/>
            {/* Lightbulb icon */}
            <path d="M -15 -20 Q -20 -30 -15 -35 Q -10 -30 -15 -20 Z" fill="#FFD700" stroke="#FFA500" strokeWidth="2"/>
            <ellipse cx="0" cy="-5" rx="18" ry="22" fill="#FFD700" stroke="#FFA500" strokeWidth="2"/>
            <rect x="-3" y="15" width="6" height="8" rx="2" fill="#FFA500"/>
            <rect x="-8" y="20" width="16" height="3" rx="1" fill="#FFA500"/>
            {/* Sparkles */}
            <circle cx="-25" cy="-15" r="3" fill="#fff" opacity="0.8">
              <animate attributeName="opacity" values="0.8;0.3;0.8" dur="1.5s" repeatCount="indefinite"/>
            </circle>
            <circle cx="25" cy="-15" r="3" fill="#fff" opacity="0.8">
              <animate attributeName="opacity" values="0.8;0.3;0.8" dur="1.5s" repeatCount="indefinite" begin="0.5s"/>
            </circle>
            <circle cx="0" cy="-30" r="2" fill="#fff" opacity="0.8">
              <animate attributeName="opacity" values="0.8;0.3;0.8" dur="1.5s" repeatCount="indefinite" begin="1s"/>
            </circle>
            {/* Hint text */}
            <text x="0" y="45" fontFamily="Arial Black" fontSize="18" fill="#8B4513" textAnchor="middle" fontWeight="bold">HINT</text>
            {/* Disable hint button if all unlocked */}
            {unlockedHints.length >= EXPECTED_SEQUENCE.length && (
              <circle cx="0" cy="0" r="60" fill="#000" opacity="0.3"/>
            )}
          </g>

          {/* Hand signs - using PNG images */}
          <g transform="translate(0, 160)">
            {/* A sign */}
            <g 
              onClick={() => handleSignClick('A')} 
              onMouseDown={() => handleButtonDown('A')} 
              onMouseUp={handleButtonUp} 
              onMouseLeave={handleButtonUp} 
              style={{ cursor: 'pointer', opacity: unlockedHints.includes('A') ? 1 : 0.4 }}
            >
              <circle cx="0" cy="0" r="55" fill={unlockedHints.includes('A') ? "#fff" : "#e0e0e0"} stroke={unlockedHints.includes('A') ? "#FF6B6B" : "#999"} strokeWidth="5"/>
              {unlockedHints.includes('A') ? (
                <image href="/assets/A.png" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>
              ) : (
                <>
                  {/* Lock icon */}
                  <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                  <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                  <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
                </>
              )}
            </g>
            <g transform="translate(70, 0)" opacity={unlockedHints.includes('A') ? 1 : 0.3}>
              <path d="M 0 0 L 22 0" stroke="#D4A574" strokeWidth="4"/><polygon points="30,0 18,-6 18,6" fill="#D4A574"/>
            </g>

            {/* B sign */}
            <g 
              transform="translate(0, 130)" 
              onClick={() => handleSignClick('B')} 
              onMouseDown={() => handleButtonDown('B')} 
              onMouseUp={handleButtonUp} 
              onMouseLeave={handleButtonUp} 
              style={{ cursor: 'pointer', opacity: unlockedHints.includes('B') ? 1 : 0.4 }}
            >
              <circle cx="0" cy="0" r="55" fill={unlockedHints.includes('B') ? "#fff" : "#e0e0e0"} stroke={unlockedHints.includes('B') ? "#4ECDC4" : "#999"} strokeWidth="5"/>
              {unlockedHints.includes('B') ? (
                <image href="/assets/B.png" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>
              ) : (
                <>
                  {/* Lock icon */}
                  <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                  <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                  <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
                </>
              )}
            </g>
            <g transform="translate(70, 130)" opacity={unlockedHints.includes('B') ? 1 : 0.3}>
              <path d="M 0 0 L 22 0" stroke="#D4A574" strokeWidth="4"/><polygon points="30,0 18,-6 18,6" fill="#D4A574"/>
            </g>

            {/* ASL sign (for C button) */}
            <g 
              transform="translate(0, 260)" 
              onClick={() => handleSignClick('C')} 
              onMouseDown={() => handleButtonDown('C')} 
              onMouseUp={handleButtonUp} 
              onMouseLeave={handleButtonUp} 
              style={{ cursor: 'pointer', opacity: unlockedHints.includes('C') ? 1 : 0.4 }}
            >
              <circle cx="0" cy="0" r="55" fill={unlockedHints.includes('C') ? "#fff" : "#e0e0e0"} stroke={unlockedHints.includes('C') ? COLORS.yellow : "#999"} strokeWidth="5"/>
              {unlockedHints.includes('C') ? (
                <image href="/assets/Asl.png" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>
              ) : (
                <>
                  {/* Lock icon */}
                  <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                  <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                  <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
                </>
              )}
            </g>
            <g transform="translate(70, 260)" opacity={unlockedHints.includes('C') ? 1 : 0.3}>
              <path d="M 0 0 L 22 0" stroke="#D4A574" strokeWidth="4"/><polygon points="30,0 18,-6 18,6" fill="#D4A574"/>
            </g>
          </g>
        </g>

        {/* Right Side - Choreographer */}
        <g transform="translate(1700, 250)">
          <rect x="-45" y="100" width="90" height="160" rx="45" fill="#FF6B9D"/>
          <rect x="-38" y="108" width="76" height="145" rx="38" fill="#E056FD"/>
          {[[-22,125],[15,145],[-10,175],[22,200]].map(([x,y],i) => <circle key={i} cx={x} cy={y} r="4" fill="#fff" opacity="0.6"/>)}
          
          <ellipse cx="0" cy="55" rx="55" ry="52" fill={COLORS.skin}/>
          <ellipse cx="0" cy="22" rx="58" ry="42" fill={COLORS.hair}/>
          <rect x="-58" y="22" width="116" height="50" rx="30" fill={COLORS.hair}/>
          <path d="M -42 -5 Q -25 -30 0 -18 Q 25 -30 42 -5" fill={COLORS.hair}/>
          <path d="M 22 38 Q 35 28 52 38" stroke={COLORS.hair} strokeWidth="5" fill="none"/>
          
          <ellipse cx="-15" cy="52" rx="10" ry="12" fill="#fff"/>
          <ellipse cx="-12" cy="54" rx="6" ry="8" fill={COLORS.hair}/>
          <circle cx="-10" cy="52" r="3" fill="#fff"/>
          <ellipse cx="15" cy="52" rx="10" ry="12" fill="#fff"/>
          <ellipse cx="18" cy="54" rx="6" ry="8" fill={COLORS.hair}/>
          <circle cx="20" cy="52" r="3" fill="#fff"/>
          
          <path d="M -22 75 Q -10 65 0 75 Q 10 65 22 75" stroke={COLORS.hair} strokeWidth="6" fill="none"/>
          <path d="M -12 88 Q 0 100 12 88" stroke={COLORS.hair} strokeWidth="3" fill="none"/>
          
          <ellipse cx="-62" cy="150" rx="15" ry="50" fill={COLORS.skin} transform="rotate(-20, -62, 150)"/>
          <ellipse cx="62" cy="150" rx="15" ry="50" fill={COLORS.skin} transform="rotate(20, 62, 150)"/>
          
          <g transform="translate(100, 115)">
            <rect x="-42" y="-55" width="84" height="110" rx="12" fill="#fff" stroke="#8B5CF6" strokeWidth="6"/>
            <text x="0" y="20" fontFamily="Arial Black" fontSize="70" fill="#8B5CF6" textAnchor="middle">{expectedSign}</text>
          </g>
          
          <g transform="translate(0, -20)">
            <ellipse cx="-18" cy="0" rx="10" ry="32" fill={COLORS.yellow} transform="rotate(-28)" opacity="0.9" filter="url(#glow)"/>
            <ellipse cx="18" cy="0" rx="10" ry="32" fill={COLORS.yellow} transform="rotate(28)" opacity="0.9" filter="url(#glow)"/>
          </g>
        </g>

        {/* Watch Me text */}
        <g transform="translate(1380, 350)">
          <text fontFamily="Arial Black" fontSize="52" fill={COLORS.yellow} stroke="#fff" strokeWidth="4">Watch</text>
          <text y="60" fontFamily="Arial Black" fontSize="52" fill={COLORS.yellow} stroke="#fff" strokeWidth="4">Me!</text>
          <path d="M 120 85 Q 170 140 220 200" stroke={COLORS.yellow} strokeWidth="14" fill="none" strokeLinecap="round" filter="url(#glow)"/>
          <polygon points="220,200 195,175 210,168" fill={COLORS.yellow}/>
        </g>

        {/* ========== CAMERA PREVIEW - Bottom Right ========== */}
        <g transform="translate(1620, 820)">
          {/* Outer frame with glow */}
          <rect x="0" y="0" width="280" height="220" rx="20" fill="#1a1a2e" stroke={COLORS.pink} strokeWidth="4" filter="url(#glow)"/>
          
          {/* Inner camera area */}
          <rect x="10" y="10" width="260" height="160" rx="12" fill="#0a0a14" stroke="#4ECDC4" strokeWidth="2"/>
          
          {/* Camera icon in center */}
          <g transform="translate(140, 90)">
            <circle cx="0" cy="0" r="35" fill="none" stroke="#4ECDC4" strokeWidth="2" strokeDasharray="8 4" opacity="0.6"/>
            <rect x="-25" y="-18" width="50" height="36" rx="6" fill="none" stroke="#4ECDC4" strokeWidth="2" opacity="0.8"/>
            <circle cx="0" cy="0" r="12" fill="none" stroke="#4ECDC4" strokeWidth="2" opacity="0.8"/>
            <circle cx="0" cy="0" r="5" fill="#4ECDC4" opacity="0.5"/>
            <rect x="25" y="-12" width="12" height="10" rx="2" fill="none" stroke="#4ECDC4" strokeWidth="1.5" opacity="0.6"/>
          </g>
          
          {/* "Your Sign" label */}
          <text x="140" y="195" fontFamily="Arial Black" fontSize="22" fill="#fff" textAnchor="middle" opacity="0.9">Your Sign</text>
          
          {/* Recording indicator */}
          <circle cx="30" cy="30" r="8" fill="#FF6B6B">
            <animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite"/>
          </circle>
          <text x="45" y="35" fontFamily="Arial" fontSize="14" fill="#FF6B6B" fontWeight="bold">LIVE</text>
          
          {/* Corner decorations */}
          <path d="M 15 25 L 15 15 L 25 15" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d="M 265 25 L 265 15 L 255 15" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d="M 15 155 L 15 165 L 25 165" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d="M 265 155 L 265 165 L 255 165" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round"/>
        </g>
      </svg>

      {/* UI Overlays - Sequence Progress (A → B → C) */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl px-8 py-4 shadow-xl border-4 border-yellow-400">
          <div className="text-center mb-3">
            <span className="text-lg font-bold text-purple-700">Do the signs in order!</span>
          </div>
          <div className="flex items-center gap-3">
            {EXPECTED_SEQUENCE.map((letter, index) => (
              <div key={letter} className="flex items-center gap-2">
                <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-3xl font-bold transition-all duration-300 shadow-lg ${
                  sequenceProgress.includes(letter) 
                    ? 'bg-green-500 text-white scale-110 ring-4 ring-green-300' 
                    : index === sequenceProgress.length 
                      ? 'bg-gradient-to-br from-yellow-400 to-orange-400 text-purple-700 scale-110 animate-pulse ring-4 ring-yellow-300' 
                      : 'bg-gray-200 text-gray-400'
                }`}>
                  {sequenceProgress.includes(letter) ? '✓' : letter}
                </div>
                {index < EXPECTED_SEQUENCE.length - 1 && (
                  <span className={`text-2xl ${index < sequenceProgress.length ? 'text-green-500' : 'text-gray-300'}`}>→</span>
                )}
              </div>
            ))}
            {sequenceProgress.length === EXPECTED_SEQUENCE.length && (
              <div className="ml-4 text-3xl animate-bounce">🎉</div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isDetecting && detectingSign && (
          <motion.div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="bg-white rounded-3xl p-10 shadow-2xl border-4 border-yellow-400" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
              <div className="text-center">
                <motion.div className="text-7xl mb-6" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>🔍</motion.div>
                <div className="text-3xl font-bold text-purple-700 mb-3">Detecting sign...</div>
                <div className="text-6xl font-bold text-yellow-500">{detectingSign}</div>
                <div className="mt-6 w-64 h-3 bg-gray-200 rounded-full overflow-hidden mx-auto">
                  <motion.div className="h-full bg-gradient-to-r from-pink-500 to-purple-500" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: LONG_PRESS_DURATION / 1000, ease: 'linear' }}/>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSuccess && (
          <motion.div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="text-center" initial={{ scale: 0, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, y: 50 }}>
              <motion.div className="text-9xl mb-6" animate={{ scale: [1, 1.3, 1], rotate: [0, 15, -15, 0] }} transition={{ duration: 0.6, repeat: 2 }}>🎉</motion.div>
              <motion.div className="text-6xl font-bold text-white" style={{ textShadow: '0 0 30px rgba(255,255,255,0.9), 0 6px 12px rgba(0,0,0,0.5)' }} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 0.5 }}>Great job!</motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{showSuccess && <Confetti/>}</AnimatePresence>

      {/* Sign Tutorial Popup */}
      <AnimatePresence>
        {showSignTutorial && (
          <motion.div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            onClick={() => setShowSignTutorial(null)}
          >
            <motion.div 
              className="bg-white rounded-3xl p-8 shadow-2xl border-4 border-yellow-400 max-w-md mx-4 relative"
              initial={{ scale: 0.8, opacity: 0, y: 50 }} 
              animate={{ scale: 1, opacity: 1, y: 0 }} 
              exit={{ scale: 0.8, opacity: 0, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <button 
                onClick={() => setShowSignTutorial(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-3xl font-bold"
              >
                ×
              </button>

              <div className="text-center">
                <div className="text-4xl font-bold text-purple-700 mb-4">
                  How to do Sign "{showSignTutorial}"
                </div>
                
                {/* Sign image */}
                <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl p-6 mb-6">
                  {showSignTutorial === 'A' && (
                    <img src="/assets/A.png" alt="Sign A" className="w-64 h-64 mx-auto object-contain"/>
                  )}
                  {showSignTutorial === 'B' && (
                    <img src="/assets/B.png" alt="Sign B" className="w-64 h-64 mx-auto object-contain"/>
                  )}
                  {showSignTutorial === 'C' && (
                    <img src="/assets/Asl.png" alt="Sign C" className="w-64 h-64 mx-auto object-contain"/>
                  )}
                </div>

                {/* Instructions */}
                <div className="text-lg text-gray-700 space-y-2 mb-6">
                  {showSignTutorial === 'A' && (
                    <>
                      <p className="font-semibold text-purple-600">📋 Instructions:</p>
                      <p>• Raise your hand with index and middle finger up</p>
                      <p>• Form a "V" shape with your fingers</p>
                      <p>• Keep other fingers down</p>
                      <p>• Hold for 600ms to detect!</p>
                    </>
                  )}
                  {showSignTutorial === 'B' && (
                    <>
                      <p className="font-semibold text-purple-600">📋 Instructions:</p>
                      <p>• Open your palm wide</p>
                      <p>• Spread all fingers apart</p>
                      <p>• Face your palm forward</p>
                      <p>• Hold for 600ms to detect!</p>
                    </>
                  )}
                  {showSignTutorial === 'C' && (
                    <>
                      <p className="font-semibold text-purple-600">📋 Instructions:</p>
                      <p>• Make a "C" shape with your hand</p>
                      <p>• Curl your fingers like holding a cup</p>
                      <p>• Keep thumb and fingers curved</p>
                      <p>• Hold for 600ms to detect!</p>
                    </>
                  )}
                </div>

                {/* Tip */}
                <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4">
                  <p className="text-sm text-gray-600">
                    💡 <strong>Tip:</strong> Long-press the button or double-click to perform the sign!
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Test Popup - Same layout as main game */}
      <AnimatePresence>
        {showTestPopup && (
          <motion.div 
            className="fixed inset-0 bg-[#1a0a2e] z-50 overflow-hidden" 
            style={{ width: '100vw', height: '100vh' }}
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
          >
            {/* Back button */}
            <button 
              onClick={() => setShowTestPopup(false)}
              className="absolute top-4 left-4 text-white hover:text-gray-300 z-20 bg-black/50 hover:bg-black/70 rounded-xl px-6 py-3 flex items-center gap-2 transition-all duration-300"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="font-bold text-lg">Back</span>
            </button>

            {/* Close button */}
            <button 
              onClick={() => setShowTestPopup(false)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 text-4xl font-bold z-20 bg-black/50 hover:bg-black/70 rounded-full w-12 h-12 flex items-center justify-center transition-all duration-300"
            >
              ×
            </button>

            {/* Futuristic Stage Background */}
            <FuturisticStage />

            {/* Same game content as main view - UI Overlay */}
            <div className="w-full h-full relative overflow-hidden pointer-events-none">
              <svg viewBox="0 0 1920 1080" className="w-full h-full" preserveAspectRatio="xMidYMid meet" style={{ pointerEvents: 'auto' }}>
                <defs>
                  <filter id="test-glow"><feGaussianBlur stdDeviation="6" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                </defs>

                {/* Left Panel - Hint and Sign buttons */}
                <g transform="translate(80, 300)">
                  <g 
                    onClick={unlockedHints.length < EXPECTED_SEQUENCE.length ? handleHintClick : undefined} 
                    style={{ cursor: unlockedHints.length < EXPECTED_SEQUENCE.length ? 'pointer' : 'not-allowed', opacity: unlockedHints.length < EXPECTED_SEQUENCE.length ? 1 : 0.6 }}
                  >
                    <circle cx="0" cy="0" r="60" fill="#FFD700" stroke="#FF6B9D" strokeWidth="6"/>
                    <circle cx="0" cy="0" r="50" fill="#FFE55C" opacity="0.9"/>
                    <path d="M -15 -20 Q -20 -30 -15 -35 Q -10 -30 -15 -20 Z" fill="#FFD700" stroke="#FFA500" strokeWidth="2"/>
                    <ellipse cx="0" cy="-5" rx="18" ry="22" fill="#FFD700" stroke="#FFA500" strokeWidth="2"/>
                    <rect x="-3" y="15" width="6" height="8" rx="2" fill="#FFA500"/>
                    <rect x="-8" y="20" width="16" height="3" rx="1" fill="#FFA500"/>
                    <circle cx="-25" cy="-15" r="3" fill="#fff" opacity="0.8"><animate attributeName="opacity" values="0.8;0.3;0.8" dur="1.5s" repeatCount="indefinite"/></circle>
                    <circle cx="25" cy="-15" r="3" fill="#fff" opacity="0.8"><animate attributeName="opacity" values="0.8;0.3;0.8" dur="1.5s" repeatCount="indefinite" begin="0.5s"/></circle>
                    <circle cx="0" cy="-30" r="2" fill="#fff" opacity="0.8"><animate attributeName="opacity" values="0.8;0.3;0.8" dur="1.5s" repeatCount="indefinite" begin="1s"/></circle>
                    <text x="0" y="45" fontFamily="Arial Black" fontSize="18" fill="#8B4513" textAnchor="middle" fontWeight="bold">HINT</text>
                    {unlockedHints.length >= EXPECTED_SEQUENCE.length && (
                      <circle cx="0" cy="0" r="60" fill="#000" opacity="0.3"/>
                    )}
                  </g>

                  <g transform="translate(0, 160)">
                    <g onClick={() => handleSignClick('A')} onMouseDown={() => handleButtonDown('A')} onMouseUp={handleButtonUp} onMouseLeave={handleButtonUp} style={{ cursor: 'pointer', opacity: unlockedHints.includes('A') ? 1 : 0.4 }}>
                      <circle cx="0" cy="0" r="55" fill={unlockedHints.includes('A') ? "#fff" : "#e0e0e0"} stroke={unlockedHints.includes('A') ? "#FF6B6B" : "#999"} strokeWidth="5"/>
                      {unlockedHints.includes('A') ? (
                        <image href="/assets/A.png" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>
                      ) : (
                        <>
                          <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                          <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                          <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
                        </>
                      )}
                    </g>
                    <g transform="translate(70, 0)" opacity={unlockedHints.includes('A') ? 1 : 0.3}>
                      <path d="M 0 0 L 22 0" stroke="#D4A574" strokeWidth="4"/><polygon points="30,0 18,-6 18,6" fill="#D4A574"/>
                    </g>
                    <g transform="translate(0, 130)" onClick={() => handleSignClick('B')} onMouseDown={() => handleButtonDown('B')} onMouseUp={handleButtonUp} onMouseLeave={handleButtonUp} style={{ cursor: 'pointer', opacity: unlockedHints.includes('B') ? 1 : 0.4 }}>
                      <circle cx="0" cy="0" r="55" fill={unlockedHints.includes('B') ? "#fff" : "#e0e0e0"} stroke={unlockedHints.includes('B') ? "#4ECDC4" : "#999"} strokeWidth="5"/>
                      {unlockedHints.includes('B') ? (
                        <image href="/assets/B.png" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>
                      ) : (
                        <>
                          <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                          <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                          <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
                        </>
                      )}
                    </g>
                    <g transform="translate(70, 130)" opacity={unlockedHints.includes('B') ? 1 : 0.3}>
                      <path d="M 0 0 L 22 0" stroke="#D4A574" strokeWidth="4"/><polygon points="30,0 18,-6 18,6" fill="#D4A574"/>
                    </g>
                    <g transform="translate(0, 260)" onClick={() => handleSignClick('C')} onMouseDown={() => handleButtonDown('C')} onMouseUp={handleButtonUp} onMouseLeave={handleButtonUp} style={{ cursor: 'pointer', opacity: unlockedHints.includes('C') ? 1 : 0.4 }}>
                      <circle cx="0" cy="0" r="55" fill={unlockedHints.includes('C') ? "#fff" : "#e0e0e0"} stroke={unlockedHints.includes('C') ? COLORS.yellow : "#999"} strokeWidth="5"/>
                      {unlockedHints.includes('C') ? (
                        <image href="/assets/Asl.png" x="-40" y="-40" width="80" height="80" preserveAspectRatio="xMidYMid meet"/>
                      ) : (
                        <>
                          <rect x="-12" y="-8" width="24" height="20" rx="3" fill="#999" stroke="#666" strokeWidth="2"/>
                          <circle cx="0" cy="-8" r="6" fill="none" stroke="#666" strokeWidth="2"/>
                          <path d="M -6 -8 Q 0 -14 6 -8" stroke="#666" strokeWidth="2" fill="none"/>
                        </>
                      )}
                    </g>
                    <g transform="translate(70, 260)" opacity={unlockedHints.includes('C') ? 1 : 0.3}>
                      <path d="M 0 0 L 22 0" stroke="#D4A574" strokeWidth="4"/><polygon points="30,0 18,-6 18,6" fill="#D4A574"/>
                    </g>
                  </g>
                </g>

                {/* Right Side - Choreographer */}
                <g transform="translate(1700, 250)">
                  <rect x="-45" y="100" width="90" height="160" rx="45" fill="#FF6B9D"/>
                  <rect x="-38" y="108" width="76" height="145" rx="38" fill="#E056FD"/>
                  {[[-22,125],[15,145],[-10,175],[22,200]].map(([x,y],i) => <circle key={`test-choreo-${i}`} cx={x} cy={y} r="4" fill="#fff" opacity="0.6"/>)}
                  <ellipse cx="0" cy="55" rx="55" ry="52" fill={COLORS.skin}/>
                  <ellipse cx="0" cy="22" rx="58" ry="42" fill={COLORS.hair}/>
                  <rect x="-58" y="22" width="116" height="50" rx="30" fill={COLORS.hair}/>
                  <path d="M -42 -5 Q -25 -30 0 -18 Q 25 -30 42 -5" fill={COLORS.hair}/>
                  <path d="M 22 38 Q 35 28 52 38" stroke={COLORS.hair} strokeWidth="5" fill="none"/>
                  <ellipse cx="-15" cy="52" rx="10" ry="12" fill="#fff"/>
                  <ellipse cx="-12" cy="54" rx="6" ry="8" fill={COLORS.hair}/>
                  <circle cx="-10" cy="52" r="3" fill="#fff"/>
                  <ellipse cx="15" cy="52" rx="10" ry="12" fill="#fff"/>
                  <ellipse cx="18" cy="54" rx="6" ry="8" fill={COLORS.hair}/>
                  <circle cx="20" cy="52" r="3" fill="#fff"/>
                  <path d="M -22 75 Q -10 65 0 75 Q 10 65 22 75" stroke={COLORS.hair} strokeWidth="6" fill="none"/>
                  <path d="M -12 88 Q 0 100 12 88" stroke={COLORS.hair} strokeWidth="3" fill="none"/>
                  <ellipse cx="-62" cy="150" rx="15" ry="50" fill={COLORS.skin} transform="rotate(-20, -62, 150)"/>
                  <ellipse cx="62" cy="150" rx="15" ry="50" fill={COLORS.skin} transform="rotate(20, 62, 150)"/>
                  <g transform="translate(100, 115)">
                    <rect x="-42" y="-55" width="84" height="110" rx="12" fill="#fff" stroke="#8B5CF6" strokeWidth="6"/>
                    <text x="0" y="20" fontFamily="Arial Black" fontSize="70" fill="#8B5CF6" textAnchor="middle">{expectedSign}</text>
                  </g>
                  <g transform="translate(0, -20)">
                    <ellipse cx="-18" cy="0" rx="10" ry="32" fill={COLORS.yellow} transform="rotate(-28)" opacity="0.9" filter="url(#test-glow)"/>
                    <ellipse cx="18" cy="0" rx="10" ry="32" fill={COLORS.yellow} transform="rotate(28)" opacity="0.9" filter="url(#test-glow)"/>
                  </g>
                </g>

                {/* Watch Me text */}
                <g transform="translate(1380, 350)">
                  <text fontFamily="Arial Black" fontSize="52" fill={COLORS.yellow} stroke="#fff" strokeWidth="4">Watch</text>
                  <text y="60" fontFamily="Arial Black" fontSize="52" fill={COLORS.yellow} stroke="#fff" strokeWidth="4">Me!</text>
                  <path d="M 120 85 Q 170 140 220 200" stroke={COLORS.yellow} strokeWidth="14" fill="none" strokeLinecap="round" filter="url(#test-glow)"/>
                  <polygon points="220,200 195,175 210,168" fill={COLORS.yellow}/>
                </g>

                {/* Camera Preview */}
                <g transform="translate(1620, 820)">
                  <rect x="0" y="0" width="280" height="220" rx="20" fill="#1a1a2e" stroke={COLORS.pink} strokeWidth="4" filter="url(#test-glow)"/>
                  <rect x="10" y="10" width="260" height="160" rx="12" fill="#0a0a14" stroke="#4ECDC4" strokeWidth="2"/>
                  <g transform="translate(140, 90)">
                    <circle cx="0" cy="0" r="35" fill="none" stroke="#4ECDC4" strokeWidth="2" strokeDasharray="8 4" opacity="0.6"/>
                    <rect x="-25" y="-18" width="50" height="36" rx="6" fill="none" stroke="#4ECDC4" strokeWidth="2" opacity="0.8"/>
                    <circle cx="0" cy="0" r="12" fill="none" stroke="#4ECDC4" strokeWidth="2" opacity="0.8"/>
                    <circle cx="0" cy="0" r="5" fill="#4ECDC4" opacity="0.5"/>
                    <rect x="25" y="-12" width="12" height="10" rx="2" fill="none" stroke="#4ECDC4" strokeWidth="1.5" opacity="0.6"/>
                  </g>
                  <text x="140" y="195" fontFamily="Arial Black" fontSize="22" fill="#fff" textAnchor="middle" opacity="0.9">Your Sign</text>
                  <circle cx="30" cy="30" r="8" fill="#FF6B6B"><animate attributeName="opacity" values="1;0.3;1" dur="1.5s" repeatCount="indefinite"/></circle>
                  <text x="45" y="35" fontFamily="Arial" fontSize="14" fill="#FF6B6B" fontWeight="bold">LIVE</text>
                  <path d="M 15 25 L 15 15 L 25 15" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round"/>
                  <path d="M 265 25 L 265 15 L 255 15" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round"/>
                  <path d="M 15 155 L 15 165 L 25 165" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round"/>
                  <path d="M 265 155 L 265 165 L 255 165" stroke="#4ECDC4" strokeWidth="3" fill="none" strokeLinecap="round"/>
                </g>
              </svg>

              {/* 3D FBX Dancers Overlay */}
              <div className="absolute inset-0 pointer-events-none z-10" style={{ height: '100%', width: '100%' }}>
                <Suspense fallback={null}>
                  <Canvas 
                    camera={{ position: [0, 1.5, 5], fov: 50 }} 
                    style={{ background: 'transparent', width: '100%', height: '100%' }}
                    shadows
                  >
                    {/* Enhanced Lighting */}
                    <ambientLight intensity={0.5} />
                    <directionalLight 
                      position={[5, 8, 5]} 
                      intensity={1.2} 
                      castShadow
                      shadow-mapSize-width={2048}
                      shadow-mapSize-height={2048}
                      shadow-camera-far={50}
                      shadow-camera-left={-10}
                      shadow-camera-right={10}
                      shadow-camera-top={10}
                      shadow-camera-bottom={-10}
                    />
                    <directionalLight position={[-5, 3, -5]} intensity={0.5} />
                    <pointLight position={[-3, 3, 2]} intensity={0.6} color="#ff66ff" distance={10} />
                    <pointLight position={[0, 3, 2]} intensity={0.6} color="#ffff66" distance={10} />
                    <pointLight position={[3, 3, 2]} intensity={0.6} color="#66ffff" distance={10} />
                    <pointLight position={[0, 2, -3]} intensity={0.4} color="#ffffff" />
                    
                    {/* Ground plane for shadows */}
                    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
                      <planeGeometry args={[20, 20]} />
                      <meshStandardMaterial color="#1a0a2e" transparent opacity={0} />
                    </mesh>

                    {/* Three 3D FBX dancers - all use same FBX based on current move */}
                    {/* A -> Rumba, B -> Hip Hop, C -> Breakdance */}
                    <Dancer3D 
                      position={[-2.2, -1.5, 0]} 
                      scale={0.8}
                      danceMove={currentMove}
                      animationSpeed={currentMove === 'FULL_DANCE' ? 1.2 : 1}
                      modelPath={getFBXPathForMove(currentMove)}
                      colors={{
                        dress: '#FF6B9D',
                        dressAccent: '#E056FD',
                        skin: '#E8B796'
                      }}
                    />
                    <Dancer3D 
                      position={[0, -1.5, 0]} 
                      scale={0.9}
                      danceMove={currentMove}
                      animationSpeed={currentMove === 'FULL_DANCE' ? 1.2 : 1}
                      modelPath={getFBXPathForMove(currentMove)}
                      colors={{
                        dress: '#FFD93D',
                        dressAccent: '#8B5CF6',
                        skin: '#E8B796'
                      }}
                    />
                    <Dancer3D 
                      position={[2.2, -1.5, 0]} 
                      scale={0.8}
                      danceMove={currentMove}
                      animationSpeed={currentMove === 'FULL_DANCE' ? 1.2 : 1}
                      modelPath={getFBXPathForMove(currentMove)}
                      colors={{
                        dress: '#FF8C42',
                        dressAccent: '#FFD700',
                        skin: '#E8B796'
                      }}
                    />
                  </Canvas>
                </Suspense>
              </div>

              {/* Same UI Overlays */}
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20">
                <div className="bg-white/95 backdrop-blur-sm rounded-2xl px-8 py-4 shadow-xl border-4 border-yellow-400">
                  <div className="text-center mb-3">
                    <span className="text-lg font-bold text-purple-700">Do the signs in order!</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {EXPECTED_SEQUENCE.map((letter, index) => (
                      <div key={letter} className="flex items-center gap-2">
                        <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-3xl font-bold transition-all duration-300 shadow-lg ${
                          sequenceProgress.includes(letter) 
                            ? 'bg-green-500 text-white scale-110 ring-4 ring-green-300' 
                            : index === sequenceProgress.length 
                              ? 'bg-gradient-to-br from-yellow-400 to-orange-400 text-purple-700 scale-110 animate-pulse ring-4 ring-yellow-300' 
                              : 'bg-gray-200 text-gray-400'
                        }`}>
                          {sequenceProgress.includes(letter) ? '✓' : letter}
                        </div>
                        {index < EXPECTED_SEQUENCE.length - 1 && (
                          <span className={`text-2xl ${index < sequenceProgress.length ? 'text-green-500' : 'text-gray-300'}`}>→</span>
                        )}
                      </div>
                    ))}
                    {sequenceProgress.length === EXPECTED_SEQUENCE.length && (
                      <div className="ml-4 text-3xl animate-bounce">🎉</div>
                    )}
                  </div>
                </div>
              </div>

              {/* Same overlays as main game */}
              <AnimatePresence>
                {isDetecting && detectingSign && (
                  <motion.div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <motion.div className="bg-white rounded-3xl p-10 shadow-2xl border-4 border-yellow-400" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
                      <div className="text-center">
                        <motion.div className="text-7xl mb-6" animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>🔍</motion.div>
                        <div className="text-3xl font-bold text-purple-700 mb-3">Detecting sign...</div>
                        <div className="text-6xl font-bold text-yellow-500">{detectingSign}</div>
                        <div className="mt-6 w-64 h-3 bg-gray-200 rounded-full overflow-hidden mx-auto">
                          <motion.div className="h-full bg-gradient-to-r from-pink-500 to-purple-500" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: LONG_PRESS_DURATION / 1000, ease: 'linear' }}/>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showSuccess && (
                  <motion.div className="fixed z-50 pointer-events-none flex items-start justify-center w-full" style={{ top: '85%' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <motion.div className="text-center" initial={{ scale: 0, y: -50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, y: -50 }}>
                      <motion.div className="text-6xl mb-3" animate={{ scale: [1, 1.3, 1], rotate: [0, 15, -15, 0] }} transition={{ duration: 0.6, repeat: 2 }}>🎉</motion.div>
                      <motion.div className="text-4xl font-bold text-white" style={{ textShadow: '0 0 30px rgba(255,255,255,0.9), 0 6px 12px rgba(0,0,0,0.5)' }} animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 0.5 }}>Great job!</motion.div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>{showSuccess && <Confetti/>}</AnimatePresence>

              {/* Sign Tutorial Popup */}
              <AnimatePresence>
                {showSignTutorial && (
                  <motion.div 
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    onClick={() => setShowSignTutorial(null)}
                  >
                    <motion.div 
                      className="bg-white rounded-3xl p-8 shadow-2xl max-w-2xl w-full mx-4 border-4 border-purple-400"
                      initial={{ scale: 0.8, y: 50 }} 
                      animate={{ scale: 1, y: 0 }} 
                      exit={{ scale: 0.8, y: 50 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button 
                        onClick={() => setShowSignTutorial(null)}
                        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-3xl font-bold"
                      >
                        ×
                      </button>

                      <div className="text-center">
                        <div className="text-4xl font-bold text-purple-700 mb-4">
                          How to do Sign "{showSignTutorial}"
                        </div>
                        
                        <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl p-6 mb-6">
                          {showSignTutorial === 'A' && (
                            <img src="/assets/A.png" alt="Sign A" className="w-64 h-64 mx-auto object-contain"/>
                          )}
                          {showSignTutorial === 'B' && (
                            <img src="/assets/B.png" alt="Sign B" className="w-64 h-64 mx-auto object-contain"/>
                          )}
                          {showSignTutorial === 'C' && (
                            <img src="/assets/Asl.png" alt="Sign C" className="w-64 h-64 mx-auto object-contain"/>
                          )}
                        </div>

                        <div className="text-lg text-gray-700 space-y-2 mb-6">
                          {showSignTutorial === 'A' && (
                            <>
                              <p className="font-semibold text-purple-600">📋 Instructions:</p>
                              <p>• Raise your hand with index and middle finger up</p>
                              <p>• Form a "V" shape with your fingers</p>
                              <p>• Keep other fingers down</p>
                              <p>• Hold for 600ms to detect!</p>
                            </>
                          )}
                          {showSignTutorial === 'B' && (
                            <>
                              <p className="font-semibold text-purple-600">📋 Instructions:</p>
                              <p>• Open your palm wide</p>
                              <p>• Spread all fingers apart</p>
                              <p>• Face your palm forward</p>
                              <p>• Hold for 600ms to detect!</p>
                            </>
                          )}
                          {showSignTutorial === 'C' && (
                            <>
                              <p className="font-semibold text-purple-600">📋 Instructions:</p>
                              <p>• Make a "C" shape with your hand</p>
                              <p>• Curl your fingers like holding a cup</p>
                              <p>• Keep thumb and fingers curved</p>
                              <p>• Hold for 600ms to detect!</p>
                            </>
                          )}
                        </div>

                        <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4">
                          <p className="text-sm text-gray-600">
                            💡 <strong>Tip:</strong> Long-press the button or double-click to perform the sign!
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
