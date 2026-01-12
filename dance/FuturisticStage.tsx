import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function FuturisticStage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1220);
    scene.fog = new THREE.Fog(0x080d15, 8, 40);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 2.5, 16);
    camera.lookAt(0, 4, 3);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);

    // Wooden floor
    const floorGeometry = new THREE.PlaneGeometry(40, 40, 20, 20);
    
    // Create wood texture programmatically
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // Base wood color
    ctx.fillStyle = '#1a1410';
    ctx.fillRect(0, 0, 512, 512);
    
    // Wood planks
    const plankWidth = 40;
    for (let i = 0; i < 512; i += plankWidth) {
      const shade = Math.random() * 20 + 20;
      ctx.fillStyle = `rgb(${shade}, ${shade * 0.7}, ${shade * 0.5})`;
      ctx.fillRect(0, i, 512, plankWidth - 2);
      
      // Plank lines
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, i + plankWidth);
      ctx.lineTo(512, i + plankWidth);
      ctx.stroke();
      
      // Wood grain
      for (let j = 0; j < 3; j++) {
        const y = i + Math.random() * plankWidth;
        ctx.strokeStyle = `rgba(0, 0, 0, ${Math.random() * 0.3})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
      }
    }
    
    const woodTexture = new THREE.CanvasTexture(canvas);
    woodTexture.wrapS = THREE.RepeatWrapping;
    woodTexture.wrapT = THREE.RepeatWrapping;
    woodTexture.repeat.set(2, 2);
    
    const floorMaterial = new THREE.MeshStandardMaterial({
      map: woodTexture,
      roughness: 0.8,
      metalness: 0.1
    });
    
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    // Back wall
    const wallGeometry = new THREE.PlaneGeometry(50, 25);
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0x0a0f18,
      roughness: 0.9,
      metalness: 0.05
    });
    const backWall = new THREE.Mesh(wallGeometry, wallMaterial);
    backWall.position.z = -15;
    backWall.position.y = 10;
    backWall.receiveShadow = true;
    scene.add(backWall);

    // Three spotlights with colored gels
    const spotlightConfigs = [
      { x: -6, color: 0xff1493, gelColor: 0xff0088 },  // Pink/Magenta
      { x: 0, color: 0xffaa44, gelColor: 0xff8800 },    // Orange/Gold
      { x: 6, color: 0x00ddff, gelColor: 0x00ccee }     // Cyan
    ];

    const spotlights: THREE.SpotLight[] = [];
    
    spotlightConfigs.forEach(config => {
      // Spotlight fixture
      const fixtureGeometry = new THREE.CylinderGeometry(0.2, 0.25, 0.5, 16);
      const fixtureMaterial = new THREE.MeshStandardMaterial({
        color: 0x2a2a2a,
        roughness: 0.6,
        metalness: 0.7,
        emissive: 0x1a1a1a,
        emissiveIntensity: 0.3
      });
      const fixture = new THREE.Mesh(fixtureGeometry, fixtureMaterial);
      fixture.position.set(config.x, 12, 4);
      scene.add(fixture);

      // Colored gel/bulb at bottom of fixture - highly visible
      const gelGeometry = new THREE.CircleGeometry(0.25, 32);
      const gelMaterial = new THREE.MeshBasicMaterial({
        color: config.gelColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1
      });
      const gel = new THREE.Mesh(gelGeometry, gelMaterial);
      gel.position.set(config.x, 11.7, 4);
      gel.rotation.x = -Math.PI / 2;
      scene.add(gel);

      // Add bright glow ring around gel
      const glowRingGeometry = new THREE.RingGeometry(0.25, 0.35, 32);
      const glowRingMaterial = new THREE.MeshBasicMaterial({
        color: config.gelColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
      });
      const glowRing = new THREE.Mesh(glowRingGeometry, glowRingMaterial);
      glowRing.position.set(config.x, 11.7, 4);
      glowRing.rotation.x = -Math.PI / 2;
      scene.add(glowRing);

      // Point light at fixture for glow effect
      const fixtureLight = new THREE.PointLight(config.color, 1.5, 5);
      fixtureLight.position.set(config.x, 11.7, 4);
      scene.add(fixtureLight);

      // Main spotlight
      const spotlight = new THREE.SpotLight(
        config.color,
        3.5,
        30,
        Math.PI / 7,
        0.5,
        1.5
      );
      spotlight.position.set(config.x, 12, 4);
      spotlight.target.position.set(config.x, 0, 5);
      spotlight.castShadow = true;
      spotlight.shadow.mapSize.width = 2048;
      spotlight.shadow.mapSize.height = 2048;
      spotlight.shadow.camera.near = 1;
      spotlight.shadow.camera.far = 30;
      
      scene.add(spotlight);
      scene.add(spotlight.target);
      spotlights.push(spotlight);

      // Volumetric light cone
      const coneGeometry = new THREE.CylinderGeometry(0.05, 3, 12, 32, 1, true);
      const coneMaterial = new THREE.MeshBasicMaterial({
        color: config.color,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const lightCone = new THREE.Mesh(coneGeometry, coneMaterial);
      lightCone.position.set(config.x, 6, 4);
      scene.add(lightCone);
    });

    // Floor light circles (glow effect)
    spotlightConfigs.forEach(config => {
      const glowGeometry = new THREE.CircleGeometry(2.5, 32);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: config.color,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(config.x, 0.01, 5);
      scene.add(glow);

      // Additional point light for floor illumination
      const pointLight = new THREE.PointLight(config.color, 2, 8);
      pointLight.position.set(config.x, 2, 5);
      scene.add(pointLight);
    });

    // Minimal ambient lighting
    const ambientLight = new THREE.AmbientLight(0x0a0f15, 0.15);
    scene.add(ambientLight);

    // Atmospheric particles for volumetric effect
    const particleCount = 150;
    const particlesGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 30;
      particlePositions[i + 1] = Math.random() * 15;
      particlePositions[i + 2] = (Math.random() - 0.5) * 30 + 4;
    }
    
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    
    const particlesMaterial = new THREE.PointsMaterial({
      color: 0x6688aa,
      size: 0.08,
      transparent: true,
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    // Animation
    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.01;

      // Subtle intensity variation
      spotlights.forEach((light, i) => {
        light.intensity = 3 + Math.sin(time * 0.5 + i) * 0.15;
      });

      // Slow particle drift
      particles.rotation.y += 0.0001;

      renderer.render(scene, camera);
    }

    animate();

    // Handle resize
    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (containerRef.current && renderer.domElement.parentNode) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} style={{ width: '100vw', height: '100vh', overflow: 'hidden', margin: 0, padding: 0, position: 'absolute', top: 0, left: 0, zIndex: 0 }} />;
}

