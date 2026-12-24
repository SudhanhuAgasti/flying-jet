import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export function Afterburner({ activeRef, throttleRef }) {
  const leftOuterRef = useRef()
  const rightOuterRef = useRef()
  const leftCoreRef = useRef()
  const rightCoreRef = useRef()
  const lightRef = useRef()

  useFrame(({ clock }) => {
    const isAb = activeRef?.current || false
    const throttle = throttleRef?.current ?? 0.5
    const t = clock.getElapsedTime()

    const flicker = 0.88 + Math.sin(t * 55) * 0.08 + Math.cos(t * 83) * 0.04
    const lengthScale = isAb ? 2.4 * flicker : 0.45 + throttle * 0.55
    const radiusScale = isAb ? 1.15 : 0.65 + throttle * 0.2

    if (leftOuterRef.current && rightOuterRef.current) {
      leftOuterRef.current.scale.set(radiusScale, lengthScale, radiusScale)
      rightOuterRef.current.scale.set(radiusScale, lengthScale, radiusScale)
      leftOuterRef.current.visible = isAb
      rightOuterRef.current.visible = isAb
    }

    if (leftCoreRef.current && rightCoreRef.current) {
      const coreLen = isAb ? 1.7 * flicker : 0.3
      leftCoreRef.current.scale.set(radiusScale * 0.65, coreLen, radiusScale * 0.65)
      rightCoreRef.current.scale.set(radiusScale * 0.65, coreLen, radiusScale * 0.65)
      leftCoreRef.current.visible = isAb
      rightCoreRef.current.visible = isAb
    }

    if (lightRef.current) {
      lightRef.current.intensity = isAb ? 7.5 * flicker : 0
    }
  })

  return (
    <group position={[0, 0, 4.15]}>
      {/* Left Engine Exhaust Flame */}
      <group position={[-0.62, -0.04, 0]}>
        <mesh ref={leftOuterRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 1.1]}>
          <coneGeometry args={[0.32, 2.2, 12, 1, true]} />
          <meshBasicMaterial
            color="#ff6b1a"
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={leftCoreRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.7]}>
          <coneGeometry args={[0.2, 1.5, 10, 1, true]} />
          <meshBasicMaterial
            color="#b8e8ff"
            transparent
            opacity={0.92}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Right Engine Exhaust Flame */}
      <group position={[0.62, -0.04, 0]}>
        <mesh ref={rightOuterRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 1.1]}>
          <coneGeometry args={[0.32, 2.2, 12, 1, true]} />
          <meshBasicMaterial
            color="#ff6b1a"
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={rightCoreRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.7]}>
          <coneGeometry args={[0.2, 1.5, 10, 1, true]} />
          <meshBasicMaterial
            color="#b8e8ff"
            transparent
            opacity={0.92}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Exhaust Glow Light */}
      <pointLight ref={lightRef} position={[0, 0, 1.2]} color="#ff8c3a" distance={18} intensity={1.5} />
    </group>
  )
}
