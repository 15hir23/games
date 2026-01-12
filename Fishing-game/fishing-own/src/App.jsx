import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import WaterBackground from './components/WaterBackground'
import Fish from './components/Fish'
import HandWithBubble from './components/HandWithBubble'
import GameUI from './components/GameUI'
import Sparkles from './components/Sparkles'
import Bubbles from './components/Bubbles'
import SuccessOverlay from './components/SuccessOverlay'
import WrongAnswerOverlay from './components/WrongAnswerOverlay'
import { WORDS, generateFishLetters, getRandomWord } from './data/words'

function App() {
  // Game state
  const [currentWord, setCurrentWord] = useState(() => getRandomWord())
  const [fishLetters, setFishLetters] = useState(() => 
    generateFishLetters(currentWord.targetLetter, 7)
  )
  const [score, setScore] = useState(0)
  const [playedWords, setPlayedWords] = useState([])
  
  // Animation states
  const [jumpingLetter, setJumpingLetter] = useState(null)
  const [wigglingLetter, setWigglingLetter] = useState(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showWrongAnswer, setShowWrongAnswer] = useState(false)
  const [sparklePosition, setSparklePosition] = useState({ x: 0, y: 0 })
  const [showSparkles, setShowSparkles] = useState(false)
  const [bubblePosition, setBubblePosition] = useState({ x: 0, y: 0 })
  const [showBubbles, setShowBubbles] = useState(false)
  
  // Fish positions (randomized on each round)
  const [fishPositions, setFishPositions] = useState(() => 
    generateFishPositions(7)
  )
  
  // Track fish positions for effects
  const fishRefs = useRef({})
  
  // Game is processing an answer
  const [isProcessing, setIsProcessing] = useState(false)
  
  // Start screen state
  const [showStartScreen, setShowStartScreen] = useState(true)

  // Audio context ref for sound effects
  const audioContextRef = useRef(null)

  // Initialize audio context on first user interaction
  const initAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      } catch (error) {
        console.log('Audio not available')
      }
    }
    // Resume if suspended (required by some browsers)
    if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume()
    }
  }, [])

  // Play wrong answer sound
  const playWrongSound = useCallback(() => {
    try {
      initAudioContext()
      if (!audioContextRef.current) {
        // Try to create audio context if it doesn't exist
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      
      const audioContext = audioContextRef.current
      
      // Resume audio context if suspended
      if (audioContext.state === 'suspended') {
        audioContext.resume()
      }
      
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      // Create a "wrong" sound - low frequency descending tone
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(200, audioContext.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3)
      
      gainNode.gain.setValueAtTime(0.4, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.3)
    } catch (error) {
      // Fallback if audio context is not available
      console.log('Audio not available:', error)
    }
  }, [initAudioContext])

  // Generate random fish positions
  function generateFishPositions(count) {
    return Array.from({ length: count }, (_, i) => ({
      yPosition: 25 + (i * 7) + (Math.random() * 4),
      swimDirection: i % 2 === 0 ? 1 : -1,
      delay: Math.random() * 5,
    }))
  }

  // Handle key press
  const handleKeyPress = useCallback((event) => {
    if (isProcessing) return
    
    const pressedKey = event.key.toUpperCase()
    
    // Only process letter keys
    if (!/^[A-Z]$/.test(pressedKey)) return
    
    // Check if pressed key matches any fish
    const matchingFishIndex = fishLetters.findIndex(letter => letter === pressedKey)
    
    if (matchingFishIndex === -1) {
      // Key doesn't match any fish on screen - ignore
      return
    }
    
    // Get approximate position for effects
    const screenCenterX = window.innerWidth / 2
    const fishY = fishPositions[matchingFishIndex]?.yPosition || 50
    const effectY = (fishY / 100) * window.innerHeight
    
    if (pressedKey === currentWord.targetLetter) {
      // Correct answer!
      setIsProcessing(true)
      setJumpingLetter(pressedKey)
      
      // Calculate better sparkle position - fish is likely near center of screen when swimming
      // Estimate x position based on swim direction and animation progress
      const fishX = screenCenterX + (fishPositions[matchingFishIndex]?.swimDirection || 1) * 100
      setSparklePosition({ x: fishX, y: effectY })
      setShowSparkles(true)
      
      // Show success overlay after a moment
      setTimeout(() => {
        setShowSuccess(true)
        setScore(prev => prev + 10)
      }, 400)
      
      // Load next word after delay
      setTimeout(() => {
        loadNextWord()
        setShowSparkles(false)
        setShowSuccess(false)
        setJumpingLetter(null)
        setIsProcessing(false)
      }, 2000)
      
    } else {
      // Wrong answer - show cross, play sound, wiggle and bubbles
      setIsProcessing(true)
      playWrongSound()
      setShowWrongAnswer(true)
      setWigglingLetter(pressedKey)
      setBubblePosition({ x: screenCenterX, y: effectY })
      setShowBubbles(true)
      
      setTimeout(() => {
        setShowWrongAnswer(false)
        setWigglingLetter(null)
        setShowBubbles(false)
        setIsProcessing(false)
      }, 800)
    }
  }, [currentWord.targetLetter, fishLetters, fishPositions, isProcessing, playWrongSound])

  // Load next word
  const loadNextWord = () => {
    const newPlayedWords = [...playedWords, currentWord.word]
    setPlayedWords(newPlayedWords)
    
    // Get next word (avoid repeats if possible)
    const nextWord = getRandomWord(newPlayedWords.length >= WORDS.length ? [] : newPlayedWords)
    setCurrentWord(nextWord)
    
    // Generate new fish letters
    const newLetters = generateFishLetters(nextWord.targetLetter, 7)
    setFishLetters(newLetters)
    
    // Regenerate fish positions
    setFishPositions(generateFishPositions(7))
  }

  // Set up keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyPress])

  // Ensure target letter fish is always on screen
  useEffect(() => {
    const targetLetterCount = fishLetters.filter(letter => letter === currentWord.targetLetter).length
    
    // Ensure at least one target letter fish is always present
    if (targetLetterCount === 0) {
      // Add target letter fish if it's missing
      const newLetters = [...fishLetters, currentWord.targetLetter]
      setFishLetters(newLetters)
      
      // Add position for the new fish
      const newPosition = {
        yPosition: 25 + Math.random() * 50,
        swimDirection: Math.random() < 0.5 ? 1 : -1,
        delay: 0
      }
      setFishPositions(prev => [...prev, newPosition])
    }
  }, [fishLetters, currentWord.targetLetter])

  return (
    <div className="w-screen h-screen overflow-hidden relative bg-sky-400">
      {/* Water background */}
      <WaterBackground fullHeight={showStartScreen} />
      
      {/* Game UI (top section) - only show when game has started */}
      {!showStartScreen && (
        <GameUI 
          word={currentWord.word}
          emoji={currentWord.emoji}
          targetLetter={currentWord.targetLetter}
          score={score}
        />
      )}
      
      {/* Hand with thought bubble (left side) */}
      <HandWithBubble targetLetter={currentWord.targetLetter} />
      
      {/* Fish swimming area */}
      <div className="absolute inset-0 pointer-events-none">
        <AnimatePresence mode="popLayout">
          {fishLetters.map((letter, index) => (
            <Fish
              key={`${letter}-${index}-${currentWord.word}`}
              letter={letter}
              isTarget={letter === currentWord.targetLetter}
              isJumping={letter === jumpingLetter}
              isWiggling={letter === wigglingLetter}
              index={index}
              swimDirection={fishPositions[index]?.swimDirection || 1}
              yPosition={fishPositions[index]?.yPosition || 50}
              onAnimationComplete={() => {
                if (letter === jumpingLetter) {
                  setJumpingLetter(null)
                }
              }}
            />
          ))}
        </AnimatePresence>
      </div>
      
      {/* Effects */}
      <Sparkles 
        show={showSparkles} 
        x={sparklePosition.x} 
        y={sparklePosition.y} 
      />
      
      <Bubbles 
        show={showBubbles} 
        x={bubblePosition.x} 
        y={bubblePosition.y} 
      />
      
      {/* Success overlay */}
      <SuccessOverlay 
        show={showSuccess}
        letter={currentWord.targetLetter}
        word={currentWord.word}
      />
      
      {/* Wrong answer overlay */}
      <WrongAnswerOverlay show={showWrongAnswer} />
      
      {/* Start screen / instructions overlay */}
      <StartScreen show={showStartScreen} onStart={() => setShowStartScreen(false)} />
      
      {/* Camera Preview - Bottom Right Corner (Vase Style) */}
      <div className="camera-preview">
        <div className="camera-vase">
          <div className="vase-body">
            <div className="vase-water">
              <div className="vase-bubbles">
                <div className="vase-bubble bubble-1"></div>
                <div className="vase-bubble bubble-2"></div>
                <div className="vase-bubble bubble-3"></div>
              </div>
            </div>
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
        </div>
      </div>
    </div>
  )
}

// Start screen component
const StartScreen = ({ show, onStart }) => {
  if (!show) return null
  
  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Animated water background */}
      <div className="absolute inset-0 z-[150]">
        <WaterBackground fullHeight={true} />
      </div>
      
      <motion.div
        className="text-center z-[180] relative px-8"
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.8 }}
      >
        
        {/* Game title */}
        <motion.h1
          className="text-6xl md:text-7xl font-bold text-white mb-4"
          style={{
            fontFamily: 'Fredoka, sans-serif',
            textShadow: '4px 4px 0 rgba(0,0,0,0.2), 8px 8px 0 rgba(0,0,0,0.1)'
          }}
        >
          Alphabet Fishing
        </motion.h1>
        
        <motion.p
          className="text-2xl text-white/90 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          Catch the fish with the right letter!
        </motion.p>
        
        {/* Instructions */}
        <motion.div
          className="bg-white/20 backdrop-blur-sm rounded-2xl p-6 mb-8 max-w-md mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-lg text-white mb-3">
            Look at the word and emoji at the top
          </p>
          <p className="text-lg text-white">
            Watch your fish jump when you get it right!
          </p>
        </motion.div>
        
        {/* Start button */}
        <motion.button
          className="px-12 py-4 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-2xl font-bold rounded-full shadow-xl hover:shadow-2xl"
          style={{ fontFamily: 'Fredoka, sans-serif' }}
          onClick={onStart}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          Start Playing!
        </motion.button>
        
        {/* Floating letters decoration */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[170]">
          {['A', 'B', 'C', 'D', 'E', 'F'].map((letter, i) => (
            <motion.div
              key={letter}
              className="absolute text-4xl font-bold text-white/20"
              style={{
                left: `${10 + i * 15}%`,
                top: `${20 + (i % 3) * 20}%`,
              }}
              animate={{
                y: [0, -20, 0],
                rotate: [0, 10, 0, -10, 0],
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.3,
              }}
            >
              {letter}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default App
