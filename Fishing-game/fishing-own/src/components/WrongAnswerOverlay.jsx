import { motion, AnimatePresence } from 'framer-motion'

const WrongAnswerOverlay = ({ show }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Cross symbol */}
          <motion.div
            className="relative"
            initial={{ scale: 0, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 45 }}
            transition={{ type: "spring", duration: 0.4 }}
          >
            <svg
              width="150"
              height="150"
              viewBox="0 0 120 120"
              className="drop-shadow-2xl"
            >
              {/* Cross lines */}
              <motion.line
                x1="20"
                y1="20"
                x2="100"
                y2="100"
                stroke="#DC2626"
                strokeWidth="14"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3 }}
              />
              <motion.line
                x1="100"
                y1="20"
                x2="20"
                y2="100"
                stroke="#DC2626"
                strokeWidth="14"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              />
            </svg>
          </motion.div>

          {/* Background flash */}
          <motion.div
            className="absolute inset-0 bg-red-400/20 -z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.3, 0] }}
            transition={{ duration: 0.4 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default WrongAnswerOverlay
