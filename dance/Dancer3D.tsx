import React, { useRef, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import * as THREE from 'three';

type DanceMove = 'HAPPY_JUMP' | 'SIDE_SWAY' | 'BOLLYWOOD_POSE' | 'IDLE' | 'FULL_DANCE';

interface Dancer3DProps {
  position: [number, number, number];
  scale?: number;
  animationSpeed?: number;
  danceMove?: DanceMove;
  modelPath?: string; // Path to FBX file
  colors?: {
    dress?: string;
    dressAccent?: string;
    skin?: string;
  };
}

export const Dancer3D: React.FC<Dancer3DProps> = ({
  position,
  scale = 1,
  animationSpeed = 1,
  danceMove = 'IDLE',
  modelPath = '/assets/Rumba Dancing.fbx',
  colors = {
    dress: '#FF6B9D',
    dressAccent: '#E056FD',
    skin: '#E8B796'
  }
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [model, setModel] = useState<THREE.Group | null>(null);
  const mixer = useRef<THREE.AnimationMixer | null>(null);
  const [animations, setAnimations] = useState<THREE.AnimationClip[]>([]);
  const currentAction = useRef<THREE.AnimationAction | null>(null);
  
  // Create materials
  const dressMaterial = new THREE.MeshStandardMaterial({
    color: colors.dress,
    metalness: 0.1,
    roughness: 0.4,
    emissive: new THREE.Color(colors.dress).multiplyScalar(0.2)
  });
  
  const dressAccentMaterial = new THREE.MeshStandardMaterial({
    color: colors.dressAccent,
    metalness: 0.2,
    roughness: 0.3
  });
  
  const skinMaterial = new THREE.MeshStandardMaterial({
    color: colors.skin,
    roughness: 0.8,
    metalness: 0.0
  });
  
  const goldMaterial = new THREE.MeshStandardMaterial({
    color: '#FFD700',
    metalness: 0.8,
    roughness: 0.2,
    emissive: new THREE.Color('#FFD700').multiplyScalar(0.1)
  });

  // Function to apply materials to model
  const applyMaterials = (object: THREE.Object3D) => {
    object.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        // Apply skin material to body parts
        const name = child.name.toLowerCase();
        if (name.includes('head') || name.includes('face') || name.includes('hand') || 
            name.includes('arm') || name.includes('leg') || name.includes('body') ||
            name.includes('torso') || name.includes('neck')) {
          child.material = skinMaterial;
        } else {
          // Apply dress material to other parts
          child.material = dressMaterial;
        }
        
        // Enable shadows
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
  };

  // Load FBX model
  useEffect(() => {
    const loader = new FBXLoader();
    loader.load(
      modelPath,
      (object) => {
        // Scale and position the model
        object.scale.setScalar(scale * 0.01);
        object.position.set(0, 0, 0);
        
        // Apply materials
        applyMaterials(object);
        
        // Extract animations
        const clips = object.animations;
        setModel(object);
        setAnimations(clips);

        // Create animation mixer
        const newMixer = new THREE.AnimationMixer(object);
        mixer.current = newMixer;

        // Play first animation if available
        if (clips.length > 0) {
          const action = newMixer.clipAction(clips[0]);
          action.play();
          currentAction.current = action;
        }
      },
      (progress) => {
        console.log('Loading progress:', (progress.loaded / progress.total) * 100 + '%');
      },
      (error) => {
        console.error('Error loading FBX:', error);
      }
    );
  }, [scale, modelPath]);

  // Update animation based on dance state
  useEffect(() => {
    if (!mixer.current || animations.length === 0) return;

    // Stop current action
    if (currentAction.current) {
      currentAction.current.fadeOut(0.3);
    }

    // Play appropriate animation based on danceMove - only when not IDLE
    if (danceMove !== 'IDLE' && animations.length > 0) {
      const action = mixer.current.clipAction(animations[0]);
      action.reset();
      action.setEffectiveTimeScale(animationSpeed);
      action.setLoop(THREE.LoopRepeat, Infinity); // Loop the animation infinitely
      action.fadeIn(0.3);
      action.play();
      currentAction.current = action;
    } else {
      // IDLE: Stop all animations
      if (currentAction.current) {
        currentAction.current.stop();
        currentAction.current = null;
      }
    }
  }, [danceMove, animations, animationSpeed]);

  // Update animation mixer
  useFrame((state, delta) => {
    if (mixer.current) {
      mixer.current.update(delta);
    }
  });


  if (!model) {
    return null;
  }

  return (
    <group ref={groupRef} position={position}>
      {/* Main character model */}
      <primitive object={model} />
      
      {/* Necklace */}
      <mesh
        position={[0, 0.15 * scale, 0]}
        rotation={[0, 0, 0]}
        castShadow
      >
        <torusGeometry args={[0.12 * scale, 0.008 * scale, 8, 16]} />
        <meshStandardMaterial 
          color="#FFD700"
          metalness={0.8}
          roughness={0.2}
          emissive={new THREE.Color('#FFD700').multiplyScalar(0.1)}
        />
      </mesh>
      
    </group>
  );
};

