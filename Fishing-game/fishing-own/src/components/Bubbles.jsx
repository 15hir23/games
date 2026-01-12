import { motion, AnimatePresence } from 'framer-motion'

const Bubbles = ({ show, x, y }) => {
  if (!show) return null

  const bubbles = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    size: 10 + Math.random() * 20,
    xOffset: (Math.random() - 0.5) * 60,
    delay: Math.random() * 0.3,
    duration: 1 + Math.random() * 0.5,
  }))

  return (
    <AnimatePresence>
      <div 
        className="fixed pointer-events-none z-40"
        style={{ left: x, top: y }}
      >
        {bubbles.map((bubble) => (
          <motion.div
            key={bubble.id}
            className="absolute rounded-full"
            style={{
              width: bubble.size,
              height: bubble.size,
              marginLeft: -bubble.size / 2,
              marginTop: -bubble.size / 2,
              background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(173,216,230,0.6))',
              border: '2px solid rgba(255,255,255,0.5)',
              boxShadow: 'inset -2px -2px 4px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.1)',
            }}
            initial={{ 
              x: bubble.xOffset, 
              y: 0, 
              scale: 0, 
              opacity: 1 
            }}
            animate={{ 
              x: bubble.xOffset + (Math.random() - 0.5) * 30,
              y: -80 - Math.random() * 40,
              scale: [0, 1, 0.8, 0],
              opacity: [0, 1, 1, 0],
            }}
            transition={{ 
              duration: bubble.duration,
              delay: bubble.delay,
              ease: "easeOut"
            }}
          >
            {/* Bubble shine */}
            <div 
              className="absolute rounded-full bg-white"
              style={{
                width: bubble.size * 0.25,
                height: bubble.size * 0.25,
                top: '20%',
                left: '20%',
              }}
            />
          </motion.div>
        ))}
      </div>
    </AnimatePresence>
  )
}

export default Bubbles
