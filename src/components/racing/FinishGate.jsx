import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { FINISH_GATE, FINISH_RADIUS } from '../../systems/TrackData'

export function FinishGate({ isActive }) {
  const ref = useRef()

  const quaternion = useMemo(() => {
    const m = new THREE.Matrix4()
    m.lookAt(FINISH_GATE.position, FINISH_GATE.lookAt, new THREE.Vector3(0, 1, 0))
    return new THREE.Quaternion().setFromRotationMatrix(m)
  }, [])

  useFrame(({ clock }) => {
    if (ref.current && isActive) {
      const pulse = 1 + Math.sin(clock.getElapsedTime() * 5) * 0.05
      ref.current.scale.setScalar(pulse)
    }
  })

  return (
    <group position={FINISH_GATE.position} quaternion={quaternion} ref={ref}>
      <mesh>
        <torusGeometry args={[FINISH_RADIUS, isActive ? 3.0 : 1.6, 12, 44]} />
        <meshStandardMaterial
          color={isActive ? '#10b981' : '#334155'}
          emissive={isActive ? '#34d399' : '#0f172a'}
          emissiveIntensity={isActive ? 2.5 : 0.4}
          transparent
          opacity={isActive ? 0.95 : 0.35}
        />
      </mesh>
    </group>
  )
}
