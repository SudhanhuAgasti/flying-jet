import React, { useMemo } from 'react'
import * as THREE from 'three'
import { Sky, Cloud, Clouds } from '@react-three/drei'

// Deterministic 2D hash & value noise for natural mountain ranges
function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

function smoothNoise(x, y) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)

  const a = hash2D(ix, iy)
  const b = hash2D(ix + 1, iy)
  const c = hash2D(ix, iy + 1)
  const d = hash2D(ix + 1, iy + 1)

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

function fbm(x, y, octaves = 5) {
  let value = 0
  let amplitude = 0.5
  let frequency = 1
  for (let i = 0; i < octaves; i++) {
    value += amplitude * smoothNoise(x * frequency, y * frequency)
    frequency *= 2.05
    amplitude *= 0.48
  }
  return value
}

function ridgeNoise(x, y) {
  const n = fbm(x, y, 5)
  return 1 - Math.abs(n * 2 - 1)
}

export function Environment() {
  const rockBumpTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    const imgData = ctx.createImageData(512, 512)
    for (let i = 0; i < imgData.data.length; i += 4) {
      const n = Math.floor(Math.random() * 90 + 110)
      imgData.data[i] = n
      imgData.data[i + 1] = n
      imgData.data[i + 2] = n
      imgData.data[i + 3] = 255
    }
    ctx.putImageData(imgData, 0, 0)
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(28, 28)
    return tex
  }, [])

  const terrainGeometry = useMemo(() => {
    const size = 10000
    const segments = 240
    const geo = new THREE.PlaneGeometry(size, size, segments, segments)
    geo.rotateX(-Math.PI / 2)

    const pos = geo.attributes.position
    const colors = new Float32Array(pos.count * 3)

    const valleyColor = new THREE.Color('#2b3d28')
    const forestColor = new THREE.Color('#364930')
    const rockColor = new THREE.Color('#565c63')
    const highRockColor = new THREE.Color('#6e737a')
    const snowColor = new THREE.Color('#e8eff5')
    const tempColor = new THREE.Color()

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)

      // Multi-scale mountain ranges
      const nx = x * 0.00038
      const nz = z * 0.00038
      const base = fbm(nx, nz, 5)
      const ridges = Math.pow(ridgeNoise(nx * 1.35 + 4.2, nz * 1.35 - 2.1), 1.8)

      // Create a central valley corridor so spawn area is open and scenic
      const distFromCenter = Math.sqrt(x * x + z * z)
      const valleyMask = THREE.MathUtils.smoothstep(distFromCenter, 250, 1600)

      let height = (base * 340 + ridges * 520) * (0.25 + 0.75 * valleyMask)

      // Boost distant perimeter mountains for dramatic horizon
      const rimMask = THREE.MathUtils.smoothstep(distFromCenter, 2400, 4600)
      height += rimMask * 480

      pos.setY(i, height - 40)

      // Vertex coloring by elevation & noise
      const hNorm = THREE.MathUtils.clamp(height / 760, 0, 1)
      if (hNorm < 0.22) {
        tempColor.lerpColors(valleyColor, forestColor, hNorm / 0.22)
      } else if (hNorm < 0.52) {
        tempColor.lerpColors(forestColor, rockColor, (hNorm - 0.22) / 0.3)
      } else if (hNorm < 0.72) {
        tempColor.lerpColors(rockColor, highRockColor, (hNorm - 0.52) / 0.2)
      } else {
        tempColor.lerpColors(highRockColor, snowColor, THREE.MathUtils.smoothstep(hNorm, 0.72, 0.88))
      }

      colors[i * 3] = tempColor.r
      colors[i * 3 + 1] = tempColor.g
      colors[i * 3 + 2] = tempColor.b
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geo.computeVertexNormals()

    // Slope-based snow & craggy cliff blending
    const normals = geo.attributes.normal
    for (let i = 0; i < pos.count; i++) {
      const ny = normals.getY(i)
      const hNorm = THREE.MathUtils.clamp((pos.getY(i) + 40) / 760, 0, 1)
      // Steep cliffs stay rocky; flatter high ridges/gullies hold snow
      if (hNorm > 0.45 && ny > 0.66) {
        const snowBlend = THREE.MathUtils.smoothstep(ny, 0.66, 0.84) * THREE.MathUtils.smoothstep(hNorm, 0.45, 0.72)
        tempColor.setRGB(colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2])
        tempColor.lerp(snowColor, snowBlend)
        colors[i * 3] = tempColor.r
        colors[i * 3 + 1] = tempColor.g
        colors[i * 3 + 2] = tempColor.b
      }
    }
    geo.attributes.color.needsUpdate = true
    return geo
  }, [])

  return (
    <>
      {/* Atmospheric fog for distant mountains */}
      <fogExp2 attach="fog" args={['#9bbcd6', 0.00011]} />

      {/* Realistic daytime sky */}
      <Sky
        distance={450000}
        sunPosition={[1400, 750, -1200]}
        inclination={0.48}
        azimuth={0.25}
        turbidity={1.8}
        rayleigh={0.75}
        mieCoefficient={0.0025}
        mieDirectionalG={0.86}
      />

      {/* Natural sunlight & alpine glacial bounce */}
      <hemisphereLight args={['#bfe0ff', '#4b637a', 0.95]} />
      <directionalLight
        position={[1400, 850, -1200]}
        intensity={2.35}
        color="#fff9f0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={100}
        shadow-camera-far={4500}
        shadow-camera-left={-1200}
        shadow-camera-right={1200}
        shadow-camera-top={1200}
        shadow-camera-bottom={-1200}
        shadow-bias={-0.0005}
      />

      {/* Mountain Terrain */}
      <mesh geometry={terrainGeometry} receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.82}
          metalness={0.04}
          flatShading={false}
        />
      </mesh>

      {/* Optimized volumetric-style cloud layers */}
      <Clouds material={THREE.MeshLambertMaterial} limit={240}>
        <Cloud
          seed={11}
          segments={20}
          bounds={[1400, 110, 1400]}
          volume={180}
          color="#f4f8fc"
          opacity={0.48}
          position={[-950, 740, -1100]}
          speed={0.04}
        />
        <Cloud
          seed={24}
          segments={20}
          bounds={[1600, 130, 1600]}
          volume={200}
          color="#eef5fb"
          opacity={0.44}
          position={[1150, 880, -1600]}
          speed={0.03}
        />
        <Cloud
          seed={37}
          segments={18}
          bounds={[1300, 100, 1300]}
          volume={150}
          color="#f2f7fc"
          opacity={0.42}
          position={[250, 960, 850]}
          speed={0.05}
        />
        <Cloud
          seed={52}
          segments={18}
          bounds={[1500, 110, 1500]}
          volume={170}
          color="#f0f6fb"
          opacity={0.4}
          position={[-1400, 1080, 600]}
          speed={0.03}
        />
      </Clouds>
    </>
  )
}
