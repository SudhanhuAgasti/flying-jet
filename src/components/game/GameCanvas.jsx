import React, { Suspense } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { Environment } from './Environment'
import { FlightController } from './FlightController'

export function GameCanvas() {
  return (
    <div style={{ position: 'fixed', inset: 0, width: '100%', height: '100%' }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ fov: 62, near: 0.5, far: 14000, position: [0, 426, 22] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.98,
        }}
      >
        <Suspense fallback={null}>
          <Environment />
          <FlightController />
        </Suspense>
      </Canvas>
    </div>
  )
}
