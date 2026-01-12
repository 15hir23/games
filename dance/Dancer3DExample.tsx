/**
 * Example: How to integrate 3D dancers into your game
 * 
 * This shows how to use the Dancer3D component with React Three Fiber
 */

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { Dancer3D } from './Dancer3D';

export const Dancer3DExample: React.FC = () => {
  const [isDancing, setIsDancing] = useState(false);

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas camera={{ position: [0, 2, 5], fov: 50 }}>
        {/* Lighting */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -5]} intensity={0.5} />
        
        {/* Environment (optional, for better lighting) */}
        <Environment preset="sunset" />
        
        {/* Three 3D dancers */}
        <Dancer3D 
          position={[-2, 0, 0]} 
          scale={1}
          isDancing={isDancing}
          animationSpeed={1}
        />
        <Dancer3D 
          position={[0, 0, 0]} 
          scale={1.1}
          isDancing={isDancing}
          animationSpeed={1}
        />
        <Dancer3D 
          position={[2, 0, 0]} 
          scale={1}
          isDancing={isDancing}
          animationSpeed={1}
        />
        
        {/* Camera controls (optional - remove for fixed camera) */}
        <OrbitControls enableZoom={false} />
      </Canvas>
      
      {/* Control button */}
      <button 
        onClick={() => setIsDancing(!isDancing)}
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          padding: '10px 20px',
          fontSize: '18px',
          zIndex: 1000
        }}
      >
        {isDancing ? 'Stop Dance' : 'Start Dance'}
      </button>
    </div>
  );
};

