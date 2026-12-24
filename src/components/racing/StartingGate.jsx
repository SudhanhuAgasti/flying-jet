import React, { useMemo } from 'react'
import * as THREE from 'three'
import { START_GATE, CHECKPOINT_RADIUS } from '../../systems/TrackData'

export function StartingGate() {
  const quaternion = useMemo(() => {
    const m = new THREE.Matrix4()
    m.lookAt(START_GATE.position, START_GATE.lookAt, new THREE.Vector3(0, 1, 0))
    return new THREE.Quaternion().setFromRotationMatrix(m)
  }, [])

  return (
    <group position={START_GATE.position} quaternion={quaternion}>
      <mesh>
        <torusGeometry args={[CHECKPOINT_RADIUS + 4, 2.2, 12, 40]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={1.4}
          transparent
          opacity={0.85}
        />
      </mesh>
    </group>
  )
}
