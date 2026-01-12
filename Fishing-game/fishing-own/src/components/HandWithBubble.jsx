import { motion } from 'framer-motion'

const HandWithBubble = ({ targetLetter }) => {
  return (
    <div className="absolute left-4 bottom-20 z-50">
      {/* Thought bubble */}
      <motion.div
        className="relative mb-2"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 0.5 }}
      >
        {/* Main bubble */}
        <div className="relative">
          <svg width="120" height="100" viewBox="0 0 120 100">
            {/* Bubble shadow */}
            <ellipse cx="62" cy="42" rx="55" ry="38" fill="rgba(0,0,0,0.1)" />
            
            {/* Main thought bubble */}
            <ellipse cx="60" cy="40" rx="55" ry="38" fill="white" />
            
            {/* Bubble highlight */}
            <ellipse cx="45" cy="28" rx="30" ry="18" fill="white" opacity="0.7" />
            
            {/* Small connector bubbles */}
            <circle cx="35" cy="85" r="8" fill="white" />
            <circle cx="20" cy="95" r="5" fill="white" />
          </svg>
          
          {/* Letter inside bubble */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            style={{ marginLeft: -15, marginTop: -15 }}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <span 
              className="text-5xl font-bold text-blue-600"
              style={{ 
                fontFamily: 'Fredoka, sans-serif',
                textShadow: '2px 2px 0 rgba(0,0,0,0.1)'
              }}
            >
              {targetLetter}
            </span>
          </motion.div>
        </div>
      </motion.div>
      
      {/* Cartoon hand */}
      <motion.div
        className="relative"
        animate={{ rotate: [0, 5, 0, -5, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg width="100" height="120" viewBox="0 0 100 120">
          {/* Arm/sleeve */}
          <rect x="30" y="80" width="40" height="40" rx="5" fill="#4A90D9" />
          <rect x="25" y="75" width="50" height="10" rx="3" fill="#5BA3E8" />
          
          {/* Palm */}
          <ellipse cx="50" cy="55" rx="30" ry="25" fill="#FFDAB9" />
          
          {/* Thumb */}
          <ellipse cx="20" cy="50" rx="10" ry="15" fill="#FFDAB9" />
          <ellipse cx="18" cy="40" rx="8" ry="10" fill="#FFE4C4" />
          
          {/* Fingers */}
          <g fill="#FFE4C4">
            {/* Index finger - pointing */}
            <rect x="35" y="10" width="12" height="35" rx="6" />
            <circle cx="41" cy="10" r="6" />
            
            {/* Middle finger - slightly bent */}
            <rect x="50" y="18" width="11" height="30" rx="5" />
            <circle cx="55.5" cy="18" r="5.5" />
            
            {/* Ring finger - bent */}
            <rect x="63" y="25" width="10" height="25" rx="5" />
            <circle cx="68" cy="25" r="5" />
            
            {/* Pinky - bent */}
            <rect x="74" y="32" width="9" height="20" rx="4.5" />
            <circle cx="78.5" cy="32" r="4.5" />
          </g>
          
          {/* Finger joints (knuckles) */}
          <g fill="#FFDAB9" opacity="0.7">
            <ellipse cx="41" cy="30" rx="5" ry="3" />
            <ellipse cx="55" cy="35" rx="4.5" ry="2.5" />
            <ellipse cx="68" cy="40" rx="4" ry="2" />
            <ellipse cx="78" cy="45" rx="3.5" ry="2" />
          </g>
          
          {/* Palm lines */}
          <g stroke="#E8C4A0" strokeWidth="1" fill="none" opacity="0.5">
            <path d="M30,50 Q45,55 55,45" />
            <path d="M35,60 Q50,65 65,55" />
          </g>
        </svg>
        
        {/* Pointing sparkle */}
        <motion.div
          className="absolute -top-2 left-8"
          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20">
            <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#FFE066" />
          </svg>
        </motion.div>
      </motion.div>
      
      {/* "Find this letter!" text */}
      <motion.div
        className="mt-2 bg-white/90 rounded-xl px-3 py-1.5 shadow-lg"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-sm font-semibold text-blue-600 text-center">
          Find this letter! ✨
        </p>
      </motion.div>
    </div>
  )
}

export default HandWithBubble
