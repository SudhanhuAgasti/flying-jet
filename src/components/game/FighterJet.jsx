import React, { forwardRef, useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Afterburner } from './Afterburner'

/**
 * AV-8B Harrier II fighter jet loaded from /models/harrier/scene.gltf.
 * Oriented facing -Z (forward), +Y up, +X right.
 */
export const FighterJet = forwardRef(function FighterJet(
  { afterburnerRef, throttleRef },
  ref
) {
  const { scene } = useGLTF('/models/harrier/scene.gltf')

  const clonedScene = useMemo(() => scene.clone(true), [scene])

  useEffect(() => {
    clonedScene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
  }, [clonedScene])

  return (
    <group ref={ref}>
      {/* Rotate 180 deg around Y if model faces +Z so it faces -Z forward */}
      <primitive
        object={clonedScene}
        scale={[1.6, 1.6, 1.6]}
        rotation={[0, 0, 0]}
        position={[0, -0.35, 0]}
      />

      {/* Afterburner Flames */}
      <Afterburner activeRef={afterburnerRef} throttleRef={throttleRef} />
    </group>
  )
})

useGLTF.preload('/models/harrier/scene.gltf')
