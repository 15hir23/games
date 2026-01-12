import { motion, AnimatePresence } from 'framer-motion'

const Sparkles = ({ show, x, y }) => {
  if (!show) return null

  const sparkles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    angle: (i * 30) * (Math.PI / 180),
    distance: 40 + Math.random() * 60,
    size: 8 + Math.random() * 12,
    delay: Math.random() * 0.2,
    duration: 0.6 + Math.random() * 0.4,
  }))

  const stars = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    angle: (i * 60 + 30) * (Math.PI / 180),
    distance: 60 + Math.random() * 40,
    size: 20 + Math.random() * 15,
    delay: Math.random() * 0.3,
  }))

  return (
    <AnimatePresence>
      <div 
        className="fixed pointer-events-none z-50"
        style={{ left: x, top: y }}
      >
        {/* Circular sparkles */}
        {sparkles.map((sparkle) => (
          <motion.div
            key={sparkle.id}
            className="absolute"
            style={{
              width: sparkle.size,
              height: sparkle.size,
            }}
            initial={{ 
              x: 0, 
              y: 0, 
              scale: 0, 
              opacity: 1 
            }}
            animate={{ 
              x: Math.cos(sparkle.angle) * sparkle.distance,
              y: Math.sin(sparkle.angle) * sparkle.distance - 50,
              scale: [0, 1.5, 0],
              opacity: [1, 1, 0],
            }}
            transition={{ 
              duration: sparkle.duration,
              delay: sparkle.delay,
              ease: "easeOut"
            }}
          >
            <svg width="100%" height="100%" viewBox="0 0 20 20">
              <circle cx="10" cy="10" r="8" fill="#FFE066" />
              <circle cx="10" cy="10" r="4" fill="#FFF" />
            </svg>
          </motion.div>
        ))}

        {/* Star sparkles */}
        {stars.map((star) => (
          <motion.div
            key={`star-${star.id}`}
            className="absolute"
            style={{
              width: star.size,
              height: star.size,
            }}
            initial={{ 
              x: 0, 
              y: 0, 
              scale: 0, 
              rotate: 0,
              opacity: 1 
            }}
            animate={{ 
              x: Math.cos(star.angle) * star.distance,
              y: Math.sin(star.angle) * star.distance - 80,
              scale: [0, 1.2, 0],
              rotate: 180,
              opacity: [1, 1, 0],
            }}
            transition={{ 
              duration: 0.8,
              delay: star.delay,
              ease: "easeOut"
            }}
          >
            <StarSVG />
          </motion.div>
        ))}

        {/* Central burst */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: 100,
            height: 100,
            marginLeft: -50,
            marginTop: -50,
            background: 'radial-gradient(circle, rgba(255,224,102,0.8) 0%, transparent 70%)',
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: [0, 3, 4], opacity: [1, 0.5, 0] }}
          transition={{ duration: 0.6 }}
        />

        {/* Ring burst */}
        <motion.div
          className="absolute rounded-full border-4 border-yellow-300"
          style={{
            width: 50,
            height: 50,
            marginLeft: -25,
            marginTop: -25,
          }}
          initial={{ scale: 0, opacity: 1 }}
          animate={{ scale: [0, 4, 5], opacity: [1, 0.3, 0] }}
          transition={{ duration: 0.8 }}
        />
      </div>
    </AnimatePresence>
  )
}

// Star SVG component
const StarSVG = () => (
  <svg viewBox="0 0 24 24" fill="#FFE066">
    <path d="M12 2L14.09 8.26L20.18 9.27L15.55 13.14L16.82 19.02L12 16.27L7.18 19.02L8.45 13.14L3.82 9.27L9.91 8.26L12 2Z" />
  </svg>
)

export default Sparkles
