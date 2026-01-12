import { motion, AnimatePresence } from 'framer-motion'

const SuccessOverlay = ({ show, letter, word }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Confetti-like particles */}
          {Array.from({ length: 30 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{
                width: 10 + Math.random() * 20,
                height: 10 + Math.random() * 20,
                borderRadius: Math.random() > 0.5 ? '50%' : '0',
                background: [
                  '#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3', 
                  '#F38181', '#AA96DA', '#FCBAD3', '#A8D8EA'
                ][Math.floor(Math.random() * 8)],
                left: '50%',
                top: '50%',
              }}
              initial={{ 
                x: 0, 
                y: 0, 
                scale: 0,
                rotate: 0 
              }}
              animate={{ 
                x: (Math.random() - 0.5) * window.innerWidth * 0.8,
                y: (Math.random() - 0.5) * window.innerHeight * 0.8,
                scale: [0, 1, 0],
                rotate: Math.random() * 720 - 360,
              }}
              transition={{ 
                duration: 1.2,
                delay: Math.random() * 0.2,
                ease: "easeOut"
              }}
            />
          ))}

          {/* Success message */}
          <motion.div
            className="text-center"
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 10 }}
            transition={{ type: "spring", duration: 0.5 }}
          >
            <motion.div
              className="text-8xl mb-4"
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 10, -10, 0]
              }}
              transition={{ duration: 0.5 }}
            >
              🎉
            </motion.div>
            <motion.h2
              className="text-6xl font-bold text-white mb-2"
              style={{
                textShadow: '3px 3px 0 #22C55E, 6px 6px 0 rgba(0,0,0,0.2)',
                fontFamily: 'Fredoka, sans-serif'
              }}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              Great Job!
            </motion.h2>
            <motion.p
              className="text-3xl font-semibold text-white"
              style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {letter} is for {word}!
            </motion.p>
          </motion.div>

          {/* Background flash */}
          <motion.div
            className="absolute inset-0 bg-green-400/30 -z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.5, 0] }}
            transition={{ duration: 0.5 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default SuccessOverlay
