import React, { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  CHECKPOINTS,
  FINISH_GATE,
  SHORTCUT_GATES,
  CHECKPOINT_RADIUS,
  FINISH_RADIUS,
} from '../../systems/TrackData'
import { checkGateCrossing } from '../../systems/CheckpointSystem'
import { useRaceStore } from '../../store/raceStore'
import { useGameStore } from '../../store/gameStore'
import { audioSystem } from '../../systems/AudioSystem'
import { Checkpoint } from './Checkpoint'
import { StartingGate } from './StartingGate'
import { FinishGate } from './FinishGate'

export function CheckpointManager({ jetPositionRef }) {
  const prevPosRef = useRef(new THREE.Vector3())
  const hasPrevRef = useRef(false)

  const mode = useRaceStore((s) => s.mode)
  const raceState = useRaceStore((s) => s.raceState)
  const currentCheckpoint = useRaceStore((s) => s.currentCheckpoint)
  const shortcutsUsed = useRaceStore((s) => s.shortcutsUsed)
  const advanceCheckpoint = useRaceStore((s) => s.advanceCheckpoint)
  const markShortcut = useRaceStore((s) => s.markShortcut)
  const finishRace = useRaceStore((s) => s.finishRace)
  const updateRaceTick = useRaceStore((s) => s.updateRaceTick)

  useFrame((_, delta) => {
    if (mode !== 'race' || raceState !== 'RACING' || !jetPositionRef.current) {
      hasPrevRef.current = false
      return
    }

    const currPos = jetPositionRef.current
    if (!hasPrevRef.current) {
      prevPosRef.current.copy(currPos)
      hasPrevRef.current = true
      return
    }

    const telemetry = useGameStore.getState().telemetry
    const targetGatePos =
      currentCheckpoint < CHECKPOINTS.length
        ? CHECKPOINTS[currentCheckpoint].position
        : FINISH_GATE.position
    const nextDist = Math.round(currPos.distanceTo(targetGatePos))
    const dx = targetGatePos.x - currPos.x
    const dz = targetGatePos.z - currPos.z
    const worldAngle = THREE.MathUtils.radToDeg(Math.atan2(dx, -dz))
    const relBearing = ((worldAngle - telemetry.heading + 540) % 360) - 180

    updateRaceTick(
      Math.min(delta, 0.05),
      telemetry.speed,
      telemetry.afterburner,
      nextDist,
      relBearing
    )

    // Check active sequential checkpoint
    if (currentCheckpoint < CHECKPOINTS.length) {
      const cp = CHECKPOINTS[currentCheckpoint]
      const nextLook =
        currentCheckpoint + 1 < CHECKPOINTS.length
          ? CHECKPOINTS[currentCheckpoint + 1].position
          : FINISH_GATE.position

      if (
        checkGateCrossing(
          prevPosRef.current,
          currPos,
          cp.position,
          nextLook,
          CHECKPOINT_RADIUS
        )
      ) {
        audioSystem.playCheckpointChime()
        advanceCheckpoint()
      }
    } else {
      // All 12 checkpoints collected -> check Finish Gate
      if (
        checkGateCrossing(
          prevPosRef.current,
          currPos,
          FINISH_GATE.position,
          FINISH_GATE.lookAt,
          FINISH_RADIUS
        )
      ) {
        audioSystem.playFinishFanfare()
        finishRace()
      }
    }

    // Check optional shortcuts
    SHORTCUT_GATES.forEach((sc, idx) => {
      if (
        !shortcutsUsed[idx] &&
        checkGateCrossing(prevPosRef.current, currPos, sc.position, sc.lookAt, CHECKPOINT_RADIUS)
      ) {
        audioSystem.playCheckpointChime()
        markShortcut(idx)
      }
    })

    prevPosRef.current.copy(currPos)
  })

  if (mode !== 'race') return null

  return (
    <group>
      <StartingGate />

      {CHECKPOINTS.map((cp, idx) => {
        const nextLook =
          idx + 1 < CHECKPOINTS.length
            ? CHECKPOINTS[idx + 1].position
            : FINISH_GATE.position
        return (
          <Checkpoint
            key={cp.id}
            position={cp.position}
            lookAt={nextLook}
            isActive={idx === currentCheckpoint}
            isCompleted={idx < currentCheckpoint}
          />
        )
      })}

      {SHORTCUT_GATES.map((sc, idx) => (
        <Checkpoint
          key={sc.id}
          position={sc.position}
          lookAt={sc.lookAt}
          isActive={!shortcutsUsed[idx]}
          isCompleted={shortcutsUsed[idx]}
          isShortcut
        />
      ))}

      <FinishGate isActive={currentCheckpoint >= CHECKPOINTS.length} />
    </group>
  )
}
