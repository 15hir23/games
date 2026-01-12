import { useEffect, useRef } from 'react'

const WaterBackground = ({ fullHeight = false }) => {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    
    resizeCanvas()
    
    // Surface waves (top of water)
    const surfaceWaves = []
    for (let i = 0; i < 3; i++) {
      surfaceWaves.push({
        amplitude: 3 + i * 2,
        frequency: 0.015 + i * 0.01,
        speed: 0.8 + i * 0.3,
        offset: Math.random() * Math.PI * 2
      })
    }
    
    // Water waves (underwater layers)
    const waves = []
    const numWaves = 5
    
    for (let i = 0; i < numWaves; i++) {
      waves.push({
        y: canvas.height * (0.2 + i * 0.15),
        length: 0.01 + i * 0.002,
        amplitude: 20 + i * 10,
        frequency: 0.01 + i * 0.002,
        opacity: 0.3 - i * 0.04
      })
    }
    
    // Bubbles
    const bubbles = []
    for (let i = 0; i < 30; i++) {
      bubbles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 3 + 1,
        speed: Math.random() * 0.5 + 0.3,
        wobble: Math.random() * 2
      })
    }
    
    // Light rays
    const rays = []
    for (let i = 0; i < 8; i++) {
      rays.push({
        x: Math.random() * canvas.width,
        width: Math.random() * 100 + 50,
        speed: Math.random() * 0.3 + 0.1,
        opacity: Math.random() * 0.1 + 0.05
      })
    }
    
    let time = 0
    let animationFrameId
    
    const drawWater = () => {
      // Base gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, '#7DD3FC')
      gradient.addColorStop(0.5, '#38BDF8')
      gradient.addColorStop(1, '#0369A1')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      
      // Light rays
      rays.forEach(ray => {
        const rayGradient = ctx.createLinearGradient(ray.x, 0, ray.x, canvas.height)
        rayGradient.addColorStop(0, `rgba(255, 255, 255, ${ray.opacity})`)
        rayGradient.addColorStop(0.7, 'rgba(255, 255, 255, 0)')
        
        ctx.fillStyle = rayGradient
        ctx.fillRect(ray.x - ray.width / 2, 0, ray.width, canvas.height)
        
        ray.x += ray.speed
        if (ray.x > canvas.width + ray.width) {
          ray.x = -ray.width
        }
      })
      
      // Draw surface water line with waves
      const surfaceY = 20 // Distance from top
      
      ctx.beginPath()
      ctx.moveTo(0, 0)
      
      for (let x = 0; x <= canvas.width; x++) {
        let y = surfaceY
        surfaceWaves.forEach(wave => {
          y += Math.sin(x * wave.frequency + time * 0.02 * wave.speed + wave.offset) * wave.amplitude
        })
        
        if (x === 0) {
          ctx.lineTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      
      ctx.lineTo(canvas.width, 0)
      ctx.closePath()
      
      // Surface water gradient (darker/lighter for depth)
      const surfaceGradient = ctx.createLinearGradient(0, 0, 0, surfaceY + 30)
      surfaceGradient.addColorStop(0, 'rgba(125, 211, 252, 0.3)')
      surfaceGradient.addColorStop(1, 'rgba(56, 189, 248, 0.6)')
      ctx.fillStyle = surfaceGradient
      ctx.fill()
      
      // Add highlights on wave peaks
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let x = 0; x <= canvas.width; x++) {
        let y = surfaceY
        surfaceWaves.forEach(wave => {
          y += Math.sin(x * wave.frequency + time * 0.02 * wave.speed + wave.offset) * wave.amplitude
        })
        
        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.stroke()
      
      // Wave layers
      waves.forEach((wave, index) => {
        // Update wave y position based on canvas height
        wave.y = canvas.height * (0.2 + index * 0.15)
        
        ctx.beginPath()
        ctx.moveTo(0, canvas.height)
        
        for (let x = 0; x < canvas.width; x++) {
          const y = wave.y + 
                    Math.sin(x * wave.length + time * wave.frequency) * wave.amplitude +
                    Math.sin(x * wave.length * 0.5 + time * wave.frequency * 1.3) * wave.amplitude * 0.5
          
          if (x === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
        
        ctx.lineTo(canvas.width, canvas.height)
        ctx.lineTo(0, canvas.height)
        ctx.closePath()
        
        const waveGradient = ctx.createLinearGradient(0, wave.y - 50, 0, canvas.height)
        waveGradient.addColorStop(0, `rgba(125, 211, 252, ${wave.opacity})`)
        waveGradient.addColorStop(1, `rgba(56, 189, 248, ${wave.opacity * 0.5})`)
        
        ctx.fillStyle = waveGradient
        ctx.fill()
      })
      
      // Bubbles
      bubbles.forEach(bubble => {
        ctx.beginPath()
        ctx.arc(
          bubble.x + Math.sin(time * 0.02 + bubble.wobble) * 10,
          bubble.y,
          bubble.radius,
          0,
          Math.PI * 2
        )
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)'
        ctx.lineWidth = 1
        ctx.stroke()
        
        bubble.y -= bubble.speed
        
        if (bubble.y < -10) {
          bubble.y = canvas.height + 10
          bubble.x = Math.random() * canvas.width
        }
      })
      
      time += 1
      animationFrameId = requestAnimationFrame(drawWater)
    }
    
    drawWater()
    
    const handleResize = () => {
      resizeCanvas()
      // Update wave y positions
      waves.forEach((wave, index) => {
        wave.y = canvas.height * (0.2 + index * 0.15)
      })
      // Update bubble positions if needed
      bubbles.forEach(bubble => {
        if (bubble.x > canvas.width) {
          bubble.x = Math.random() * canvas.width
        }
        if (bubble.y > canvas.height) {
          bubble.y = Math.random() * canvas.height
        }
      })
    }
    
    window.addEventListener('resize', handleResize)
    
    return () => {
      window.removeEventListener('resize', handleResize)
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={`absolute ${fullHeight ? 'top-0' : 'top-32'} left-0 right-0 bottom-0 w-full z-40`}
      style={{ display: 'block' }}
    />
  )
}

export default WaterBackground