import { motion } from 'framer-motion'

const GameUI = ({ word, emoji, targetLetter, score }) => {
  return (
    <>
      {/* Top UI Panel */}
      <motion.div 
        className="absolute top-6 left-0 right-0 z-20 p-3"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", duration: 0.8 }}
      >
        {/* Grass decoration at the bottom of the UI */}
        <div className="absolute -bottom-6 left-0 right-0 w-full h-32 pointer-events-none">
          <img 
            src="/grass.png" 
            alt="grass" 
            className="w-full h-full object-cover object-top"
            style={{ 
              opacity: 0.9
            }}
          />
        </div>
        <div className="flex justify-center items-center gap-4">
          {/* Main word card - horizontal layout */}
          <motion.div
            className="bg-white/95 backdrop-blur-sm rounded-2xl px-6 py-3 shadow-xl border-2 border-white/50 flex items-center gap-5"
            whileHover={{ scale: 1.02 }}
            key={word}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            {/* Emoji */}
            <motion.div 
              className="text-5xl"
              animate={{ 
                y: [0, -3, 0],
                rotate: [0, 5, 0, -5, 0]
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              {emoji}
            </motion.div>
            
            {/* Divider */}
            <div className="w-px h-12 bg-gray-300" />
            
            {/* Word section */}
            <div className="flex items-center gap-3">
              <div>
                <p className="text-sm font-medium text-gray-500">This is</p>
                <h1 
                  className="text-3xl font-bold tracking-wide"
                  style={{ 
                    fontFamily: 'Fredoka, sans-serif',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {word}
                </h1>
              </div>
            </div>
            
            {/* Divider */}
            <div className="w-px h-12 bg-gray-300" />
            
            {/* Target letter */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 font-medium">Find:</span>
              <motion.span
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br from-yellow-300 to-orange-400 text-white text-xl font-bold shadow-lg"
                animate={{ 
                  scale: [1, 1.1, 1],
                  boxShadow: [
                    '0 4px 6px rgba(0,0,0,0.1)',
                    '0 6px 12px rgba(255,165,0,0.4)',
                    '0 4px 6px rgba(0,0,0,0.1)'
                  ]
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {targetLetter}
              </motion.span>
            </div>
          </motion.div>
          
          {/* Score card */}
          <motion.div
            className="relative z-30 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl px-5 py-2 shadow-xl flex items-center gap-2"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
          >
            <span className="text-white/80 text-sm font-medium">Score</span>
            <motion.span 
              className="text-3xl font-bold text-white"
              key={score}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring" }}
            >
              {score}
            </motion.span>
          </motion.div>
        </div>
      </motion.div>
    </>
  )
}

export default GameUI
