import React from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Float, MeshDistortMaterial, OrbitControls, Sphere, Stars, Torus } from '@react-three/drei'

function Orb({ reducedMotion, theme }) {
  const sunset = theme === 'sunset'
  const sky = theme === 'sky'
  const colors = sunset
    ? { orb: '#df6ac9', emissive: '#6f244e', ring: '#ffb36b', ringSecondary: '#ffd27a' }
    : sky
      ? { orb: '#579fd0', emissive: '#255c8b', ring: '#72d2e8', ringSecondary: '#8f9ce0' }
      : { orb: '#7c3aed', emissive: '#321268', ring: '#66e5ce', ringSecondary: '#a28aff' }

  return (
    <Float
      speed={reducedMotion ? 0 : 1.4}
      rotationIntensity={reducedMotion ? 0 : 0.4}
      floatIntensity={reducedMotion ? 0 : 0.7}
    >
      <group rotation={[0.15, 0, -0.2]}>
        <Sphere args={[1.18, 64, 64]} scale={1.15}>
          <MeshDistortMaterial
            color={colors.orb}
            emissive={colors.emissive}
            emissiveIntensity={0.9}
            roughness={0.2}
            metalness={0.65}
            distort={0.38}
            speed={reducedMotion ? 0 : 1.8}
          />
        </Sphere>
        <Torus args={[1.64, 0.012, 16, 160]} rotation={[1.22, 0.1, 0.25]}>
          <meshBasicMaterial color={colors.ring} transparent opacity={0.72} />
        </Torus>
        <Torus args={[1.88, 0.008, 12, 160]} rotation={[0.22, 1.15, -0.3]}>
          <meshBasicMaterial color={colors.ringSecondary} transparent opacity={0.42} />
        </Torus>
      </group>
    </Float>
  )
}

function StarField({ reducedMotion }) {
  const width = useThree((state) => state.size.width)

  return (
    <Stars
      radius={40}
      depth={50}
      count={width < 600 ? 250 : 1200}
      factor={4}
      saturation={0}
      fade
      speed={reducedMotion ? 0 : 0.5}
    />
  )
}

export default function Scene({ reducedMotion, theme }) {
  const sunset = theme === 'sunset'
  const sky = theme === 'sky'

  return (
    <div className="scene" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5.2], fov: 42 }}
        dpr={[1, 1.5]}
        fallback={<div className="scene-fallback" />}
      >
        <ambientLight intensity={0.8} />
        <pointLight position={[3, 2, 4]} intensity={28} color={sunset ? '#ff9a73' : sky ? '#71c9ed' : '#7c3aed'} />
        <pointLight position={[-3, -2, 3]} intensity={18} color={sunset ? '#d879bb' : sky ? '#8a9de7' : '#14b8a6'} />
        <StarField reducedMotion={reducedMotion} />
        <Orb reducedMotion={reducedMotion} theme={theme} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!reducedMotion}
          autoRotateSpeed={0.65}
        />
      </Canvas>
    </div>
  )
}
