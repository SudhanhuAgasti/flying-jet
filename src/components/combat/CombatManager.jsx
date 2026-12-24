import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { EnemyAircraftAI } from '../../systems/ai/EnemyAircraftAI'
import { useCombatStore } from '../../store/combatStore'
import { useGameStore } from '../../store/gameStore'
import { audioSystem } from '../../systems/AudioSystem'

const AI_NAMES = ['VIPER-1', 'GHOST-2', 'FALCON-3']
const MAX_BULLETS = 60
const MAX_MISSILES = 12
const MAX_SMOKE = 120
const MAX_FLARES = 24
const MAX_EXPLOSIONS = 8

export function CombatManager({ jetPositionRef, jetQuaternionRef, inputRef }) {
  const { scene } = useGLTF('/models/harrier/scene.gltf')
  const { camera } = useThree()

  const combatActive = useCombatStore((s) => s.combatActive)
  const matchState = useCombatStore((s) => s.matchState)
  const tickCombat = useCombatStore((s) => s.tickCombat)
  const consumeAmmo = useCombatStore((s) => s.consumeAmmo)
  const consumeMissile = useCombatStore((s) => s.consumeMissile)
  const consumeFlare = useCombatStore((s) => s.consumeFlare)
  const setTargeting = useCombatStore((s) => s.setTargeting)
  const setEnemyMarkers = useCombatStore((s) => s.setEnemyMarkers)
  const setIsFiringGun = useCombatStore((s) => s.setIsFiringGun)
  const setIncomingMissile = useCombatStore((s) => s.setIncomingMissile)
  const setCombatNotice = useCombatStore((s) => s.setCombatNotice)
  const registerKill = useCombatStore((s) => s.registerKill)
  const setEnemiesAlive = useCombatStore((s) => s.setEnemiesAlive)
  const damagePlayer = useCombatStore((s) => s.damagePlayer)

  const enemiesRef = useRef([])
  const enemyMeshesRef = useRef([])

  // Simulation arrays
  const bulletsRef = useRef([])
  const missilesRef = useRef([])
  const smokeTrailsRef = useRef([])
  const flaresRef = useRef([])
  const explosionsRef = useRef([])

  // Pre-allocated Three.js mesh pools
  const bulletMeshesRef = useRef([])
  const missileMeshesRef = useRef([])
  const smokeMeshesRef = useRef([])
  const flareMeshesRef = useRef([])
  const explosionMeshesRef = useRef([])
  const muzzleFlashRef = useRef()

  const gunCooldownRef = useRef(0)
  const missileCooldownRef = useRef(0)
  const flareCooldownRef = useRef(0)
  const switchCooldownRef = useRef(0)
  const targetIndexRef = useRef(0)
  const lockTimerRef = useRef(0)
  const markerTimerRef = useRef(0)
  const noticeTimerRef = useRef(0)
  const alertTimerRef = useRef(0)

  const enemyClones = useMemo(() => AI_NAMES.map(() => scene.clone(true)), [scene])

  // Spawn 3 enemies in visible formation 500-650m in front of player
  useEffect(() => {
    if (!combatActive) {
      enemiesRef.current = []
      bulletsRef.current = []
      missilesRef.current = []
      smokeTrailsRef.current = []
      flaresRef.current = []
      explosionsRef.current = []
      return
    }

    const pPos = jetPositionRef.current || new THREE.Vector3(0, 420, 0)
    const pQuat = jetQuaternionRef.current || new THREE.Quaternion()
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(pQuat)
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(pQuat)
    const up = new THREE.Vector3(0, 1, 0)

    const offsets = [
      { f: 520, r: -140, u: 25 },
      { f: 600, r: 0, u: 55 },
      { f: 540, r: 140, u: 25 },
    ]

    enemiesRef.current = AI_NAMES.map((name, i) => {
      const o = offsets[i]
      const pos = pPos
        .clone()
        .addScaledVector(fwd, o.f)
        .addScaledVector(right, o.r)
        .addScaledVector(up, o.u)
      pos.y = Math.max(240, pos.y)

      const lookMat = new THREE.Matrix4().lookAt(pos, pPos, up)
      const q = new THREE.Quaternion().setFromRotationMatrix(lookMat)
      return new EnemyAircraftAI(`ai-${i}`, name, pos, q)
    })

    bulletsRef.current = []
    missilesRef.current = []
    smokeTrailsRef.current = []
    flaresRef.current = []
    explosionsRef.current = []
    setEnemiesAlive(AI_NAMES.length)
  }, [combatActive, jetPositionRef, jetQuaternionRef, setEnemiesAlive])

  const spawnBullet = (origin, dir, ownerId) => {
    if (bulletsRef.current.length >= MAX_BULLETS) bulletsRef.current.shift()
    bulletsRef.current.push({
      pos: origin.clone().addScaledVector(dir, 7),
      vel: dir.clone().multiplyScalar(620),
      ownerId,
      life: 1.5,
    })
  }

  const spawnMissile = (origin, dir, targetId, ownerId) => {
    if (missilesRef.current.length >= MAX_MISSILES) missilesRef.current.shift()
    missilesRef.current.push({
      pos: origin.clone().addScaledVector(dir, 8),
      vel: dir.clone().multiplyScalar(170),
      speed: 170,
      targetId,
      ownerId,
      life: 7.5,
    })
  }

  const spawnSmoke = (pos, scale = 1.1) => {
    if (smokeTrailsRef.current.length >= MAX_SMOKE) smokeTrailsRef.current.shift()
    smokeTrailsRef.current.push({ pos: pos.clone(), life: 1.0, scale })
  }

  const spawnFlares = (origin, quat) => {
    const back = new THREE.Vector3(0, -0.3, 1).applyQuaternion(quat)
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(quat)
    for (let i = 0; i < 6; i++) {
      if (flaresRef.current.length >= MAX_FLARES) flaresRef.current.shift()
      const side = (i % 2 === 0 ? 1 : -1) * (12 + Math.random() * 14)
      const vel = back
        .clone()
        .multiplyScalar(30)
        .addScaledVector(right, side)
        .add(new THREE.Vector3(0, -4 - Math.random() * 6, 0))
      flaresRef.current.push({
        pos: origin.clone().addScaledVector(back, 4),
        vel,
        life: 2.4,
      })
    }
  }

  const spawnExplosion = (pos) => {
    if (explosionsRef.current.length >= MAX_EXPLOSIONS) explosionsRef.current.shift()
    explosionsRef.current.push({ pos: pos.clone(), life: 0.7 })
    audioSystem.playExplosion()
  }

  const respawnEnemy = (ai) => {
    setTimeout(() => {
      if (!useCombatStore.getState().combatActive) return
      const pPos = jetPositionRef.current || new THREE.Vector3(0, 420, 0)
      const pQuat = jetQuaternionRef.current || new THREE.Quaternion()
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(pQuat)
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(pQuat)
      ai.position
        .copy(pPos)
        .addScaledVector(fwd, 580)
        .addScaledVector(right, (Math.random() - 0.5) * 350)
      ai.position.y = Math.max(260, pPos.y + (Math.random() - 0.3) * 120)
      ai.health = 100
      ai.alive = true
      ai.state = 'APPROACH'
      setEnemiesAlive(enemiesRef.current.filter((e) => e.alive).length)
    }, 2500)
  }

  useFrame((_, delta) => {
    if (!combatActive || useGameStore.getState().gameState !== 'playing') return
    const dt = Math.min(delta, 0.05)
    tickCombat(dt)

    const playerPos = jetPositionRef.current
    const playerQuat = jetQuaternionRef.current
    if (!playerPos || !playerQuat) return

    const playerForward = new THREE.Vector3(0, 0, -1).applyQuaternion(playerQuat)
    const controls = inputRef.current ? inputRef.current.getControls() : {}
    const cState = useCombatStore.getState()

    gunCooldownRef.current = Math.max(0, gunCooldownRef.current - dt)
    missileCooldownRef.current = Math.max(0, missileCooldownRef.current - dt)
    flareCooldownRef.current = Math.max(0, flareCooldownRef.current - dt)
    switchCooldownRef.current = Math.max(0, switchCooldownRef.current - dt)

    if (noticeTimerRef.current > 0) {
      noticeTimerRef.current -= dt
      if (noticeTimerRef.current <= 0) setCombatNotice('')
    }

    const aliveEnemies = enemiesRef.current.filter((e) => e.alive)

    // 1. Player Weapons & Targeting
    let firingNow = false
    if (matchState === 'ACTIVE') {
      // Machine Gun (Left Click)
      if (controls.fireGun && cState.ammo > 0) {
        firingNow = true
        if (gunCooldownRef.current <= 0) {
          gunCooldownRef.current = 0.085
          consumeAmmo()
          spawnBullet(playerPos, playerForward, 'player')
          audioSystem.playGunShot()
        }
      }
      setIsFiringGun(firingNow)

      // Muzzle Flash
      if (muzzleFlashRef.current) {
        muzzleFlashRef.current.visible = firingNow && gunCooldownRef.current > 0.04
        if (muzzleFlashRef.current.visible) {
          muzzleFlashRef.current.position.copy(playerPos).addScaledVector(playerForward, 6.2)
        }
      }

      // Switch Target (Q)
      if (controls.switchTarget && switchCooldownRef.current <= 0 && aliveEnemies.length > 0) {
        switchCooldownRef.current = 0.25
        targetIndexRef.current = (targetIndexRef.current + 1) % aliveEnemies.length
        lockTimerRef.current = 0
      }

      // Selected target
      const selectedTarget = aliveEnemies[targetIndexRef.current % Math.max(1, aliveEnemies.length)]
      if (selectedTarget) {
        const toTarget = new THREE.Vector3().subVectors(selectedTarget.position, playerPos)
        const dist = toTarget.length()
        const align = playerForward.dot(toTarget.clone().normalize())
        const inRange = dist < 1400
        const inCone = align > 0.72

        let lockStatusMsg = ''
        if (controls.acquireTarget) {
          if (!inRange) {
            lockStatusMsg = 'TARGET OUT OF RANGE'
            lockTimerRef.current = Math.max(0, lockTimerRef.current - dt * 1.5)
          } else if (!inCone) {
            lockStatusMsg = 'KEEP TARGET IN FRONT CONE'
            lockTimerRef.current = Math.max(0, lockTimerRef.current - dt * 1.5)
          } else {
            lockTimerRef.current = Math.min(1, lockTimerRef.current + dt * 1.4)
          }
        } else if (inRange && align > 0.85) {
          // Auto-lock in front cone for keyboard-only play
          lockTimerRef.current = Math.min(1, lockTimerRef.current + dt * 0.75)
        } else if (!inCone || !inRange) {
          lockTimerRef.current = Math.max(0, lockTimerRef.current - dt * 0.8)
        }

        setTargeting({
          lockedTargetId: selectedTarget.id,
          lockedTargetName: selectedTarget.name,
          lockProgress: lockTimerRef.current,
          lockStatusMsg,
          targetDistance: Math.round(dist),
          targetHealth: Math.round(selectedTarget.health),
        })

        // Launch Missile (F) - fires immediately at selected target
        if (controls.launchMissile && missileCooldownRef.current <= 0) {
          missileCooldownRef.current = 1.0
          if (cState.missiles <= 0) {
            setCombatNotice('NO MISSILES REMAINING')
            noticeTimerRef.current = 1.8
          } else {
            consumeMissile()
            spawnMissile(playerPos, playerForward, selectedTarget.id, 'player')
            audioSystem.playMissileLaunch()
            setCombatNotice(`MISSILE LAUNCHED -> ${selectedTarget.name}`)
            noticeTimerRef.current = 1.5
          }
        }
      } else {
        setTargeting({
          lockedTargetId: null,
          lockedTargetName: '',
          lockProgress: 0,
          lockStatusMsg: '',
          targetDistance: 0,
          targetHealth: 0,
        })
      }

      // Release Flares (C)
      if (controls.releaseFlares && flareCooldownRef.current <= 0) {
        flareCooldownRef.current = 1.0
        if (cState.flares <= 0) {
          setCombatNotice('NO FLARES REMAINING')
          noticeTimerRef.current = 1.5
        } else {
          consumeFlare()
          spawnFlares(playerPos, playerQuat)
          audioSystem.playFlareRelease()
          setCombatNotice('FLARES DEPLOYED!')
          noticeTimerRef.current = 1.4
        }
      }
    }

    // 2. Update AI Jets & Damage Smoke
    enemiesRef.current.forEach((ai, idx) => {
      const mesh = enemyMeshesRef.current[idx]
      if (!ai.alive) {
        if (mesh) mesh.visible = false
        return
      }
      const incomingOnMe = missilesRef.current.some((m) => m.targetId === ai.id)
      ai.update(
        dt,
        playerPos,
        playerForward,
        matchState === 'ACTIVE',
        incomingOnMe,
        spawnBullet,
        spawnMissile,
        spawnFlares
      )
      if (ai.health < 45 && Math.random() < 0.35) {
        spawnSmoke(ai.position, 1.4)
      }
      if (mesh) {
        mesh.visible = true
        mesh.position.copy(ai.position)
        mesh.quaternion.copy(ai.quaternion)
      }
    })

    // 3. Update Bullets
    bulletsRef.current = bulletsRef.current.filter((b) => {
      b.pos.addScaledVector(b.vel, dt)
      b.life -= dt
      if (b.life <= 0) return false

      if (b.ownerId === 'player') {
        for (const ai of aliveEnemies) {
          if (b.pos.distanceTo(ai.position) < 18) {
            ai.health = Math.max(0, ai.health - 10)
            spawnExplosion(b.pos)
            setCombatNotice(`HIT ${ai.name} — HP ${Math.round(ai.health)}%`)
            noticeTimerRef.current = 1.0
            if (ai.health <= 0) {
              ai.alive = false
              spawnExplosion(ai.position)
              registerKill()
              setEnemiesAlive(enemiesRef.current.filter((e) => e.alive).length)
              respawnEnemy(ai)
            }
            return false
          }
        }
      } else if (matchState === 'ACTIVE' && b.pos.distanceTo(playerPos) < 12) {
        damagePlayer(5)
        return false
      }
      return true
    })

    // 4. Update Missiles
    let closestIncoming = null
    let closestIncomingDist = Infinity
    missilesRef.current = missilesRef.current.filter((m) => {
      m.life -= dt
      if (m.life <= 0) return false

      let targetPos = null
      if (m.targetId === 'player') {
        targetPos = playerPos
        const d = m.pos.distanceTo(playerPos)
        if (d < closestIncomingDist) {
          closestIncomingDist = d
          closestIncoming = m
        }
      } else {
        const ai = enemiesRef.current.find((e) => e.id === m.targetId && e.alive)
        if (ai) targetPos = ai.position
      }

      // Flare decoy
      for (const fl of flaresRef.current) {
        if (m.pos.distanceTo(fl.pos) < 65 && Math.random() < 0.14) {
          if (m.targetId === 'player') {
            setCombatNotice('FLARES DECOYED INCOMING MISSILE!')
            noticeTimerRef.current = 2.0
          }
          m.targetId = null
          break
        }
      }

      if (targetPos) {
        const desired = new THREE.Vector3().subVectors(targetPos, m.pos).normalize()
        const currDir = m.vel.clone().normalize()
        currDir.lerp(desired, 1 - Math.exp(-4.2 * dt)).normalize()
        m.speed = Math.min(400, m.speed + 130 * dt)
        m.vel.copy(currDir).multiplyScalar(m.speed)
      }
      m.pos.addScaledVector(m.vel, dt)
      spawnSmoke(m.pos, 1.0)

      if (m.ownerId === 'player') {
        for (const ai of aliveEnemies) {
          if (m.pos.distanceTo(ai.position) < 26) {
            ai.health = Math.max(0, ai.health - 60)
            spawnExplosion(m.pos)
            setCombatNotice(`MISSILE HIT ${ai.name} — HP ${Math.round(ai.health)}%`)
            noticeTimerRef.current = 1.4
            if (ai.health <= 0) {
              ai.alive = false
              registerKill()
              setEnemiesAlive(enemiesRef.current.filter((e) => e.alive).length)
              respawnEnemy(ai)
            }
            return false
          }
        }
      } else if (matchState === 'ACTIVE' && m.pos.distanceTo(playerPos) < 18) {
        spawnExplosion(m.pos)
        damagePlayer(100)
        return false
      }
      return true
    })

    if (closestIncoming) {
      const proj = closestIncoming.pos.clone().project(camera)
      const behind = proj.z > 1
      let sx = (proj.x * 0.5 + 0.5) * 100
      let sy = (-proj.y * 0.5 + 0.5) * 100
      if (behind) {
        sx = 100 - sx
        sy = 92
      }
      const onScreen = !behind && sx >= 5 && sx <= 95 && sy >= 5 && sy <= 95
      const cx = THREE.MathUtils.clamp(sx, 5, 95)
      const cy = THREE.MathUtils.clamp(sy, 8, 92)
      const angle = Math.atan2(cy - 50, cx - 50) * (180 / Math.PI) + 90
      const attacker = enemiesRef.current.find((e) => e.id === closestIncoming.ownerId)

      setIncomingMissile(true, {
        x: cx,
        y: cy,
        angle,
        onScreen,
        dist: Math.round(closestIncomingDist),
        attackerName: attacker ? attacker.name : 'ENEMY',
      })

      alertTimerRef.current -= dt
      if (alertTimerRef.current <= 0) {
        alertTimerRef.current = THREE.MathUtils.clamp(closestIncomingDist / 900, 0.18, 0.65)
        audioSystem.playMissileAlert()
      }
    } else {
      setIncomingMissile(false, null)
    }

    // 5. Update Smoke, Flares & Explosions
    smokeTrailsRef.current = smokeTrailsRef.current.filter((s) => {
      s.life -= dt
      return s.life > 0
    })
    flaresRef.current = flaresRef.current.filter((f) => {
      f.pos.addScaledVector(f.vel, dt)
      f.life -= dt
      return f.life > 0
    })
    explosionsRef.current = explosionsRef.current.filter((ex) => {
      ex.life -= dt
      return ex.life > 0
    })

    // 6. Sync Imperative Mesh Pools (zero React re-renders!)
    for (let i = 0; i < MAX_BULLETS; i++) {
      const mesh = bulletMeshesRef.current[i]
      if (!mesh) continue
      const b = bulletsRef.current[i]
      if (b) {
        mesh.visible = true
        mesh.position.copy(b.pos)
      } else {
        mesh.visible = false
      }
    }
    for (let i = 0; i < MAX_MISSILES; i++) {
      const mesh = missileMeshesRef.current[i]
      if (!mesh) continue
      const m = missilesRef.current[i]
      if (m) {
        mesh.visible = true
        mesh.position.copy(m.pos)
      } else {
        mesh.visible = false
      }
    }
    for (let i = 0; i < MAX_SMOKE; i++) {
      const mesh = smokeMeshesRef.current[i]
      if (!mesh) continue
      const s = smokeTrailsRef.current[i]
      if (s) {
        mesh.visible = true
        mesh.position.copy(s.pos)
        mesh.scale.setScalar((1 + (1 - s.life) * 2.5) * s.scale)
      } else {
        mesh.visible = false
      }
    }
    for (let i = 0; i < MAX_FLARES; i++) {
      const mesh = flareMeshesRef.current[i]
      if (!mesh) continue
      const f = flaresRef.current[i]
      if (f) {
        mesh.visible = true
        mesh.position.copy(f.pos)
      } else {
        mesh.visible = false
      }
    }
    for (let i = 0; i < MAX_EXPLOSIONS; i++) {
      const mesh = explosionMeshesRef.current[i]
      if (!mesh) continue
      const ex = explosionsRef.current[i]
      if (ex) {
        mesh.visible = true
        mesh.position.copy(ex.pos)
        mesh.scale.setScalar(2 + (0.7 - ex.life) * 24)
      } else {
        mesh.visible = false
      }
    }

    // 7. Project Enemy 3D Positions to 2D Screen Markers (~20Hz)
    markerTimerRef.current += dt
    if (markerTimerRef.current >= 0.05) {
      markerTimerRef.current = 0
      const selectedId = useCombatStore.getState().lockedTargetId
      const markers = aliveEnemies.map((ai) => {
        const proj = ai.position.clone().project(camera)
        const behind = proj.z > 1
        let sx = (proj.x * 0.5 + 0.5) * 100
        let sy = (-proj.y * 0.5 + 0.5) * 100

        if (behind) {
          sx = 100 - sx
          sy = 94
        }

        const onScreen = !behind && sx >= 5 && sx <= 95 && sy >= 5 && sy <= 95
        const clampedX = THREE.MathUtils.clamp(sx, 5, 95)
        const clampedY = THREE.MathUtils.clamp(sy, 8, 92)
        const angle = Math.atan2(clampedY - 50, clampedX - 50) * (180 / Math.PI) + 90

        return {
          id: ai.id,
          name: ai.name,
          x: clampedX,
          y: clampedY,
          onScreen,
          angle,
          dist: Math.round(ai.position.distanceTo(playerPos)),
          health: Math.round(ai.health),
          isSelected: ai.id === selectedId,
        }
      })
      setEnemyMarkers(markers)
    }
  })

  if (!combatActive) return null

  return (
    <group>
      {/* 3 AI Fighter Jets */}
      {enemyClones.map((clone, idx) => (
        <group
          key={AI_NAMES[idx]}
          ref={(el) => (enemyMeshesRef.current[idx] = el)}
        >
          <primitive object={clone} scale={[2.1, 2.1, 2.1]} position={[0, -0.35, 0]} />
        </group>
      ))}

      {/* Player Muzzle Flash */}
      <mesh ref={muzzleFlashRef} visible={false}>
        <sphereGeometry args={[1.4, 8, 8]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>

      {/* Bullet Tracer Pool */}
      {Array.from({ length: MAX_BULLETS }).map((_, i) => (
        <mesh key={`bp-${i}`} ref={(el) => (bulletMeshesRef.current[i] = el)} visible={false}>
          <sphereGeometry args={[0.8, 6, 6]} />
          <meshBasicMaterial color="#fde047" />
        </mesh>
      ))}

      {/* Missile Pool */}
      {Array.from({ length: MAX_MISSILES }).map((_, i) => (
        <mesh key={`mp-${i}`} ref={(el) => (missileMeshesRef.current[i] = el)} visible={false}>
          <sphereGeometry args={[1.8, 8, 8]} />
          <meshBasicMaterial color="#ff5500" />
        </mesh>
      ))}

      {/* Smoke Trail Pool */}
      {Array.from({ length: MAX_SMOKE }).map((_, i) => (
        <mesh key={`sp-${i}`} ref={(el) => (smokeMeshesRef.current[i] = el)} visible={false}>
          <sphereGeometry args={[1.2, 6, 6]} />
          <meshBasicMaterial color="#e2e8f0" transparent opacity={0.5} />
        </mesh>
      ))}

      {/* Flare Pool */}
      {Array.from({ length: MAX_FLARES }).map((_, i) => (
        <mesh key={`fp-${i}`} ref={(el) => (flareMeshesRef.current[i] = el)} visible={false}>
          <sphereGeometry args={[1.6, 8, 8]} />
          <meshBasicMaterial color="#fef08a" />
        </mesh>
      ))}

      {/* Explosion Pool */}
      {Array.from({ length: MAX_EXPLOSIONS }).map((_, i) => (
        <mesh key={`ep-${i}`} ref={(el) => (explosionMeshesRef.current[i] = el)} visible={false}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial color="#f97316" transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  )
}
