import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CHECKPOINT_RADIUS } from '../../systems/TrackData'

export function Checkpoint({
  position,
  lookAt,
  isActive,
  isCompleted,
  isShortcut = false,
}) {
  const ringRef = useRef()
  const innerRef = useRef()

  const quaternion = useMemo(() => {
    const m = new THREE.Matrix4()
    m.lookAt(position, lookAt, new THREE.Vector3(0, 1, 0))
    return new THREE.Quaternion().setFromRotationMatrix(m)
  }, [position, lookAt])

  useFrame(({ clock }) => {
    if (!ringRef.current || isCompleted) return
    const t = clock.getElapsedTime()
    if (isActive) {
      const pulse = 1 + Math.sin(t * 4.5) * 0.04
      ringRef.current.scale.setScalar(pulse)
      if (innerRef.current) {
        innerRef.current.rotation.z = t * 1.4
      }
    }
  })

  if (isCompleted) return null

  const color = isShortcut ? '#f59e0b' : isActive ? '#22d3ee' : '#1e40af'
  const opacity = isActive ? 0.92 : isShortcut ? 0.78 : 0.28

  return (
    <group position={position} quaternion={quaternion} ref={ringRef}>
      {/* Outer Glowing Ring */}
      <mesh>
        <torusGeometry args={[CHECKPOINT_RADIUS, isActive ? 2.4 : 1.5, 12, 40]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isActive ? 2.2 : 0.6}
          transparent
          opacity={opacity}
        />
      </mesh>

      {/* Inner Energy Ring for Active / Shortcut */}
      {(isActive || isShortcut) && (
        <mesh ref={innerRef}>
          <torusGeometry args={[CHECKPOINT_RADIUS - 4.5, 0.7, 8, 32]} />
          <meshBasicMaterial
            color={isShortcut ? '#fde68a' : '#a5f3fc'}
            transparent
            opacity={0.7}
          />
        </mesh>
      )}
    </group>
  )
}
